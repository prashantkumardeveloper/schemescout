import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { getSessionUser, requireAuth } from "@/lib/auth";
import { schemeWriteSchema } from "@/lib/validation";
import { triggerSchemeReevaluation } from "@/lib/eligibility/service";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp, handleApiError } from "@/lib/api-helpers";

function toSlug(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 70) +
    "-" +
    Math.random().toString(36).slice(2, 6)
  );
}

export async function GET(request: Request) {
  try {
    const user = await getSessionUser();
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim();
    const level = searchParams.get("level");
    const state = searchParams.get("state");
    const category = searchParams.get("category");
    const includeAll = searchParams.get("all") === "true" && user?.role === "ADMIN";

    const schemes = await prisma.scheme.findMany({
      where: {
        ...(includeAll ? {} : { publicationStatus: "PUBLISHED" }),
        ...(level === "CENTRAL" || level === "STATE" ? { level } : {}),
        ...(state ? { applicableState: state } : {}),
        ...(category ? { categoryTag: category } : {}),
        ...(q
          ? {
              OR: [
                { name: { contains: q, mode: "insensitive" } },
                { nameHi: { contains: q, mode: "insensitive" } },
                { description: { contains: q, mode: "insensitive" } },
                { department: { contains: q, mode: "insensitive" } },
                { categoryTag: { contains: q, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include: {
        ruleVersions: { orderBy: { version: "desc" }, take: 5 },
      },
      orderBy: [{ verificationStatus: "asc" }, { updatedAt: "desc" }],
    });

    return NextResponse.json({ schemes });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth(["ADMIN"]);
    const parsed = schemeWriteSchema.parse(await request.json());

    const slug = parsed.slug || toSlug(parsed.name);
    const isPublishing = parsed.publicationStatus === "PUBLISHED";

    const scheme = await prisma.scheme.create({
      data: {
        slug,
        name: parsed.name,
        nameHi: parsed.nameHi,
        description: parsed.description,
        descriptionHi: parsed.descriptionHi,
        department: parsed.department,
        departmentHi: parsed.departmentHi,
        level: parsed.level,
        applicableState: parsed.applicableState || null,
        categoryTag: parsed.categoryTag,
        benefits: parsed.benefits,
        benefitsHi: parsed.benefitsHi,
        eligibilitySummary: parsed.eligibilitySummary,
        eligibilitySummaryHi: parsed.eligibilitySummaryHi,
        eligibilityRules: parsed.eligibilityRules as Prisma.InputJsonValue,
        requiredDocuments: parsed.requiredDocuments,
        applicationDeadline: parsed.applicationDeadline ? new Date(parsed.applicationDeadline) : null,
        officialApplicationUrl: parsed.officialApplicationUrl,
        sourceUrl: parsed.sourceUrl,
        lastVerifiedDate: parsed.verificationStatus === "VERIFIED" ? new Date() : null,
        version: 1,
        publicationStatus: parsed.publicationStatus,
        verificationStatus: parsed.verificationStatus,
        createdById: user.userId,
        approvedById: isPublishing ? user.userId : null,
        publishedAt: isPublishing ? new Date() : null,
      },
    });

    await prisma.schemeRuleVersion.create({
      data: {
        schemeId: scheme.id,
        version: 1,
        eligibilityRules: parsed.eligibilityRules as Prisma.InputJsonValue,
        requiredDocuments: parsed.requiredDocuments,
        changeSummary: parsed.changeSummary || "Created scheme rule v1",
        publishedById: user.userId,
      },
    });

    if (isPublishing) {
      await triggerSchemeReevaluation(scheme.id);
    }

    await recordAuditLog({
      actor: user,
      action: "SCHEME_CREATED",
      entityType: "Scheme",
      entityId: scheme.id,
      metadata: { publicationStatus: scheme.publicationStatus, version: scheme.version },
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ scheme }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
