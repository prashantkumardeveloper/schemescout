import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { authorizeHouseholdAccess, requireAuth } from "@/lib/auth";
import { readPrivateDocumentFile } from "@/lib/storage";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp, handleApiError } from "@/lib/api-helpers";

/**
 * Private authenticated document download endpoint.
 * Never exposes uploaded identity documents publicly.
 */
export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth();
    const { id } = await context.params;

    const doc = await prisma.documentItem.findUnique({ where: { id } });
    if (!doc || !doc.storageKey) {
      return NextResponse.json({ error: "Document file not found" }, { status: 404 });
    }

    await authorizeHouseholdAccess(doc.householdId, user);

    const buffer = await readPrivateDocumentFile(doc.storageKey);

    await recordAuditLog({
      actor: user,
      action: "DOCUMENT_DOWNLOADED",
      entityType: "DocumentItem",
      entityId: doc.id,
      householdId: doc.householdId,
      ipAddress: getClientIp(request),
    });

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": doc.mimeType || "application/octet-stream",
        "Content-Disposition": `attachment; filename="${doc.fileName || "document"}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
