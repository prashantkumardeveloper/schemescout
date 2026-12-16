import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { sendNotificationEmail } from "@/lib/email";
import { dispatchBackgroundJob } from "@/lib/queue";
import { evaluateHouseholdForScheme } from "./engine";
import type { HouseholdInput, SchemeEligibilityRules, SchemeInput } from "./types";

function toHouseholdInput(household: {
  id: string;
  householdName: string;
  state: string;
  district: string;
  annualIncomeNumeric: number | null;
  areaType: HouseholdInput["areaType"];
  socialCategory: string;
  isBpl: boolean;
  members: HouseholdInput["members"];
  documents: HouseholdInput["documents"];
}): HouseholdInput {
  return {
    id: household.id,
    householdName: household.householdName,
    state: household.state,
    district: household.district,
    annualIncomeNumeric: household.annualIncomeNumeric,
    areaType: household.areaType,
    socialCategory: household.socialCategory,
    isBpl: household.isBpl,
    members: household.members,
    documents: household.documents,
  };
}

function toSchemeInput(scheme: {
  id: string;
  slug: string;
  name: string;
  nameHi: string;
  level: SchemeInput["level"];
  applicableState: string | null;
  version: number;
  eligibilityRules: Prisma.JsonValue;
  requiredDocuments: SchemeInput["requiredDocuments"];
}): SchemeInput {
  return {
    id: scheme.id,
    slug: scheme.slug,
    name: scheme.name,
    nameHi: scheme.nameHi,
    level: scheme.level,
    applicableState: scheme.applicableState,
    version: scheme.version,
    eligibilityRules: (scheme.eligibilityRules ?? {}) as SchemeEligibilityRules,
    requiredDocuments: scheme.requiredDocuments,
  };
}

export async function evaluateAndPersistHousehold(householdId: string) {
  const [household, schemes] = await Promise.all([
    prisma.household.findUnique({
      where: { id: householdId },
      include: {
        members: true,
        documents: { select: { category: true, status: true } },
      },
    }),
    prisma.scheme.findMany({
      where: { publicationStatus: "PUBLISHED" },
    }),
  ]);

  if (!household) return [];

  const hInput = toHouseholdInput(household);
  const results = schemes.map((scheme) =>
    evaluateHouseholdForScheme(hInput, toSchemeInput(scheme))
  );

  for (const res of results) {
    await prisma.eligibilityEvaluation.upsert({
      where: {
        householdId_schemeId: {
          householdId: household.id,
          schemeId: res.schemeId,
        },
      },
      update: {
        schemeVersion: res.schemeVersion,
        status: res.status,
        matchedMemberNames: res.matchedMemberNames,
        missingDocuments: res.missingDocuments,
        explanationEn: res.explanationEn,
        explanationHi: res.explanationHi,
        criteriaBreakdown: res.criteriaBreakdown as unknown as Prisma.InputJsonValue,
        evaluatedAt: new Date(),
      },
      create: {
        householdId: household.id,
        schemeId: res.schemeId,
        schemeVersion: res.schemeVersion,
        status: res.status,
        matchedMemberNames: res.matchedMemberNames,
        missingDocuments: res.missingDocuments,
        explanationEn: res.explanationEn,
        explanationHi: res.explanationHi,
        criteriaBreakdown: res.criteriaBreakdown as unknown as Prisma.InputJsonValue,
      },
    });
  }

  return results;
}

export async function triggerHouseholdReevaluation(householdId: string) {
  return dispatchBackgroundJob(
    { type: "REEVALUATE_HOUSEHOLD", householdId },
    async () => {
      await evaluateAndPersistHousehold(householdId);
    }
  );
}

/**
 * Re-evaluates all households when an Admin publishes or updates a scheme's rules,
 * generating in-app (and queued email) notifications for newly eligible households.
 */
export async function triggerSchemeReevaluation(schemeId: string) {
  return dispatchBackgroundJob(
    { type: "REEVALUATE_SCHEME", schemeId },
    async () => {
      const scheme = await prisma.scheme.findUnique({ where: { id: schemeId } });
      if (!scheme || scheme.publicationStatus !== "PUBLISHED") return;

      const households = await prisma.household.findMany({
        include: {
          owner: { select: { id: true, email: true, name: true } },
          members: true,
          documents: { select: { category: true, status: true } },
        },
      });

      const sInput = toSchemeInput(scheme);

      for (const household of households) {
        const previous = await prisma.eligibilityEvaluation.findUnique({
          where: {
            householdId_schemeId: { householdId: household.id, schemeId: scheme.id },
          },
        });

        const next = evaluateHouseholdForScheme(toHouseholdInput(household), sInput);

        await prisma.eligibilityEvaluation.upsert({
          where: {
            householdId_schemeId: { householdId: household.id, schemeId: scheme.id },
          },
          update: {
            schemeVersion: next.schemeVersion,
            status: next.status,
            matchedMemberNames: next.matchedMemberNames,
            missingDocuments: next.missingDocuments,
            explanationEn: next.explanationEn,
            explanationHi: next.explanationHi,
            criteriaBreakdown: next.criteriaBreakdown as unknown as Prisma.InputJsonValue,
            evaluatedAt: new Date(),
          },
          create: {
            householdId: household.id,
            schemeId: scheme.id,
            schemeVersion: next.schemeVersion,
            status: next.status,
            matchedMemberNames: next.matchedMemberNames,
            missingDocuments: next.missingDocuments,
            explanationEn: next.explanationEn,
            explanationHi: next.explanationHi,
            criteriaBreakdown: next.criteriaBreakdown as unknown as Prisma.InputJsonValue,
          },
        });

        const becameEligible =
          (next.status === "ELIGIBLE" || next.status === "POTENTIALLY_ELIGIBLE_MISSING_DOCS") &&
          (!previous || previous.status === "NOT_ELIGIBLE");

        if (becameEligible) {
          await prisma.notification.create({
            data: {
              userId: household.ownerId,
              householdId: household.id,
              type: "NEWLY_ELIGIBLE",
              title: `New Scheme Match: ${scheme.name}`,
              titleHi: `नई योजना पात्रता: ${scheme.nameHi}`,
              message: `${household.householdName} is now ${
                next.status === "ELIGIBLE" ? "eligible" : "potentially eligible"
              } under rule v${scheme.version}.`,
              messageHi: `नियम v${scheme.version} के तहत ${household.householdName} अब ${
                next.status === "ELIGIBLE" ? "पात्र" : "संभावित रूप से पात्र"
              } है।`,
              actionUrl: `/schemes/${scheme.slug}`,
            },
          });

          await sendNotificationEmail({
            to: household.owner.email,
            subject: `SchemeScout: New Scheme Match for ${household.householdName}`,
            text: `Hello ${household.owner.name},\n\nFollowing a verified rule update (v${scheme.version}), your household "${household.householdName}" matches "${scheme.name}".\n\nSummary: ${next.explanationEn}`,
          });
        }
      }
    }
  );
}
