import type { DocumentCategory } from "@prisma/client";
import type {
  CriterionCheckResult,
  EligibilityResult,
  HouseholdInput,
  MemberEligibilityCriteria,
  SchemeEligibilityRules,
  SchemeInput,
} from "./types";

export const DOCUMENT_LABELS: Record<
  DocumentCategory,
  { en: string; hi: string; whereToObtainEn: string; whereToObtainHi: string }
> = {
  AADHAAR: {
    en: "Aadhaar Card",
    hi: "आधार कार्ड",
    whereToObtainEn: "Visit your nearest Aadhaar Seva Kendra or CSC center with proof of identity and address.",
    whereToObtainHi: "पहचान और पते के प्रमाण के साथ नजदीकी आधार सेवा केंद्र या सीएससी (CSC) केंद्र पर जाएं।",
  },
  PAN: {
    en: "PAN Card",
    hi: "पैन कार्ड",
    whereToObtainEn: "Apply online via Protean (NSDL) or UTIITSL portal, or through a local CSC operator.",
    whereToObtainHi: "प्रोटीन (NSDL) या UTIITSL पोर्टल से ऑनलाइन या नजदीकी CSC ऑपरेटर के माध्यम से आवेदन करें।",
  },
  RATION_CARD: {
    en: "Ration Card",
    hi: "राशन कार्ड",
    whereToObtainEn: "Apply at your State Food & Civil Supplies portal or Tehsil / Gram Panchayat office.",
    whereToObtainHi: "अपने राज्य के खाद्य एवं रसद पोर्टल या तहसील / ग्राम पंचायत कार्यालय में आवेदन करें।",
  },
  INCOME_CERTIFICATE: {
    en: "Income Certificate",
    hi: "आय प्रमाण पत्र",
    whereToObtainEn: "Apply through your State e-District portal, Tehsildar office, or local CSC center.",
    whereToObtainHi: "राज्य के ई-डिस्ट्रिक्ट (e-District) पोर्टल, तहसीलदार कार्यालय या नजदीकी CSC केंद्र से आवेदन करें।",
  },
  CASTE_CERTIFICATE: {
    en: "Caste Certificate",
    hi: "जाति प्रमाण पत्र",
    whereToObtainEn: "Apply via your State e-District / MeeSeva / CSC portal with supporting family records.",
    whereToObtainHi: "पारिवारिक दस्तावेजों के साथ राज्य के ई-डिस्ट्रिक्ट / मी-सेवा / CSC पोर्टल पर आवेदन करें।",
  },
  DOMICILE_CERTIFICATE: {
    en: "Domicile / Residence Certificate",
    hi: "निवास प्रमाण पत्र",
    whereToObtainEn: "Apply through State e-District portal or SDM/Tehsil office with address proof.",
    whereToObtainHi: "पते के प्रमाण के साथ ई-डिस्ट्रिक्ट पोर्टल या एसडीएम/तहसील कार्यालय में आवेदन करें।",
  },
  BANK_PASSBOOK: {
    en: "Bank Passbook / DBT Account",
    hi: "बैंक पासबुक / डीबीटी खाता",
    whereToObtainEn: "Visit your bank branch or India Post Payments Bank to open an Aadhaar-seeded DBT account.",
    whereToObtainHi: "आधार से जुड़े डीबीटी (DBT) खाते के लिए अपनी बैंक शाखा या इंडिया पोस्ट पेमेंट्स बैंक जाएं।",
  },
  EDUCATIONAL_CERTIFICATES: {
    en: "Educational Certificates / Marksheets",
    hi: "शैक्षिक प्रमाण पत्र / अंकपत्र",
    whereToObtainEn: "Collect bonafide certificate or previous marksheet from your school, college, or DigiLocker.",
    whereToObtainHi: "अपने स्कूल, कॉलेज या डिजिलॉकर (DigiLocker) से बोनाफाइड प्रमाण पत्र या अंकपत्र प्राप्त करें।",
  },
  DISABILITY_CERTIFICATE: {
    en: "UDID / Disability Certificate",
    hi: "यूडीआईडी / दिव्यांगता प्रमाण पत्र",
    whereToObtainEn: "Apply on Swavlamban (swavlambancard.gov.in) and complete medical board assessment at district hospital.",
    whereToObtainHi: "स्वावलंबन पोर्टल (swavlambancard.gov.in) पर आवेदन करें और जिला अस्पताल में मेडिकल बोर्ड जांच कराएं।",
  },
  OTHER: {
    en: "Supporting / Category Document",
    hi: "अन्य सहायक प्रमाण पत्र",
    whereToObtainEn: "Check scheme guidelines (land record, BPL card, or maternal card) at your local Panchayat/CSC.",
    whereToObtainHi: "योजना के अनुसार भूमि अभिलेख, बीपीएल कार्ड या मातृत्व कार्ड स्थानीय पंचायत/CSC से प्राप्त करें।",
  },
};

function normalizeText(value: string): string {
  return value.trim().toLowerCase();
}

function formatInr(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

function memberMatchesCriteria(
  member: HouseholdInput["members"][number],
  criteria: MemberEligibilityCriteria
): boolean {
  if (criteria.minAge !== undefined && member.age < criteria.minAge) return false;
  if (criteria.maxAge !== undefined && member.age > criteria.maxAge) return false;
  if (criteria.genders && criteria.genders.length > 0 && !criteria.genders.includes(member.gender)) {
    return false;
  }
  if (criteria.occupations && criteria.occupations.length > 0) {
    const memberOcc = normalizeText(member.occupation);
    const matchesOcc = criteria.occupations.some((occ) => {
      const target = normalizeText(occ);
      return memberOcc === target || memberOcc.includes(target) || target.includes(memberOcc);
    });
    if (!matchesOcc) return false;
  }
  if (criteria.employmentStatuses && criteria.employmentStatuses.length > 0) {
    const memberEmp = normalizeText(member.employmentStatus);
    const matchesEmp = criteria.employmentStatuses.some((s) => normalizeText(s) === memberEmp);
    if (!matchesEmp) return false;
  }
  if (criteria.educations && criteria.educations.length > 0) {
    const memberEdu = normalizeText(member.education);
    const matchesEdu = criteria.educations.some((e) => {
      const target = normalizeText(e);
      return memberEdu === target || memberEdu.includes(target);
    });
    if (!matchesEdu) return false;
  }
  if (criteria.requireDisability && !member.hasDisability) return false;
  if (criteria.requireStudent && !member.isStudent) return false;
  if (criteria.requirePregnantOrLactating && !member.isPregnantOrLactating) return false;
  if (criteria.maritalStatuses && criteria.maritalStatuses.length > 0) {
    const memberMarital = normalizeText(member.maritalStatus);
    const matchesMarital = criteria.maritalStatuses.some((m) => normalizeText(m) === memberMarital);
    if (!matchesMarital) return false;
  }
  return true;
}

/**
 * Deterministic eligibility evaluator.
 * Never uses an LLM; produces reproducible results and bilingual explanations.
 */
export function evaluateHouseholdForScheme(
  household: HouseholdInput,
  scheme: SchemeInput
): EligibilityResult {
  const rules: SchemeEligibilityRules = scheme.eligibilityRules ?? {};
  const breakdown: CriterionCheckResult[] = [];
  let hardFailed = false;
  let incomeUnknown = false;

  // 1. State / Level check
  const allowedStates =
    rules.allowedStates && rules.allowedStates.length > 0
      ? rules.allowedStates
      : scheme.level === "STATE" && scheme.applicableState
      ? [scheme.applicableState]
      : ["ALL"];

  const isAllStates = allowedStates.some((s) => normalizeText(s) === "all");
  const stateMatched =
    isAllStates || allowedStates.some((s) => normalizeText(s) === normalizeText(household.state));

  breakdown.push({
    key: "state",
    labelEn: "State Applicability",
    labelHi: "राज्य पात्रता",
    passed: stateMatched,
    detailEn: stateMatched
      ? isAllStates
        ? `Available across India (including ${household.state}).`
        : `Applicable in ${household.state}.`
      : `Restricted to ${allowedStates.join(", ")}, whereas your household is in ${household.state}.`,
    detailHi: stateMatched
      ? isAllStates
        ? `पूरे भारत में लागू (${household.state} सहित)।`
        : `${household.state} राज्य में लागू।`
      : `यह योजना केवल ${allowedStates.join(", ")} के लिए है, जबकि आपका परिवार ${household.state} में है।`,
  });
  if (!stateMatched) hardFailed = true;

  // 2. Area type check (Rural / Urban)
  if (rules.areaTypes && rules.areaTypes.length > 0) {
    const areaMatched = rules.areaTypes.includes(household.areaType);
    breakdown.push({
      key: "areaType",
      labelEn: "Area Classification",
      labelHi: "क्षेत्र श्रेणी",
      passed: areaMatched,
      detailEn: areaMatched
        ? `Your ${household.areaType.toLowerCase()} household classification qualifies.`
        : `Only for ${rules.areaTypes.join(" / ")} households (yours is ${household.areaType}).`,
      detailHi: areaMatched
        ? `आपकी ${household.areaType === "RURAL" ? "ग्रामीण" : "शहरी"} श्रेणी पात्र है।`
        : `केवल ${rules.areaTypes.join(" / ")} परिवारों के लिए (आपका क्षेत्र ${household.areaType === "RURAL" ? "ग्रामीण" : "शहरी"} है)।`,
    });
    if (!areaMatched) hardFailed = true;
  }

  // 3. Social Category check
  if (rules.socialCategories && rules.socialCategories.length > 0) {
    const catMatched = rules.socialCategories.some(
      (c) => normalizeText(c) === normalizeText(household.socialCategory)
    );
    breakdown.push({
      key: "socialCategory",
      labelEn: "Social Category",
      labelHi: "सामाजिक वर्ग",
      passed: catMatched,
      detailEn: catMatched
        ? `Category ${household.socialCategory} matches scheme criteria.`
        : `Requires category ${rules.socialCategories.join(" / ")} (recorded: ${household.socialCategory}).`,
      detailHi: catMatched
        ? `${household.socialCategory} वर्ग योजना की शर्तों के अनुसार है।`
        : `इसके लिए ${rules.socialCategories.join(" / ")} वर्ग आवश्यक है (वर्तमान: ${household.socialCategory})।`,
    });
    if (!catMatched) hardFailed = true;
  }

  // 4. BPL check
  if (rules.requireBpl) {
    const bplPassed = household.isBpl;
    breakdown.push({
      key: "bpl",
      labelEn: "BPL Status",
      labelHi: "बीपीएल (BPL) स्थिति",
      passed: bplPassed,
      detailEn: bplPassed
        ? "Household is registered under BPL."
        : "Scheme requires Below Poverty Line (BPL) household status.",
      detailHi: bplPassed
        ? "परिवार बीपीएल श्रेणी में पंजीकृत है।"
        : "इस योजना के लिए बीपीएल (गरीबी रेखा से नीचे) श्रेणी आवश्यक है।",
    });
    if (!bplPassed) hardFailed = true;
  }

  // 5. Income limits check
  if (
    rules.maxAnnualIncome !== undefined ||
    rules.minAnnualIncome !== undefined ||
    rules.requireIncomeKnown
  ) {
    const income = household.annualIncomeNumeric;
    if (income === null || income === undefined) {
      incomeUnknown = true;
      breakdown.push({
        key: "income",
        labelEn: "Annual Household Income",
        labelHi: "वार्षिक पारिवारिक आय",
        passed: null,
        detailEn:
          "Annual household income is not recorded. Update your household income to confirm eligibility.",
        detailHi:
          "वार्षिक पारिवारिक आय दर्ज नहीं है। पात्रता की पुष्टि के लिए कृपया परिवार की आय अपडेट करें।",
      });
    } else {
      const belowMax = rules.maxAnnualIncome === undefined || income <= rules.maxAnnualIncome;
      const aboveMin = rules.minAnnualIncome === undefined || income >= rules.minAnnualIncome;
      const incomePassed = belowMax && aboveMin;
      breakdown.push({
        key: "income",
        labelEn: "Annual Household Income",
        labelHi: "वार्षिक पारिवारिक आय",
        passed: incomePassed,
        detailEn: incomePassed
          ? `Household income (${formatInr(income)}) is within the scheme limit${
              rules.maxAnnualIncome !== undefined ? ` (up to ${formatInr(rules.maxAnnualIncome)})` : ""
            }.`
          : !belowMax && rules.maxAnnualIncome !== undefined
          ? `Household income (${formatInr(income)}) exceeds the maximum limit of ${formatInr(rules.maxAnnualIncome)}.`
          : `Household income (${formatInr(income)}) is below the minimum threshold of ${formatInr(rules.minAnnualIncome ?? 0)}.`,
        detailHi: incomePassed
          ? `परिवार की आय (${formatInr(income)}) निर्धारित सीमा${
              rules.maxAnnualIncome !== undefined ? ` (${formatInr(rules.maxAnnualIncome)} तक)` : ""
            } के भीतर है।`
          : !belowMax && rules.maxAnnualIncome !== undefined
          ? `परिवार की आय (${formatInr(income)}) अधिकतम सीमा ${formatInr(rules.maxAnnualIncome)} से अधिक है।`
          : `परिवार की आय (${formatInr(income)}) न्यूनतम सीमा ${formatInr(rules.minAnnualIncome ?? 0)} से कम है।`,
      });
      if (!incomePassed) hardFailed = true;
    }
  }

  // 6. Household Member Criteria
  let matchedMemberNames: string[] = [];
  if (rules.memberCriteria) {
    const minRequired = rules.memberCriteria.minEligibleMembers ?? 1;
    const matchedMembers = household.members.filter((m) =>
      memberMatchesCriteria(m, rules.memberCriteria!)
    );
    matchedMemberNames = matchedMembers.map((m) => m.name);
    const membersPassed = matchedMembers.length >= minRequired;

    breakdown.push({
      key: "members",
      labelEn: "Household Member Criteria",
      labelHi: "परिवार के सदस्य की पात्रता",
      passed: membersPassed,
      detailEn: membersPassed
        ? `Matched ${matchedMembers.length} member(s): ${matchedMemberNames.join(", ")}.`
        : household.members.length === 0
        ? "No household members have been added to evaluate member-specific criteria."
        : `No household member meets all required demographic/occupation criteria (minimum ${minRequired} required).`,
      detailHi: membersPassed
        ? `${matchedMembers.length} पात्र सदस्य मिले: ${matchedMemberNames.join(", ")}।`
        : household.members.length === 0
        ? "सदस्य-आधारित पात्रता जांचने के लिए अभी कोई पारिवारिक सदस्य नहीं जोड़ा गया है।"
        : `कोई भी सदस्य इस योजना की सभी शर्तें पूरी नहीं करता (कम से कम ${minRequired} सदस्य आवश्यक)।`,
    });
    if (!membersPassed) hardFailed = true;
  }

  // 7. Required Documents Check
  const availableCategories = new Set(
    household.documents.filter((d) => d.status === "AVAILABLE").map((d) => d.category)
  );
  const missingDocuments = scheme.requiredDocuments.filter(
    (doc) => !availableCategories.has(doc)
  );

  breakdown.push({
    key: "documents",
    labelEn: "Required Documents",
    labelHi: "आवश्यक दस्तावेज़",
    passed: missingDocuments.length === 0,
    detailEn:
      missingDocuments.length === 0
        ? "All required documents are marked available."
        : `Missing ${missingDocuments.length} document(s): ${missingDocuments
            .map((d) => DOCUMENT_LABELS[d].en)
            .join(", ")}.`,
    detailHi:
      missingDocuments.length === 0
        ? "सभी आवश्यक दस्तावेज़ उपलब्ध हैं।"
        : `${missingDocuments.length} आवश्यक दस्तावेज़ उपलब्ध नहीं हैं: ${missingDocuments
            .map((d) => DOCUMENT_LABELS[d].hi)
            .join(", ")}।`,
  });

  // 8. Final deterministic status & explanation
  if (hardFailed) {
    const failedReasonsEn = breakdown
      .filter((c) => c.key !== "documents" && c.passed === false)
      .map((c) => c.detailEn)
      .join(" ");
    const failedReasonsHi = breakdown
      .filter((c) => c.key !== "documents" && c.passed === false)
      .map((c) => c.detailHi)
      .join(" ");

    return {
      schemeId: scheme.id,
      schemeVersion: scheme.version,
      status: "NOT_ELIGIBLE",
      matchedMemberNames,
      missingDocuments,
      explanationEn: `Not eligible for ${scheme.name}: ${failedReasonsEn}`,
      explanationHi: `${scheme.nameHi} के लिए पात्र नहीं: ${failedReasonsHi}`,
      criteriaBreakdown: breakdown,
    };
  }

  if (incomeUnknown || missingDocuments.length > 0) {
    const partsEn: string[] = [];
    const partsHi: string[] = [];

    const passedSummaryEn = breakdown
      .filter((c) => c.key !== "documents" && c.passed === true)
      .map((c) => c.detailEn)
      .join(" ");
    const passedSummaryHi = breakdown
      .filter((c) => c.key !== "documents" && c.passed === true)
      .map((c) => c.detailHi)
      .join(" ");

    partsEn.push(
      `You may qualify for ${scheme.name}${passedSummaryEn ? ` (${passedSummaryEn})` : ""}.`
    );
    partsHi.push(
      `आप ${scheme.nameHi} के लिए पात्र हो सकते हैं${passedSummaryHi ? ` (${passedSummaryHi})` : ""}।`
    );

    if (incomeUnknown) {
      partsEn.push("However, your annual household income is missing and must be confirmed.");
      partsHi.push("हालांकि, आपकी वार्षिक पारिवारिक आय दर्ज नहीं है और इसकी पुष्टि आवश्यक है।");
    }

    if (missingDocuments.length > 0) {
      const missingEn = missingDocuments.map((d) => DOCUMENT_LABELS[d].en).join(", ");
      const missingHi = missingDocuments.map((d) => DOCUMENT_LABELS[d].hi).join(", ");
      partsEn.push(`However, the following required document(s) are missing: ${missingEn}.`);
      partsHi.push(`हालांकि, निम्नलिखित आवश्यक दस्तावेज़ उपलब्ध नहीं हैं: ${missingHi}।`);
    }

    return {
      schemeId: scheme.id,
      schemeVersion: scheme.version,
      status: "POTENTIALLY_ELIGIBLE_MISSING_DOCS",
      matchedMemberNames,
      missingDocuments,
      explanationEn: partsEn.join(" "),
      explanationHi: partsHi.join(" "),
      criteriaBreakdown: breakdown,
    };
  }

  const positiveSummaryEn = breakdown
    .filter((c) => c.passed === true && c.key !== "documents")
    .map((c) => c.detailEn)
    .join(" ");
  const positiveSummaryHi = breakdown
    .filter((c) => c.passed === true && c.key !== "documents")
    .map((c) => c.detailHi)
    .join(" ");

  return {
    schemeId: scheme.id,
    schemeVersion: scheme.version,
    status: "ELIGIBLE",
    matchedMemberNames,
    missingDocuments: [],
    explanationEn: `Eligible for ${scheme.name}. ${positiveSummaryEn} All required documents are available.`,
    explanationHi: `${scheme.nameHi} के लिए पात्र। ${positiveSummaryHi} सभी आवश्यक दस्तावेज़ उपलब्ध हैं।`,
    criteriaBreakdown: breakdown,
  };
}
