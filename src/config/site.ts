/**
 * Centralized site & developer branding configuration.
 * Update details here to reflect across the footer, About section,
 * Contact & Support page, and metadata without touching page code.
 */
export const siteConfig = {
  name: "SchemeScout",
  tagline: "Discover Benefits. Simplify Eligibility. Empower Every Household.",
  taglineHi: "लाभ खोजें। पात्रता सरल बनाएं। हर परिवार को सशक्त बनाएं।",
  description:
    "AI-assisted government scheme discovery and household benefits management platform for families, CSC operators, and NGO workers.",
  disclaimer:
    "SchemeScout is an independent informational platform and is NOT an official government portal. Always verify final guidelines on the official department website before applying.",
  disclaimerHi:
    "SchemeScout एक स्वतंत्र सूचनात्मक प्लेटफॉर्म है और यह कोई आधिकारिक सरकारी पोर्टल नहीं है। आवेदन करने से पहले हमेशा संबंधित विभाग की आधिकारिक वेबसाइट पर अंतिम दिशानिर्देशों की पुष्टि करें।",
  developer: {
    name: "Prashant Kumar",
    role: "Full-Stack Software Engineer & Platform Architect",
    email: "developer.prashant.kumar@gmail.com",
    mobile: "+91 8102985206",
    mobileHref: "tel:+918102985206",
    emailHref: "mailto:developer.prashant.kumar@gmail.com",
    attribution: "Developed with ❤️ by Prashant Kumar",
    githubUrl: "https://github.com/prashantkumardeveloper/schemescout",
  },
  support: {
    responseWindow: "Within 24–48 business hours",
    hours: "Monday – Saturday, 10:00 AM – 6:00 PM IST",
  },
} as const;
