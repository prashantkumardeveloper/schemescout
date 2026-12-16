import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { authorizeHouseholdAccess, requireAuth } from "@/lib/auth";
import { documentMetaSchema } from "@/lib/validation";
import { savePrivateDocumentFile } from "@/lib/storage";
import { triggerHouseholdReevaluation } from "@/lib/eligibility/service";
import { recordAuditLog } from "@/lib/audit";
import { checkRateLimit } from "@/lib/rate-limit";
import { getClientIp, handleApiError } from "@/lib/api-helpers";

export async function GET(request: Request) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(request.url);
    const householdId = searchParams.get("householdId");

    if (householdId) {
      await authorizeHouseholdAccess(householdId, user);
    }

    const householdFilter =
      householdId !== null
        ? { householdId }
        : user.role === "ADMIN"
        ? {}
        : user.role === "OPERATOR"
        ? { household: { OR: [{ assignedOperatorId: user.userId }, { ownerId: user.userId }] } }
        : { household: { ownerId: user.userId } };

    const documents = await prisma.documentItem.findMany({
      where: householdFilter,
      select: {
        id: true,
        householdId: true,
        memberId: true,
        category: true,
        title: true,
        status: true,
        fileName: true,
        mimeType: true,
        fileSize: true,
        notes: true,
        updatedAt: true,
        household: { select: { id: true, householdName: true } },
      },
      orderBy: { updatedAt: "desc" },
    });

    return NextResponse.json({ documents });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const limit = checkRateLimit(`upload:${user.userId}`, 25, 60_000);
    if (!limit.allowed) {
      return NextResponse.json({ error: "Upload rate limit exceeded." }, { status: 429 });
    }

    const contentType = request.headers.get("content-type") || "";
    let metaInput: Record<string, unknown>;
    let uploadedMeta: {
      storageKey: string;
      fileName: string;
      mimeType: string;
      fileSize: number;
    } | null = null;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file");
      metaInput = {
        householdId: formData.get("householdId"),
        memberId: formData.get("memberId") || null,
        category: formData.get("category"),
        title: formData.get("title"),
        status: formData.get("status") || "AVAILABLE",
        notes: formData.get("notes") || null,
      };
      if (file instanceof File && file.size > 0) {
        uploadedMeta = await savePrivateDocumentFile(file);
        metaInput.status = "AVAILABLE";
      }
    } else {
      metaInput = await request.json();
    }

    const parsed = documentMetaSchema.parse(metaInput);
    await authorizeHouseholdAccess(parsed.householdId, user);

    const doc = await prisma.documentItem.create({
      data: {
        householdId: parsed.householdId,
        memberId: parsed.memberId ?? null,
        category: parsed.category,
        title: parsed.title,
        status: parsed.status,
        notes: parsed.notes ?? null,
        fileName: uploadedMeta?.fileName ?? null,
        mimeType: uploadedMeta?.mimeType ?? null,
        fileSize: uploadedMeta?.fileSize ?? null,
        storageKey: uploadedMeta?.storageKey ?? null,
      },
      select: {
        id: true,
        householdId: true,
        category: true,
        title: true,
        status: true,
        fileName: true,
        mimeType: true,
        fileSize: true,
        notes: true,
        updatedAt: true,
      },
    });

    await triggerHouseholdReevaluation(parsed.householdId);

    await recordAuditLog({
      actor: user,
      action: "DOCUMENT_ADDED",
      entityType: "DocumentItem",
      entityId: doc.id,
      householdId: parsed.householdId,
      metadata: { category: doc.category, status: doc.status, hasFile: Boolean(uploadedMeta) },
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ document: doc }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
