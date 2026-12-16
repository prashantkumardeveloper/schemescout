import { PrismaClient, type DocumentCategory, type Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { evaluateHouseholdForScheme } from "../src/lib/eligibility/engine";
import type { SchemeEligibilityRules } from "../src/lib/eligibility/types";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding SchemeScout database...");

  // 1. Users (synthetic demo accounts)
  const demoPasswordHash = await bcrypt.hash("Demo@12345", 12);

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@schemescout.demo" },
    update: {},
    create: {
      name: "Ananya Verma (Admin)",
      email: "admin@schemescout.demo",
      passwordHash: demoPasswordHash,
      role: "ADMIN",
      phone: "+91 9000000001",
      preferredLanguage: "en",
    },
  });

  const operatorUser = await prisma.user.upsert({
    where: { email: "operator@schemescout.demo" },
    update: {},
    create: {
      name: "Rajesh Sharma (CSC Operator)",
      email: "operator@schemescout.demo",
      passwordHash: demoPasswordHash,
      role: "OPERATOR",
      phone: "+91 9000000002",
      preferredLanguage: "hi",
    },
  });

  const citizenUser1 = await prisma.user.upsert({
    where: { email: "citizen@schemescout.demo" },
    update: {},
    create: {
      name: "Ramesh Kumar",
      email: "citizen@schemescout.demo",
      passwordHash: demoPasswordHash,
      role: "USER",
      phone: "+91 9000000003",
      preferredLanguage: "en",
    },
  });

  const citizenUser2 = await prisma.user.upsert({
    where: { email: "sunita@schemescout.demo" },
    update: {},
    create: {
      name: "Sunita Devi",
      email: "sunita@schemescout.demo",
      passwordHash: demoPasswordHash,
      role: "USER",
      phone: "+91 9000000004",
      preferredLanguage: "hi",
    },
  });

  // 2. 24 Government Schemes (Verified vs Demo Records clearly marked)
  const schemeSeeds: Array<{
    slug: string;
    name: string;
    nameHi: string;
    description: string;
    descriptionHi: string;
    department: string;
    departmentHi: string;
    level: "CENTRAL" | "STATE";
    applicableState: string | null;
    categoryTag: string;
    benefits: string;
    benefitsHi: string;
    eligibilitySummary: string;
    eligibilitySummaryHi: string;
    eligibilityRules: SchemeEligibilityRules;
    requiredDocuments: DocumentCategory[];
    applicationDeadline: Date | null;
    officialApplicationUrl: string;
    sourceUrl: string;
    lastVerifiedDate: Date | null;
    publicationStatus: "PUBLISHED" | "PENDING_REVIEW";
    verificationStatus: "VERIFIED" | "DEMO_RECORD";
    aiGeneratedDraft?: boolean;
    reviewNotes?: string;
  }> = [
    {
      slug: "pm-kisan",
      name: "Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)",
      nameHi: "प्रधानमंत्री किसान सम्मान निधि (PM-KISAN)",
      description:
        "Income support scheme providing ₹6,000 per year in three equal installments directly into the bank accounts of eligible farmer families.",
      descriptionHi:
        "पात्र किसान परिवारों के बैंक खातों में तीन समान किस्तों में प्रति वर्ष ₹6,000 की सीधी आय सहायता।",
      department: "Ministry of Agriculture & Farmers Welfare",
      departmentHi: "कृषि एवं किसान कल्याण मंत्रालय",
      level: "CENTRAL",
      applicableState: null,
      categoryTag: "Agriculture",
      benefits: "₹6,000 per year (₹2,000 every 4 months) via Direct Benefit Transfer (DBT).",
      benefitsHi: "डीबीटी (DBT) के माध्यम से ₹6,000 प्रति वर्ष (हर 4 महीने में ₹2,000)।",
      eligibilitySummary: "Landholding farmer families with Aadhaar-seeded bank account.",
      eligibilitySummaryHi: "आधार से जुड़े बैंक खाते वाले भूमिधारक किसान परिवार।",
      eligibilityRules: {
        memberCriteria: { minAge: 18, occupations: ["Farmer", "Agricultural Labourer"] },
      },
      requiredDocuments: ["AADHAAR", "BANK_PASSBOOK", "OTHER"],
      applicationDeadline: null,
      officialApplicationUrl: "https://pmkisan.gov.in/",
      sourceUrl: "https://pmkisan.gov.in/",
      lastVerifiedDate: new Date("2026-10-15"),
      publicationStatus: "PUBLISHED",
      verificationStatus: "VERIFIED",
    },
    {
      slug: "ayushman-bharat-pmjay",
      name: "Ayushman Bharat – Pradhan Mantri Jan Arogya Yojana (PM-JAY)",
      nameHi: "आयुष्मान भारत – प्रधानमंत्री जन आरोग्य योजना (PM-JAY)",
      description:
        "Health assurance scheme providing cashless secondary and tertiary hospitalization coverage up to ₹5 lakh per family per year.",
      descriptionHi:
        "पात्र परिवारों को प्रति वर्ष ₹5 लाख तक का कैशलेस अस्पताल उपचार कवरेज।",
      department: "National Health Authority (MoHFW)",
      departmentHi: "राष्ट्रीय स्वास्थ्य प्राधिकरण",
      level: "CENTRAL",
      applicableState: null,
      categoryTag: "Healthcare",
      benefits: "Up to ₹5,00,000 annual cashless health cover per family across empanelled hospitals.",
      benefitsHi: "सूचीबद्ध अस्पतालों में प्रति परिवार प्रति वर्ष ₹5,00,000 तक का कैशलेस स्वास्थ्य बीमा।",
      eligibilitySummary: "Economically vulnerable / BPL households (simplified income proxy <= ₹1,80,000 or BPL).",
      eligibilitySummaryHi: "आर्थिक रूप से कमजोर / बीपीएल परिवार (वार्षिक आय ₹1,80,000 तक)।",
      eligibilityRules: { requireIncomeKnown: true, maxAnnualIncome: 180000 },
      requiredDocuments: ["AADHAAR", "RATION_CARD"],
      applicationDeadline: null,
      officialApplicationUrl: "https://beneficiary.nha.gov.in/",
      sourceUrl: "https://pmjay.gov.in/",
      lastVerifiedDate: new Date("2026-10-15"),
      publicationStatus: "PUBLISHED",
      verificationStatus: "VERIFIED",
    },
    {
      slug: "pmay-gramin",
      name: "Pradhan Mantri Awas Yojana – Gramin (PMAY-G)",
      nameHi: "प्रधानमंत्री आवास योजना – ग्रामीण (PMAY-G)",
      description:
        "Financial assistance to rural households living in kutcha or dilapidated houses to construct a pucca house with basic amenities.",
      descriptionHi:
        "ग्रामीण क्षेत्रों में कच्चे या जर्जर मकानों में रहने वाले परिवारों को पक्का घर बनाने हेतु वित्तीय सहायता।",
      department: "Ministry of Rural Development",
      departmentHi: "ग्रामीण विकास मंत्रालय",
      level: "CENTRAL",
      applicableState: null,
      categoryTag: "Housing",
      benefits: "Unit assistance of ₹1.20 lakh (plain areas) or ₹1.30 lakh (hilly/difficult areas).",
      benefitsHi: "मैदानी क्षेत्रों में ₹1.20 लाख और पहाड़ी क्षेत्रों में ₹1.30 लाख की आवास सहायता।",
      eligibilitySummary: "Rural households with low income / BPL status lacking pucca housing.",
      eligibilitySummaryHi: "कम आय / बीपीएल श्रेणी के ग्रामीण परिवार।",
      eligibilityRules: { areaTypes: ["RURAL"], requireIncomeKnown: true, maxAnnualIncome: 180000 },
      requiredDocuments: ["AADHAAR", "BANK_PASSBOOK", "RATION_CARD", "INCOME_CERTIFICATE"],
      applicationDeadline: new Date("2027-03-31"),
      officialApplicationUrl: "https://pmayg.nic.in/",
      sourceUrl: "https://pmayg.nic.in/",
      lastVerifiedDate: new Date("2026-10-12"),
      publicationStatus: "PUBLISHED",
      verificationStatus: "VERIFIED",
    },
    {
      slug: "pm-ujjwala-yojana",
      name: "Pradhan Mantri Ujjwala Yojana (PMUY 2.0)",
      nameHi: "प्रधानमंत्री उज्ज्वला योजना (PMUY 2.0)",
      description:
        "Deposit-free LPG gas connection to adult women from economically weaker households for clean cooking fuel.",
      descriptionHi:
        "आर्थिक रूप से कमजोर परिवारों की वयस्क महिलाओं को निःशुल्क एलपीजी गैस कनेक्शन।",
      department: "Ministry of Petroleum & Natural Gas",
      departmentHi: "पेट्रोलियम एवं प्राकृतिक गैस मंत्रालय",
      level: "CENTRAL",
      applicableState: null,
      categoryTag: "Clean Energy",
      benefits: "Deposit-free LPG connection with first refill and stove assistance as per norms.",
      benefitsHi: "बिना सिक्योरिटी डिपॉजिट के एलपीजी कनेक्शन और प्रथम रिफिल सहायता।",
      eligibilitySummary: "Adult women (18+) from low-income / BPL households.",
      eligibilitySummaryHi: "कम आय / बीपीएल परिवारों की वयस्क महिलाएं (18+ वर्ष)।",
      eligibilityRules: {
        requireIncomeKnown: true,
        maxAnnualIncome: 200000,
        memberCriteria: { minAge: 18, genders: ["FEMALE"] },
      },
      requiredDocuments: ["AADHAAR", "RATION_CARD", "BANK_PASSBOOK"],
      applicationDeadline: null,
      officialApplicationUrl: "https://www.pmuy.gov.in/",
      sourceUrl: "https://www.pmuy.gov.in/",
      lastVerifiedDate: new Date("2026-10-10"),
      publicationStatus: "PUBLISHED",
      verificationStatus: "VERIFIED",
    },
    {
      slug: "sukanya-samriddhi-yojana",
      name: "Sukanya Samriddhi Yojana (SSY)",
      nameHi: "सुकन्या समृद्धि योजना (SSY)",
      description:
        "Government-backed small savings scheme for the girl child offering tax-exempt high interest for education and future security.",
      descriptionHi:
        "बालिकाओं की उच्च शिक्षा और भविष्य की सुरक्षा हेतु उच्च ब्याज दर वाली सरकारी बचत योजना।",
      department: "Ministry of Finance (Dept. of Economic Affairs)",
      departmentHi: "वित्त मंत्रालय",
      level: "CENTRAL",
      applicableState: null,
      categoryTag: "Women & Child",
      benefits: "High sovereign-backed interest rate with EEE tax benefits up to maturity.",
      benefitsHi: "उच्च ब्याज दर और कर-मुक्त परिपक्वता लाभ।",
      eligibilitySummary: "Girl child aged 10 years or younger.",
      eligibilitySummaryHi: "10 वर्ष या उससे कम आयु की बालिका।",
      eligibilityRules: {
        memberCriteria: { minAge: 0, maxAge: 10, genders: ["FEMALE"] },
      },
      requiredDocuments: ["AADHAAR", "BANK_PASSBOOK", "OTHER"],
      applicationDeadline: null,
      officialApplicationUrl: "https://www.nsiindia.gov.in/",
      sourceUrl: "https://www.nsiindia.gov.in/",
      lastVerifiedDate: new Date("2026-10-10"),
      publicationStatus: "PUBLISHED",
      verificationStatus: "VERIFIED",
    },
    {
      slug: "ignoaps-old-age-pension",
      name: "Indira Gandhi National Old Age Pension Scheme (IGNOAPS)",
      nameHi: "इंदिरा गांधी राष्ट्रीय वृद्धावस्था पेंशन योजना (IGNOAPS)",
      description:
        "Monthly social security pension under NSAP for senior citizens aged 60 years and above belonging to BPL households.",
      descriptionHi:
        "बीपीएल परिवारों के 60 वर्ष या उससे अधिक आयु के वरिष्ठ नागरिकों को मासिक सामाजिक सुरक्षा पेंशन।",
      department: "Ministry of Rural Development (NSAP)",
      departmentHi: "ग्रामीण विकास मंत्रालय (NSAP)",
      level: "CENTRAL",
      applicableState: null,
      categoryTag: "Social Security",
      benefits: "Central monthly pension (₹200 for age 60–79, ₹500 for 80+) plus state top-up.",
      benefitsHi: "केंद्रीय मासिक पेंशन (60-79 वर्ष हेतु ₹200, 80+ हेतु ₹500) तथा राज्य का अतिरिक्त अंश।",
      eligibilitySummary: "BPL household with a member aged 60 years or above.",
      eligibilitySummaryHi: "बीपीएल परिवार जिसमें 60 वर्ष या अधिक आयु का सदस्य हो।",
      eligibilityRules: {
        requireBpl: true,
        memberCriteria: { minAge: 60 },
      },
      requiredDocuments: ["AADHAAR", "BANK_PASSBOOK", "INCOME_CERTIFICATE", "RATION_CARD"],
      applicationDeadline: null,
      officialApplicationUrl: "https://nsap.nic.in/",
      sourceUrl: "https://nsap.nic.in/",
      lastVerifiedDate: new Date("2026-10-08"),
      publicationStatus: "PUBLISHED",
      verificationStatus: "VERIFIED",
    },
    {
      slug: "ignwps-widow-pension",
      name: "Indira Gandhi National Widow Pension Scheme (IGNWPS)",
      nameHi: "इंदिरा गांधी राष्ट्रीय विधवा पेंशन योजना (IGNWPS)",
      description:
        "Monthly pension support for widows aged 40–79 years from BPL households.",
      descriptionHi:
        "बीपीएल परिवारों की 40 से 79 वर्ष की विधवा महिलाओं के लिए मासिक पेंशन सहायता।",
      department: "Ministry of Rural Development (NSAP)",
      departmentHi: "ग्रामीण विकास मंत्रालय (NSAP)",
      level: "CENTRAL",
      applicableState: null,
      categoryTag: "Social Security",
      benefits: "Monthly central pension of ₹300 (₹500 at 80+) plus applicable state contribution.",
      benefitsHi: "मासिक केंद्रीय पेंशन ₹300 (80+ पर ₹500) एवं राज्य सरकार की अतिरिक्त राशि।",
      eligibilitySummary: "BPL household with a widow aged 40–79 years.",
      eligibilitySummaryHi: "बीपीएल परिवार जिसमें 40-79 वर्ष की विधवा महिला सदस्य हो।",
      eligibilityRules: {
        requireBpl: true,
        memberCriteria: { minAge: 40, maxAge: 79, genders: ["FEMALE"], maritalStatuses: ["WIDOWED"] },
      },
      requiredDocuments: ["AADHAAR", "BANK_PASSBOOK", "RATION_CARD", "OTHER"],
      applicationDeadline: null,
      officialApplicationUrl: "https://nsap.nic.in/",
      sourceUrl: "https://nsap.nic.in/",
      lastVerifiedDate: new Date("2026-10-08"),
      publicationStatus: "PUBLISHED",
      verificationStatus: "VERIFIED",
    },
    {
      slug: "igndps-disability-pension",
      name: "Indira Gandhi National Disability Pension Scheme (IGNDPS)",
      nameHi: "इंदिरा गांधी राष्ट्रीय दिव्यांग पेंशन योजना (IGNDPS)",
      description:
        "Monthly financial assistance for persons aged 18–79 with severe or multiple disabilities in BPL households.",
      descriptionHi:
        "बीपीएल परिवारों के 18-79 वर्ष आयु वर्ग के गंभीर दिव्यांगजनों को मासिक आर्थिक सहायता।",
      department: "Ministry of Rural Development (NSAP)",
      departmentHi: "ग्रामीण विकास मंत्रालय (NSAP)",
      level: "CENTRAL",
      applicableState: null,
      categoryTag: "Disability Support",
      benefits: "Monthly central pension of ₹300 (₹500 at 80+) plus state top-up.",
      benefitsHi: "मासिक केंद्रीय पेंशन ₹300 (80+ पर ₹500) एवं राज्य का अतिरिक्त अंश।",
      eligibilitySummary: "BPL household with a member aged 18–79 having certified disability.",
      eligibilitySummaryHi: "बीपीएल परिवार जिसमें 18-79 वर्ष का दिव्यांग सदस्य हो।",
      eligibilityRules: {
        requireBpl: true,
        memberCriteria: { minAge: 18, maxAge: 79, requireDisability: true },
      },
      requiredDocuments: ["AADHAAR", "DISABILITY_CERTIFICATE", "BANK_PASSBOOK", "RATION_CARD"],
      applicationDeadline: null,
      officialApplicationUrl: "https://nsap.nic.in/",
      sourceUrl: "https://nsap.nic.in/",
      lastVerifiedDate: new Date("2026-10-08"),
      publicationStatus: "PUBLISHED",
      verificationStatus: "VERIFIED",
    },
    {
      slug: "pm-matru-vandana-yojana",
      name: "Pradhan Mantri Matru Vandana Yojana (PMMVY)",
      nameHi: "प्रधानमंत्री मातृ वंदना योजना (PMMVY)",
      description:
        "Maternity benefit program providing conditional cash transfer to pregnant and lactating mothers for nutrition and health.",
      descriptionHi:
        "गर्भवती और स्तनपान कराने वाली माताओं को पोषण और स्वास्थ्य देखभाल के लिए नकद सहायता।",
      department: "Ministry of Women & Child Development",
      departmentHi: "महिला एवं बाल विकास मंत्रालय",
      level: "CENTRAL",
      applicableState: null,
      categoryTag: "Women & Child",
      benefits: "₹5,000 in installments directly to the mother's bank account (₹6,000 for second girl child under PMMVY 2.0).",
      benefitsHi: "माता के बैंक खाते में ₹5,000 की सीधी सहायता (दूसरी बालिका पर ₹6,000)।",
      eligibilitySummary: "Pregnant or lactating women aged 19 years or above.",
      eligibilitySummaryHi: "19 वर्ष या अधिक आयु की गर्भवती या स्तनपान कराने वाली महिला।",
      eligibilityRules: {
        memberCriteria: { minAge: 19, genders: ["FEMALE"], requirePregnantOrLactating: true },
      },
      requiredDocuments: ["AADHAAR", "BANK_PASSBOOK", "OTHER"],
      applicationDeadline: null,
      officialApplicationUrl: "https://pmmvy.wcd.gov.in/",
      sourceUrl: "https://wcd.gov.in/",
      lastVerifiedDate: new Date("2026-10-14"),
      publicationStatus: "PUBLISHED",
      verificationStatus: "VERIFIED",
    },
    {
      slug: "nmmss-scholarship",
      name: "National Means-cum-Merit Scholarship Scheme (NMMSS)",
      nameHi: "राष्ट्रीय आय एवं योग्यता आधारित छात्रवृत्ति योजना (NMMSS)",
      description:
        "Scholarship of ₹12,000 per annum to support meritorious students from economically weaker sections studying in Classes IX to XII.",
      descriptionHi:
        "आर्थिक रूप से कमजोर वर्ग के मेधावी छात्रों को कक्षा 9 से 12 तक ₹12,000 वार्षिक छात्रवृत्ति।",
      department: "Department of School Education & Literacy",
      departmentHi: "स्कूली शिक्षा और साक्षरता विभाग",
      level: "CENTRAL",
      applicableState: null,
      categoryTag: "Education",
      benefits: "₹12,000 per annum (₹1,000/month) via National Scholarship Portal.",
      benefitsHi: "राष्ट्रीय छात्रवृत्ति पोर्टल के माध्यम से ₹12,000 प्रति वर्ष।",
      eligibilitySummary: "Students aged 13–19 from households with annual income up to ₹3,50,000.",
      eligibilitySummaryHi: "₹3,50,000 तक वार्षिक आय वाले परिवार के 13-19 वर्ष के छात्र।",
      eligibilityRules: {
        requireIncomeKnown: true,
        maxAnnualIncome: 350000,
        memberCriteria: { minAge: 13, maxAge: 19, requireStudent: true },
      },
      requiredDocuments: ["AADHAAR", "INCOME_CERTIFICATE", "EDUCATIONAL_CERTIFICATES", "BANK_PASSBOOK"],
      applicationDeadline: new Date("2027-01-31"),
      officialApplicationUrl: "https://scholarships.gov.in/",
      sourceUrl: "https://scholarships.gov.in/",
      lastVerifiedDate: new Date("2026-10-11"),
      publicationStatus: "PUBLISHED",
      verificationStatus: "VERIFIED",
    },
    {
      slug: "post-matric-scholarship-sc",
      name: "Post-Matric Scholarship for SC Students",
      nameHi: "अनुसूचित जाति (SC) छात्रों के लिए पोस्ट-मैट्रिक छात्रवृत्ति",
      description:
        "Central financial assistance covering tuition fees and maintenance allowance for SC students pursuing post-matriculation studies.",
      descriptionHi:
        "मैट्रिक के बाद उच्च शिक्षा प्राप्त कर रहे SC वर्ग के छात्रों को ट्यूशन शुल्क और भत्ता सहायता।",
      department: "Ministry of Social Justice & Empowerment",
      departmentHi: "सामाजिक न्याय और अधिकारिता मंत्रालय",
      level: "CENTRAL",
      applicableState: null,
      categoryTag: "Education",
      benefits: "Full compulsory non-refundable fees plus monthly academic allowance.",
      benefitsHi: "अनिवार्य शिक्षण शुल्क की प्रतिपूर्ति एवं मासिक शैक्षणिक भत्ता।",
      eligibilitySummary: "SC category households with annual income up to ₹2,50,000 and an enrolled student.",
      eligibilitySummaryHi: "₹2,50,000 तक आय वाले SC परिवार के कॉलेज/उच्च माध्यमिक छात्र।",
      eligibilityRules: {
        requireIncomeKnown: true,
        maxAnnualIncome: 250000,
        socialCategories: ["SC"],
        memberCriteria: { minAge: 15, maxAge: 30, requireStudent: true },
      },
      requiredDocuments: [
        "AADHAAR",
        "CASTE_CERTIFICATE",
        "INCOME_CERTIFICATE",
        "EDUCATIONAL_CERTIFICATES",
        "BANK_PASSBOOK",
      ],
      applicationDeadline: new Date("2027-02-28"),
      officialApplicationUrl: "https://scholarships.gov.in/",
      sourceUrl: "https://socialjustice.gov.in/",
      lastVerifiedDate: new Date("2026-10-11"),
      publicationStatus: "PUBLISHED",
      verificationStatus: "VERIFIED",
    },
    {
      slug: "pm-vishwakarma",
      name: "PM Vishwakarma Yojana",
      nameHi: "पीएम विश्वकर्मा योजना",
      description:
        "End-to-end support for traditional artisans and craftspeople (carpenters, tailors, blacksmiths, potters, etc.) including skill training and collateral-free credit.",
      descriptionHi:
        "पारंपरिक कारीगरों और शिल्पकारों (बढ़ई, दर्जी, लोहार, कुम्हार आदि) को प्रशिक्षण, टूलकिट और सस्ता ऋण।",
      department: "Ministry of Micro, Small & Medium Enterprises",
      departmentHi: "सूक्ष्म, लघु एवं मध्यम उद्यम मंत्रालय",
      level: "CENTRAL",
      applicableState: null,
      categoryTag: "Livelihood & Skills",
      benefits: "PM Vishwakarma Certificate, ₹15,000 toolkit incentive, and collateral-free loan up to ₹3 lakh at 5%.",
      benefitsHi: "प्रमाण पत्र, ₹15,000 टूलकिट सहायता और 5% ब्याज पर ₹3 लाख तक ऋण।",
      eligibilitySummary: "Traditional artisans/craftspeople aged 18+.",
      eligibilitySummaryHi: "18+ वर्ष के पारंपरिक कारीगर या शिल्पकार।",
      eligibilityRules: {
        memberCriteria: {
          minAge: 18,
          occupations: ["Artisan", "Carpenter", "Tailor", "Weaver", "Blacksmith", "Potter", "Mason"],
        },
      },
      requiredDocuments: ["AADHAAR", "BANK_PASSBOOK", "RATION_CARD"],
      applicationDeadline: null,
      officialApplicationUrl: "https://pmvishwakarma.gov.in/",
      sourceUrl: "https://pmvishwakarma.gov.in/",
      lastVerifiedDate: new Date("2026-10-14"),
      publicationStatus: "PUBLISHED",
      verificationStatus: "VERIFIED",
    },
    {
      slug: "pm-svanidhi",
      name: "PM Street Vendor's AtmaNirbhar Nidhi (PM SVANidhi)",
      nameHi: "पीएम स्वनिधि योजना (PM SVANidhi)",
      description:
        "Special micro-credit facility providing affordable working capital loans to urban street vendors.",
      descriptionHi:
        "शहरी स्ट्रीट वेंडरों (रेहड़ी-पटरी विक्रेताओं) को कार्यशील पूंजी ऋण की विशेष सुविधा।",
      department: "Ministry of Housing & Urban Affairs",
      departmentHi: "आवास और शहरी कार्य मंत्रालय",
      level: "CENTRAL",
      applicableState: null,
      categoryTag: "Urban Livelihood",
      benefits: "Collateral-free working capital loan starting at ₹10,000, scaling up to ₹50,000 with 7% interest subsidy.",
      benefitsHi: "₹10,000 से ₹50,000 तक बिना गारंटी कार्यशील पूंजी ऋण और 7% ब्याज सब्सिडी।",
      eligibilitySummary: "Urban household with an adult street vendor (18+).",
      eligibilitySummaryHi: "शहरी क्षेत्र के वयस्क स्ट्रीट वेंडर।",
      eligibilityRules: {
        areaTypes: ["URBAN"],
        memberCriteria: { minAge: 18, occupations: ["Street Vendor", "Hawker", "Vendor"] },
      },
      requiredDocuments: ["AADHAAR", "BANK_PASSBOOK", "DOMICILE_CERTIFICATE"],
      applicationDeadline: null,
      officialApplicationUrl: "https://pmsvanidhi.mohua.gov.in/",
      sourceUrl: "https://pmsvanidhi.mohua.gov.in/",
      lastVerifiedDate: new Date("2026-10-09"),
      publicationStatus: "PUBLISHED",
      verificationStatus: "VERIFIED",
    },
    {
      slug: "atal-pension-yojana",
      name: "Atal Pension Yojana (APY)",
      nameHi: "अटल पेंशन योजना (APY)",
      description:
        "Guaranteed minimum monthly pension scheme (₹1,000 to ₹5,000) after age 60 for unorganized sector workers.",
      descriptionHi:
        "असंगठित क्षेत्र के श्रमिकों के लिए 60 वर्ष की आयु के बाद ₹1,000 से ₹5,000 मासिक गारंटीड पेंशन।",
      department: "Ministry of Finance (PFRDA)",
      departmentHi: "वित्त मंत्रालय (PFRDA)",
      level: "CENTRAL",
      applicableState: null,
      categoryTag: "Social Security",
      benefits: "Guaranteed monthly pension of ₹1,000–₹5,000 starting at age 60.",
      benefitsHi: "60 वर्ष की आयु से ₹1,000 से ₹5,000 मासिक पेंशन की गारंटी।",
      eligibilitySummary: "Indian citizens aged 18–40 with a savings bank account.",
      eligibilitySummaryHi: "बचत बैंक खाते वाले 18 से 40 वर्ष के नागरिक।",
      eligibilityRules: {
        memberCriteria: { minAge: 18, maxAge: 40 },
      },
      requiredDocuments: ["AADHAAR", "BANK_PASSBOOK"],
      applicationDeadline: null,
      officialApplicationUrl: "https://www.npscra.nsdl.co.in/scheme-details.php",
      sourceUrl: "https://www.npscra.nsdl.co.in/scheme-details.php",
      lastVerifiedDate: new Date("2026-10-05"),
      publicationStatus: "PUBLISHED",
      verificationStatus: "VERIFIED",
    },
    {
      slug: "mgnregs-rural-employment",
      name: "Mahatma Gandhi National Rural Employment Guarantee Scheme (MGNREGS)",
      nameHi: "महात्मा गांधी राष्ट्रीय ग्रामीण रोजगार गारंटी योजना (मनरेगा)",
      description:
        "Legal guarantee of at least 100 days of wage employment in a financial year to every rural household whose adult members volunteer to do unskilled manual work.",
      descriptionHi:
        "प्रत्येक ग्रामीण परिवार के वयस्क सदस्यों को एक वित्तीय वर्ष में कम से कम 100 दिनों के अकुशल रोजगार की गारंटी।",
      department: "Ministry of Rural Development",
      departmentHi: "ग्रामीण विकास मंत्रालय",
      level: "CENTRAL",
      applicableState: null,
      categoryTag: "Employment",
      benefits: "100 days guaranteed wage employment per rural household at state-notified wage rates.",
      benefitsHi: "प्रति ग्रामीण परिवार 100 दिनों का गारंटीशुदा मजदूरी रोजगार।",
      eligibilitySummary: "Rural household with at least one adult member (18+).",
      eligibilitySummaryHi: "कम से कम एक वयस्क सदस्य (18+) वाला ग्रामीण परिवार।",
      eligibilityRules: {
        areaTypes: ["RURAL"],
        memberCriteria: { minAge: 18 },
      },
      requiredDocuments: ["AADHAAR", "BANK_PASSBOOK", "RATION_CARD"],
      applicationDeadline: null,
      officialApplicationUrl: "https://nrega.nic.in/",
      sourceUrl: "https://nrega.nic.in/",
      lastVerifiedDate: new Date("2026-10-10"),
      publicationStatus: "PUBLISHED",
      verificationStatus: "VERIFIED",
    },
    {
      slug: "pm-mudra-yojana",
      name: "Pradhan Mantri MUDRA Yojana (PMMY)",
      nameHi: "प्रधानमंत्री मुद्रा योजना (PMMY)",
      description:
        "Collateral-free institutional credit for small non-farm income-generating micro-enterprises under Shishu, Kishore, and Tarun categories.",
      descriptionHi:
        "छोटे गैर-कृषि व्यवसाय और स्वरोजगार के लिए शिशु, किशोर और तरुण श्रेणी के अंतर्गत बिना गारंटी ऋण।",
      department: "Ministry of Finance",
      departmentHi: "वित्त मंत्रालय",
      level: "CENTRAL",
      applicableState: null,
      categoryTag: "Entrepreneurship",
      benefits: "Collateral-free business loans up to ₹10 lakh (and Tarun Plus norms where applicable).",
      benefitsHi: "₹10 लाख तक का बिना गारंटी व्यावसायिक ऋण।",
      eligibilitySummary: "Adult self-employed / small business owner (18+).",
      eligibilitySummaryHi: "18+ वर्ष के स्वरोजगार / छोटे उद्यमी।",
      eligibilityRules: {
        memberCriteria: {
          minAge: 18,
          employmentStatuses: ["SELF_EMPLOYED", "UNEMPLOYED"],
        },
      },
      requiredDocuments: ["AADHAAR", "PAN", "BANK_PASSBOOK"],
      applicationDeadline: null,
      officialApplicationUrl: "https://www.udyamimitra.in/",
      sourceUrl: "https://www.mudra.org.in/",
      lastVerifiedDate: new Date("2026-10-05"),
      publicationStatus: "PUBLISHED",
      verificationStatus: "VERIFIED",
    },
    // Illustrative State & Demo Records (clearly labelled DEMO_RECORD)
    {
      slug: "bihar-student-credit-card-demo",
      name: "Bihar Student Credit Card Scheme (Demo Record)",
      nameHi: "बिहार स्टूडेंट क्रेडिट कार्ड योजना (डेमो रिकॉर्ड)",
      description:
        "Illustrative state education loan support record for Bihar residents pursuing higher education after Class 12.",
      descriptionHi:
        "बिहार के विद्यार्थियों द्वारा उच्च शिक्षा हेतु शिक्षा ऋण सहायता का उदाहरणात्मक रिकॉर्ड।",
      department: "Education Department, Govt. of Bihar (Demo)",
      departmentHi: "शिक्षा विभाग, बिहार सरकार (डेमो)",
      level: "STATE",
      applicableState: "Bihar",
      categoryTag: "Education",
      benefits: "Illustrative benefit: Education loan support up to ₹4,00,000 at subsidized terms.",
      benefitsHi: "उदाहरणात्मक लाभ: रियायती दरों पर ₹4,00,000 तक शिक्षा ऋण सहायता।",
      eligibilitySummary: "Bihar domicile household with student aged 17–25.",
      eligibilitySummaryHi: "बिहार निवासी परिवार जिसमें 17-25 वर्ष का छात्र हो।",
      eligibilityRules: {
        allowedStates: ["Bihar"],
        memberCriteria: { minAge: 17, maxAge: 25, requireStudent: true },
      },
      requiredDocuments: ["AADHAAR", "DOMICILE_CERTIFICATE", "EDUCATIONAL_CERTIFICATES", "BANK_PASSBOOK"],
      applicationDeadline: new Date("2027-04-30"),
      officialApplicationUrl: "https://www.7nishchay-yuvaupmission.bihar.gov.in/",
      sourceUrl: "https://www.7nishchay-yuvaupmission.bihar.gov.in/",
      lastVerifiedDate: null,
      publicationStatus: "PUBLISHED",
      verificationStatus: "DEMO_RECORD",
    },
    {
      slug: "maharashtra-ladki-bahin-demo",
      name: "Maharashtra Women Financial Assistance (Demo Record)",
      nameHi: "महाराष्ट्र महिला आर्थिक सहायता (डेमो रिकॉर्ड)",
      description:
        "Illustrative state-level monthly financial support scheme record for adult women in Maharashtra.",
      descriptionHi:
        "महाराष्ट्र की वयस्क महिलाओं हेतु राज्य स्तरीय मासिक सहायता का डेमो रिकॉर्ड।",
      department: "Women & Child Development, Maharashtra (Demo)",
      departmentHi: "महिला एवं बाल विकास, महाराष्ट्र (डेमो)",
      level: "STATE",
      applicableState: "Maharashtra",
      categoryTag: "Women & Child",
      benefits: "Illustrative benefit: Monthly DBT financial assistance to eligible women.",
      benefitsHi: "उदाहरणात्मक लाभ: पात्र महिलाओं को मासिक डीबीटी सहायता।",
      eligibilitySummary: "Maharashtra household, annual income <= ₹2,50,000, female aged 21–65.",
      eligibilitySummaryHi: "महाराष्ट्र निवासी, आय ₹2,50,000 तक, 21-65 वर्ष की महिला।",
      eligibilityRules: {
        allowedStates: ["Maharashtra"],
        requireIncomeKnown: true,
        maxAnnualIncome: 250000,
        memberCriteria: { minAge: 21, maxAge: 65, genders: ["FEMALE"] },
      },
      requiredDocuments: ["AADHAAR", "DOMICILE_CERTIFICATE", "INCOME_CERTIFICATE", "BANK_PASSBOOK"],
      applicationDeadline: new Date("2027-03-15"),
      officialApplicationUrl: "https://maharashtra.gov.in/",
      sourceUrl: "https://maharashtra.gov.in/",
      lastVerifiedDate: null,
      publicationStatus: "PUBLISHED",
      verificationStatus: "DEMO_RECORD",
    },
    {
      slug: "up-kanya-sumangala-demo",
      name: "UP Girl Child Welfare Grant (Demo Record)",
      nameHi: "यूपी बालिका कल्याण अनुदान (डेमो रिकॉर्ड)",
      description:
        "Illustrative state milestone-based grant supporting girl child health and education in Uttar Pradesh.",
      descriptionHi:
        "उत्तर प्रदेश में बालिकाओं की शिक्षा और स्वास्थ्य हेतु उदाहरणात्मक राज्य अनुदान।",
      department: "Department of Women Welfare, UP (Demo)",
      departmentHi: "महिला कल्याण विभाग, उत्तर प्रदेश (डेमो)",
      level: "STATE",
      applicableState: "Uttar Pradesh",
      categoryTag: "Women & Child",
      benefits: "Illustrative milestone grant across birth, immunization, and school enrollment stages.",
      benefitsHi: "जन्म, टीकाकरण और स्कूल नामांकन के चरणों पर उदाहरणात्मक अनुदान।",
      eligibilitySummary: "Uttar Pradesh household, income <= ₹3,00,000, girl child aged 0–21.",
      eligibilitySummaryHi: "उत्तर प्रदेश निवासी, आय ₹3,00,000 तक, 0-21 वर्ष की बालिका।",
      eligibilityRules: {
        allowedStates: ["Uttar Pradesh"],
        requireIncomeKnown: true,
        maxAnnualIncome: 300000,
        memberCriteria: { minAge: 0, maxAge: 21, genders: ["FEMALE"] },
      },
      requiredDocuments: ["AADHAAR", "DOMICILE_CERTIFICATE", "INCOME_CERTIFICATE", "BANK_PASSBOOK"],
      applicationDeadline: null,
      officialApplicationUrl: "https://mksy.up.gov.in/",
      sourceUrl: "https://mksy.up.gov.in/",
      lastVerifiedDate: null,
      publicationStatus: "PUBLISHED",
      verificationStatus: "DEMO_RECORD",
    },
    {
      slug: "rajasthan-palanhar-demo",
      name: "Rajasthan Child Care & Education Support (Demo Record)",
      nameHi: "राजस्थान बाल देखभाल एवं शिक्षा सहायता (डेमो रिकॉर्ड)",
      description:
        "Illustrative state welfare record supporting vulnerable children's schooling and nutrition in Rajasthan.",
      descriptionHi:
        "राजस्थान में कमजोर वर्ग के बच्चों की शिक्षा और पोषण हेतु उदाहरणात्मक राज्य सहायता।",
      department: "Social Justice & Empowerment, Rajasthan (Demo)",
      departmentHi: "सामाजिक न्याय एवं अधिकारिता, राजस्थान (डेमो)",
      level: "STATE",
      applicableState: "Rajasthan",
      categoryTag: "Child Welfare",
      benefits: "Illustrative monthly child care allowance plus annual school uniform/book grant.",
      benefitsHi: "मासिक देखभाल भत्ता एवं वार्षिक स्कूल सामग्री अनुदान (डेमो)।",
      eligibilitySummary: "Rajasthan household, income <= ₹1,20,000, child/student aged <= 18.",
      eligibilitySummaryHi: "राजस्थान परिवार, आय ₹1,20,000 तक, 18 वर्ष तक का बच्चा/छात्र।",
      eligibilityRules: {
        allowedStates: ["Rajasthan"],
        requireIncomeKnown: true,
        maxAnnualIncome: 120000,
        memberCriteria: { minAge: 0, maxAge: 18 },
      },
      requiredDocuments: ["AADHAAR", "DOMICILE_CERTIFICATE", "INCOME_CERTIFICATE", "RATION_CARD"],
      applicationDeadline: null,
      officialApplicationUrl: "https://sje.rajasthan.gov.in/",
      sourceUrl: "https://sje.rajasthan.gov.in/",
      lastVerifiedDate: null,
      publicationStatus: "PUBLISHED",
      verificationStatus: "DEMO_RECORD",
    },
    {
      slug: "rural-digital-skill-demo",
      name: "Rural Youth Digital Skill & Stipend Program (Demo Record)",
      nameHi: "ग्रामीण युवा डिजिटल कौशल एवं स्टाइपेंड कार्यक्रम (डेमो रिकॉर्ड)",
      description:
        "Demonstration scheme record modeling rural youth digital training eligibility rules.",
      descriptionHi:
        "ग्रामीण युवाओं के डिजिटल प्रशिक्षण नियमों को दर्शाने वाली डेमो योजना।",
      department: "Skill Development Mission (Demo)",
      departmentHi: "कौशल विकास मिशन (डेमो)",
      level: "CENTRAL",
      applicableState: null,
      categoryTag: "Livelihood & Skills",
      benefits: "Free certified IT/CSC training plus illustrative placement assistance.",
      benefitsHi: "निःशुल्क प्रमाणित आईटी प्रशिक्षण एवं रोजगार सहायता (डेमो)।",
      eligibilitySummary: "Rural household, income <= ₹3,00,000, youth aged 16–30 (student or unemployed).",
      eligibilitySummaryHi: "ग्रामीण परिवार, आय ₹3,00,000 तक, 16-30 वर्ष के युवा।",
      eligibilityRules: {
        areaTypes: ["RURAL"],
        requireIncomeKnown: true,
        maxAnnualIncome: 300000,
        memberCriteria: {
          minAge: 16,
          maxAge: 30,
          employmentStatuses: ["UNEMPLOYED", "STUDENT"],
        },
      },
      requiredDocuments: ["AADHAAR", "EDUCATIONAL_CERTIFICATES", "INCOME_CERTIFICATE"],
      applicationDeadline: new Date("2027-02-15"),
      officialApplicationUrl: "https://www.skillindiadigital.gov.in/",
      sourceUrl: "https://www.skillindiadigital.gov.in/",
      lastVerifiedDate: null,
      publicationStatus: "PUBLISHED",
      verificationStatus: "DEMO_RECORD",
    },
    {
      slug: "senior-assistive-devices-demo",
      name: "Senior Citizen Assistive Aids & Devices Grant (Demo Record)",
      nameHi: "वरिष्ठ नागरिक सहायक उपकरण अनुदान (डेमो रिकॉर्ड)",
      description:
        "Demonstration scheme record for assistive devices (hearing aids, spectacles, mobility aids) for low-income seniors.",
      descriptionHi:
        "कम आय वाले वरिष्ठ नागरिकों को सहायक उपकरण (चश्मा, श्रवण यंत्र, व्हीलचेयर) हेतु डेमो योजना।",
      department: "Department of Social Empowerment (Demo)",
      departmentHi: "सामाजिक अधिकारिता विभाग (डेमो)",
      level: "CENTRAL",
      applicableState: null,
      categoryTag: "Senior Care",
      benefits: "Free assistive aids and fitting camps at district level (illustrative).",
      benefitsHi: "जिला स्तर पर निःशुल्क सहायक उपकरण वितरण (डेमो)।",
      eligibilitySummary: "Household income <= ₹2,20,000 with senior member aged 60+.",
      eligibilitySummaryHi: "₹2,20,000 तक आय वाले परिवार में 60+ आयु का सदस्य।",
      eligibilityRules: {
        requireIncomeKnown: true,
        maxAnnualIncome: 220000,
        memberCriteria: { minAge: 60 },
      },
      requiredDocuments: ["AADHAAR", "INCOME_CERTIFICATE"],
      applicationDeadline: null,
      officialApplicationUrl: "https://socialjustice.gov.in/",
      sourceUrl: "https://socialjustice.gov.in/",
      lastVerifiedDate: null,
      publicationStatus: "PUBLISHED",
      verificationStatus: "DEMO_RECORD",
    },
    {
      slug: "urban-women-enterprise-demo",
      name: "Urban Women Micro-Enterprise Seed Support (Demo Record)",
      nameHi: "शहरी महिला सूक्ष्म उद्यम सहायता (डेमो रिकॉर्ड)",
      description:
        "Demonstration scheme record for urban women entrepreneurs starting tailoring, food processing, or retail micro-units.",
      descriptionHi:
        "शहरी महिला उद्यमियों के लिए सूक्ष्म व्यवसाय शुरू करने हेतु डेमो योजना।",
      department: "Urban Livelihoods Mission (Demo)",
      departmentHi: "शहरी आजीविका मिशन (डेमो)",
      level: "CENTRAL",
      applicableState: null,
      categoryTag: "Entrepreneurship",
      benefits: "Illustrative interest-subsidized micro-enterprise seed capital.",
      benefitsHi: "रियायती ब्याज दर पर सूक्ष्म उद्यम पूंजी सहायता (डेमो)।",
      eligibilitySummary: "Urban household, income <= ₹3,50,000, female aged 21–55.",
      eligibilitySummaryHi: "शहरी परिवार, आय ₹3,50,000 तक, 21-55 वर्ष की महिला।",
      eligibilityRules: {
        areaTypes: ["URBAN"],
        requireIncomeKnown: true,
        maxAnnualIncome: 350000,
        memberCriteria: { minAge: 21, maxAge: 55, genders: ["FEMALE"] },
      },
      requiredDocuments: ["AADHAAR", "PAN", "BANK_PASSBOOK", "INCOME_CERTIFICATE"],
      applicationDeadline: new Date("2027-05-01"),
      officialApplicationUrl: "https://nulm.gov.in/",
      sourceUrl: "https://nulm.gov.in/",
      lastVerifiedDate: null,
      publicationStatus: "PUBLISHED",
      verificationStatus: "DEMO_RECORD",
    },
    {
      slug: "ai-draft-solar-irrigation-demo",
      name: "AI Draft: Solar Micro-Irrigation Pump Subsidy",
      nameHi: "एआई ड्राफ्ट: सोलर सूक्ष्म सिंचाई पंप सब्सिडी",
      description:
        "AI-extracted draft scheme guidelines for solar agricultural pump subsidy. Pending mandatory human review before publication.",
      descriptionHi:
        "सोलर कृषि पंप सब्सिडी के लिए एआई द्वारा तैयार ड्राफ्ट। प्रकाशन से पहले मानव समीक्षा आवश्यक है।",
      department: "Ministry of New & Renewable Energy (Draft)",
      departmentHi: "नवीन और नवीकरणीय ऊर्जा मंत्रालय (ड्राफ्ट)",
      level: "CENTRAL",
      applicableState: null,
      categoryTag: "Agriculture",
      benefits: "Up to 60% subsidy support as drafted from guideline text — verify official notification.",
      benefitsHi: "दिशानिर्देशों के अनुसार 60% तक सब्सिडी ड्राफ्ट — आधिकारिक अधिसूचना से पुष्टि करें।",
      eligibilitySummary: "Farmer households with income <= ₹4,00,000 (Draft — Unverified).",
      eligibilitySummaryHi: "₹4,00,000 तक आय वाले किसान परिवार (ड्राफ्ट — असत्यापित)।",
      eligibilityRules: {
        requireIncomeKnown: true,
        maxAnnualIncome: 400000,
        memberCriteria: { minAge: 18, occupations: ["Farmer"] },
      },
      requiredDocuments: ["AADHAAR", "BANK_PASSBOOK", "INCOME_CERTIFICATE", "OTHER"],
      applicationDeadline: null,
      officialApplicationUrl: "https://pmkusum.mnre.gov.in/",
      sourceUrl: "https://pmkusum.mnre.gov.in/",
      lastVerifiedDate: null,
      publicationStatus: "PENDING_REVIEW",
      verificationStatus: "DEMO_RECORD",
      aiGeneratedDraft: true,
      reviewNotes:
        "Generated by AI Assistant for Admin review. Verify state-wise subsidy split before publishing.",
    },
  ];

  const createdSchemes = [];
  for (const s of schemeSeeds) {
    const scheme = await prisma.scheme.upsert({
      where: { slug: s.slug },
      update: {
        name: s.name,
        nameHi: s.nameHi,
        description: s.description,
        descriptionHi: s.descriptionHi,
        department: s.department,
        departmentHi: s.departmentHi,
        level: s.level,
        applicableState: s.applicableState,
        categoryTag: s.categoryTag,
        benefits: s.benefits,
        benefitsHi: s.benefitsHi,
        eligibilitySummary: s.eligibilitySummary,
        eligibilitySummaryHi: s.eligibilitySummaryHi,
        eligibilityRules: s.eligibilityRules as Prisma.InputJsonValue,
        requiredDocuments: s.requiredDocuments,
        applicationDeadline: s.applicationDeadline,
        officialApplicationUrl: s.officialApplicationUrl,
        sourceUrl: s.sourceUrl,
        lastVerifiedDate: s.lastVerifiedDate,
        publicationStatus: s.publicationStatus,
        verificationStatus: s.verificationStatus,
        aiGeneratedDraft: s.aiGeneratedDraft ?? false,
        reviewNotes: s.reviewNotes ?? null,
      },
      create: {
        slug: s.slug,
        name: s.name,
        nameHi: s.nameHi,
        description: s.description,
        descriptionHi: s.descriptionHi,
        department: s.department,
        departmentHi: s.departmentHi,
        level: s.level,
        applicableState: s.applicableState,
        categoryTag: s.categoryTag,
        benefits: s.benefits,
        benefitsHi: s.benefitsHi,
        eligibilitySummary: s.eligibilitySummary,
        eligibilitySummaryHi: s.eligibilitySummaryHi,
        eligibilityRules: s.eligibilityRules as Prisma.InputJsonValue,
        requiredDocuments: s.requiredDocuments,
        applicationDeadline: s.applicationDeadline,
        officialApplicationUrl: s.officialApplicationUrl,
        sourceUrl: s.sourceUrl,
        lastVerifiedDate: s.lastVerifiedDate,
        version: 1,
        publicationStatus: s.publicationStatus,
        verificationStatus: s.verificationStatus,
        aiGeneratedDraft: s.aiGeneratedDraft ?? false,
        reviewNotes: s.reviewNotes ?? null,
        createdById: adminUser.id,
        approvedById: s.publicationStatus === "PUBLISHED" ? adminUser.id : null,
        publishedAt: s.publicationStatus === "PUBLISHED" ? new Date() : null,
      },
    });

    await prisma.schemeRuleVersion.upsert({
      where: { schemeId_version: { schemeId: scheme.id, version: 1 } },
      update: {},
      create: {
        schemeId: scheme.id,
        version: 1,
        eligibilityRules: s.eligibilityRules as Prisma.InputJsonValue,
        requiredDocuments: s.requiredDocuments,
        changeSummary: "Initial seeded scheme rule configuration",
        publishedById: adminUser.id,
      },
    });
    createdSchemes.push(scheme);
  }

  // 3. Seed Households (synthetic families assigned to citizen users & CSC operator)
  const existingH1 = await prisma.household.findFirst({
    where: { ownerId: citizenUser1.id, householdName: "Kumar Family – Nalanda" },
  });

  const household1 =
    existingH1 ??
    (await prisma.household.create({
      data: {
        householdName: "Kumar Family – Nalanda",
        state: "Bihar",
        district: "Nalanda",
        pinCode: "803101",
        annualIncomeRange: "₹1,00,000 – ₹1,50,000",
        annualIncomeNumeric: 135000,
        areaType: "RURAL",
        socialCategory: "OBC",
        isBpl: true,
        followUpStatus: "Income Certificate Renewal Pending",
        followUpNotes: "Assist with e-District income certificate and NMMSS scholarship upload.",
        nextFollowUpDate: new Date("2027-01-10"),
        ownerId: citizenUser1.id,
        assignedOperatorId: operatorUser.id,
        members: {
          create: [
            {
              name: "Ramesh Kumar",
              age: 44,
              gender: "MALE",
              occupation: "Farmer",
              education: "10th Pass",
              employmentStatus: "SELF_EMPLOYED",
              annualIncome: 135000,
              maritalStatus: "MARRIED",
              relationToHead: "SELF",
            },
            {
              name: "Meena Devi",
              age: 39,
              gender: "FEMALE",
              occupation: "Tailor",
              education: "8th Pass",
              employmentStatus: "SELF_EMPLOYED",
              maritalStatus: "MARRIED",
              relationToHead: "SPOUSE",
            },
            {
              name: "Aarav Kumar",
              age: 16,
              gender: "MALE",
              occupation: "Student",
              education: "Class 10",
              employmentStatus: "STUDENT",
              isStudent: true,
              maritalStatus: "SINGLE",
              relationToHead: "SON",
            },
            {
              name: "Kavya Kumari",
              age: 8,
              gender: "FEMALE",
              occupation: "Student",
              education: "Class 3",
              employmentStatus: "STUDENT",
              isStudent: true,
              maritalStatus: "SINGLE",
              relationToHead: "DAUGHTER",
            },
            {
              name: "Ramprasad Mahto",
              age: 68,
              gender: "MALE",
              occupation: "Retired Farmer",
              education: "Primary",
              employmentStatus: "RETIRED",
              maritalStatus: "MARRIED",
              relationToHead: "FATHER",
            },
          ],
        },
        documents: {
          create: [
            { category: "AADHAAR", title: "Family Aadhaar Cards", status: "AVAILABLE", notes: "Synthetic demo entry" },
            { category: "BANK_PASSBOOK", title: "SBI Jan Dhan DBT Passbook", status: "AVAILABLE" },
            { category: "RATION_CARD", title: "PHH Ration Card", status: "AVAILABLE" },
            { category: "DOMICILE_CERTIFICATE", title: "Bihar Residence Certificate", status: "AVAILABLE" },
            { category: "INCOME_CERTIFICATE", title: "Annual Income Certificate", status: "MISSING", notes: "Need renewal from Circle Office" },
            { category: "EDUCATIONAL_CERTIFICATES", title: "Aarav Class 9 Marksheet", status: "AVAILABLE" },
            { category: "OTHER", title: "Land Possession Record (LPC)", status: "AVAILABLE" },
          ],
        },
      },
    }));

  const existingH2 = await prisma.household.findFirst({
    where: { ownerId: citizenUser2.id, householdName: "Devi Household – Pune" },
  });

  const household2 =
    existingH2 ??
    (await prisma.household.create({
      data: {
        householdName: "Devi Household – Pune",
        state: "Maharashtra",
        district: "Pune",
        pinCode: "411001",
        annualIncomeRange: "₹1,50,000 – ₹2,50,000",
        annualIncomeNumeric: 210000,
        areaType: "URBAN",
        socialCategory: "SC",
        isBpl: false,
        followUpStatus: "Ready for PM SVANidhi Submission",
        followUpNotes: "Verify street vending certificate and PAN linkage.",
        nextFollowUpDate: new Date("2027-01-15"),
        ownerId: citizenUser2.id,
        assignedOperatorId: operatorUser.id,
        members: {
          create: [
            {
              name: "Sunita Devi",
              age: 34,
              gender: "FEMALE",
              occupation: "Street Vendor",
              education: "12th Pass",
              employmentStatus: "SELF_EMPLOYED",
              annualIncome: 210000,
              maritalStatus: "MARRIED",
              relationToHead: "SELF",
            },
            {
              name: "Priya Kamble",
              age: 20,
              gender: "FEMALE",
              occupation: "College Student",
              education: "B.A. 2nd Year",
              employmentStatus: "STUDENT",
              isStudent: true,
              maritalStatus: "SINGLE",
              relationToHead: "DAUGHTER",
            },
          ],
        },
        documents: {
          create: [
            { category: "AADHAAR", title: "Aadhaar Card (Synthetic)", status: "AVAILABLE" },
            { category: "BANK_PASSBOOK", title: "Bank of Maharashtra Passbook", status: "AVAILABLE" },
            { category: "CASTE_CERTIFICATE", title: "SC Caste Certificate", status: "AVAILABLE" },
            { category: "INCOME_CERTIFICATE", title: "Tehsildar Income Certificate", status: "AVAILABLE" },
            { category: "EDUCATIONAL_CERTIFICATES", title: "Priya College Bonafide", status: "AVAILABLE" },
            { category: "DOMICILE_CERTIFICATE", title: "Maharashtra Domicile", status: "MISSING" },
            { category: "PAN", title: "PAN Card", status: "MISSING" },
          ],
        },
      },
    }));

  // 4. Evaluate eligibility for seeded households
  for (const hId of [household1.id, household2.id]) {
    const h = await prisma.household.findUnique({
      where: { id: hId },
      include: { members: true, documents: { select: { category: true, status: true } } },
    });
    if (!h) continue;
    for (const scheme of createdSchemes.filter((s) => s.publicationStatus === "PUBLISHED")) {
      const result = evaluateHouseholdForScheme(h, {
        id: scheme.id,
        slug: scheme.slug,
        name: scheme.name,
        nameHi: scheme.nameHi,
        level: scheme.level,
        applicableState: scheme.applicableState,
        version: scheme.version,
        eligibilityRules: scheme.eligibilityRules as unknown as SchemeEligibilityRules,
        requiredDocuments: scheme.requiredDocuments,
      });
      await prisma.eligibilityEvaluation.upsert({
        where: { householdId_schemeId: { householdId: h.id, schemeId: scheme.id } },
        update: {
          schemeVersion: result.schemeVersion,
          status: result.status,
          matchedMemberNames: result.matchedMemberNames,
          missingDocuments: result.missingDocuments,
          explanationEn: result.explanationEn,
          explanationHi: result.explanationHi,
          criteriaBreakdown: result.criteriaBreakdown as unknown as Prisma.InputJsonValue,
        },
        create: {
          householdId: h.id,
          schemeId: scheme.id,
          schemeVersion: result.schemeVersion,
          status: result.status,
          matchedMemberNames: result.matchedMemberNames,
          missingDocuments: result.missingDocuments,
          explanationEn: result.explanationEn,
          explanationHi: result.explanationHi,
          criteriaBreakdown: result.criteriaBreakdown as unknown as Prisma.InputJsonValue,
        },
      });
    }
  }

  // 5. Sample Applications
  const pmKisan = createdSchemes.find((s) => s.slug === "pm-kisan");
  const nmmss = createdSchemes.find((s) => s.slug === "nmmss-scholarship");
  const ssy = createdSchemes.find((s) => s.slug === "sukanya-samriddhi-yojana");
  const postMatric = createdSchemes.find((s) => s.slug === "post-matric-scholarship-sc");

  if (pmKisan) {
    await prisma.application.upsert({
      where: { householdId_schemeId: { householdId: household1.id, schemeId: pmKisan.id } },
      update: {},
      create: {
        householdId: household1.id,
        schemeId: pmKisan.id,
        status: "APPROVED",
        referenceNumber: "PMK-BR-2026-88412",
        appliedDate: new Date("2026-08-18"),
        nextAction: "Verify e-KYC status before next installment",
        nextActionDate: new Date("2027-01-20"),
        notes: "Seeded demonstration application record.",
        createdById: citizenUser1.id,
      },
    });
  }

  if (nmmss) {
    await prisma.application.upsert({
      where: { householdId_schemeId: { householdId: household1.id, schemeId: nmmss.id } },
      update: {},
      create: {
        householdId: household1.id,
        schemeId: nmmss.id,
        status: "DOCUMENTS_PENDING",
        referenceNumber: "NSP-2026-44109",
        nextAction: "Upload renewed Income Certificate via e-District",
        nextActionDate: new Date("2027-01-12"),
        notes: "Aarav's scholarship waiting on updated income certificate.",
        createdById: operatorUser.id,
      },
    });
  }

  if (ssy) {
    await prisma.application.upsert({
      where: { householdId_schemeId: { householdId: household1.id, schemeId: ssy.id } },
      update: {},
      create: {
        householdId: household1.id,
        schemeId: ssy.id,
        status: "READY_TO_APPLY",
        nextAction: "Visit India Post office with birth certificate & Aadhaar",
        nextActionDate: new Date("2027-01-25"),
        notes: "For Kavya Kumari (Age 8).",
        createdById: citizenUser1.id,
      },
    });
  }

  if (postMatric) {
    await prisma.application.upsert({
      where: { householdId_schemeId: { householdId: household2.id, schemeId: postMatric.id } },
      update: {},
      create: {
        householdId: household2.id,
        schemeId: postMatric.id,
        status: "UNDER_REVIEW",
        referenceNumber: "MAHADBT-2026-71204",
        appliedDate: new Date("2026-11-05"),
        nextAction: "Track institute verification desk approval",
        nextActionDate: new Date("2027-01-18"),
        notes: "Submitted for Priya Kamble.",
        createdById: citizenUser2.id,
      },
    });
  }

  // 6. Seed Notifications & Audit Logs
  const existingNotifs = await prisma.notification.count({ where: { userId: citizenUser1.id } });
  if (existingNotifs === 0) {
    await prisma.notification.createMany({
      data: [
        {
          userId: citizenUser1.id,
          householdId: household1.id,
          type: "MISSING_DOCUMENT",
          title: "Missing Document: Income Certificate",
          titleHi: "लापता दस्तावेज़: आय प्रमाण पत्र",
          message:
            "Uploading an Income Certificate unlocks 3 additional scholarships and housing schemes for Kumar Family – Nalanda.",
          messageHi:
            "आय प्रमाण पत्र अपलोड करने से कुमार परिवार के लिए 3 अतिरिक्त छात्रवृत्ति व आवास योजनाएं खुलेंगी।",
          actionUrl: "/dashboard/documents",
        },
        {
          userId: citizenUser1.id,
          householdId: household1.id,
          type: "DEADLINE",
          title: "Upcoming Deadline: NMMSS Scholarship",
          titleHi: "आगामी अंतिम तिथि: NMMSS छात्रवृत्ति",
          message: "Complete your Income Certificate upload before January 31, 2027.",
          messageHi: "31 जनवरी 2027 से पहले आय प्रमाण पत्र अपलोड पूरा करें।",
          actionUrl: "/dashboard/applications",
        },
      ],
    });
  }

  const existingLogs = await prisma.auditLog.count();
  if (existingLogs === 0) {
    await prisma.auditLog.createMany({
      data: [
        {
          actorId: adminUser.id,
          actorEmail: adminUser.email,
          actorRole: "ADMIN",
          action: "SEED_SCHEMES_PUBLISHED",
          entityType: "Scheme",
          metadata: { count: createdSchemes.length },
        },
        {
          actorId: operatorUser.id,
          actorEmail: operatorUser.email,
          actorRole: "OPERATOR",
          action: "HOUSEHOLD_REVIEWED",
          entityType: "Household",
          entityId: household1.id,
          householdId: household1.id,
          metadata: { note: "Initial CSC document gap check completed" },
        },
      ],
    });
  }

  console.log("Seed completed successfully!");
  console.log("Demo accounts (Password: Demo@12345):");
  console.log("  Citizen:  citizen@schemescout.demo");
  console.log("  Operator: operator@schemescout.demo");
  console.log("  Admin:    admin@schemescout.demo");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
