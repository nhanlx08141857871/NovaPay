import fs from "fs";
import path from "path";
import admin from "firebase-admin";
import { config, initFirebaseAdmin, isFirebaseReady } from "../src/config";

interface IndexField {
  fieldPath: string;
  order?: string;
  arrayConfig?: string;
}

interface IndexDefinition {
  collectionGroup: string;
  queryScope: string;
  fields: IndexField[];
}

interface IndexesFile {
  indexes?: IndexDefinition[];
}

interface FirestoreAdminIndex {
  name?: string;
  queryScope?: string;
  fields?: IndexField[];
  state?: string;
}

function getCollectionGroupFromName(name?: string): string {
  if (!name) {
    return "";
  }
  const marker = "/collectionGroups/";
  const idx = name.indexOf(marker);
  if (idx < 0) {
    return "";
  }
  const rest = name.slice(idx + marker.length);
  const slashIdx = rest.indexOf("/");
  return slashIdx >= 0 ? rest.slice(0, slashIdx) : rest;
}

function normalizeFields(fields?: IndexField[]): IndexField[] {
  return (fields || [])
    .filter((f) => f.fieldPath !== "__name__")
    .map((f) => ({
      fieldPath: f.fieldPath,
      ...(f.order ? { order: f.order } : {}),
      ...(f.arrayConfig ? { arrayConfig: f.arrayConfig } : {}),
    }));
}

function fieldsEqual(a?: IndexField[], b?: IndexField[]): boolean {
  const normA = normalizeFields(a);
  const normB = normalizeFields(b);
  if (normA.length !== normB.length) {
    return false;
  }
  return normA.every(
    (field, i) =>
      field.fieldPath === normB[i].fieldPath &&
      field.order === normB[i].order &&
      field.arrayConfig === normB[i].arrayConfig
  );
}

async function fetchJson<T>(url: string, token: string, init?: RequestInit): Promise<{ status: number; data: T }> {
  const response = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  });
  const text = await response.text();
  const data = (text ? JSON.parse(text) : {}) as T;
  return { status: response.status, data };
}

async function listIndexes(projectId: string, token: string): Promise<FirestoreAdminIndex[]> {
  const all: FirestoreAdminIndex[] = [];
  let pageToken = "";

  do {
    const query = pageToken ? `?pageToken=${encodeURIComponent(pageToken)}` : "";
    const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/collectionGroups/-/indexes${query}`;
    const { status, data } = await fetchJson<{ indexes?: FirestoreAdminIndex[]; nextPageToken?: string; error?: { message?: string } }>(
      url,
      token
    );
    if (status < 200 || status >= 300) {
      throw new Error(`Không thể đọc danh sách index (HTTP ${status}): ${data?.error?.message || "Unknown error"}`);
    }
    if (data.indexes) {
      all.push(...data.indexes);
    }
    pageToken = data.nextPageToken || "";
  } while (pageToken);

  return all;
}

async function deployFirestoreIndexes(): Promise<void> {
  initFirebaseAdmin();
  if (!isFirebaseReady()) {
    throw new Error("Firebase Admin chưa được cấu hình hợp lệ trong server/.env.");
  }

  const projectId = (process.env.FIREBASE_PROJECT_ID || config.firebaseProjectId || admin.app().options.projectId || "").trim();
  if (!projectId) {
    throw new Error("Không xác định được FIREBASE_PROJECT_ID.");
  }

  const credential = admin.app().options.credential;
  if (!credential) {
    throw new Error("Firebase Admin credential không khả dụng.");
  }
  const tokenResult = await credential.getAccessToken();
  const token = tokenResult.access_token;

  const indexesPath = path.resolve(__dirname, "../../firestore.indexes.json");
  const parsed = JSON.parse(fs.readFileSync(indexesPath, "utf8")) as IndexesFile;
  const targetIndexes = parsed.indexes || [];

  const existing = await listIndexes(projectId, token);

  for (const def of targetIndexes) {
    const matched = existing.find(
      (item) =>
        getCollectionGroupFromName(item.name) === def.collectionGroup &&
        (item.queryScope || "COLLECTION") === (def.queryScope || "COLLECTION") &&
        fieldsEqual(item.fields, def.fields)
    );

    if (matched) {
      console.log(
        `[NovaPay Indexes] Đã tồn tại: ${def.collectionGroup} (${def.fields.map((f) => `${f.fieldPath}:${f.order || f.arrayConfig}`).join(", ")}) -> state=${matched.state || "UNKNOWN"}`
      );
      continue;
    }

    const createUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/collectionGroups/${encodeURIComponent(
      def.collectionGroup
    )}/indexes`;
    const { status, data } = await fetchJson<{ name?: string; error?: { message?: string; status?: string } }>(
      createUrl,
      token,
      {
        method: "POST",
        body: JSON.stringify({
          queryScope: def.queryScope || "COLLECTION",
          fields: def.fields,
        }),
      }
    );

    if (status === 409) {
      console.log(`[NovaPay Indexes] Index đã tồn tại (409): ${def.collectionGroup}`);
      continue;
    }
    if (status === 403) {
      throw new Error(
        `Thiếu quyền IAM để tạo composite index trên ${projectId} (HTTP 403). ` +
          `Service Account cần role 'Cloud Datastore Index Admin' hoặc bạn có thể mở Firebase Console / chạy 'firebase deploy --only firestore:indexes' bằng tài khoản chủ project.`
      );
    }
    if (status < 200 || status >= 300) {
      throw new Error(
        `Lỗi tạo index cho ${def.collectionGroup} (HTTP ${status}): ${data?.error?.message || JSON.stringify(data)}`
      );
    }

    console.log(
      `[NovaPay Indexes] Đã gửi lệnh tạo index: ${def.collectionGroup} (${def.fields
        .map((f) => `${f.fieldPath}:${f.order || f.arrayConfig}`)
        .join(", ")}) -> op=${data.name || "submitted"}`
    );
  }

  // Chờ các index mới chuyển sang trạng thái READY (tối đa ~90 giây).
  const deadline = Date.now() + 90_000;
  while (Date.now() < deadline) {
    const current = await listIndexes(projectId, token);
    const pending = targetIndexes.filter((def) => {
      const match = current.find(
        (item) =>
          getCollectionGroupFromName(item.name) === def.collectionGroup &&
          (item.queryScope || "COLLECTION") === (def.queryScope || "COLLECTION") &&
          fieldsEqual(item.fields, def.fields)
      );
      return !match || match.state !== "READY";
    });

    if (pending.length === 0) {
      console.log(`[NovaPay Indexes] Toàn bộ ${targetIndexes.length} composite indexes đã ở trạng thái READY trên ${projectId}.`);
      return;
    }

    console.log(`[NovaPay Indexes] Đang chờ ${pending.length} index hoàn tất build (CREATING -> READY)...`);
    await new Promise((resolve) => setTimeout(resolve, 4000));
  }

  console.warn("[NovaPay Indexes] Hết thời gian chờ đồng bộ 90s; các index đang tạo sẽ tự chuyển READY trên Firebase Console.");
}

deployFirestoreIndexes()
  .then(() => process.exit(0))
  .catch((err) => {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[NovaPay Indexes] Lỗi deploy firestore.indexes.json:", message);
    process.exit(1);
  });
