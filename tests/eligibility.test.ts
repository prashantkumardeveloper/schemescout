import { describe, expect, it } from "vitest";
import { evaluateHouseholdForScheme } from "@/lib/eligibility/engine";
import type { HouseholdInput, SchemeInput } from "@/lib/eligibility/types";

const baseHousehold: HouseholdInput = {
  id: "h1",
  householdName: "Test Household",
  state: "Bihar",
  district: "Nalanda",
  annualIncomeNumeric: 120000,
  areaType: "RURAL",
  socialCategory: "OBC",
  isBpl: true,
  members: [
    {
      id: "m1",
      name: "Ramesh",
      age: 40,
      gender: "MALE",
      occupation: "Farmer",
      education: "10th Pass",
      employmentStatus: "SELF_EMPLOYED",
      hasDisability: false,
      isStudent: false,
      isPregnantOrLactating: false,
      maritalStatus: "MARRIED",
    },
    {
      id: "m2",
      name: "Aarav",
      age: 16,
      gender: "MALE",
      occupation: "Student",
      education: "Class 10",
      employmentStatus: "STUDENT",
      hasDisability: false,
      isStudent: true,
      isPregnantOrLactating: false,
      maritalStatus: "SINGLE",
    },
  ],
  documents: [
    { category: "AADHAAR", status: "AVAILABLE" },
    { category: "BANK_PASSBOOK", status: "AVAILABLE" },
    { category: "INCOME_CERTIFICATE", status: "AVAILABLE" },
  ],
};

const baseScheme: SchemeInput = {
  id: "s1",
  slug: "test-scheme",
  name: "Test Farmer Welfare Scheme",
  nameHi: "परीक्षण किसान कल्याण योजना",
  level: "CENTRAL",
  applicableState: null,
  version: 1,
  eligibilityRules: {
    requireIncomeKnown: true,
    maxAnnualIncome: 200000,
    areaTypes: ["RURAL"],
    memberCriteria: { minAge: 18, occupations: ["Farmer"] },
  },
  requiredDocuments: ["AADHAAR", "BANK_PASSBOOK", "INCOME_CERTIFICATE"],
};

describe("Deterministic Eligibility Rules Engine", () => {
  it("returns ELIGIBLE when all criteria and documents are satisfied", () => {
    const result = evaluateHouseholdForScheme(baseHousehold, baseScheme);
    expect(result.status).toBe("ELIGIBLE");
    expect(result.matchedMemberNames).toEqual(["Ramesh"]);
    expect(result.missingDocuments).toEqual([]);
    expect(result.explanationEn).toContain("Eligible");
    expect(result.explanationHi).toContain("पात्र");
  });

  it("handles missing income information by returning POTENTIALLY_ELIGIBLE_MISSING_DOCS", () => {
    const householdMissingIncome: HouseholdInput = {
      ...baseHousehold,
      annualIncomeNumeric: null,
    };
    const result = evaluateHouseholdForScheme(householdMissingIncome, baseScheme);
    expect(result.status).toBe("POTENTIALLY_ELIGIBLE_MISSING_DOCS");
    expect(result.explanationEn.toLowerCase()).toContain("income is missing");
    expect(result.explanationHi).toContain("आय");
  });

  it("handles missing required documents accurately with explanation", () => {
    const householdMissingDocs: HouseholdInput = {
      ...baseHousehold,
      documents: [
        { category: "AADHAAR", status: "AVAILABLE" },
        { category: "BANK_PASSBOOK", status: "AVAILABLE" },
        { category: "INCOME_CERTIFICATE", status: "MISSING" },
      ],
    };
    const result = evaluateHouseholdForScheme(householdMissingDocs, baseScheme);
    expect(result.status).toBe("POTENTIALLY_ELIGIBLE_MISSING_DOCS");
    expect(result.missingDocuments).toEqual(["INCOME_CERTIFICATE"]);
    expect(result.explanationEn).toContain("Income Certificate");
    expect(result.explanationHi).toContain("आय प्रमाण पत्र");
  });

  it("enforces exact age boundaries (inclusive minAge and maxAge)", () => {
    const ageScheme: SchemeInput = {
      ...baseScheme,
      eligibilityRules: {
        memberCriteria: { minAge: 18, maxAge: 40 },
      },
      requiredDocuments: ["AADHAAR"],
    };

    // Ramesh is exactly 40 -> ELIGIBLE
    expect(evaluateHouseholdForScheme(baseHousehold, ageScheme).status).toBe("ELIGIBLE");

    // Change Ramesh to 41 and Aarav is 16 -> neither in [18, 40] -> NOT_ELIGIBLE
    const outOfBounds: HouseholdInput = {
      ...baseHousehold,
      members: [
        { ...baseHousehold.members[0], age: 41 },
        { ...baseHousehold.members[1], age: 17 },
      ],
    };
    expect(evaluateHouseholdForScheme(outOfBounds, ageScheme).status).toBe("NOT_ELIGIBLE");
  });

  it("enforces state restrictions case-insensitively", () => {
    const stateScheme: SchemeInput = {
      ...baseScheme,
      level: "STATE",
      applicableState: "Maharashtra",
      eligibilityRules: {
        allowedStates: ["Maharashtra"],
      },
      requiredDocuments: ["AADHAAR"],
    };

    expect(evaluateHouseholdForScheme(baseHousehold, stateScheme).status).toBe("NOT_ELIGIBLE");

    const mhHousehold: HouseholdInput = {
      ...baseHousehold,
      state: "maharashtra",
    };
    expect(evaluateHouseholdForScheme(mhHousehold, stateScheme).status).toBe("ELIGIBLE");
  });

  it("evaluates multiple household members and lists all matched members", () => {
    const multiMemberHousehold: HouseholdInput = {
      ...baseHousehold,
      members: [
        ...baseHousehold.members,
        {
          id: "m3",
          name: "Priya",
          age: 19,
          gender: "FEMALE",
          occupation: "Student",
          education: "B.Sc",
          employmentStatus: "STUDENT",
          hasDisability: false,
          isStudent: true,
          isPregnantOrLactating: false,
          maritalStatus: "SINGLE",
        },
      ],
    };

    const studentScheme: SchemeInput = {
      ...baseScheme,
      eligibilityRules: {
        memberCriteria: { minAge: 13, maxAge: 25, requireStudent: true },
      },
      requiredDocuments: ["AADHAAR"],
    };

    const result = evaluateHouseholdForScheme(multiMemberHousehold, studentScheme);
    expect(result.status).toBe("ELIGIBLE");
    expect(result.matchedMemberNames).toEqual(["Aarav", "Priya"]);
  });

  it("tracks updated scheme versions and re-evaluates rule changes deterministically", () => {
    const v1Result = evaluateHouseholdForScheme(baseHousehold, baseScheme);
    expect(v1Result.schemeVersion).toBe(1);
    expect(v1Result.status).toBe("ELIGIBLE");

    const v2Scheme: SchemeInput = {
      ...baseScheme,
      version: 2,
      eligibilityRules: {
        ...baseScheme.eligibilityRules,
        maxAnnualIncome: 100000, // tightened below household's 120,000
      },
    };
    const v2Result = evaluateHouseholdForScheme(baseHousehold, v2Scheme);
    expect(v2Result.schemeVersion).toBe(2);
    expect(v2Result.status).toBe("NOT_ELIGIBLE");
    expect(v2Result.explanationEn).toContain("exceeds the maximum limit");
  });

  it("handles areaType, BPL, socialCategory, and disability requirements", () => {
    const strictScheme: SchemeInput = {
      ...baseScheme,
      eligibilityRules: {
        areaTypes: ["RURAL"],
        requireBpl: true,
        socialCategories: ["SC"],
        memberCriteria: { requireDisability: true },
      },
      requiredDocuments: ["AADHAAR"],
    };

    // Fails SC and disability
    expect(evaluateHouseholdForScheme(baseHousehold, strictScheme).status).toBe("NOT_ELIGIBLE");

    const matchingHousehold: HouseholdInput = {
      ...baseHousehold,
      socialCategory: "SC",
      members: [{ ...baseHousehold.members[0], hasDisability: true }],
    };
    expect(evaluateHouseholdForScheme(matchingHousehold, strictScheme).status).toBe("ELIGIBLE");
  });
});
