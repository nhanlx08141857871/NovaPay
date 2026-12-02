import { randomUUID } from "node:crypto";
import { RequestHandler, Response, Router } from "express";
import admin from "firebase-admin";
import { FieldValue } from "firebase-admin/firestore";
import {
  AuthenticatedRequest,
  requireAuth,
  requireOfficer,
  sendApiError,
} from "../middleware/auth";
import {
  EkycFaceNotFoundError,
  FaceCheckService,
  FaceCheckUnavailableError,
  faceCheckService as defaultFaceCheckService,
  isPlaceholderOrEmptyEkycImage,
} from "../services/faceCheck";
import { enqueueUserNotification } from "../services/notifications";
import { PinService, PinServiceError, pinService as defaultPinService } from "../services/pin";

export interface EkycRouteDeps {
  getDb?: () => FirebaseFirestore.Firestore;
  authMiddleware?: RequestHandler;
  officerMiddleware?: RequestHandler;
  faceCheckService?: FaceCheckService;
  pinService?: PinService;
  now?: () => number;
}

const MAX_EKYC_IMAGE_BYTES = 200 * 1024;
const BASE64_PATTERN = /^[A-Za-z0-9+/]+={0,2}$/;

class RouteHttpError extends Error {
  readonly statusCode: number;
  readonly errorCode: string;

  constructor(statusCode: number, errorCode: string, message: string) {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
  }
}

function normalizeAndValidateJpegBase64(raw: unknown): string {
  if (typeof raw !== "string") {
    throw new RouteHttpError(400, "INVALID_ARGUMENT", "Thiếu dữ liệu ảnh eKYC.");
  }
  const stripped = raw.trim().replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, "");
  if (!stripped || stripped.length % 4 !== 0 || !BASE64_PATTERN.test(stripped)) {
    throw new RouteHttpError(400, "INVALID_ARGUMENT", "Chuỗi Base64 ảnh eKYC không hợp lệ.");
  }
  const decoded = Buffer.from(stripped, "base64");
  if (decoded.length === 0 || decoded.length > MAX_EKYC_IMAGE_BYTES) {
    throw new RouteHttpError(
      400,
      "INVALID_ARGUMENT",
      "Dung lượng ảnh eKYC phải lớn hơn 0 và không vượt quá 200KB."
    );
  }
  // Kiểm tra JPEG SOI marker (0xFF 0xD8)
  if (decoded.length < 2 || decoded[0] !== 0xff || decoded[1] !== 0xd8) {
    throw new RouteHttpError(400, "INVALID_ARGUMENT", "Ảnh eKYC bắt buộc phải ở định dạng JPEG.");
  }
  return stripped;
}

export function createEkycRouter(deps?: EkycRouteDeps): Router {
  const router = Router();
  const getDb = deps?.getDb ?? (() => admin.firestore());
  const auth = deps?.authMiddleware ?? requireAuth;
  const officer = deps?.officerMiddleware ?? requireOfficer;
  const faceCheckSvc = deps?.faceCheckService ?? defaultFaceCheckService;
  const pinSvc = deps?.pinService ?? defaultPinService;
  const now = deps?.now ?? (() => Date.now());

  router.post("/submit", auth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const actor = req.user;
  if (!actor) {
    sendApiError(res, 401, "PERMISSION_DENIED", "Chưa xác thực người dùng.");
    return;
  }

  const body = (req.body ?? {}) as { imageBase64?: unknown; targetUid?: unknown };
  let cleanBase64: string;
  try {
    cleanBase64 = normalizeAndValidateJpegBase64(body.imageBase64);
  } catch (err) {
    if (err instanceof RouteHttpError) {
      sendApiError(res, err.statusCode, err.errorCode, err.message);
      return;
    }
    sendApiError(res, 400, "INVALID_ARGUMENT", "Dữ liệu ảnh eKYC không hợp lệ.");
    return;
  }

  let effectiveUid = actor.uid;
  if (body.targetUid !== undefined && body.targetUid !== null) {
    if (typeof body.targetUid !== "string") {
      sendApiError(res, 400, "INVALID_ARGUMENT", "Trường targetUid không hợp lệ.");
      return;
    }
    const trimmedTarget = body.targetUid.trim();
    if (trimmedTarget.length > 0 && trimmedTarget !== actor.uid) {
      if (actor.role !== "OFFICER") {
        sendApiError(
          res,
          403,
          "PERMISSION_DENIED",
          "Chỉ nhân viên ngân hàng (Bank Officer) mới được phép gửi eKYC hộ khách hàng."
        );
        return;
      }
      effectiveUid = trimmedTarget;
    }
  }

  const db = getDb();
  const userRef = db.collection("users").doc(effectiveUid);
  const imageRef = db.collection("ekyc_images").doc(effectiveUid);
  const isOfficerCounterSubmit = actor.role === "OFFICER" && effectiveUid !== actor.uid;

  try {
    await db.runTransaction(async (tx) => {
      const userSnap = await tx.get(userRef);
      if (!userSnap.exists) {
        throw new RouteHttpError(400, "INVALID_ARGUMENT", "Không tìm thấy hồ sơ người dùng để định danh eKYC.");
      }
      const userData = userSnap.data() ?? {};
      if (userData.status === "LOCKED") {
        throw new RouteHttpError(403, "PERMISSION_DENIED", "Tài khoản đang bị khóa, không thể thực hiện eKYC.");
      }
      if (isOfficerCounterSubmit && userData.role === "OFFICER") {
        throw new RouteHttpError(
          403,
          "PERMISSION_DENIED",
          "Không được phép gửi eKYC tại quầy cho tài khoản nhân viên ngân hàng khác."
        );
      }

      const currentEkyc = (userData.ekyc ?? {}) as { status?: string };
      if (currentEkyc.status === "PENDING") {
        throw new RouteHttpError(409, "EKYC_ALREADY_PENDING", "Hồ sơ eKYC đang chờ nhân viên xét duyệt.");
      }
      if (currentEkyc.status === "VERIFIED" && !isOfficerCounterSubmit) {
        throw new RouteHttpError(409, "ALREADY_VERIFIED", "Tài khoản đã được xác minh eKYC.");
      }

      tx.set(imageRef, {
        imageBase64: cleanBase64,
        capturedAt: FieldValue.serverTimestamp(),
        capturedBy: actor.uid,
      });

      tx.update(userRef, {
        "ekyc.status": "PENDING",
        "ekyc.verifiedBy": null,
        "ekyc.verifiedAt": null,
        updatedAt: FieldValue.serverTimestamp(),
      });

      if (isOfficerCounterSubmit) {
        const auditRef = db.collection("audit_logs").doc();
        tx.set(auditRef, {
          actorUid: actor.uid,
          action: "EKYC_COUNTER_SUBMIT",
          targetId: effectiveUid,
          details: { capturedBy: actor.uid },
          createdAt: FieldValue.serverTimestamp(),
        });
      }
    });

    res.status(200).json({ status: "PENDING" });
  } catch (err) {
    if (err instanceof RouteHttpError) {
      sendApiError(res, err.statusCode, err.errorCode, err.message);
      return;
    }
    sendApiError(res, 500, "INTERNAL_ERROR", "Không thể lưu ảnh eKYC. Vui lòng thử lại.");
  }
});

  router.post(
    "/update-photo",
    auth,
    async (req: AuthenticatedRequest, res: Response): Promise<void> => {
      const actor = req.user;
      if (!actor) {
        sendApiError(res, 401, "PERMISSION_DENIED", "Chưa xác thực người dùng.");
        return;
      }
      if (actor.role === "OFFICER") {
        sendApiError(
          res,
          403,
          "PERMISSION_DENIED",
          "Chỉ khách hàng mới được phép tự đổi ảnh khuôn mặt eKYC qua xác thực bảo mật."
        );
        return;
      }

      const body = (req.body ?? {}) as {
        imageBase64?: unknown;
        transactionPin?: unknown;
      };

      let cleanBase64: string;
      try {
        cleanBase64 = normalizeAndValidateJpegBase64(body.imageBase64);
      } catch (err) {
        if (err instanceof RouteHttpError) {
          sendApiError(res, err.statusCode, err.errorCode, err.message);
          return;
        }
        sendApiError(res, 400, "INVALID_ARGUMENT", "Dữ liệu ảnh eKYC mới không hợp lệ.");
        return;
      }

      const db = getDb();
      const userRef = db.collection("users").doc(actor.uid);
      const imageRef = db.collection("ekyc_images").doc(actor.uid);

      const rawPin = typeof body.transactionPin === "string" ? body.transactionPin.trim() : "";

      try {
        // Kiểm tra hồ sơ khách hàng & trạng thái VERIFIED trước khi trừ lượt AI/PIN
        const preUserSnap = await userRef.get();
        if (!preUserSnap.exists) {
          throw new RouteHttpError(400, "INVALID_ARGUMENT", "Không tìm thấy hồ sơ người dùng.");
        }
        const preUserData = preUserSnap.data() ?? {};
        if (preUserData.status === "LOCKED") {
          throw new RouteHttpError(
            403,
            "PERMISSION_DENIED",
            "Tài khoản đang bị khóa, không thể đổi ảnh eKYC."
          );
        }

        const preEkycStatus = ((preUserData.ekyc ?? {}) as { status?: string }).status;
        if (preEkycStatus === "PENDING") {
          throw new RouteHttpError(
            409,
            "EKYC_ALREADY_PENDING",
            "Hồ sơ eKYC của bạn đang chờ nhân viên xét duyệt lại."
          );
        }
        if (preEkycStatus !== "VERIFIED") {
          throw new RouteHttpError(
            400,
            "EKYC_NOT_VERIFIED",
            "Tài khoản chưa được xác thực eKYC. Vui lòng thực hiện định danh eKYC trước."
          );
        }

        const pinRes = await pinSvc.verifyTransactionPin(db, actor.uid, rawPin, now());
        if (!pinRes.hasPin || !pinRes.verified) {
          throw new RouteHttpError(
            400,
            "PIN_REQUIRED",
            "Vui lòng thiết lập và xác thực mã PIN giao dịch trước khi đổi ảnh eKYC."
          );
        }

        const oldImageSnap = await imageRef.get();
        const oldImageBase64 = oldImageSnap.exists
          ? String(oldImageSnap.data()?.imageBase64 ?? "")
          : "";
        if (isPlaceholderOrEmptyEkycImage(oldImageBase64)) {
          throw new EkycFaceNotFoundError(
            "Tài khoản chưa có ảnh khuôn mặt thật hợp lệ trong hồ sơ eKYC gốc để đối chiếu. Vui lòng liên hệ quầy giao dịch hỗ trợ."
          );
        }

        // Đối chiếu khuôn mặt mới với ảnh eKYC gốc; lỗi AI sẽ fail-closed (503), không tự cho qua
        const faceResult = await faceCheckSvc.verifyFaceMatch(oldImageBase64, cleanBase64);
        if (!faceResult.matched) {
          const reasonSuffix = faceResult.reason ? `: ${faceResult.reason}` : ".";
          throw new RouteHttpError(
            400,
            "FACE_MISMATCH",
            `Khuôn mặt mới không khớp với ảnh eKYC hiện tại${reasonSuffix}`
          );
        }

        const pendingReviewId = randomUUID();
        await db.runTransaction(async (tx) => {
          const [userSnap, originalImage] = await Promise.all([tx.get(userRef), tx.get(imageRef)]);
          if (!userSnap.exists) {
            throw new RouteHttpError(400, "INVALID_ARGUMENT", "Không tìm thấy hồ sơ người dùng.");
          }
          const userData = userSnap.data() ?? {};
          if (userData.status === "LOCKED") {
            throw new RouteHttpError(
              403,
              "PERMISSION_DENIED",
              "Tài khoản đang bị khóa, không thể đổi ảnh eKYC."
            );
          }
          const currentEkyc = (userData.ekyc ?? {}) as { status?: string };
          if (currentEkyc.status !== "VERIFIED" || originalImage.data()?.imageBase64 !== oldImageBase64) {
            throw new RouteHttpError(
              409,
              "EKYC_STATUS_CHANGED",
              "Trạng thái eKYC đã thay đổi, vui lòng tải lại và thử lại."
            );
          }

          tx.update(imageRef, {
            pendingImageBase64: cleanBase64,
            pendingReviewId,
            pendingCapturedAt: FieldValue.serverTimestamp(),
            pendingCapturedBy: actor.uid,
          });

          tx.update(userRef, {
            "ekyc.status": "PENDING",
            updatedAt: FieldValue.serverTimestamp(),
          });

          const auditRef = db.collection("audit_logs").doc();
          tx.set(auditRef, {
            actorUid: actor.uid,
            action: "EKYC_PHOTO_UPDATE_REQUEST",
            targetId: actor.uid,
            details: {
              authMethod: "PIN",
              confidence: faceResult.confidence ?? null,
            },
            createdAt: FieldValue.serverTimestamp(),
          });

          enqueueUserNotification(tx, db, actor.uid, {
            category: "EKYC",
            direction: null,
            title: "Yêu cầu đổi ảnh eKYC đang chờ duyệt",
            body: "Ảnh khuôn mặt mới đã khớp thông tin cũ và được chuyển về trạng thái chờ nhân viên ngân hàng phê duyệt lại.",
            amount: null,
            balanceAfter: null,
            accountNumber: null,
            txId: null,
            deepLink: "novapay://profile",
          });
        });

        res.status(200).json({ status: "PENDING" });
      } catch (err) {
        if (err instanceof RouteHttpError || err instanceof PinServiceError) {
          sendApiError(res, err.statusCode, err.errorCode, err.message);
          return;
        }
        if (err instanceof EkycFaceNotFoundError) {
          sendApiError(res, err.statusCode, err.code, err.message);
          return;
        }
        if (err instanceof FaceCheckUnavailableError) {
          sendApiError(res, err.statusCode, err.code, err.message);
          return;
        }
        sendApiError(res, 500, "INTERNAL_ERROR", "Không thể cập nhật ảnh eKYC. Vui lòng thử lại.");
      }
    }
  );

  router.post(
    "/review",
    auth,
    officer,
    async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const actor = req.user;
    if (!actor) {
      sendApiError(res, 401, "PERMISSION_DENIED", "Chưa xác thực nhân viên.");
      return;
    }

    const body = (req.body ?? {}) as { uid?: unknown; decision?: unknown; pendingReviewId?: unknown };
    const uid = typeof body.uid === "string" ? body.uid.trim() : "";
    const decision = typeof body.decision === "string" ? body.decision.trim().toUpperCase() : "";

    if (!uid || (decision !== "VERIFIED" && decision !== "REJECTED")) {
      sendApiError(
        res,
        400,
        "INVALID_ARGUMENT",
        "Yêu cầu phải có uid hợp lệ và decision thuộc VERIFIED hoặc REJECTED."
      );
      return;
    }

    const db = getDb();
    const userRef = db.collection("users").doc(uid);
    const imageRef = db.collection("ekyc_images").doc(uid);

    try {
      await db.runTransaction(async (tx) => {
        const userSnap = await tx.get(userRef);
        if (!userSnap.exists) {
          throw new RouteHttpError(400, "INVALID_ARGUMENT", "Không tìm thấy hồ sơ khách hàng.");
        }
        const userData = userSnap.data() as { ekyc?: { status?: string } } | undefined;
        const currentEkycStatus = userData?.ekyc?.status;
        if (currentEkycStatus !== "PENDING") {
          throw new RouteHttpError(
            400,
            "EKYC_NOT_PENDING",
            "Hồ sơ eKYC không ở trạng thái PENDING để xét duyệt."
          );
        }

        const imageSnap = await tx.get(imageRef);
        const image = imageSnap.data() ?? {};
        const isPhotoUpdate = typeof image.pendingImageBase64 === "string" && image.pendingImageBase64.length > 0;
        if (isPhotoUpdate && (!image.pendingReviewId || body.pendingReviewId !== image.pendingReviewId)) {
          throw new RouteHttpError(409, "EKYC_PHOTO_CHANGED", "Vui lòng cập nhật ứng dụng và tải lại ảnh đang chờ duyệt.");
        }
        if (decision === "VERIFIED" && !imageSnap.exists) {
            throw new RouteHttpError(
              400,
              "INVALID_ARGUMENT",
              "Chưa có ảnh khuôn mặt trong ekyc_images để xác thực."
            );
        }

        const isRejectedUpdate = isPhotoUpdate && decision === "REJECTED";
        const finalStatus = isRejectedUpdate ? "VERIFIED" : decision;
        if (isPhotoUpdate) {
          tx.update(imageRef, {
            ...(decision === "VERIFIED" ? {
              imageBase64: image.pendingImageBase64,
              capturedAt: image.pendingCapturedAt ?? FieldValue.serverTimestamp(),
              capturedBy: image.pendingCapturedBy ?? uid,
            } : {}),
            pendingImageBase64: null,
            pendingReviewId: null,
            pendingCapturedAt: null,
            pendingCapturedBy: null,
          });
        }
        tx.update(userRef, {
          "ekyc.status": finalStatus,
          ...(!isRejectedUpdate ? {
            "ekyc.verifiedBy": actor.uid,
            "ekyc.verifiedAt": FieldValue.serverTimestamp(),
          } : {}),
          updatedAt: FieldValue.serverTimestamp(),
        });

        const auditRef = db.collection("audit_logs").doc();
        tx.set(auditRef, {
          actorUid: actor.uid,
          action: "EKYC_REVIEW",
          targetId: uid,
          details: {
            decision,
            previousStatus: "PENDING",
            newStatus: finalStatus,
          },
          createdAt: FieldValue.serverTimestamp(),
        });

        const isApproved = decision === "VERIFIED";
        enqueueUserNotification(tx, db, uid, {
          category: "EKYC",
          direction: null,
          title: isApproved ? "Hồ sơ eKYC đã được phê duyệt" : "Hồ sơ eKYC chưa được phê duyệt",
          body: isApproved
            ? "Định danh khuôn mặt (eKYC) của Quý khách đã được xác thực thành công. Quý khách có thể sử dụng đầy đủ các tính năng chuyển tiền, thanh toán và gửi tiết kiệm."
            : "Hồ sơ định danh khuôn mặt (eKYC) của Quý khách chưa đạt yêu cầu xác thực. Vui lòng chụp lại ảnh khuôn mặt rõ nét để gửi duyệt lại.",
          amount: null,
          balanceAfter: null,
          accountNumber: null,
          txId: null,
          deepLink: isApproved ? "novapay://profile" : "novapay://ekyc",
        });
      });

      res.status(200).json({ status: decision });
    } catch (err) {
      if (err instanceof RouteHttpError) {
        sendApiError(res, err.statusCode, err.errorCode, err.message);
        return;
      }
      sendApiError(res, 500, "INTERNAL_ERROR", "Không thể xử lý duyệt eKYC. Vui lòng thử lại.");
    }
  }
  );

  return router;
}

export const ekycRouter = createEkycRouter();
