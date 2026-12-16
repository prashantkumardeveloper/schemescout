import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { authorizeHouseholdAccess, requireAuth } from "@/lib/auth";
import { askSchemeScoutAssistant } from "@/lib/ai/assistant";
import { checkRateLimit } from "@/lib/rate-limit";
import { handleApiError } from "@/lib/api-helpers";

const assistantInputSchema = z.object({
  message: z.string().trim().min(2).max(1500),
  language: z.enum(["en", "hi"]).default("en"),
  schemeId: z.string().optional().nullable(),
  householdId: z.string().optional().nullable(),
});

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const limit = checkRateLimit(`ai:${user.userId}`, 20, 60_000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Assistant rate limit exceeded. Please pause briefly." },
        { status: 429 }
      );
    }

    const parsed = assistantInputSchema.parse(await request.json());

    let schemeContext = null;
    if (parsed.schemeId) {
      const scheme = await prisma.scheme.findUnique({ where: { id: parsed.schemeId } });
      if (scheme) {
        schemeContext = {
          name: scheme.name,
          nameHi: scheme.nameHi,
          department: scheme.department,
          benefits: scheme.benefits,
          benefitsHi: scheme.benefitsHi,
          eligibilitySummary: scheme.eligibilitySummary,
          eligibilitySummaryHi: scheme.eligibilitySummaryHi,
          requiredDocuments: scheme.requiredDocuments,
          sourceUrl: scheme.sourceUrl,
        };
      }
    }

    let eligibilityContext = null;
    if (parsed.schemeId && parsed.householdId) {
      await authorizeHouseholdAccess(parsed.householdId, user);
      const evaluation = await prisma.eligibilityEvaluation.findUnique({
        where: {
          householdId_schemeId: {
            householdId: parsed.householdId,
            schemeId: parsed.schemeId,
          },
        },
      });
      if (evaluation) {
        eligibilityContext = {
          status: evaluation.status,
          explanationEn: evaluation.explanationEn,
          explanationHi: evaluation.explanationHi,
          missingDocuments: evaluation.missingDocuments,
        };
      }
    }

    const response = await askSchemeScoutAssistant({
      message: parsed.message,
      language: parsed.language,
      schemeContext,
      eligibilityContext,
    });

    return NextResponse.json(response);
  } catch (err) {
    return handleApiError(err);
  }
}
