import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().email("Valid email is required").toLowerCase(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(100),
  phone: z.string().trim().max(20).optional().or(z.literal("")),
  preferredLanguage: z.enum(["en", "hi"]).default("en"),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Valid email is required").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Valid email is required").toLowerCase(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(16, "Invalid reset token"),
  password: z.string().min(8, "Password must be at least 8 characters").max(100),
});

export const householdSchema = z.object({
  householdName: z.string().trim().min(2).max(120),
  state: z.string().trim().min(2).max(80),
  district: z.string().trim().min(2).max(80),
  pinCode: z.string().trim().regex(/^\d{6}$/, "PIN code must be 6 digits"),
  annualIncomeRange: z.string().trim().min(1).max(80),
  annualIncomeNumeric: z.number().int().min(0).max(100_000_000).nullable().optional(),
  areaType: z.enum(["RURAL", "URBAN"]),
  socialCategory: z.enum(["GENERAL", "OBC", "SC", "ST", "EWS"]).default("GENERAL"),
  isBpl: z.boolean().default(false),
  followUpStatus: z.string().trim().max(60).optional().nullable(),
  followUpNotes: z.string().trim().max(500).optional().nullable(),
});

export const memberSchema = z.object({
  name: z.string().trim().min(2).max(100),
  age: z.number().int().min(0).max(120),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]),
  occupation: z.string().trim().min(1).max(80),
  education: z.string().trim().min(1).max(80),
  employmentStatus: z.string().trim().min(1).max(60),
  annualIncome: z.number().int().min(0).max(50_000_000).nullable().optional(),
  hasDisability: z.boolean().default(false),
  isStudent: z.boolean().default(false),
  isPregnantOrLactating: z.boolean().default(false),
  maritalStatus: z.string().trim().min(1).max(40).default("MARRIED"),
  relationToHead: z.string().trim().min(1).max(40).default("MEMBER"),
  eligibilityNotes: z.string().trim().max(400).optional().nullable(),
});

export const documentMetaSchema = z.object({
  householdId: z.string().min(1),
  memberId: z.string().optional().nullable(),
  category: z.enum([
    "AADHAAR",
    "PAN",
    "RATION_CARD",
    "INCOME_CERTIFICATE",
    "CASTE_CERTIFICATE",
    "DOMICILE_CERTIFICATE",
    "BANK_PASSBOOK",
    "EDUCATIONAL_CERTIFICATES",
    "DISABILITY_CERTIFICATE",
    "OTHER",
  ]),
  title: z.string().trim().min(2).max(120),
  status: z.enum(["AVAILABLE", "MISSING", "EXPIRED", "PENDING"]),
  notes: z.string().trim().max(400).optional().nullable(),
});

export const applicationSchema = z.object({
  householdId: z.string().min(1),
  schemeId: z.string().min(1),
  status: z.enum([
    "NOT_STARTED",
    "DOCUMENTS_PENDING",
    "READY_TO_APPLY",
    "SUBMITTED",
    "UNDER_REVIEW",
    "APPROVED",
    "REJECTED",
  ]),
  referenceNumber: z.string().trim().max(80).optional().nullable(),
  appliedDate: z.string().optional().nullable(),
  nextAction: z.string().trim().max(240).optional().nullable(),
  nextActionDate: z.string().optional().nullable(),
  notes: z.string().trim().max(1000).optional().nullable(),
});

export const schemeWriteSchema = z.object({
  name: z.string().trim().min(3).max(160),
  nameHi: z.string().trim().min(3).max(200),
  slug: z.string().trim().min(3).max(120).optional(),
  description: z.string().trim().min(10).max(2000),
  descriptionHi: z.string().trim().min(10).max(2000),
  department: z.string().trim().min(2).max(160),
  departmentHi: z.string().trim().min(2).max(200),
  level: z.enum(["CENTRAL", "STATE"]),
  applicableState: z.string().trim().max(80).optional().nullable(),
  categoryTag: z.string().trim().min(2).max(80),
  benefits: z.string().trim().min(5).max(1000),
  benefitsHi: z.string().trim().min(5).max(1000),
  eligibilitySummary: z.string().trim().min(5).max(1000),
  eligibilitySummaryHi: z.string().trim().min(5).max(1000),
  eligibilityRules: z.record(z.unknown()),
  requiredDocuments: z.array(
    z.enum([
      "AADHAAR",
      "PAN",
      "RATION_CARD",
      "INCOME_CERTIFICATE",
      "CASTE_CERTIFICATE",
      "DOMICILE_CERTIFICATE",
      "BANK_PASSBOOK",
      "EDUCATIONAL_CERTIFICATES",
      "DISABILITY_CERTIFICATE",
      "OTHER",
    ])
  ),
  applicationDeadline: z.string().optional().nullable(),
  officialApplicationUrl: z.string().url(),
  sourceUrl: z.string().url(),
  verificationStatus: z.enum(["VERIFIED", "DEMO_RECORD"]).default("DEMO_RECORD"),
  publicationStatus: z.enum(["DRAFT", "PENDING_REVIEW", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
  changeSummary: z.string().trim().max(300).optional(),
});
