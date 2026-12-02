/**
 * Centralized Configuration for AI Secrets Revealed Masterclass
 * Toggle `ADMISSIONS_OPEN` to pause or resume enrollments across the entire landing page.
 */
export const AI_MASTERCLASS_CONFIG = {
    ADMISSIONS_OPEN: true,

    PROGRAM_NAME: "AI Secrets Revealed Masterclass",
    PROGRAM_FULL_NAME: "AI Secrets Revealed & Business Automation Masterclass",
    ORGANIZATION_NAME: "TECH TYCOON DIGITAL SOLUTION LLP",

    SCHEDULE: {
        dayLabel: "Every Friday (Tentative)",
        timeLabel: "5:30 PM – 8:30 PM IST",
        shortLabel: "Every Friday • 5:30 PM – 8:30 PM IST",
        fullLabel: "Tentative Every Friday (5:30 PM - 8:30 PM IST)",
        duration: "3-Hours Live Intensive Workshop",
        language: "Tamil & English (Bilingual)",
        platform: "Live Online Classroom",
        communityNote: "Confirmed session date & Live classroom link shared inside our Official WhatsApp Community after enrollment.",
    },

    PRICING: {
        standardPrice: 99,
        standardOriginalPrice: 999,
        toolkitAddonPrice: 400,
        completePrice: 499,
        completeOriginalPrice: 10000,
        currencySymbol: "₹",
        gstNote: "Inclusive of 18% GST • Official GST Tax Invoice Included",
    },

    STATS: {
        rating: "4.9/5",
        delegatesCount: "4,850+",
        workshopsCount: "50+",
        toolsCount: "10+",
    },

    TOOLKIT_ITEMS: [
        {
            number: "1",
            title: "Session PDF Material",
            desc: "Complete slide deck, step-by-step SOPs, and structured prompt blueprints.",
        },
        {
            number: "2",
            title: "10+ AI Tool Kit",
            desc: "Curated enterprise AI productivity stack across content, design, and automation.",
        },
        {
            number: "3",
            title: "Multiple AI Agent Links",
            desc: "Ready-to-use custom AI assistants calibrated for sales, marketing, and operations.",
        },
        {
            number: "4",
            title: "10+ Secret AI Websites",
            desc: "High-leverage hidden AI utilities to automate media, research, and workflows.",
        },
    ],

    LINKS: {
        appsScriptUrl:
            "https://script.google.com/macros/s/AKfycby0fX7tjbOciJbg0Mw1SRMhlazBe4FG1Ko-f5mIFCW6Y7zGKHGZjdUZQKXclfye1FzegA/exec",
        whatsappCommunity: "https://chat.whatsapp.com/EpsuzpxGz6F98ml2GUBejC",
        supportPhoneDisplay: "+91 63792 09689",
        supportPhoneRaw: "+916379209689",
        billingPhoneDisplay: "+91 7558133039",
        supportEmail: "support@techtycoon.in",
    },
} as const;
