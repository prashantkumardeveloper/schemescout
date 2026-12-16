import type { Prisma } from "@prisma/client";
import { prisma } from "./db";
import type { SessionPayload } from "./auth";

export async function recordAuditLog(params: {
  actor?: SessionPayload | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  householdId?: string | null;
  metadata?: Prisma.InputJsonValue;
  ipAddress?: string | null;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: params.actor?.userId ?? null,
        actorEmail: params.actor?.email ?? null,
        actorRole: params.actor?.role ?? null,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId ?? null,
        householdId: params.householdId ?? null,
        metadata: params.metadata ?? undefined,
        ipAddress: params.ipAddress ?? null,
      },
    });
  } catch (err) {
    // Audit failure should never leak secrets or crash main request flow
    console.error("[AuditLog] Failed to record entry:", err instanceof Error ? err.message : "unknown");
  }
}
