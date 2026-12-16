import type {
  AreaType,
  DocumentCategory,
  DocumentStatus,
  EligibilityStatus,
  Gender,
  SchemeLevel,
} from "@prisma/client";

export interface MemberEligibilityCriteria {
  minAge?: number;
  maxAge?: number;
  genders?: Gender[];
  occupations?: string[];
  employmentStatuses?: string[];
  educations?: string[];
  requireDisability?: boolean;
  requireStudent?: boolean;
  requirePregnantOrLactating?: boolean;
  maritalStatuses?: string[];
  minEligibleMembers?: number;
}

export interface SchemeEligibilityRules {
  requireIncomeKnown?: boolean;
  maxAnnualIncome?: number;
  minAnnualIncome?: number;
  allowedStates?: string[];
  areaTypes?: AreaType[];
  socialCategories?: string[];
  requireBpl?: boolean;
  memberCriteria?: MemberEligibilityCriteria;
}

export interface HouseholdInput {
  id: string;
  householdName: string;
  state: string;
  district: string;
  annualIncomeNumeric: number | null;
  areaType: AreaType;
  socialCategory: string;
  isBpl: boolean;
  members: Array<{
    id: string;
    name: string;
    age: number;
    gender: Gender;
    occupation: string;
    education: string;
    employmentStatus: string;
    hasDisability: boolean;
    isStudent: boolean;
    isPregnantOrLactating: boolean;
    maritalStatus: string;
  }>;
  documents: Array<{
    category: DocumentCategory;
    status: DocumentStatus;
  }>;
}

export interface SchemeInput {
  id: string;
  slug: string;
  name: string;
  nameHi: string;
  level: SchemeLevel;
  applicableState: string | null;
  version: number;
  eligibilityRules: SchemeEligibilityRules;
  requiredDocuments: DocumentCategory[];
}

export interface CriterionCheckResult {
  key: string;
  labelEn: string;
  labelHi: string;
  passed: boolean | null; // null = unknown/missing input
  detailEn: string;
  detailHi: string;
}

export interface EligibilityResult {
  schemeId: string;
  schemeVersion: number;
  status: EligibilityStatus;
  matchedMemberNames: string[];
  missingDocuments: DocumentCategory[];
  explanationEn: string;
  explanationHi: string;
  criteriaBreakdown: CriterionCheckResult[];
}
