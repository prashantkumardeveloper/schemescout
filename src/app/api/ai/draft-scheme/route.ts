import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { generateSchemeDraftFromGuidelines } from "@/lib/ai/assistant";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp, handleApiError } from "@/lib/api-helpers";

const draftInputSchema = z.object({
  title: z.string().trim().min(3).max(160),
  guidelineText: z.string().trim().min(20).max(6000),
  sourceUrl: z.string().url(),
});

export async function POST(request: Request) {
  try {
    const user = await requireAuth(["ADMIN"]);
    const parsed = draftInputSchema.parse(await request.json());

    const draft = await generateSchemeDraftFromGuidelines(parsed);
    const slug =
      draft.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 60) +
      "-draft-" +
      Math.random().toString(36).slice(2, 6);

    // Always saves as PENDING_REVIEW so a human admin must approve before publication
    const scheme = await prisma.scheme.create({
      data: {
        slug,
        name: draft.name,
        nameHi: draft.nameHi,
        description: draft.description,
        descriptionHi: draft.descriptionHi,
        department: draft.department,
        departmentHi: draft.departmentHi,
        level: draft.level,
        applicableState: draft.applicableState,
        categoryTag: draft.categoryTag,
        benefits: draft.benefits,
        benefitsHi: draft.benefitsHi,
        eligibilitySummary: draft.eligibilitySummary,
        eligibilitySummaryHi: draft.eligibilitySummaryHi,
        eligibilityRules: draft.eligibilityRules as Prisma.InputJsonValue,
        requiredDocuments: draft.requiredDocuments,
        officialApplicationUrl: parsed.sourceUrl,
        sourceUrl: parsed.sourceUrl,
        version: 1,
        publicationStatus: "PENDING_REVIEW",
        verificationStatus: "DEMO_RECORD",
        aiGeneratedDraft: true,
        reviewNotes: draft.reviewNotes,
        createdById: user.userId,
      },
    });

    await recordAuditLog({
      actor: user,
      action: "AI_DRAFT_GENERATED",
      entityType: "Scheme",
      entityId: scheme.id,
      metadata: { sourceUrl: parsed.sourceUrl, publicationStatus: "PENDING_REVIEW" },
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ scheme, mode: draft.mode }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
