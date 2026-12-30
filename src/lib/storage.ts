import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { get as getBlob, put as putBlob } from "@vercel/blob";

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

function isVercelBlobConfigured(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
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

  const ext = EXTENSION_BY_MIME[file.type] || ".bin";
  const fileId = `${crypto.randomUUID()}${ext}`;
  const safeOriginalName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 100);

  if (isVercelBlobConfigured()) {
    const blobPathname = `documents/${fileId}`;
    const uploaded = await putBlob(blobPathname, file, {
      access: "private",
      addRandomSuffix: false,
      contentType: file.type,
    });
    return {
      storageKey: uploaded.pathname,
      fileName: safeOriginalName || `document${ext}`,
      mimeType: file.type,
      fileSize: file.size,
    };
  }

  const uploadDir = getUploadDir();
  await fs.mkdir(uploadDir, { recursive: true });

  const destination = path.join(uploadDir, fileId);
  const arrayBuffer = await file.arrayBuffer();
  await fs.writeFile(destination, Buffer.from(arrayBuffer));

  return {
    storageKey: fileId,
    fileName: safeOriginalName || `document${ext}`,
    mimeType: file.type,
    fileSize: file.size,
  };
}

export async function readPrivateDocumentFile(storageKey: string): Promise<Buffer> {
  if (storageKey.includes("..")) {
    throw new Error("Invalid document storage key.");
  }

  if (isVercelBlobConfigured() && storageKey.startsWith("documents/")) {
    const result = await getBlob(storageKey, {
      access: "private",
      useCache: false,
    });
    if (!result || result.statusCode !== 200 || !result.stream) {
      throw new Error("Private document blob not found.");
    }
    const arrayBuffer = await new Response(result.stream).arrayBuffer();
    return Buffer.from(arrayBuffer);
  }

  // Prevent path traversal for local filesystem fallback
  const cleanKey = path.basename(storageKey);
  if (cleanKey !== storageKey) {
    throw new Error("Invalid document storage key.");
  }
  const fullPath = path.join(getUploadDir(), cleanKey);
  return fs.readFile(fullPath);
}
