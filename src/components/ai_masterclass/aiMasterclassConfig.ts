/**
 * Centralized Configuration for AI Secrets Revealed Masterclasses
 * Supports 4 Specialized Tracks:
 *  1. AI for Business (3-Hour Live Interactive Masterclass — No fixed Friday schedule)
 *  2. AI for Working Professionals (Upcoming Batch — Date Announced Soon)
 *  3. AI for Teachers (Upcoming Batch — Date Announced Soon)
 *  4. AI for Students — Career Guidance with AI (Upcoming Batch — Date Announced Soon)
 */

export type MasterclassTrackId = "business" | "professionals" | "teachers" | "students";

export interface MasterclassTrackModule {
    number: string;
    label: string;
    duration: string;
    title: string;
    desc: string;
    tools: string[];
    deliverable: string;
    points: string[];
}

export interface MasterclassTrack {
    id: MasterclassTrackId;
    name: string;
    shortName: string;
    subtitle: string;
    audienceLabel: string;
    badgeText: string;
    scheduleFixed: boolean;
    scheduleDay: string;
    scheduleTime: string;
    scheduleShort: string;
    scheduleNote: string;
    outcomeHeadline: string;
    description: string;
    whatsappCommunity: string;
    highlights: string[];
    tools: string[];
    modules: MasterclassTrackModule[];
}

export const MASTERCLASS_TRACKS: MasterclassTrack[] = [
    {
        id: "business",
        name: "AI for Business",
        shortName: "Business",
        subtitle: "Business Automation, Marketing & Growth Systems",
        audienceLabel: "Business Owners, Founders & Entrepreneurs",
        badgeText: "3-Hour Live Interactive Masterclass",
        scheduleFixed: false,
        scheduleDay: "Live Interactive Session",
        scheduleTime: "3-Hour Live Session",
        scheduleShort: "3-Hour Live Interactive Session",
        scheduleNote: "Joining link & session updates will be shared in our Official WhatsApp Community after registration.",
        outcomeHeadline: "Learn AI basics, prompt engineering, business generative model & chatbot creation",
        description: "Learn basics of AI, prompt engineering tactics, business generative model (generate company name, logo, poster, website, video & song), chatbot creation, and AI tools from a business perspective.",
        whatsappCommunity: "https://chat.whatsapp.com/EIxqrADitiiI9qkCGrBy4r",
        highlights: [
            "Custom AI Business Advisor calibrated to your brand",
            "Automated marketing copy, ad scripts & client proposals",
            "AI brand kits, pitch decks & promo videos in minutes",
            "24/7 lead qualification & sales outreach frameworks",
        ],
        tools: ["ChatGPT", "Claude AI", "Canva AI", "Gamma", "ElevenLabs"],
        modules: [
            {
                number: "01",
                label: "Module 01",
                duration: "45 Minutes",
                title: "AI Fundamentals & Custom Business Advisors",
                desc: "Configure ChatGPT and Claude into a specialized 24/7 strategic business advisor aligned with your brand tone and operations.",
                tools: ["ChatGPT", "Claude AI", "Custom Instructions"],
                deliverable: "A calibrated AI business assistant tailored to your organization.",
                points: [
                    "How modern AI models solve daily business bottlenecks",
                    "Configuring persistent business memory and brand voice",
                    "Deploying specialized AI personas for Strategy, Sales & Marketing",
                    "Eliminating hallucinations for reliable client-facing outputs",
                ],
            },
            {
                number: "02",
                label: "Module 02",
                duration: "60 Minutes",
                title: "Structured Prompting for Sales, Marketing & Proposals",
                desc: "Master enterprise prompt frameworks to generate marketing funnels, high-converting proposals, and outreach sequences.",
                tools: ["RTFC Framework", "Sales Prompts", "Campaign Copy"],
                deliverable: "50+ business-ready prompt templates for marketing and operations.",
                points: [
                    "The 4-part structured prompt framework for accurate first-pass output",
                    "Generating 30 days of LinkedIn, Instagram & ad copy in 30 minutes",
                    "Drafting persuasive B2B/B2C proposals and WhatsApp follow-ups",
                    "Building automated customer response and SOP workflows",
                ],
            },
            {
                number: "03",
                label: "Module 03",
                duration: "75 Minutes",
                title: "Live Brand Identity, Pitch Decks & Media Automation",
                desc: "Experience a live end-to-end build of a corporate digital presence—brand visuals, pitch deck, voiceover, and promotional video.",
                tools: ["Canva AI", "Gamma App", "ElevenLabs", "AI Visuals"],
                deliverable: "Complete brand kit: Creatives, Pitch Deck & Promo Video Script.",
                points: [
                    "Developing sharp brand positioning and offer messaging",
                    "Designing scroll-stopping marketing creatives without an agency",
                    "Creating studio-grade AI voiceovers and promotional videos",
                    "Generating client-ready presentation decks in under 10 minutes",
                ],
            },
        ],
    },
    {
        id: "professionals",
        name: "AI for Working Professionals",
        shortName: "Working Professionals",
        subtitle: "Workplace Productivity, Reporting & Career Acceleration",
        audienceLabel: "Corporate Employees, Managers & Team Leads",
        badgeText: "Upcoming Batch • Date Announced Soon",
        scheduleFixed: false,
        scheduleDay: "Upcoming Batch (Date TBA)",
        scheduleTime: "3-Hour Live Session",
        scheduleShort: "Date Announced in WhatsApp Community",
        scheduleNote: "The exact session date and timing for the AI for Working Professionals batch will be announced inside our Official WhatsApp Community after registration.",
        outcomeHeadline: "Cut 10+ hours of weekly office work & stand out as an AI-ready leader",
        description: "Accelerate daily corporate tasks—from executive emails, meeting summaries, and Excel/data insights to management presentations and workflow automation.",
        whatsappCommunity: "https://chat.whatsapp.com/CWsR7KiGTxfKWB54Vb2K3N",
        highlights: [
            "Automate reports, executive summaries & meeting minutes",
            "Master AI for Excel formulas, data analysis & presentations",
            "Draft polished stakeholder emails & documentation in seconds",
            "Build personal AI workflows to fast-track promotions",
        ],
        tools: ["ChatGPT", "Claude AI", "Gamma", "Excel + AI", "Notion AI"],
        modules: [
            {
                number: "01",
                label: "Module 01",
                duration: "45 Minutes",
                title: "Personal AI Copilot for Daily Office Productivity",
                desc: "Set up AI assistants tailored to your corporate role so routine emails, briefs, and research take minutes instead of hours.",
                tools: ["ChatGPT", "Claude AI", "Role Personas"],
                deliverable: "Your custom workplace AI assistant for daily corporate tasks.",
                points: [
                    "Turning messy notes into executive emails & action plans",
                    "Summarizing long PDFs, policy docs & client threads accurately",
                    "Setting up reusable role-specific AI instructions safely",
                    "Smart privacy practices when using AI at work",
                ],
            },
            {
                number: "02",
                label: "Module 02",
                duration: "60 Minutes",
                title: "AI for Data Analysis, Excel & Executive Reporting",
                desc: "Use AI to clean data, write complex spreadsheet formulas, extract KPIs, and produce crisp leadership summaries.",
                tools: ["AI + Excel", "Data Insights", "Structured Prompting"],
                deliverable: "Automated reporting & spreadsheet prompt library.",
                points: [
                    "Generating complex Excel formulas & pivot logic using plain English",
                    "Converting raw tables into executive KPI summaries & narratives",
                    "Building weekly status reports, SOPs & project trackers in minutes",
                    "Structured prompt templates for problem-solving and decision briefs",
                ],
            },
            {
                number: "03",
                label: "Module 03",
                duration: "75 Minutes",
                title: "Instant Management Presentations & Career Positioning",
                desc: "Create boardroom-ready slide decks in under 10 minutes and build an AI-powered productivity portfolio.",
                tools: ["Gamma App", "Canva AI", "LinkedIn AI"],
                deliverable: "Boardroom presentation template & AI skill showcase.",
                points: [
                    "Turning rough outlines into polished presentation decks rapidly",
                    "Visualizing project roadmaps, workflows & stakeholder updates",
                    "Automating meeting transcripts into assigned team tasks",
                    "Positioning yourself as the go-to AI champion in your organization",
                ],
            },
        ],
    },
    {
        id: "teachers",
        name: "AI for Teachers",
        shortName: "Teachers",
        subtitle: "Smart Lesson Planning, Teaching Aids & Assessment Automation",
        audienceLabel: "School Teachers, College Faculty & Educators",
        badgeText: "Date: To Be Announced • 5:30 PM – 8:30 PM IST",
        scheduleFixed: false,
        scheduleDay: "To Be Announced",
        scheduleTime: "5:30 PM – 8:30 PM IST",
        scheduleShort: "Date: To Be Announced • 5:30 PM – 8:30 PM IST",
        scheduleNote: "Session Date: To Be Announced • Timing: 5:30 PM – 8:30 PM IST. The confirmed date and live classroom link will be announced inside our Teachers WhatsApp Community after registration.",
        outcomeHeadline: "Prepare engaging lessons, quizzes & teaching materials 5x faster",
        description: "Transform classroom preparation with AI—generate structured lesson plans, bilingual explanations, visual slides, question papers, and personalized worksheets effortlessly.",
        whatsappCommunity: "https://chat.whatsapp.com/Hl9WXMEnMgV1OHQFLWlMv7",
        highlights: [
            "Generate syllabus-aligned lesson plans & teaching scripts",
            "Create visual classroom slides, diagrams & storytelling aids",
            "Build instant quizzes, MCQs, rubrics & question banks",
            "Adapt study notes for fast and slow learners in minutes",
        ],
        tools: ["ChatGPT", "Claude AI", "Gamma", "Canva AI", "Quiz & Rubric AI"],
        modules: [
            {
                number: "01",
                label: "Module 01",
                duration: "45 Minutes",
                title: "AI Teaching Assistant & Syllabus-Aligned Lesson Planning",
                desc: "Build a reliable AI co-teacher that prepares structured lesson plans, real-life analogies, and bilingual classroom explanations.",
                tools: ["ChatGPT", "Claude AI", "Curriculum Prompts"],
                deliverable: "Ready-to-use lesson plan & classroom explanation prompt kit.",
                points: [
                    "Creating complete 45-minute lesson plans aligned to your syllabus",
                    "Simplifying tough concepts with everyday examples & stories",
                    "Generating bilingual Tamil & English study summaries effortlessly",
                    "Personalizing explanations for different grade & learning levels",
                ],
            },
            {
                number: "02",
                label: "Module 02",
                duration: "60 Minutes",
                title: "Automated Question Papers, Quizzes & Grading Rubrics",
                desc: "Save hours every week by generating balanced exam papers, Bloom's taxonomy questions, worksheets, and clear answer keys.",
                tools: ["Bloom's Prompts", "Quiz Generators", "Rubric Builder"],
                deliverable: "Automated assessment, worksheet & rubric templates.",
                points: [
                    "Designing MCQs, short answers & case-based exam papers in minutes",
                    "Aligning assessments to Bloom's Taxonomy & learning outcomes",
                    "Creating answer keys, marking schemes & constructive feedback",
                    "Building differentiated homework sheets for mixed-ability classes",
                ],
            },
            {
                number: "03",
                label: "Module 03",
                duration: "75 Minutes",
                title: "Interactive Slides, Visual Aids & Digital Classroom Media",
                desc: "Turn textbook chapters into engaging visual presentations, illustrated infographics, and narrated revision clips.",
                tools: ["Gamma App", "Canva AI", "ElevenLabs", "AI Visuals"],
                deliverable: "Complete interactive chapter slide deck & visual teaching kit.",
                points: [
                    "Converting chapter notes into clean classroom slide decks rapidly",
                    "Designing printable charts, flashcards & activity sheets",
                    "Creating audio revision notes & animated visual explanations",
                    "Practical guidelines for ethical and responsible AI in education",
                ],
            },
        ],
    },
    {
        id: "students",
        name: "AI for Students (Career Guidance with AI)",
        shortName: "Students (Career Guidance)",
        subtitle: "AI Career Roadmaps, Resume Mastery & Smart Study Skills",
        audienceLabel: "School & College Students, Freshers & Job Seekers",
        badgeText: "Upcoming Batch • Date Announced Soon",
        scheduleFixed: false,
        scheduleDay: "Upcoming Batch (Date TBA)",
        scheduleTime: "3-Hour Live Session",
        scheduleShort: "Date Announced in WhatsApp Community",
        scheduleNote: "The exact session date and timing for the AI for Students (Career Guidance with AI) batch will be announced inside our Official WhatsApp Community after registration.",
        outcomeHeadline: "Discover your ideal career path, build job-ready skills & study smarter with AI",
        description: "Use AI as your personal career mentor and study coach—discover high-growth career paths, build ATS-winning resumes, practice mock interviews, and master future-proof AI skills.",
        whatsappCommunity: "https://chat.whatsapp.com/HPqr7vLS3Ot2XckWiRtk6k",
        highlights: [
            "Personalized AI Career Mapping based on strengths & interests",
            "ATS-friendly resume, LinkedIn profile & project portfolio builder",
            "AI mock interview coach & communication practice",
            "Smart study planner, exam prep & high-income AI skill roadmap",
        ],
        tools: ["ChatGPT", "Claude AI", "Career Mentor AI", "Canva AI", "Gamma"],
        modules: [
            {
                number: "01",
                label: "Module 01",
                duration: "45 Minutes",
                title: "Career Clarity & Personalized Roadmap with AI",
                desc: "Turn AI into a structured career counselor to evaluate your strengths, explore high-demand 2026+ careers, and map your 90-day skill plan.",
                tools: ["ChatGPT", "Claude AI", "Career Discovery Prompts"],
                deliverable: "Your personalized Career Roadmap & 90-Day Skill Action Plan.",
                points: [
                    "Self-assessment prompts to match your strengths with real careers",
                    "Exploring high-growth tech, business, creative & hybrid roles",
                    "Identifying future-proof skills vs. roles disrupted by AI",
                    "Creating a clear semester-by-semester or 90-day learning roadmap",
                ],
            },
            {
                number: "02",
                label: "Module 02",
                duration: "60 Minutes",
                title: "ATS Resume, Portfolio & AI Mock Interview Prep",
                desc: "Stand out to recruiters and colleges with polished resumes, strong LinkedIn profiles, real mini-projects, and AI interview simulations.",
                tools: ["Resume Prompts", "LinkedIn Builder", "Mock Interview AI"],
                deliverable: "Job-ready ATS Resume template & Interview Prep Kit.",
                points: [
                    "Crafting an ATS-optimized resume even with zero prior experience",
                    "Building standout college projects & portfolios using AI tools",
                    "Running realistic HR & technical mock interviews with instant feedback",
                    "Writing cold outreach messages for internships and mentors",
                ],
            },
            {
                number: "03",
                label: "Module 03",
                duration: "75 Minutes",
                title: "Smart Study Systems, Presentations & Freelance AI Skills",
                desc: "Learn faster with AI study guides, build impressive seminar decks, and discover ethical ways to start freelancing with AI.",
                tools: ["Study Tutor AI", "Gamma App", "Canva AI"],
                deliverable: "Smart Study Blueprint & Student AI Productivity Toolkit.",
                points: [
                    "Turning tough textbooks & lectures into crisp mind-maps & flashcards",
                    "Creating winning seminar, project & viva presentations in minutes",
                    "Using AI ethically to understand concepts deeply (not just copy-paste)",
                    "Top practical AI skills students can monetize early",
                ],
            },
        ],
    },
];

export function getMasterclassTrack(id?: string | null): MasterclassTrack {
    return MASTERCLASS_TRACKS.find((t) => t.id === id) || MASTERCLASS_TRACKS[0];
}

export const AI_MASTERCLASS_CONFIG = {
    ADMISSIONS_OPEN: true,
    PAUSED_TRACKS: ["teachers"] as MasterclassTrackId[],

    PROGRAM_NAME: "AI Secrets Revealed Masterclass",
    PROGRAM_FULL_NAME: "AI Secrets Revealed — Live Masterclasses for Business, Professionals, Teachers & Students",
    ORGANIZATION_NAME: "TECH TYCOON DIGITAL SOLUTION LLP",

    SCHEDULE: {
        businessDayLabel: "Every Friday Evening",
        businessTimeLabel: "5:30 PM – 8:30 PM IST",
        businessShortLabel: "Business: Every Friday • 5:30 PM – 8:30 PM IST",
        otherTracksLabel: "Teachers, Students & Working Professionals: Date Announced Soon",
        duration: "3-Hours Live Intensive Workshop",
        language: "Tamil & English (Bilingual)",
        platform: "Live Online Classroom",
        communityNote:
            "Business cohort runs Every Friday (5:30 PM – 8:30 PM IST). Exact dates & live classroom links for all batches are shared inside our Official WhatsApp Community after enrollment.",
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
            desc: "Complete slide deck, step-by-step SOPs, and field-specific prompt blueprints.",
        },
        {
            number: "2",
            title: "10+ AI Tool Kit",
            desc: "Curated modern AI productivity stack tailored for work, business, teaching & study.",
        },
        {
            number: "3",
            title: "Multiple AI Agent Links",
            desc: "Ready-to-use custom AI assistants calibrated for daily workflows and career growth.",
        },
        {
            number: "4",
            title: "10+ Secret AI Websites",
            desc: "High-leverage hidden AI utilities to automate media, research, and presentations.",
        },
    ],

    LINKS: {
        appsScriptUrl:
            "https://script.google.com/macros/s/AKfycby0fX7tjbOciJbg0Mw1SRMhlazBe4FG1Ko-f5mIFCW6Y7zGKHGZjdUZQKXclfye1FzegA/exec",
        whatsappCommunity: "https://chat.whatsapp.com/EIxqrADitiiI9qkCGrBy4r",
        supportPhoneDisplay: "+91 63792 09689",
        supportPhoneRaw: "+916379209689",
        billingPhoneDisplay: "+91 7558133039",
        supportEmail: "support@techtycoon.in",
    },
} as const;
