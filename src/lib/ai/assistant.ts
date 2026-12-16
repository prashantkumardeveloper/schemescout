import type { DocumentCategory, SchemeLevel } from "@prisma/client";
import type { SchemeEligibilityRules } from "@/lib/eligibility/types";

export interface AssistantRequest {
  message: string;
  language: "en" | "hi";
  schemeContext?: {
    name: string;
    nameHi: string;
    department: string;
    benefits: string;
    benefitsHi: string;
    eligibilitySummary: string;
    eligibilitySummaryHi: string;
    requiredDocuments: string[];
    sourceUrl: string;
  } | null;
  eligibilityContext?: {
    status: string;
    explanationEn: string;
    explanationHi: string;
    missingDocuments: string[];
  } | null;
}

export interface AssistantResponse {
  reply: string;
  mode: "openai" | "gemini" | "demo";
  model: string;
}

const SYSTEM_PROMPT = `You are SchemeScout Assistant, a helpful, neutral, bilingual (English & Hindi) informational assistant for government welfare schemes in India.
Strict Rules:
1. SchemeScout is an independent informational platform, NOT an official government portal.
2. NEVER decide or override deterministic eligibility rules yourself; explain the provided deterministic criteria and missing documents clearly.
3. Do NOT fabricate official government URLs, amounts, or deadlines that were not provided in the context.
4. Answer in simple, citizen-friendly language. Respond in Hindi (Devanagari script) when language="hi" or when the user asks in Hindi; otherwise respond in clear English.`;

export async function askSchemeScoutAssistant(
  req: AssistantRequest
): Promise<AssistantResponse> {
  const provider = (process.env.AI_PROVIDER || "demo").toLowerCase();
  const contextBlock = [
    req.schemeContext
      ? `Scheme: ${req.schemeContext.name} (${req.schemeContext.nameHi}) | Dept: ${req.schemeContext.department} | Benefits: ${req.schemeContext.benefits} | Summary: ${req.schemeContext.eligibilitySummary} | Required Docs: ${req.schemeContext.requiredDocuments.join(", ")} | Source: ${req.schemeContext.sourceUrl}`
      : null,
    req.eligibilityContext
      ? `Deterministic Eligibility Evaluation: Status=${req.eligibilityContext.status} | Explanation=${req.eligibilityContext.explanationEn} | Missing Docs=${req.eligibilityContext.missingDocuments.join(", ") || "None"}`
      : null,
  ]
    .filter(Boolean)
    .join("\n");

  const userPrompt = `Preferred language: ${req.language === "hi" ? "Hindi" : "English"}\n${
    contextBlock ? `Context:\n${contextBlock}\n\n` : ""
  }User question: ${req.message}`;

  // Try OpenAI if configured
  if (provider === "openai" && process.env.OPENAI_API_KEY) {
    const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          temperature: 0.3,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: userPrompt },
          ],
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const content = data.choices?.[0]?.message?.content?.trim();
        if (content) {
          return { reply: content, mode: "openai", model };
        }
      }
    } catch (err) {
      console.warn("[AI] OpenAI request failed, falling back to demo mode:", err instanceof Error ? err.message : "unknown");
    }
  }

  // Try Gemini if configured
  if (provider === "gemini" && process.env.GEMINI_API_KEY) {
    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
          process.env.GEMINI_API_KEY
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: `${SYSTEM_PROMPT}\n\n${userPrompt}` }] }],
          }),
        }
      );
      if (res.ok) {
        const data = (await res.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const content = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (content) {
          return { reply: content, mode: "gemini", model };
        }
      }
    } catch (err) {
      console.warn("[AI] Gemini request failed, falling back to demo mode:", err instanceof Error ? err.message : "unknown");
    }
  }

  // Deterministic Demo Mode fallback (functional even without an external LLM key)
  return {
    reply: buildDemoAssistantReply(req),
    mode: "demo",
    model: "schemescout-demo-assistant",
  };
}

function buildDemoAssistantReply(req: AssistantRequest): string {
  const isHi = req.language === "hi" || /[\u0900-\u097F]/.test(req.message);
  const q = req.message.toLowerCase();

  if (req.schemeContext) {
    const s = req.schemeContext;
    if (isHi) {
      const parts = [
        `**${s.nameHi} (${s.name})** — सरल विवरण:`,
        `• **विभाग:** ${s.department}`,
        `• **मुख्य लाभ:** ${s.benefitsHi}`,
        `• **पात्रता सारांश:** ${s.eligibilitySummaryHi}`,
        `• **आवश्यक दस्तावेज़:** ${s.requiredDocuments.join(", ") || "कृपया आधिकारिक दिशानिर्देश देखें"}`,
      ];
      if (req.eligibilityContext) {
        parts.push(`• **आपके परिवार की जांच:** ${req.eligibilityContext.explanationHi}`);
      }
      parts.push(
        `\n*नोट: यह Demo Mode उत्तर है। अंतिम आवेदन से पहले आधिकारिक स्रोत (${s.sourceUrl}) पर नियमों की पुष्टि अवश्य करें।*`
      );
      return parts.join("\n");
    }

    const parts = [
      `**${s.name}** — Simple Explanation:`,
      `• **Department:** ${s.department}`,
      `• **Key Benefits:** ${s.benefits}`,
      `• **Eligibility Summary:** ${s.eligibilitySummary}`,
      `• **Required Documents:** ${s.requiredDocuments.join(", ") || "Check official portal"}`,
    ];
    if (req.eligibilityContext) {
      parts.push(`• **Your Deterministic Check:** ${req.eligibilityContext.explanationEn}`);
    }
    parts.push(
      `\n*Note: Running in Assistant Demo Mode (no external LLM API key required). Always verify details at the official source: ${s.sourceUrl}*`
    );
    return parts.join("\n");
  }

  if (q.includes("document") || q.includes("दस्तावेज़") || q.includes("aadhaar") || q.includes("income")) {
    return isHi
      ? "अधिकांश सरकारी योजनाओं के लिए आधार कार्ड, बैंक पासबुक (DBT सक्षम), आय प्रमाण पत्र, निवास प्रमाण पत्र और राशन कार्ड प्रमुख दस्तावेज़ होते हैं। आप **Document Inventory** पेज से देख सकते हैं कि कौन से दस्तावेज़ उपलब्ध हैं और कमी वाले दस्तावेज़ e-District या नजदीकी CSC केंद्र से बनवाए जा सकते हैं।"
      : "Most welfare schemes require Aadhaar Card, an Aadhaar-seeded Bank Passbook (DBT), Income Certificate, Domicile Certificate, and Ration Card. Visit your **Document Inventory** page to see missing items and step-by-step guidance on obtaining them via e-District or a CSC center.";
  }

  if (q.includes("eligib") || q.includes("पात्र") || q.includes("how")) {
    return isHi
      ? "SchemeScout आपकी पात्रता की गणना पूरी तरह से **नियम-आधारित (Deterministic) इंजन** से करता है — यह आपकी आय, राज्य, ग्रामीण/शहरी श्रेणी, परिवार के सदस्यों की आयु व व्यवसाय और उपलब्ध दस्तावेजों की जांच करता है। AI का उपयोग केवल योजनाओं को सरल भाषा में समझाने के लिए किया जाता है।"
      : "SchemeScout calculates eligibility using a **deterministic rules engine** based on your household's state, income, rural/urban area, family members' age/occupation, and uploaded documents. AI is used only to explain guidelines in plain English or Hindi—never to guess eligibility.";
  }

  return isHi
    ? "नमस्ते! मैं **SchemeScout Assistant** हूँ (Demo Mode)। आप मुझसे किसी भी सरकारी योजना का सरल सारांश, आवश्यक दस्तावेज़, या अपनी पात्रता का कारण हिंदी या अंग्रेज़ी में पूछ सकते हैं। कृपया कोई योजना चुनें या अपना प्रश्न लिखें।"
    : "Hello! I am **SchemeScout Assistant** (Demo Mode). Ask me to explain any government scheme in plain language, summarize required documents, or clarify your household's deterministic eligibility results in English or Hindi.";
}

export interface GeneratedSchemeDraft {
  name: string;
  nameHi: string;
  department: string;
  departmentHi: string;
  level: SchemeLevel;
  applicableState: string | null;
  categoryTag: string;
  description: string;
  descriptionHi: string;
  benefits: string;
  benefitsHi: string;
  eligibilitySummary: string;
  eligibilitySummaryHi: string;
  eligibilityRules: SchemeEligibilityRules;
  requiredDocuments: DocumentCategory[];
  reviewNotes: string;
  mode: "openai" | "gemini" | "demo";
}

/**
 * Generates a structured scheme draft from raw guideline text.
 * Always marks aiGeneratedDraft=true and publicationStatus=PENDING_REVIEW
 * so human admins must inspect and approve before publishing.
 */
export async function generateSchemeDraftFromGuidelines(input: {
  title: string;
  guidelineText: string;
  sourceUrl: string;
}): Promise<GeneratedSchemeDraft> {
  const lower = input.guidelineText.toLowerCase();
  const isRuralOnly = lower.includes("rural") && !lower.includes("urban");
  const isFarmer = lower.includes("farmer") || lower.includes("agriculture");
  const isStudent = lower.includes("student") || lower.includes("scholarship");
  const isWoman = lower.includes("women") || lower.includes("girl") || lower.includes("maternity");
  const isSenior = lower.includes("senior") || lower.includes("old age") || lower.includes("60 years");

  const incomeMatch = input.guidelineText.match(/(?:rs\.?|inr|₹)\s*([\d,]+)/i);
  const parsedIncome = incomeMatch ? Number(incomeMatch[1].replace(/,/g, "")) : 250000;

  const requiredDocs: DocumentCategory[] = ["AADHAAR", "BANK_PASSBOOK"];
  if (parsedIncome) requiredDocs.push("INCOME_CERTIFICATE");
  if (isStudent) requiredDocs.push("EDUCATIONAL_CERTIFICATES");
  if (lower.includes("ration")) requiredDocs.push("RATION_CARD");
  if (lower.includes("caste") || lower.includes("sc/st")) requiredDocs.push("CASTE_CERTIFICATE");

  const rules: SchemeEligibilityRules = {
    requireIncomeKnown: true,
    maxAnnualIncome: Number.isFinite(parsedIncome) && parsedIncome > 0 ? parsedIncome : 250000,
    ...(isRuralOnly ? { areaTypes: ["RURAL"] } : {}),
    ...(isFarmer || isStudent || isWoman || isSenior
      ? {
          memberCriteria: {
            ...(isSenior ? { minAge: 60 } : {}),
            ...(isWoman ? { genders: ["FEMALE"] } : {}),
            ...(isFarmer ? { occupations: ["Farmer", "Agricultural Labourer"] } : {}),
            ...(isStudent ? { requireStudent: true } : {}),
          },
        }
      : {}),
  };

  return {
    name: input.title.trim(),
    nameHi: `${input.title.trim()} (ड्राफ्ट समीक्षाधीन)`,
    department: "Department of Social Welfare (Draft — Verify Before Approval)",
    departmentHi: "समाज कल्याण विभाग (समीक्षाधीन ड्राफ्ट)",
    level: lower.includes("state") ? "STATE" : "CENTRAL",
    applicableState: null,
    categoryTag: isFarmer
      ? "Agriculture"
      : isStudent
      ? "Education"
      : isWoman
      ? "Women & Child"
      : "Social Welfare",
    description: input.guidelineText.slice(0, 420),
    descriptionHi: "एआई द्वारा तैयार प्रारंभिक योजना सारांश। प्रकाशन से पहले व्यवस्थापक द्वारा सत्यापन आवश्यक है।",
    benefits: "Extracted from guideline draft — human admin must confirm exact benefit amount and schedule.",
    benefitsHi: "ड्राफ्ट दिशानिर्देशों से प्राप्त — प्रकाशन से पूर्व व्यवस्थापक द्वारा सटीक लाभ की पुष्टि आवश्यक है।",
    eligibilitySummary: `Draft rules extracted for review (max income ₹${(rules.maxAnnualIncome ?? 250000).toLocaleString("en-IN")}).`,
    eligibilitySummaryHi: `समीक्षा के लिए प्रारंभिक पात्रता नियम तैयार किए गए हैं।`,
    eligibilityRules: rules,
    requiredDocuments: Array.from(new Set(requiredDocs)),
    reviewNotes: `AI-assisted draft extracted from source (${input.sourceUrl}). Human verification required before publishing.`,
    mode: "demo",
  };
}
