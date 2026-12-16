import { jwtVerify } from "jose";
import type { UserRole } from "@prisma/client";

export const SESSION_COOKIE_NAME = "schemescout_session";

function getSecretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    return new TextEncoder().encode("schemescout-dev-only-secret-change-in-production-2026");
  }
  return new TextEncoder().encode(secret);
}

export interface EdgeSessionPayload {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
  preferredLanguage: "en" | "hi";
}

export async function verifySessionTokenEdge(
  token: string
): Promise<EdgeSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (
      typeof payload.userId !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.role !== "string"
    ) {
      return null;
    }
    return {
      userId: payload.userId,
      email: payload.email,
      name: typeof payload.name === "string" ? payload.name : "User",
      role: payload.role as UserRole,
      preferredLanguage: payload.preferredLanguage === "hi" ? "hi" : "en",
    };
  } catch {
    return null;
  }
}
