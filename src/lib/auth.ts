import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import type { UserRole } from "@prisma/client";
import { prisma } from "./db";

export const SESSION_COOKIE_NAME = "schemescout_session";

function getSecretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("AUTH_SECRET environment variable must be set (min 16 characters) in production.");
    }
    return new TextEncoder().encode("schemescout-dev-only-secret-change-in-production-2026");
  }
  return new TextEncoder().encode(secret);
}

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
  preferredLanguage: "en" | "hi";
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  const expiryHours = Number(process.env.AUTH_TOKEN_EXPIRY_HOURS || "24");
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${expiryHours}h`)
    .sign(getSecretKey());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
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

export async function setSessionCookie(payload: SessionPayload): Promise<void> {
  const token = await signSessionToken(payload);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * Number(process.env.AUTH_TOKEN_EXPIRY_HOURS || "24"),
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getSessionUser(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  const parsed = await verifySessionToken(token);
  if (!parsed) return null;

  // Verify user still exists in DB so deleted/revoked users cannot reuse cookies
  const dbUser = await prisma.user.findUnique({
    where: { id: parsed.userId },
    select: { id: true, email: true, name: true, role: true, preferredLanguage: true },
  });
  if (!dbUser) return null;
  return {
    userId: dbUser.id,
    email: dbUser.email,
    name: dbUser.name,
    role: dbUser.role,
    preferredLanguage: dbUser.preferredLanguage === "hi" ? "hi" : "en",
  };
}

export async function requireAuth(allowedRoles?: UserRole[]): Promise<SessionPayload> {
  const user = await getSessionUser();
  if (!user) {
    throw new AuthError("Authentication required", 401);
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    throw new AuthError("Forbidden: insufficient role permissions", 403);
  }
  return user;
}

export class AuthError extends Error {
  status: number;
  constructor(message: string, status = 401) {
    super(message);
    this.status = status;
  }
}

/**
 * Authorizes access to a specific household:
 * - ADMIN: all households
 * - OPERATOR: only households assigned to this operator (or owned by them)
 * - USER: only households owned by this user
 */
export async function authorizeHouseholdAccess(
  householdId: string,
  user: SessionPayload
) {
  const household = await prisma.household.findUnique({
    where: { id: householdId },
  });
  if (!household) {
    throw new AuthError("Household not found", 404);
  }
  if (user.role === "ADMIN") return household;
  if (user.role === "OPERATOR") {
    if (household.assignedOperatorId === user.userId || household.ownerId === user.userId) {
      return household;
    }
    throw new AuthError("Forbidden: household is not assigned to you", 403);
  }
  if (household.ownerId !== user.userId) {
    throw new AuthError("Forbidden: you do not own this household", 403);
  }
  return household;
}
