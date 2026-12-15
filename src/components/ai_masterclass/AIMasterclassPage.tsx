import React, { useEffect, useRef, useState } from "react";
import {
    Video,
    Clock,
    Users,
    Star,
    Languages,
    ChevronDown,
    MessageCircle,
    Loader2,
    Sparkles,
    ArrowRight,
    X,
} from "lucide-react";
import AIMasterclassFooter from "./AIMasterclassFooter";
import { AI_MASTERCLASS_CONFIG } from "./aiMasterclassConfig";

interface DropdownOption {
    value: string;
    label: string;
    description: string;
    targetUrl?: string;
    comingSoon?: boolean;
}

const PROFESSION_OPTIONS: DropdownOption[] = [
    {
        value: "entrepreneur",
        label: "I am an Entrepreneur",
        description:
            "Learn AI basics, prompt tactics, business generative model (name, logo, poster, website, video & song), chatbot creation & business AI tools.",
        targetUrl: "/ai-business/",
    },
    {
        value: "business-owner",
        label: "I am a Business Owner",
        description:
            "Learn AI basics, prompt tactics, business generative model (name, logo, poster, website, video & song), chatbot creation & business AI tools.",
        targetUrl: "/ai-business/",
    },
    {
        value: "working-professional",
        label: "I am a Working Professional",
        description:
            "Automate reports, emails, Excel workflows, presentations & daily office tasks to save 10+ hours every week.",
        targetUrl: "/working-professionals/",
    },
    {
        value: "student",
        label: "I am a Student",
        description:
            "Use AI for college projects, assignments, resume building, interview prep & building a 90-day career edge.",
        targetUrl: "/ai-student/",
    },
    {
        value: "teacher-professor",
        label: "I am a Teacher / Professor",
        description:
            "Create lesson plans, quizzes, slides & study materials faster and make complex topics easier to teach.",
        targetUrl: "/ai_teacher/",
    },
];

const GENERAL_COURSE_OPTIONS: DropdownOption[] = [
    {
        value: "ai-filming",
        label: "AI Filming",
        description:
            "Create AI videos, cinematic visuals, scripts, voiceovers & product commercials without cameras or editing skills.",
        targetUrl: "/ai_filmmaking/",
    },
    {
        value: "claude-masterclass",
        label: "Claude Masterclass",
        description:
            "Master Claude AI for deep writing, coding, research workflows, artifacts & automated document analysis.",
        targetUrl: "/claude_masterclass/",
    },
    {
        value: "build-your-ai-agent",
        label: "Build Your AI Agent",
        description:
            "Design and deploy custom no-code AI agents for customer support, lead handling & workflow automation.",
        comingSoon: true,
    },
    {
        value: "ai-cyber-security",
        label: "AI Cyber Security",
        description:
            "Learn AI-powered threat detection, prompt security, phishing defense & safe AI adoption practices.",
        comingSoon: true,
    },
];

const ALL_DROPDOWN_OPTIONS: DropdownOption[] = [
    ...PROFESSION_OPTIONS,
    ...GENERAL_COURSE_OPTIONS,
];

interface AIMasterclassPageProps {
    showLeadGate?: boolean;
}

const AIMasterclassPage: React.FC<AIMasterclassPageProps> = () => {
    const [selectedProfession, setSelectedProfession] = useState("");
    const [redirectingLabel, setRedirectingLabel] = useState<string | null>(null);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [hoveredValue, setHoveredValue] = useState<string | null>(null);
    const [mounted, setMounted] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        document.title = `${AI_MASTERCLASS_CONFIG.PROGRAM_FULL_NAME} | ${AI_MASTERCLASS_CONFIG.ORGANIZATION_NAME}`;
        if (typeof (window as any).fbq === "function") {
            (window as any).fbq("track", "ViewContent", {
                content_name: "AI Secrets Revealed",
            });
        }

        const raf = requestAnimationFrame(() => setMounted(true));

        const handlePageShow = () => {
            setSelectedProfession("");
            setRedirectingLabel(null);
            setDropdownOpen(false);
            setHoveredValue(null);
        };
        window.addEventListener("pageshow", handlePageShow);

        const handleClickOutside = (event: MouseEvent) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target as Node)
            ) {
                setDropdownOpen(false);
                setHoveredValue(null);
            }
        };
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setDropdownOpen(false);
                setHoveredValue(null);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleKeyDown);

        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener("pageshow", handlePageShow);
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, []);

    const handleOptionSelect = (opt: DropdownOption) => {
        if (opt.comingSoon || !opt.targetUrl) return;
        setSelectedProfession(opt.value);
        setDropdownOpen(false);
        setRedirectingLabel(opt.label);
        window.location.href = opt.targetUrl;
    };

    const selectedOption = ALL_DROPDOWN_OPTIONS.find(
        (opt) => opt.value === selectedProfession
    );

    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-white to-blue-50/40 text-slate-900 font-sans relative overflow-x-hidden">
            {/* Professional Entrance & Ambient Animations */}
            <style>{`
                @keyframes floatSlow {
                    0%, 100% { transform: translateY(0px) scale(1); }
                    50% { transform: translateY(-14px) scale(1.03); }
                }
                @keyframes trainerFloat {
                    0%, 100% { transform: translateY(0px); }
                    50% { transform: translateY(-6px); }
                }
                @keyframes shineSweep {
                    0% { transform: translateX(-120%) skewX(-20deg); }
                    100% { transform: translateX(220%) skewX(-20deg); }
                }
                .pro-shine {
                    position: relative;
                    overflow: hidden;
                }
                .pro-shine::after {
                    content: "";
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 40%;
                    height: 100%;
                    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent);
                    transform: translateX(-120%) skewX(-20deg);
                    pointer-events: none;
                }
                .pro-shine:hover::after {
                    animation: shineSweep 0.85s ease forwards;
                }
            `}</style>

            {/* Minimal Header */}
            <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
                <div className="max-w-6xl mx-auto px-3.5 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
                    <a
                        href="/"
                        className="flex items-center gap-2.5 sm:gap-3 hover:opacity-90 transition-opacity min-w-0"
                        title={AI_MASTERCLASS_CONFIG.ORGANIZATION_NAME}
                    >
                        <img
                            src="/logo.png"
                            alt={AI_MASTERCLASS_CONFIG.ORGANIZATION_NAME}
                            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-slate-200 shrink-0"
                        />
                        <div className="flex flex-col leading-none">
                            <span className="text-xs sm:text-base font-black tracking-tight text-slate-900">
                                TECH TYCOON
                            </span>
                            <span className="text-[8px] sm:text-[10px] font-bold tracking-widest text-slate-500 uppercase mt-0.5">
                                DIGITAL SOLUTION LLP
                            </span>
                        </div>
                    </a>

                    <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-[11px] sm:text-xs font-bold shrink-0">
                        <Video className="w-3.5 h-3.5 shrink-0" />
                        <span className="sm:hidden">3-Hr Live Online</span>
                        <span className="hidden sm:inline">3-Hour Live Online Session</span>
                    </span>
                </div>
            </header>

            {/* Hero Section Only */}
            <main className="flex-1 flex items-start lg:items-center relative pt-4 pb-24 sm:pt-10 sm:pb-16 px-3.5 sm:px-6 lg:px-8">
                {/* Ambient Animated Background Accents */}
                <div
                    className="absolute -top-24 -left-24 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"
                    style={{ animation: "floatSlow 9s ease-in-out infinite" }}
                />
                <div
                    className="absolute -bottom-24 -right-24 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"
                    style={{ animation: "floatSlow 11s ease-in-out infinite 1.5s" }}
                />

                <div className="relative z-40 max-w-6xl w-full mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-start lg:items-center">
                        {/* Left Column: Upper-Side Profession Selector */}
                        <div
                            className={`lg:col-span-7 transition-all duration-700 ease-out ${
                                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
                            }`}
                        >
                            <div className="inline-flex items-center gap-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] sm:text-xs font-bold mb-3 sm:mb-4 shadow-2xs">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                                <span>Live Online AI Masterclass • Join from Anywhere</span>
                            </div>

                            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight text-slate-900 leading-[1.14] mb-4 sm:mb-5">
                                Choose Your AI Session{" "}
                                <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 bg-clip-text text-transparent">
                                    Based on Your Profession
                                </span>
                            </h1>

                            {/* Profession & Course Animated Dropdown Box (Upper Side) */}
                            <div
                                ref={dropdownRef}
                                className={`relative z-50 bg-white rounded-2xl border border-slate-200/90 shadow-[0_18px_45px_rgba(15,23,42,0.08)] hover:shadow-[0_22px_55px_rgba(37,99,235,0.12)] p-4 sm:p-6 max-w-xl mb-4 sm:mb-5 transition-all duration-700 delay-100 ease-out ${
                                    mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"
                                }`}
                            >
                                <label
                                    htmlFor="profession-select-btn"
                                    className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2.5"
                                >
                                    <Sparkles className="w-4 h-4 text-blue-600" />
                                    Select Your Profession or Course
                                </label>

                                <div className="relative">
                                    <button
                                        id="profession-select-btn"
                                        type="button"
                                        aria-haspopup="listbox"
                                        aria-expanded={dropdownOpen}
                                        disabled={Boolean(redirectingLabel)}
                                        onClick={() => setDropdownOpen((prev) => !prev)}
                                        className={`pro-shine w-full flex items-center justify-between gap-3 bg-slate-50 hover:bg-white border-2 rounded-xl px-4 py-3.5 text-left text-sm sm:text-base font-bold transition-all cursor-pointer disabled:opacity-70 ${
                                            dropdownOpen
                                                ? "border-blue-600 bg-white ring-4 ring-blue-600/10"
                                                : "border-slate-200 hover:border-blue-300"
                                        }`}
                                    >
                                        <span
                                            className={`truncate ${
                                                selectedOption
                                                    ? "text-slate-900"
                                                    : "text-slate-600 text-[13px] sm:text-base"
                                            }`}
                                        >
                                            {selectedOption
                                                ? selectedOption.label
                                                : "I am a (Select profession or course)"}
                                        </span>
                                        <ChevronDown
                                            className={`w-5 h-5 text-slate-500 shrink-0 transition-transform duration-300 ${
                                                dropdownOpen ? "rotate-180 text-blue-600" : ""
                                            }`}
                                        />
                                    </button>

                                    {/* Mobile & Tablet Backdrop for Sheet (<lg) */}
                                    {dropdownOpen && (
                                        <div
                                            className="lg:hidden fixed inset-0 bg-slate-950/45 backdrop-blur-[2px] z-40"
                                            onClick={() => setDropdownOpen(false)}
                                            aria-hidden="true"
                                        />
                                    )}

                                    {/* Mobile & Tablet Sheet (<lg) + Desktop 2-Column Drop-Up (lg+) */}
                                    <div
                                        role="listbox"
                                        aria-label="Profession and Course Options"
                                        className={`fixed inset-x-3 bottom-3 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:bottom-6 sm:w-[640px] lg:translate-x-0 lg:absolute lg:inset-auto lg:left-0 lg:bottom-full lg:mb-2 lg:w-[660px] bg-white rounded-2xl border border-slate-200 shadow-[0_24px_60px_rgba(15,23,42,0.24)] lg:shadow-[0_-20px_55px_rgba(15,23,42,0.18)] overflow-hidden transition-all duration-250 origin-bottom z-50 ${
                                            dropdownOpen
                                                ? "opacity-100 translate-y-0 scale-100 pointer-events-auto"
                                                : "opacity-0 translate-y-4 lg:translate-y-2 scale-[0.98] pointer-events-none"
                                        }`}
                                    >
                                        {/* Mobile & Tablet Sheet Header */}
                                        <div className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50/80">
                                            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                                                Choose Your Session
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => setDropdownOpen(false)}
                                                aria-label="Close options"
                                                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/70 hover:text-slate-900"
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>

                                        <div className="max-h-[75vh] lg:max-h-[420px] overflow-y-auto overscroll-contain p-3 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                                            {/* Column 1: By Profession */}
                                            <div>
                                                <div className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
                                                    By Profession
                                                </div>
                                                <div className="space-y-1">
                                                    {PROFESSION_OPTIONS.map((opt) => {
                                                        const isExpanded = hoveredValue === opt.value;
                                                        return (
                                                            <button
                                                                key={opt.value}
                                                                type="button"
                                                                role="option"
                                                                aria-selected={selectedProfession === opt.value}
                                                                onMouseEnter={() => setHoveredValue(opt.value)}
                                                                onMouseLeave={() => setHoveredValue(null)}
                                                                onFocus={() => setHoveredValue(opt.value)}
                                                                onClick={() => handleOptionSelect(opt)}
                                                                className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition-all duration-200 cursor-pointer ${
                                                                    isExpanded
                                                                        ? "bg-blue-50/90 border-blue-200 shadow-2xs"
                                                                        : "bg-transparent border-transparent hover:bg-slate-50"
                                                                }`}
                                                            >
                                                                <div className="flex items-center justify-between gap-2">
                                                                    <span
                                                                        className={`text-sm font-bold transition-colors ${
                                                                            isExpanded
                                                                                ? "text-blue-700"
                                                                                : "text-slate-900"
                                                                        }`}
                                                                    >
                                                                        {opt.label}
                                                                    </span>
                                                                    <ArrowRight
                                                                        className={`w-4 h-4 shrink-0 transition-all duration-200 ${
                                                                            isExpanded
                                                                                ? "text-blue-600 translate-x-0.5 opacity-100"
                                                                                : "text-slate-400 opacity-60"
                                                                        }`}
                                                                    />
                                                                </div>
                                                                <p className="sm:hidden text-[11px] text-slate-500 line-clamp-1 mt-0.5 font-medium">
                                                                    {opt.description}
                                                                </p>
                                                                <div
                                                                    className={`hidden sm:grid transition-all duration-300 ease-out ${
                                                                        isExpanded
                                                                            ? "grid-rows-[1fr] opacity-100 mt-1.5"
                                                                            : "grid-rows-[0fr] opacity-0 mt-0"
                                                                    }`}
                                                                >
                                                                    <p className="overflow-hidden text-xs text-slate-600 leading-relaxed font-medium">
                                                                        {opt.description}
                                                                    </p>
                                                                </div>
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            </div>

                                            {/* Column 2: General Courses */}
                                            <div className="border-t sm:border-t-0 sm:border-l border-slate-100 pt-2 sm:pt-0 sm:pl-3">
                                                <div className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
                                                    General Courses
                                                </div>
                                                <div className="space-y-1">
                                                    {GENERAL_COURSE_OPTIONS.map((opt) => {
                                                        const isExpanded = hoveredValue === opt.value;
                                                        return (
                                                            <button
                                                                key={opt.value}
                                                                type="button"
                                                                role="option"
                                                                aria-disabled={opt.comingSoon}
                                                                aria-selected={selectedProfession === opt.value}
                                                                onMouseEnter={() => setHoveredValue(opt.value)}
                                                                onMouseLeave={() => setHoveredValue(null)}
                                                                onFocus={() => setHoveredValue(opt.value)}
                                                                onClick={() => handleOptionSelect(opt)}
                                                                className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition-all duration-200 ${
                                                                    opt.comingSoon
                                                                        ? "cursor-not-allowed"
                                                                        : "cursor-pointer"
                                                                } ${
                                                                    isExpanded
                                                                        ? opt.comingSoon
                                                                            ? "bg-amber-50/70 border-amber-200"
                                                                            : "bg-blue-50/90 border-blue-200 shadow-2xs"
                                                                        : "bg-transparent border-transparent"
                                                                }`}
                                                            >
                                                                <div className="flex items-center justify-between gap-2">
                                                                    <span
                                                                        className={`text-sm font-bold transition-colors ${
                                                                            opt.comingSoon
                                                                                ? "text-slate-500"
                                                                                : isExpanded
                                                                                ? "text-blue-700"
                                                                                : "text-slate-900"
                                                                        }`}
                                                                    >
                                                                        {opt.label}
                                                                    </span>
                                                                    {opt.comingSoon ? (
                                                                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-extrabold uppercase tracking-wider shrink-0">
                                                                            Coming Soon
                                                                        </span>
                                                                    ) : (
                                                                        <ArrowRight
                                                                            className={`w-4 h-4 shrink-0 transition-all duration-200 ${
                                                                                isExpanded
                                                                                    ? "text-blue-600 translate-x-0.5 opacity-100"
                                                                                    : "text-slate-400 opacity-60"
                                                                            }`}
                                                                        />
                                                                    )}
                                                                </div>
                                                                <p className="sm:hidden text-[11px] text-slate-500 line-clamp-1 mt-0.5 font-medium">
                                                                    {opt.description}
                                                                </p>
                                                                <div
                                                                    className={`hidden sm:grid transition-all duration-300 ease-out ${
                                                                        isExpanded
                                                                            ? "grid-rows-[1fr] opacity-100 mt-1.5"
                                                                            : "grid-rows-[0fr] opacity-0 mt-0"
                                                                    }`}
                                                                >
                                                                    <p className="overflow-hidden text-xs text-slate-600 leading-relaxed font-medium">
                                                                        {opt.description}
                                                                    </p>
                                                                </div>
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {redirectingLabel ? (
                                    <div className="mt-3 flex items-center gap-2 text-xs sm:text-sm font-bold text-blue-700">
                                        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                                        <span>
                                            Opening the session for {redirectingLabel}...
                                        </span>
                                    </div>
                                ) : (
                                    <p className="mt-2.5 text-xs text-slate-500 font-medium">
                                        <span className="lg:hidden">
                                            Tap above to pick your profession or course and open your
                                            session.
                                        </span>
                                        <span className="hidden lg:inline">
                                            Hover over any option to preview the course, then click
                                            to open its session page.
                                        </span>
                                    </p>
                                )}
                            </div>

                            {/* Subtitle + Compact Trust Strip (Below Upper-Side Dropdown) */}
                            <p
                                className={`text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl mb-4 transition-all duration-700 delay-150 ease-out ${
                                    mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
                                }`}
                            >
                                Every role uses AI differently. Pick your option above to open your
                                dedicated{" "}
                                <strong className="text-slate-900">3-hour live online session</strong>{" "}
                                — 100% practical and code-free.
                            </p>

                            <div
                                className={`flex flex-wrap items-center gap-2.5 text-xs font-bold text-slate-700 transition-all duration-700 delay-200 ease-out ${
                                    mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
                                }`}
                            >
                                <span className="inline-flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-full border border-slate-200 shadow-2xs hover:-translate-y-0.5 transition-transform">
                                    <Clock className="w-3.5 h-3.5 text-blue-600" />
                                    3-Hour Live Session
                                </span>
                                <span className="inline-flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-full border border-slate-200 shadow-2xs hover:-translate-y-0.5 transition-transform">
                                    <Users className="w-3.5 h-3.5 text-blue-600" />
                                    4,850+ Trained
                                </span>
                                <span className="inline-flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-full border border-slate-200 shadow-2xs hover:-translate-y-0.5 transition-transform">
                                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                                    4.9/5 Rating
                                </span>
                                <span className="inline-flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-full border border-slate-200 shadow-2xs hover:-translate-y-0.5 transition-transform">
                                    <Languages className="w-3.5 h-3.5 text-indigo-600" />
                                    Tamil &amp; English
                                </span>
                            </div>
                        </div>

                        {/* Right Column: Trainer Image */}
                        <div
                            className={`lg:col-span-5 transition-all duration-700 delay-150 ease-out ${
                                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
                            }`}
                        >
                            <div
                                className="relative max-w-xs sm:max-w-md mx-auto"
                                style={{ animation: "trainerFloat 6s ease-in-out infinite" }}
                            >
                                <div className="group relative rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-200/90 shadow-[0_24px_60px_rgba(15,23,42,0.14)] hover:shadow-[0_28px_70px_rgba(37,99,235,0.2)] transition-shadow duration-500 bg-slate-900 aspect-[4/4.2] sm:aspect-[4/5]">
                                    <img
                                        src="/images/antony-praveen-trainer.jpg"
                                        alt="Antony Praveen - AI Specialist Engineer, Founder of Tech Tycoon"
                                        className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />
                                    <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 text-white">
                                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-blue-600/90 text-[10px] font-extrabold uppercase tracking-wider mb-1.5 sm:mb-2">
                                            Your Lead Trainer
                                        </span>
                                        <h2 className="text-lg sm:text-2xl font-black tracking-tight leading-tight">
                                            Antony Praveen
                                        </h2>
                                        <p className="text-xs sm:text-sm text-blue-200 font-semibold mt-0.5">
                                            AI Specialist Engineer, Founder of Tech Tycoon
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <AIMasterclassFooter />

            {/* Floating WhatsApp Enquiry Button */}
            <a
                href={`https://wa.me/916379209689?text=${encodeURIComponent("Hi, I have an enquiry about the 3-Hour Live Online AI Masterclasses.")}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp Enquiry"
                className={`fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-30 inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm w-12 h-12 sm:w-auto sm:h-auto sm:px-4 sm:py-3 rounded-full shadow-lg shadow-emerald-600/35 hover:shadow-xl hover:-translate-y-0.5 transition-all ${
                    dropdownOpen ? "opacity-0 pointer-events-none lg:opacity-100 lg:pointer-events-auto" : ""
                }`}
            >
                <MessageCircle className="w-5 h-5 shrink-0" />
                <span className="hidden sm:inline">WhatsApp Enquiry</span>
            </a>
        </div>
    );
};

export default AIMasterclassPage;
