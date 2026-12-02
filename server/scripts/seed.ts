import dotenv from "dotenv";
import admin from "firebase-admin";
import { GeoPoint, Timestamp } from "firebase-admin/firestore";

dotenv.config();

/**
 * Ảnh JPEG 1x1 pixel chuẩn JFIF (SOI 0xFF 0xD8 ... EOI 0xFF 0xD9) dùng làm placeholder khi tạo mới
 * hồ sơ eKYC chưa chụp ảnh mặt thật (để màn hình Officer có dữ liệu xem trước; khi chụp ảnh thật
 * qua eKYC thì ảnh thật > 500 ký tự Base64 sẽ được bảo toàn ở các lần seed sau).
 */
const SAMPLE_EKYC_JPEG_BASE64 = Buffer.from([
  0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x01, 0x00, 0x48,
  0x00, 0x48, 0x00, 0x00, 0xff, 0xdb, 0x00, 0x43, 0x00, 0x03, 0x02, 0x02, 0x02, 0x02, 0x02, 0x03,
  0x02, 0x02, 0x02, 0x03, 0x03, 0x03, 0x03, 0x04, 0x06, 0x04, 0x04, 0x04, 0x04, 0x04, 0x08, 0x06,
  0x06, 0x05, 0x06, 0x09, 0x08, 0x0a, 0x0a, 0x09, 0x08, 0x09, 0x09, 0x0a, 0x0c, 0x0f, 0x0c, 0x0a,
  0x0b, 0x0e, 0x0b, 0x09, 0x09, 0x0d, 0x11, 0x0d, 0x0e, 0x0f, 0x10, 0x10, 0x11, 0x10, 0x0a, 0x0c,
  0x12, 0x13, 0x12, 0x10, 0x13, 0x0f, 0x10, 0x10, 0x10, 0xff, 0xc0, 0x00, 0x0b, 0x08, 0x00, 0x01,
  0x00, 0x01, 0x01, 0x01, 0x11, 0x00, 0xff, 0xc4, 0x00, 0x14, 0x00, 0x01, 0x00, 0x00, 0x00, 0x00,
  0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x09, 0xff, 0xc4, 0x00, 0x14,
  0x10, 0x01, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
  0x00, 0x00, 0xff, 0xda, 0x00, 0x08, 0x01, 0x01, 0x00, 0x00, 0x3f, 0x00, 0xd2, 0xcf, 0x20, 0xff,
  0xd9,
]).toString("base64");

const LEGACY_SAMPLE_UIDS = new Set<string>([
  "uid_customer_verified_01",
  "uid_customer_pending_02",
  "uid_customer_unverified_03",
]);

const LEGACY_SAMPLE_ACCOUNT_IDS = [
  "acc_cust1_checking",
  "acc_cust2_checking",
  "acc_cust3_checking",
];

function initFirebase(): void {
  if (admin.apps.length > 0) {
    return;
  }

  const projectId = (process.env.FIREBASE_PROJECT_ID || "").trim();
  const clientEmail = (process.env.FIREBASE_CLIENT_EMAIL || "").trim();
  const rawPrivateKey = (process.env.FIREBASE_PRIVATE_KEY || "").trim();
  const privateKey = rawPrivateKey
    .replace(/^["']|["']$/g, "")
    .replace(/\\n/g, "\n")
    .trim();

  if (projectId && clientEmail && privateKey) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId,
        clientEmail,
        privateKey,
      }),
    });
    return;
  }

  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (raw && raw.trim().length > 0) {
    admin.initializeApp({
      credential: admin.credential.cert(JSON.parse(raw) as admin.ServiceAccount),
    });
    return;
  }
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    admin.initializeApp({
      credential: admin.credential.applicationDefault(),
    });
    return;
  }
  throw new Error(
    "Thiếu cấu hình Firebase Admin (FIREBASE_PROJECT_ID + FIREBASE_CLIENT_EMAIL + FIREBASE_PRIVATE_KEY) trong server/.env để chạy seed."
  );
}

interface SeedUserSpec {
  defaultUid: string;
  email: string;
  password: string;
  displayName: string;
  role: "CUSTOMER" | "OFFICER";
}

function resolveRequiredEnvEmail(envKey: string): string {
  const raw = (process.env[envKey] || "").trim().toLowerCase();
  if (!raw || !raw.includes("@")) {
    throw new Error(
      `Thiếu biến môi trường bắt buộc ${envKey} trong server/.env (yêu cầu địa chỉ Gmail thật).`
    );
  }
  if (raw.endsWith("@novapay.vn")) {
    throw new Error(
      `Biến ${envKey} không được dùng địa chỉ ảo @novapay.vn. Vui lòng cấu hình Gmail thật trong server/.env.`
    );
  }
  return raw;
}

async function deleteSubcollection(
  db: admin.firestore.Firestore,
  parentPath: string,
  subcollectionName: string
): Promise<number> {
  const snap = await db.doc(parentPath).collection(subcollectionName).get();
  if (snap.empty) {
    return 0;
  }
  const batch = db.batch();
  for (const doc of snap.docs) {
    batch.delete(doc.ref);
  }
  await batch.commit();
  return snap.size;
}

async function purgeLegacyNovapayAccounts(
  db: admin.firestore.Firestore
): Promise<{ deletedAuthCount: number; deletedFirestoreUsersCount: number }> {
  const auth = admin.auth();
  const uidsToPurgeFromFirestore = new Set<string>(LEGACY_SAMPLE_UIDS);
  let deletedAuthCount = 0;

  // 1. Quét toàn bộ Firebase Auth để xóa mọi tài khoản @novapay.vn và UID mẫu cũ
  let nextPageToken: string | undefined;
  do {
    const page = await auth.listUsers(1000, nextPageToken);
    for (const userRecord of page.users) {
      const emailLower = (userRecord.email || "").trim().toLowerCase();
      const isVirtualNovapay = emailLower.endsWith("@novapay.vn");
      const isLegacyUid = LEGACY_SAMPLE_UIDS.has(userRecord.uid);
      if (isVirtualNovapay || isLegacyUid) {
        await auth.deleteUser(userRecord.uid);
        deletedAuthCount += 1;
        if (userRecord.uid !== "uid_officer_novapay_01") {
          uidsToPurgeFromFirestore.add(userRecord.uid);
        }
      }
    }
    nextPageToken = page.pageToken;
  } while (nextPageToken);

  // 2. Quét collection users trên Firestore tìm thêm mọi bản ghi có đuôi @novapay.vn
  const allUsersSnap = await db.collection("users").get();
  for (const userDoc of allUsersSnap.docs) {
    const emailLower = String(userDoc.data()?.email ?? "").trim().toLowerCase();
    if (emailLower.endsWith("@novapay.vn") && userDoc.id !== "uid_officer_novapay_01") {
      uidsToPurgeFromFirestore.add(userDoc.id);
    }
  }

  // 3. Xóa sạch dữ liệu liên quan trên Firestore của các tài khoản ảo/cũ
  let deletedFirestoreUsersCount = 0;
  for (const legacyUid of uidsToPurgeFromFirestore) {
    await deleteSubcollection(db, `users/${legacyUid}`, "beneficiaries");
    await deleteSubcollection(db, `chat_sessions/${legacyUid}`, "messages");

    // Xóa toàn bộ tài khoản & sổ cái thuộc legacyUid
    const accSnap = await db.collection("accounts").where("ownerUid", "==", legacyUid).get();
    for (const accDoc of accSnap.docs) {
      await deleteSubcollection(db, `accounts/${accDoc.id}`, "ledger");
      await accDoc.ref.delete();
    }

    // Xóa các bảng dữ liệu phụ thuộc legacyUid
    const cleanupQueries = [
      db.collection("orders").where("uid", "==", legacyUid).get(),
      db.collection("transactions").where("initiatedBy", "==", legacyUid).get(),
      db.collection("transaction_drafts").where("uid", "==", legacyUid).get(),
      db.collection("face_checks").where("uid", "==", legacyUid).get(),
    ];
    const querySnaps = await Promise.all(cleanupQueries);
    const cleanupBatch = db.batch();
    let hasCleanupWrites = false;

    for (const qSnap of querySnaps) {
      for (const doc of qSnap.docs) {
        cleanupBatch.delete(doc.ref);
        hasCleanupWrites = true;
      }
    }

    const userRef = db.collection("users").doc(legacyUid);
    const userExists = (await userRef.get()).exists;
    if (userExists) {
      deletedFirestoreUsersCount += 1;
    }
    cleanupBatch.delete(userRef);
    cleanupBatch.delete(db.collection("ekyc_images").doc(legacyUid));
    cleanupBatch.delete(db.collection("ekyc_profiles").doc(legacyUid));
    cleanupBatch.delete(db.collection("chat_sessions").doc(legacyUid));
    hasCleanupWrites = true;

    if (hasCleanupWrites) {
      await cleanupBatch.commit();
    }
  }

  // Xóa thêm các ID tài khoản mẫu cũ phòng trường hợp còn sót
  for (const legacyAccId of LEGACY_SAMPLE_ACCOUNT_IDS) {
    await deleteSubcollection(db, `accounts/${legacyAccId}`, "ledger");
    await db.collection("accounts").doc(legacyAccId).delete();
  }

  return { deletedAuthCount, deletedFirestoreUsersCount };
}

async function upsertAuthUser(spec: SeedUserSpec): Promise<string> {
  const auth = admin.auth();
  let uid: string;
  try {
    const byUid = await auth.getUser(spec.defaultUid);
    await auth.updateUser(byUid.uid, {
      email: spec.email,
      password: spec.password,
      displayName: spec.displayName,
      emailVerified: true,
      disabled: false,
    });
    uid = byUid.uid;
  } catch (uidErr: unknown) {
    const uidCode = (uidErr as { code?: string })?.code;
    if (uidCode !== "auth/user-not-found") {
      throw uidErr;
    }
    try {
      const existing = await auth.getUserByEmail(spec.email);
      await auth.updateUser(existing.uid, {
        password: spec.password,
        displayName: spec.displayName,
        emailVerified: true,
        disabled: false,
      });
      uid = existing.uid;
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === "auth/user-not-found") {
        const created = await auth.createUser({
          uid: spec.defaultUid,
          email: spec.email,
          password: spec.password,
          displayName: spec.displayName,
          emailVerified: true,
        });
        uid = created.uid;
      } else {
        throw err;
      }
    }
  }
  await auth.setCustomUserClaims(uid, { role: spec.role });
  return uid;
}

async function runSeed(): Promise<void> {
  initFirebase();
  const db = admin.firestore();
  const now = new Date();
  const nowTs = Timestamp.fromDate(now);

  // 0. Đọc và xác thực bắt buộc đúng 4 Gmail thật từ server/.env
  const officerPassword = process.env.SEED_OFFICER_PASSWORD;
  const customerPassword = process.env.SEED_CUSTOMER_PASSWORD;
  if (!officerPassword || !customerPassword) {
    throw new Error("Cấu hình SEED_OFFICER_PASSWORD và SEED_CUSTOMER_PASSWORD trước khi seed.");
  }
  const officerEmail = resolveRequiredEnvEmail("SEED_OFFICER_EMAIL");
  const member1Email = resolveRequiredEnvEmail("SEED_MEMBER_1_EMAIL");
  const member2Email = resolveRequiredEnvEmail("SEED_MEMBER_2_EMAIL");
  const member3Email = resolveRequiredEnvEmail("SEED_MEMBER_3_EMAIL");

  const uniqueEmails = new Set([officerEmail, member1Email, member2Email, member3Email]);
  if (uniqueEmails.size !== 4) {
    throw new Error(
      "4 biến SEED_OFFICER_EMAIL, SEED_MEMBER_1_EMAIL, SEED_MEMBER_2_EMAIL, SEED_MEMBER_3_EMAIL bắt buộc phải là 4 địa chỉ Gmail khác nhau."
    );
  }

  // 1. Dọn sạch toàn bộ tài khoản ảo @novapay.vn và UID mẫu cũ trên Firebase Auth & Firestore
  const purgeSummary = await purgeLegacyNovapayAccounts(db);
  console.log(
    `[NovaPay Seed] Đã dọn sạch tài khoản ảo @novapay.vn / mẫu cũ: ${purgeSummary.deletedAuthCount} Auth users, ${purgeSummary.deletedFirestoreUsersCount} Firestore users.`
  );

  // 2. Tạo/cập nhật đúng 4 tài khoản thật trên Firebase Authentication
  const officerUid = await upsertAuthUser({
    defaultUid: "uid_officer_novapay_01",
    email: officerEmail,
    password: officerPassword,
    displayName: "Trần Minh Quân",
    role: "OFFICER",
  });

  interface TeamMemberSpec {
    defaultUid: string;
    uid?: string;
    fullName: string;
    email: string;
    password: string;
    ekycStatus: "VERIFIED" | "PENDING";
    phone: string;
    nationalId: string;
    dob: string;
    address: string;
    checkingAccountId: string;
    checkingNumber: string;
    checkingBalance: number;
    savingAccountId: string;
    savingNumber: string;
    savingBalance: number;
    savingTermMonths: number;
    savingRateId: string;
    mortgageAccountId: string;
    mortgageNumber: string;
    mortgageLoanAmount: number;
    mortgageOutstanding: number;
    mortgageTermMonths: number;
    mortgageFrequency: "MONTHLY" | "BIWEEKLY";
    mortgageInstallment: number;
    ledgerPrefix: string;
  }

  const teamMembers: TeamMemberSpec[] = [
    {
      defaultUid: "uid_member_nhan_01",
      fullName: "Nguyễn Phan Nhân",
      email: member1Email,
      password: customerPassword,
      ekycStatus: "VERIFIED",
      phone: "0902000001",
      nationalId: "079204000001",
      dob: "2004-06-15",
      address: "19 Nguyễn Hữu Thọ, Tân Phong, Quận 7, TP.HCM",
      checkingAccountId: "acc_member_nhan_checking",
      checkingNumber: "1001000001",
      checkingBalance: 50_000_000,
      savingAccountId: "acc_member_nhan_saving",
      savingNumber: "2001000001",
      savingBalance: 100_000_000,
      savingTermMonths: 12,
      savingRateId: "rate_12m",
      mortgageAccountId: "acc_member_nhan_mortgage",
      mortgageNumber: "3001000001",
      mortgageLoanAmount: 500_000_000,
      mortgageOutstanding: 350_000_000,
      mortgageTermMonths: 120,
      mortgageFrequency: "MONTHLY",
      mortgageInstallment: 6_200_000,
      ledgerPrefix: "nhan",
    },
    {
      defaultUid: "uid_member_dat_02",
      fullName: "Nguyễn Thành Đạt",
      email: member2Email,
      password: customerPassword,
      ekycStatus: "VERIFIED",
      phone: "0902000002",
      nationalId: "079204000002",
      dob: "2004-08-20",
      address: "25 Nguyễn Thị Thập, Tân Hưng, Quận 7, TP.HCM",
      checkingAccountId: "acc_member_dat_checking",
      checkingNumber: "1001000002",
      checkingBalance: 50_000_000,
      savingAccountId: "acc_member_dat_saving",
      savingNumber: "2001000002",
      savingBalance: 80_000_000,
      savingTermMonths: 6,
      savingRateId: "rate_6m",
      mortgageAccountId: "acc_member_dat_mortgage",
      mortgageNumber: "3001000002",
      mortgageLoanAmount: 300_000_000,
      mortgageOutstanding: 240_000_000,
      mortgageTermMonths: 60,
      mortgageFrequency: "BIWEEKLY",
      mortgageInstallment: 3_500_000,
      ledgerPrefix: "dat",
    },
    {
      defaultUid: "uid_member_duy_03",
      fullName: "Nguyễn Văn Duy",
      email: member3Email,
      password: customerPassword,
      ekycStatus: "PENDING",
      phone: "0902000003",
      nationalId: "079204000003",
      dob: "2004-07-18",
      address: "120 Lê Văn Lương, Tân Kiểng, Quận 7, TP.HCM",
      checkingAccountId: "acc_member_duy_checking",
      checkingNumber: "1001000003",
      checkingBalance: 50_000_000,
      savingAccountId: "acc_member_duy_saving",
      savingNumber: "2001000003",
      savingBalance: 120_000_000,
      savingTermMonths: 12,
      savingRateId: "rate_12m",
      mortgageAccountId: "acc_member_duy_mortgage",
      mortgageNumber: "3001000003",
      mortgageLoanAmount: 450_000_000,
      mortgageOutstanding: 300_000_000,
      mortgageTermMonths: 120,
      mortgageFrequency: "MONTHLY",
      mortgageInstallment: 5_500_000,
      ledgerPrefix: "duy",
    },
  ];

  for (const member of teamMembers) {
    member.uid = await upsertAuthUser({
      defaultUid: member.defaultUid,
      email: member.email,
      password: member.password,
      displayName: member.fullName,
      role: "CUSTOMER",
    });
  }

  // Bảo toàn ảnh eKYC thật (> 500 ký tự Base64) nếu thành viên đã chụp ảnh mặt thật trước đó
  const existingRealEkycUids = new Set<string>();
  for (const member of teamMembers) {
    const memberUid = member.uid as string;
    const snap = await db.collection("ekyc_images").doc(memberUid).get();
    const img = snap.exists ? String(snap.data()?.imageBase64 ?? "") : "";
    if (img.length > 500) {
      existingRealEkycUids.add(memberUid);
    }
    // Dọn sạch danh bạ thụ hưởng cũ trước khi nạp lại đúng 2 thành viên còn lại + VCB
    await deleteSubcollection(db, `users/${memberUid}`, "beneficiaries");
  }

  const batch = db.batch();

  // 3. Seed users/{uid} cho đúng 1 OFFICER + 3 CUSTOMER
  batch.set(
    db.collection("users").doc(officerUid),
    {
      role: "OFFICER",
      fullName: "Trần Minh Quân",
      email: officerEmail,
      phone: "0901000001",
      nationalId: "079090000001",
      dob: "1990-05-12",
      address: "19 Nguyễn Hữu Thọ, Tân Phong, Quận 7, TP.HCM",
      avatarUrl: "",
      status: "ACTIVE",
      ekyc: {
        status: "VERIFIED",
        verifiedBy: "SYSTEM",
        verifiedAt: nowTs,
      },
      createdBy: "SYSTEM",
      createdAt: nowTs,
      updatedAt: nowTs,
    },
    { merge: true }
  );

  for (const member of teamMembers) {
    const memberUid = member.uid as string;
    const isVerified = member.ekycStatus === "VERIFIED";

    batch.set(
      db.collection("users").doc(memberUid),
      {
        role: "CUSTOMER",
        fullName: member.fullName,
        email: member.email,
        phone: member.phone,
        nationalId: member.nationalId,
        dob: member.dob,
        address: member.address,
        avatarUrl: "",
        status: "ACTIVE",
        ekyc: {
          status: member.ekycStatus,
          verifiedBy: isVerified ? officerUid : null,
          verifiedAt: isVerified ? nowTs : null,
        },
        createdBy: officerUid,
        createdAt: nowTs,
        updatedAt: nowTs,
      },
      { merge: true }
    );

    // Danh bạ thụ hưởng: lưu sẵn 2 thành viên còn lại (1001000001..1001000003) + 1 tài khoản VCB
    const peers = teamMembers.filter((other) => other.defaultUid !== member.defaultUid);
    peers.forEach((peer, idx) => {
      batch.set(
        db
          .collection("users")
          .doc(memberUid)
          .collection("beneficiaries")
          .doc(`ben_team_0${idx + 1}`),
        {
          name: peer.fullName,
          accountNumber: peer.checkingNumber,
          bankCode: "NOVAPAY",
          alias: peer.fullName,
        },
        { merge: true }
      );
    });
    batch.set(
      db.collection("users").doc(memberUid).collection("beneficiaries").doc("ben_vcb_01"),
      {
        name: "Trần Văn Bình",
        accountNumber: "0071000889911",
        bankCode: "VCB",
        alias: "Anh Bình VCB",
      },
      { merge: true }
    );
  }

  // 4. Seed ekyc_images/{uid} (bảo toàn ảnh thật nếu đã chụp, tạo placeholder cho hồ sơ chưa chụp)
  for (const member of teamMembers) {
    const memberUid = member.uid as string;
    if (!existingRealEkycUids.has(memberUid)) {
      batch.set(
        db.collection("ekyc_images").doc(memberUid),
        {
          imageBase64: SAMPLE_EKYC_JPEG_BASE64,
          capturedAt: nowTs,
          capturedBy: memberUid,
        },
        { merge: true }
      );
    }
  }

  // 5. Seed interest_rates/{rateId}
  const rateSpecs = [
    { id: "rate_0m", termMonths: 0, annualRate: 0.5 },
    { id: "rate_1m", termMonths: 1, annualRate: 3.5 },
    { id: "rate_3m", termMonths: 3, annualRate: 4.2 },
    { id: "rate_6m", termMonths: 6, annualRate: 5.2 },
    { id: "rate_12m", termMonths: 12, annualRate: 6.0 },
    { id: "rate_24m", termMonths: 24, annualRate: 6.5 },
  ];
  for (const rate of rateSpecs) {
    batch.set(
      db.collection("interest_rates").doc(rate.id),
      {
        termMonths: rate.termMonths,
        annualRate: rate.annualRate,
        effectiveFrom: nowTs,
        updatedBy: officerUid,
        updatedAt: nowTs,
      },
      { merge: true }
    );
  }

  // 6. Seed accounts (CHECKING 50M + SAVING + MORTGAGE) cho 3 thành viên nhóm
  const openedAt = Timestamp.fromDate(new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000));
  const maturityDate = Timestamp.fromDate(new Date(now.getTime() + 275 * 24 * 60 * 60 * 1000));
  const nextDueDate = Timestamp.fromDate(new Date(now.getTime() + 15 * 24 * 60 * 60 * 1000));

  for (const member of teamMembers) {
    const memberUid = member.uid as string;

    batch.set(
      db.collection("accounts").doc(member.checkingAccountId),
      {
        ownerUid: memberUid,
        type: "CHECKING",
        accountNumber: member.checkingNumber,
        status: "ACTIVE",
        balance: member.checkingBalance,
        currency: "VND",
        perTxnLimit: 50_000_000,
        dailyLimit: 200_000_000,
        saving: null,
        mortgage: null,
        createdAt: openedAt,
      },
      { merge: true }
    );

    batch.set(
      db.collection("accounts").doc(member.savingAccountId),
      {
        ownerUid: memberUid,
        type: "SAVING",
        accountNumber: member.savingNumber,
        status: "ACTIVE",
        balance: member.savingBalance,
        currency: "VND",
        perTxnLimit: 0,
        dailyLimit: 0,
        saving: {
          termMonths: member.savingTermMonths,
          principal: member.savingBalance,
          interestRateId: member.savingRateId,
          openedAt,
          maturityDate,
        },
        mortgage: null,
        createdAt: openedAt,
      },
      { merge: true }
    );

    batch.set(
      db.collection("accounts").doc(member.mortgageAccountId),
      {
        ownerUid: memberUid,
        type: "MORTGAGE",
        accountNumber: member.mortgageNumber,
        status: "ACTIVE",
        balance: member.mortgageOutstanding,
        currency: "VND",
        perTxnLimit: 0,
        dailyLimit: 0,
        saving: null,
        mortgage: {
          loanAmount: member.mortgageLoanAmount,
          outstandingBalance: member.mortgageOutstanding,
          termMonths: member.mortgageTermMonths,
          annualRate: 8.5,
          paymentFrequency: member.mortgageFrequency,
          installmentAmount: member.mortgageInstallment,
          nextDueDate,
        },
        createdAt: openedAt,
      },
      { merge: true }
    );
  }

  // 7. Seed bút toán sổ cái & giao dịch tháng hiện tại cho 3 thành viên (biểu đồ Thu/Chi & Lịch sử)
  const startOfMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 2, 0, 0));
  const dayOffsetMs = (days: number) =>
    Timestamp.fromDate(
      new Date(Math.min(now.getTime() - 60_000, startOfMonth.getTime() + days * 3_600_000))
    );

  for (const member of teamMembers) {
    const memberUid = member.uid as string;
    const memberLedger = [
      {
        id: `led_member_${member.ledgerPrefix}_01`,
        txId: `tx_member_${member.ledgerPrefix}_01`,
        direction: "IN",
        amount: 52_000_000,
        balanceAfter: 52_000_000,
        description: "Nạp vốn khởi tạo tài khoản NovaPay",
        createdAt: dayOffsetMs(5),
        type: "DEPOSIT",
      },
      {
        id: `led_member_${member.ledgerPrefix}_02`,
        txId: `tx_member_${member.ledgerPrefix}_02`,
        direction: "OUT",
        amount: 2_000_000,
        balanceAfter: member.checkingBalance,
        description: "Thanh toán dịch vụ tiện ích trực tuyến",
        createdAt: dayOffsetMs(14),
        type: "SERVICE_PAYMENT",
      },
    ];

    for (const entry of memberLedger) {
      batch.set(
        db.collection("accounts").doc(member.checkingAccountId).collection("ledger").doc(entry.id),
        {
          txId: entry.txId,
          direction: entry.direction,
          amount: entry.amount,
          balanceAfter: entry.balanceAfter,
          description: entry.description,
          createdAt: entry.createdAt,
        },
        { merge: true }
      );

      batch.set(
        db.collection("transactions").doc(entry.txId),
        {
          type: entry.type,
          fromAccountId: member.checkingAccountId,
          fromAccountNumber: member.checkingNumber,
          toAccountId: null,
          amount: entry.amount,
          fee: 0,
          note: entry.description,
          status: "SUCCESS",
          requiresBiometric: false,
          biometricPassed: false,
          otpVerified: true,
          faceChecked: false,
          meta: {},
          initiatedBy: memberUid,
          createdAt: entry.createdAt,
        },
        { merge: true }
      );
    }
  }

  // 8. Seed banks/{bankCode}
  const banks = [
    { code: "VCB", name: "Vietcombank", napasCode: "970436" },
    { code: "BIDV", name: "BIDV", napasCode: "970418" },
    { code: "TCB", name: "Techcombank", napasCode: "970407" },
    { code: "MB", name: "MB Bank", napasCode: "970422" },
    { code: "ACB", name: "ACB", napasCode: "970416" },
    { code: "VPB", name: "VPBank", napasCode: "970432" },
  ];
  for (const bank of banks) {
    batch.set(
      db.collection("banks").doc(bank.code),
      {
        name: bank.name,
        logoUrl: "",
        napasCode: bank.napasCode,
      },
      { merge: true }
    );
  }

  // 9. Seed 10 chi nhánh & ATM NovaBank tại TP.HCM
  const branches = [
    {
      id: "br_tdtu_q7",
      name: "NovaBank PGD Nguyễn Hữu Thọ — Quận 7",
      address: "19 Nguyễn Hữu Thọ, Tân Phong, Quận 7, TP.HCM",
      lat: 10.7326,
      lng: 106.6998,
      phone: "02837755001",
      openHours: "08:00 - 17:00",
      type: "BRANCH",
    },
    {
      id: "atm_lotte_q7",
      name: "NovaBank ATM Lotte Mart Quận 7",
      address: "469 Nguyễn Hữu Thọ, Tân Hưng, Quận 7, TP.HCM",
      lat: 10.7408,
      lng: 106.7019,
      phone: "19001234",
      openHours: "24/7",
      type: "ATM",
    },
    {
      id: "br_pmh_q7",
      name: "NovaBank Chi nhánh Phú Mỹ Hưng",
      address: "101 Tôn Dật Tiên, Tân Phú, Quận 7, TP.HCM",
      lat: 10.7285,
      lng: 106.7185,
      phone: "02837755002",
      openHours: "08:00 - 17:00",
      type: "BRANCH",
    },
    {
      id: "atm_crescent_q7",
      name: "NovaBank ATM Crescent Mall",
      address: "101 Tôn Dật Tiên, Phú Mỹ Hưng, Quận 7, TP.HCM",
      lat: 10.7294,
      lng: 106.7181,
      phone: "19001234",
      openHours: "24/7",
      type: "ATM",
    },
    {
      id: "br_ntt_q7",
      name: "NovaBank PGD Nguyễn Thị Thập",
      address: "280 Nguyễn Thị Thập, Tân Quy, Quận 7, TP.HCM",
      lat: 10.7392,
      lng: 106.7102,
      phone: "02837755003",
      openHours: "08:00 - 17:00",
      type: "BRANCH",
    },
    {
      id: "br_q4_khanhhoi",
      name: "NovaBank PGD Khánh Hội Quận 4",
      address: "180 Khánh Hội, Phường 6, Quận 4, TP.HCM",
      lat: 10.7586,
      lng: 106.7005,
      phone: "02837755004",
      openHours: "08:00 - 17:00",
      type: "BRANCH",
    },
    {
      id: "br_q1_benthanh",
      name: "NovaBank Hội sở Trung tâm Quận 1",
      address: "72 Lê Thánh Tôn, Bến Nghé, Quận 1, TP.HCM",
      lat: 10.7777,
      lng: 106.7019,
      phone: "02837755005",
      openHours: "08:00 - 17:30",
      type: "BRANCH",
    },
    {
      id: "atm_nguyenhue_q1",
      name: "NovaBank ATM Phố đi bộ Nguyễn Huệ",
      address: "68 Nguyễn Huệ, Bến Nghé, Quận 1, TP.HCM",
      lat: 10.7745,
      lng: 106.7037,
      phone: "19001234",
      openHours: "24/7",
      type: "ATM",
    },
    {
      id: "br_q3_cmt8",
      name: "NovaBank PGD Cách Mạng Tháng 8",
      address: "225 Cách Mạng Tháng 8, Phường 4, Quận 3, TP.HCM",
      lat: 10.7785,
      lng: 106.6838,
      phone: "02837755006",
      openHours: "08:00 - 17:00",
      type: "BRANCH",
    },
    {
      id: "br_binhthanh_lm81",
      name: "NovaBank PGD Landmark Bình Thạnh",
      address: "720A Điện Biên Phủ, Phường 22, Bình Thạnh, TP.HCM",
      lat: 10.795,
      lng: 106.7218,
      phone: "02837755007",
      openHours: "08:00 - 17:00",
      type: "BRANCH",
    },
  ];
  for (const br of branches) {
    batch.set(
      db.collection("branches").doc(br.id),
      {
        name: br.name,
        address: br.address,
        location: new GeoPoint(br.lat, br.lng),
        phone: br.phone,
        openHours: br.openHours,
        type: br.type,
      },
      { merge: true }
    );
  }

  // 10. Seed utility_bills/{billId} gắn trực tiếp với UID & tên của 3 thành viên nhóm
  const billDue = Timestamp.fromDate(new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000));
  const [member1, member2, member3] = teamMembers;
  const bills = [
    {
      id: "bill_elec_01",
      type: "ELECTRIC",
      providerName: "EVN TP.HCM",
      customerCode: "PE0100001234",
      customerName: member1.fullName,
      ownerUid: member1.uid as string,
      period: "Tháng hiện tại",
      amount: 850_000,
      status: "UNPAID",
    },
    {
      id: "bill_elec_high",
      type: "ELECTRIC",
      providerName: "EVN TP.HCM",
      customerCode: "PE0100009999",
      customerName: member2.fullName,
      ownerUid: member2.uid as string,
      period: "Tháng hiện tại",
      amount: 6_200_000,
      status: "UNPAID",
    },
    {
      id: "bill_water_01",
      type: "WATER",
      providerName: "SAWACO Nhà Bè",
      customerCode: "NU0700005678",
      customerName: member1.fullName,
      ownerUid: member1.uid as string,
      period: "Tháng hiện tại",
      amount: 240_000,
      status: "UNPAID",
    },
    {
      id: "bill_water_paid",
      type: "WATER",
      providerName: "SAWACO Nhà Bè",
      customerCode: "NU0700008888",
      customerName: member3.fullName,
      ownerUid: member3.uid as string,
      period: "Tháng trước",
      amount: 195_000,
      status: "PAID",
    },
  ];
  for (const bill of bills) {
    batch.set(
      db.collection("utility_bills").doc(bill.id),
      {
        type: bill.type,
        providerName: bill.providerName,
        customerCode: bill.customerCode,
        customerName: bill.customerName,
        ownerUid: bill.ownerUid,
        period: bill.period,
        amount: bill.amount,
        dueDate: billDue,
        status: bill.status,
      },
      { merge: true }
    );
  }

  // 11. Seed service_catalog/{itemId} (4 categories)
  const catalogItems = [
    {
      id: "svc_flight_sgn_han",
      category: "FLIGHT",
      title: "Vé máy bay TP.HCM (SGN) → Hà Nội (HAN)",
      price: 1_850_000,
      details: "Vietnam Airlines — Phổ thông linh hoạt, 23kg hành lý ký gửi",
      imageUrl: "",
    },
    {
      id: "svc_flight_sgn_dad",
      category: "FLIGHT",
      title: "Vé máy bay TP.HCM (SGN) → Đà Nẵng (DAD)",
      price: 1_150_000,
      details: "Vietjet Air — Bay thẳng 1h20p",
      imageUrl: "",
    },
    {
      id: "svc_movie_cgv_01",
      category: "MOVIE",
      title: "Vé xem phim CGV IMAX (2D/3D)",
      price: 150_000,
      details: "Áp dụng tại CGV Crescent Mall Quận 7",
      imageUrl: "",
    },
    {
      id: "svc_movie_combo",
      category: "MOVIE",
      title: "Combo Bắp Nước Đôi Lotte Cinema",
      price: 110_000,
      details: "1 Bắp lớn + 2 Nước ngọt tại Lotte Mart Q7",
      imageUrl: "",
    },
    {
      id: "svc_hotel_dalat",
      category: "HOTEL",
      title: "Khách sạn Dalat Heritage 4* (1 đêm)",
      price: 2_200_000,
      details: "Phòng Deluxe view thung lũng, bao gồm buffet sáng",
      imageUrl: "",
    },
    {
      id: "svc_hotel_phuquoc",
      category: "HOTEL",
      title: "Resort Phú Quốc Sunset 5* (1 đêm)",
      price: 5_800_000,
      details: "Biệt thự hướng biển riêng tư, bao gồm đưa đón sân bay & buffet sáng",
      imageUrl: "",
    },
    {
      id: "svc_product_airpods",
      category: "PRODUCT",
      title: "Tai nghe không dây NovaAudio Pro",
      price: 3_490_000,
      details: "Chống ồn chủ động ANC, bảo hành chính hãng 12 tháng",
      imageUrl: "",
    },
    {
      id: "svc_product_watch",
      category: "PRODUCT",
      title: "Đồng hồ thông minh NovaWatch Ultra",
      price: 6_500_000,
      details: "Titanium GPS, thanh toán chạm NFC",
      imageUrl: "",
    },
  ];
  for (const item of catalogItems) {
    batch.set(
      db.collection("service_catalog").doc(item.id),
      {
        category: item.category,
        title: item.title,
        price: item.price,
        details: item.details,
        imageUrl: item.imageUrl,
      },
      { merge: true }
    );
  }

  await batch.commit();
  console.log("[NovaPay Seed] Đã khởi tạo sạch đúng 4 tài khoản Gmail thật (1 OFFICER + 3 CUSTOMER).");
  console.log(`  [OFFICER] Trần Minh Quân | UID: ${officerUid} | Source: SEED_OFFICER_EMAIL`);
  for (const member of teamMembers) {
    console.log(
      `  [CUSTOMER - ${member.ekycStatus}] ${member.fullName} | UID: ${member.uid} | Checking: ${member.checkingNumber} (${member.checkingBalance.toLocaleString("vi-VN")} ₫)`
    );
  }
}

runSeed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("[NovaPay Seed] Lỗi khởi tạo dữ liệu:", err);
    process.exit(1);
  });
