import assert from "node:assert/strict";
import express, { NextFunction, Response } from "express";
import { AddressInfo } from "node:net";
import { afterEach, describe, it } from "node:test";
import { AuthenticatedRequest } from "../src/middleware/auth";
import { createEkycRouter } from "../src/routes/ekyc";
import { createSecurityRouter } from "../src/routes/security";
import {
  FaceCheckResult,
  FaceCheckService,
  FaceCheckUnavailableError,
  SAMPLE_SEED_PLACEHOLDER_BASE64,
} from "../src/services/faceCheck";
import { createPinService } from "../src/services/pin";
import { MockFirestore } from "./helpers/mockFirestore";

const VALID_JPEG_BASE64 = Buffer.from([
  0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x01, 0x00, 0x48,
  0x00, 0x48, 0x00, 0x00, 0xff, 0xd9, 0xaa, 0xbb,
]).toString("base64");

const NEW_VALID_JPEG_BASE64 = Buffer.from([
  0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x01, 0x00, 0x48,
  0x00, 0x48, 0x00, 0x00, 0xff, 0xfe, 0x00, 0x04, 0x01, 0x02, 0xff, 0xd9,
]).toString("base64");

interface Harness {
  db: MockFirestore;
  baseUrl: string;
  setActor: (uid: string, role?: "CUSTOMER" | "OFFICER") => void;
  setFaceMatchImpl: (fn: (ekyc: string, live: string) => Promise<FaceCheckResult>) => void;
  close: () => Promise<void>;
}

async function createEkycHarness(): Promise<Harness> {
  const nowMs = Date.UTC(2026, 11, 2, 1, 0, 0);
  let actorUid = "uid_cust_verified";
  let actorRole: "CUSTOMER" | "OFFICER" = "CUSTOMER";
  const db = new MockFirestore(() => nowMs);
  const pinSvc = createPinService({ hmacSecret: "test-ekyc-pin-secret" });

  let faceMatchFn: (ekyc: string, live: string) => Promise<FaceCheckResult> = async () => ({
    matched: true,
    manualAuditRequired: false,
    confidence: 0.96,
  });

  const faceCheckSvc: FaceCheckService = {
    verifyFaceMatch: (ekycImg, liveImg) => faceMatchFn(ekycImg, liveImg),
  };

  db.seed("users/uid_cust_verified", {
    role: "CUSTOMER",
    fullName: "Nguyễn Thành Đạt",
    email: "dat@novapay.vn",
    status: "ACTIVE",
    ekyc: { status: "VERIFIED", verifiedBy: "uid_officer" },
  });
  db.seed("ekyc_images/uid_cust_verified", {
    imageBase64: VALID_JPEG_BASE64,
    capturedBy: "uid_cust_verified",
  });
  await pinSvc.setOrChangePin(db.asFirestore(), "uid_cust_verified", { newPin: "246810" }, nowMs);

  const app = express();
  app.use(express.json());
  const authMiddleware = (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
    req.user = { uid: actorUid, role: actorRole };
    next();
  };

  app.use(
    "/ekyc",
    createEkycRouter({
      getDb: () => db.asFirestore(),
      authMiddleware,
      faceCheckService: faceCheckSvc,
      pinService: pinSvc,
      now: () => nowMs,
    })
  );
  app.use(
    "/security",
    createSecurityRouter({
      getDb: () => db.asFirestore(),
      authMiddleware,
      pinService: pinSvc,
      now: () => nowMs,
    })
  );

  let server: ReturnType<express.Express["listen"]>;
  const baseUrl = await new Promise<string>((resolve) => {
    server = app.listen(0, "127.0.0.1", () => {
      const addr = server.address() as AddressInfo;
      resolve(`http://127.0.0.1:${addr.port}`);
    });
  });

  return {
    db,
    baseUrl,
    setActor: (uid, role = "CUSTOMER") => {
      actorUid = uid;
      actorRole = role;
    },
    setFaceMatchImpl: (fn) => {
      faceMatchFn = fn;
    },
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      }),
  };
}

describe("eKYC Photo Update & Pre-Camera PIN Verification", () => {
  let harness: Harness | null = null;

  afterEach(async () => {
    if (harness) {
      await harness.close();
      harness = null;
    }
  });

  it("verifies 6-digit transaction PIN via POST /security/pin/verify and rejects invalid PIN", async () => {
    harness = await createEkycHarness();

    const wrongRes = await fetch(`${harness.baseUrl}/security/pin/verify`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ pin: "111111" }),
    });
    assert.equal(wrongRes.status, 400);
    assert.equal(((await wrongRes.json()) as { error: string }).error, "PIN_INVALID");

    const okRes = await fetch(`${harness.baseUrl}/security/pin/verify`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ pin: "246810" }),
    });
    assert.equal(okRes.status, 200);
    assert.deepEqual(await okRes.json(), { ok: true });
  });

  it("requires a server-verified PIN before updating eKYC photo", async () => {
    harness = await createEkycHarness();

    const missingAuthRes = await fetch(`${harness.baseUrl}/ekyc/update-photo`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ imageBase64: NEW_VALID_JPEG_BASE64, biometricPassed: true }),
    });
    assert.equal(missingAuthRes.status, 400);
    assert.equal(((await missingAuthRes.json()) as { error: string }).error, "PIN_REQUIRED");

    const wrongPinRes = await fetch(`${harness.baseUrl}/ekyc/update-photo`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        imageBase64: NEW_VALID_JPEG_BASE64,
        transactionPin: "000000",
      }),
    });
    assert.equal(wrongPinRes.status, 400);
    assert.equal(((await wrongPinRes.json()) as { error: string }).error, "PIN_INVALID");
  });

  it("rejects mismatched face and fail-closed on AI error without changing photo or VERIFIED status", async () => {
    harness = await createEkycHarness();

    harness.setFaceMatchImpl(async () => ({
      matched: false,
      manualAuditRequired: false,
      confidence: 0.25,
      reason: "Khác cấu trúc khuôn mặt",
    }));

    const mismatchRes = await fetch(`${harness.baseUrl}/ekyc/update-photo`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        imageBase64: NEW_VALID_JPEG_BASE64,
        transactionPin: "246810",
      }),
    });
    assert.equal(mismatchRes.status, 400);
    assert.equal(((await mismatchRes.json()) as { error: string }).error, "FACE_MISMATCH");

    harness.setFaceMatchImpl(async () => {
      throw new FaceCheckUnavailableError("GEMINI_QUOTA_EXCEEDED");
    });

    const unavailableRes = await fetch(`${harness.baseUrl}/ekyc/update-photo`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        imageBase64: NEW_VALID_JPEG_BASE64,
        transactionPin: "246810",
      }),
    });
    assert.equal(unavailableRes.status, 503);
    assert.equal(((await unavailableRes.json()) as { error: string }).error, "SERVICE_UNAVAILABLE");

    // Ảnh gốc và trạng thái VERIFIED phải giữ nguyên
    assert.equal(harness.db.getRaw("ekyc_images/uid_cust_verified")?.imageBase64, VALID_JPEG_BASE64);
    assert.equal(
      (harness.db.getRaw("users/uid_cust_verified")?.ekyc as { status: string }).status,
      "VERIFIED"
    );
  });

  it("blocks update when stored eKYC image is seed 1x1 placeholder or user is not VERIFIED", async () => {
    harness = await createEkycHarness();

    harness.db.seed("ekyc_images/uid_cust_verified", {
      imageBase64: SAMPLE_SEED_PLACEHOLDER_BASE64,
    });
    const placeholderRes = await fetch(`${harness.baseUrl}/ekyc/update-photo`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        imageBase64: NEW_VALID_JPEG_BASE64,
        transactionPin: "246810",
      }),
    });
    assert.equal(placeholderRes.status, 403);
    assert.equal(((await placeholderRes.json()) as { error: string }).error, "EKYC_FACE_NOT_FOUND");

    harness.db.seed("users/uid_unverified", {
      role: "CUSTOMER",
      status: "ACTIVE",
      ekyc: { status: "UNVERIFIED" },
    });
    harness.setActor("uid_unverified");
    const unverifiedRes = await fetch(`${harness.baseUrl}/ekyc/update-photo`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        imageBase64: NEW_VALID_JPEG_BASE64,
        transactionPin: "246810",
      }),
    });
    assert.equal(unverifiedRes.status, 400);
    assert.equal(((await unverifiedRes.json()) as { error: string }).error, "EKYC_NOT_VERIFIED");
  });

  it("updates ekyc_images, switches ekyc.status to PENDING for Officer review, writes audit_logs & notification", async () => {
    harness = await createEkycHarness();

    const res = await fetch(`${harness.baseUrl}/ekyc/update-photo`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        imageBase64: NEW_VALID_JPEG_BASE64,
        transactionPin: "246810",
      }),
    });
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { status: "PENDING" });

    assert.equal(
      harness.db.getRaw("ekyc_images/uid_cust_verified")?.pendingImageBase64,
      NEW_VALID_JPEG_BASE64
    );
    const updatedUser = harness.db.getRaw("users/uid_cust_verified");
    const ekycObj = updatedUser?.ekyc as { status: string; verifiedBy: unknown; verifiedAt: unknown };
    assert.equal(ekycObj.status, "PENDING");
    assert.equal(ekycObj.verifiedBy, "uid_officer");
    assert.equal(harness.db.getRaw("ekyc_images/uid_cust_verified")?.imageBase64, VALID_JPEG_BASE64);

    const audits = harness.db.listCollection("audit_logs");
    assert.equal(audits.length, 1);
    assert.equal(audits[0].data.action, "EKYC_PHOTO_UPDATE_REQUEST");

    const notifs = harness.db.listCollection("users/uid_cust_verified/notifications");
    assert.equal(notifs.length, 1);
    assert.equal(notifs[0].data.category, "EKYC");

    const pendingReviewId = harness.db.getRaw("ekyc_images/uid_cust_verified")?.pendingReviewId;
    assert.equal(typeof pendingReviewId, "string");
    harness.setActor("uid_officer", "OFFICER");
    const review = (decision: string, reviewId?: unknown) => fetch(`${harness.baseUrl}/ekyc/review`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ uid: "uid_cust_verified", decision, pendingReviewId: reviewId }),
    });
    assert.equal((await review("VERIFIED")).status, 409);
    assert.equal((await review("REJECTED", pendingReviewId)).status, 200);
    const restored = harness.db.getRaw("ekyc_images/uid_cust_verified");
    assert.equal(restored?.imageBase64, VALID_JPEG_BASE64);
    assert.equal(restored?.pendingImageBase64, null);
    assert.equal((harness.db.getRaw("users/uid_cust_verified")?.ekyc as { status: string }).status, "VERIFIED");
  });
});
