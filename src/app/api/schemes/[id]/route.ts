import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { schemeWriteSchema } from "@/lib/validation";
import { triggerSchemeReevaluation } from "@/lib/eligibility/service";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp, handleApiError } from "@/lib/api-helpers";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth(["ADMIN"]);
    const { id } = await context.params;

    const existing = await prisma.scheme.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Scheme not found" }, { status: 404 });
    }

    const body = await request.json();
    const parsed = schemeWriteSchema.partial().parse(body);

    const rulesChanged =
      parsed.eligibilityRules !== undefined || parsed.requiredDocuments !== undefined;
    const nextVersion = rulesChanged ? existing.version + 1 : existing.version;
    const isPublishing = parsed.publicationStatus === "PUBLISHED";

    const updated = await prisma.scheme.update({
      where: { id },
      data: {
        ...(parsed.name !== undefined ? { name: parsed.name } : {}),
        ...(parsed.nameHi !== undefined ? { nameHi: parsed.nameHi } : {}),
        ...(parsed.description !== undefined ? { description: parsed.description } : {}),
        ...(parsed.descriptionHi !== undefined ? { descriptionHi: parsed.descriptionHi } : {}),
        ...(parsed.department !== undefined ? { department: parsed.department } : {}),
        ...(parsed.departmentHi !== undefined ? { departmentHi: parsed.departmentHi } : {}),
        ...(parsed.level !== undefined ? { level: parsed.level } : {}),
        ...(parsed.applicableState !== undefined ? { applicableState: parsed.applicableState } : {}),
        ...(parsed.categoryTag !== undefined ? { categoryTag: parsed.categoryTag } : {}),
        ...(parsed.benefits !== undefined ? { benefits: parsed.benefits } : {}),
        ...(parsed.benefitsHi !== undefined ? { benefitsHi: parsed.benefitsHi } : {}),
        ...(parsed.eligibilitySummary !== undefined
          ? { eligibilitySummary: parsed.eligibilitySummary }
          : {}),
        ...(parsed.eligibilitySummaryHi !== undefined
          ? { eligibilitySummaryHi: parsed.eligibilitySummaryHi }
          : {}),
        ...(parsed.eligibilityRules !== undefined
          ? { eligibilityRules: parsed.eligibilityRules as Prisma.InputJsonValue }
          : {}),
        ...(parsed.requiredDocuments !== undefined
          ? { requiredDocuments: parsed.requiredDocuments }
          : {}),
        ...(parsed.officialApplicationUrl !== undefined
          ? { officialApplicationUrl: parsed.officialApplicationUrl }
          : {}),
        ...(parsed.sourceUrl !== undefined ? { sourceUrl: parsed.sourceUrl } : {}),
        ...(parsed.verificationStatus !== undefined
          ? {
              verificationStatus: parsed.verificationStatus,
              lastVerifiedDate:
                parsed.verificationStatus === "VERIFIED" ? new Date() : existing.lastVerifiedDate,
            }
          : {}),
        ...(parsed.publicationStatus !== undefined
          ? {
              publicationStatus: parsed.publicationStatus,
              approvedById: isPublishing ? user.userId : existing.approvedById,
              publishedAt: isPublishing ? new Date() : existing.publishedAt,
            }
          : {}),
        version: nextVersion,
      },
    });

    if (rulesChanged || isPublishing) {
      await prisma.schemeRuleVersion.upsert({
        where: { schemeId_version: { schemeId: updated.id, version: updated.version } },
        update: {
          eligibilityRules: updated.eligibilityRules as Prisma.InputJsonValue,
          requiredDocuments: updated.requiredDocuments,
          changeSummary:
            parsed.changeSummary ||
            (isPublishing
              ? `Published scheme rules v${updated.version} by Admin`
              : `Updated rule definition to v${updated.version}`),
          publishedById: user.userId,
          publishedAt: new Date(),
        },
        create: {
          schemeId: updated.id,
          version: updated.version,
          eligibilityRules: updated.eligibilityRules as Prisma.InputJsonValue,
          requiredDocuments: updated.requiredDocuments,
          changeSummary:
            parsed.changeSummary ||
            (isPublishing
              ? `Published scheme rules v${updated.version} by Admin`
              : `Updated rule definition to v${updated.version}`),
          publishedById: user.userId,
        },
      });
    }

    if (updated.publicationStatus === "PUBLISHED") {
      await triggerSchemeReevaluation(updated.id);
    }

    await recordAuditLog({
      actor: user,
      action: isPublishing ? "SCHEME_PUBLISHED" : "SCHEME_UPDATED",
      entityType: "Scheme",
      entityId: updated.id,
      metadata: {
        version: updated.version,
        publicationStatus: updated.publicationStatus,
        verificationStatus: updated.verificationStatus,
      },
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ scheme: updated });
  } catch (err) {
    return handleApiError(err);
  }
}
