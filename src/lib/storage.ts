import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const EXTENSION_BY_MIME: Record<string, string> = {
  "application/pdf": ".pdf",
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

export function getUploadDir(): string {
  const configured = process.env.UPLOAD_STORAGE_DIR || "./uploads";
  return path.resolve(process.cwd(), configured);
}

export function getMaxUploadBytes(): number {
  const mb = Number(process.env.MAX_UPLOAD_SIZE_MB || "5");
  return (Number.isFinite(mb) && mb > 0 ? mb : 5) * 1024 * 1024;
}

export async function savePrivateDocumentFile(file: File): Promise<{
  storageKey: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
}> {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error("Unsupported file type. Only PDF, JPG, PNG, and WEBP are allowed.");
  }

  const maxBytes = getMaxUploadBytes();
  if (file.size <= 0 || file.size > maxBytes) {
    throw new Error(`File size must be between 1 byte and ${Math.round(maxBytes / 1024 / 1024)} MB.`);
  }

  const uploadDir = getUploadDir();
  await fs.mkdir(uploadDir, { recursive: true });

  const ext = EXTENSION_BY_MIME[file.type] || ".bin";
  const storageKey = `${crypto.randomUUID()}${ext}`;
  const destination = path.join(uploadDir, storageKey);

  const arrayBuffer = await file.arrayBuffer();
  await fs.writeFile(destination, Buffer.from(arrayBuffer));

  const safeOriginalName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 100);

  return {
    storageKey,
    fileName: safeOriginalName || `document${ext}`,
    mimeType: file.type,
    fileSize: file.size,
  };
}

export async function readPrivateDocumentFile(storageKey: string): Promise<Buffer> {
  // Prevent path traversal
  const cleanKey = path.basename(storageKey);
  if (cleanKey !== storageKey || cleanKey.includes("..")) {
    throw new Error("Invalid document storage key.");
  }
  const fullPath = path.join(getUploadDir(), cleanKey);
  return fs.readFile(fullPath);
}
