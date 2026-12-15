import React, { useEffect, useState } from "react";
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
} from "lucide-react";
import AIMasterclassFooter from "./AIMasterclassFooter";
import { AI_MASTERCLASS_CONFIG } from "./aiMasterclassConfig";

interface DropdownOption {
    value: string;
    label: string;
    targetUrl?: string;
    comingSoon?: boolean;
}

const PROFESSION_OPTIONS: DropdownOption[] = [
    {
        value: "entrepreneur",
        label: "I am an Entrepreneur",
        targetUrl: "/ai-business/",
    },
    {
        value: "business-owner",
        label: "I am a Business Owner",
        targetUrl: "/ai-business/",
    },
    {
        value: "working-professional",
        label: "I am a Working Professional",
        targetUrl: "/working-professionals/",
    },
    {
        value: "student",
        label: "I am a Student",
        targetUrl: "/ai-student/",
    },
    {
        value: "teacher-professor",
        label: "I am a Teacher / Professor",
        targetUrl: "/ai_teacher/",
    },
];

const GENERAL_COURSE_OPTIONS: DropdownOption[] = [
    {
        value: "ai-filming",
        label: "AI Filming",
        targetUrl: "/ai_filmmaking/",
    },
    {
        value: "claude-masterclass",
        label: "Claude Masterclass",
        targetUrl: "/claude_masterclass/",
    },
    {
        value: "build-your-ai-agent",
        label: "Build Your AI Agent (Coming Soon)",
        comingSoon: true,
    },
    {
        value: "ai-cyber-security",
        label: "AI Cyber Security (Coming Soon)",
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
    const [mounted, setMounted] = useState(false);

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
        };
        window.addEventListener("pageshow", handlePageShow);

        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener("pageshow", handlePageShow);
        };
    }, []);

    const handleProfessionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const value = e.target.value;
        setSelectedProfession(value);

        const match = ALL_DROPDOWN_OPTIONS.find((opt) => opt.value === value);
        if (!match || !match.targetUrl) return;

        setRedirectingLabel(match.label);
        window.location.href = match.targetUrl;
    };

    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-white to-blue-50/40 text-slate-900 font-sans relative overflow-x-hidden">
            {/* Minimal Header */}
            <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
                    <a
                        href="/"
                        className="flex items-center gap-3 hover:opacity-90 transition-opacity"
                        title={AI_MASTERCLASS_CONFIG.ORGANIZATION_NAME}
                    >
                        <img
                            src="/logo.png"
                            alt={AI_MASTERCLASS_CONFIG.ORGANIZATION_NAME}
                            className="w-9 h-9 rounded-full border border-slate-200 shrink-0"
                        />
                        <div className="flex flex-col leading-none">
                            <span className="text-sm sm:text-base font-black tracking-tight text-slate-900">
                                TECH TYCOON
                            </span>
                            <span className="text-[9px] sm:text-[10px] font-bold tracking-widest text-slate-500 uppercase mt-0.5">
                                DIGITAL SOLUTION LLP
                            </span>
                        </div>
                    </a>

                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold shrink-0">
                        <Video className="w-3.5 h-3.5" />
                        3-Hour Live Online Session
                    </span>
                </div>
            </header>

            {/* Hero Section Only */}
            <main className="flex-1 flex items-center relative py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
                {/* Ambient Background Accents */}
                <div className="absolute -top-24 -left-24 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

                <div className="relative z-10 max-w-6xl w-full mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                        {/* Left Column: Core Profession Selector */}
                        <div
                            className={`lg:col-span-7 transition-all duration-700 ease-out ${
                                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
                            }`}
                        >
                            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold mb-5 shadow-2xs">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                <span>Live Online Interactive AI Masterclass • Join from Anywhere</span>
                            </div>

                            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-slate-900 leading-[1.12] mb-4">
                                Choose Your AI Session{" "}
                                <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 bg-clip-text text-transparent">
                                    Based on Your Profession
                                </span>
                            </h1>

                            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl mb-7">
                                Every role uses AI differently. Select your profession below to
                                instantly open the dedicated{" "}
                                <strong className="text-slate-900">3-hour live online session</strong>{" "}
                                built for your exact work — 100% practical and code-free.
                            </p>

                            {/* Profession Dropdown Box */}
                            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_18px_45px_rgba(15,23,42,0.07)] p-5 sm:p-6 max-w-xl mb-7">
                                <label
                                    htmlFor="profession-select"
                                    className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2.5"
                                >
                                    <Sparkles className="w-4 h-4 text-blue-600" />
                                    Select Your Profession to Continue
                                </label>

                                <div className="relative">
                                    <select
                                        id="profession-select"
                                        value={selectedProfession}
                                        onChange={handleProfessionChange}
                                        disabled={Boolean(redirectingLabel)}
                                        className="w-full appearance-none bg-slate-50 hover:bg-white focus:bg-white border-2 border-slate-200 focus:border-blue-600 rounded-xl px-4 py-3.5 pr-11 text-sm sm:text-base font-bold text-slate-900 outline-none transition-all cursor-pointer disabled:opacity-70"
                                    >
                                        <option value="" disabled>
                                            I am a (Select your profession or course)
                                        </option>
                                        <optgroup label="By Profession">
                                            {PROFESSION_OPTIONS.map((opt) => (
                                                <option key={opt.value} value={opt.value}>
                                                    {opt.label}
                                                </option>
                                            ))}
                                        </optgroup>
                                        <optgroup label="General Courses">
                                            {GENERAL_COURSE_OPTIONS.map((opt) => (
                                                <option
                                                    key={opt.value}
                                                    value={opt.value}
                                                    disabled={opt.comingSoon}
                                                >
                                                    {opt.label}
                                                </option>
                                            ))}
                                        </optgroup>
                                    </select>
                                    <ChevronDown className="w-5 h-5 text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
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
                                        Selecting your profession will automatically take you to the
                                        matching session page.
                                    </p>
                                )}
                            </div>

                            {/* Compact Trust Strip */}
                            <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold text-slate-700">
                                <span className="inline-flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-full border border-slate-200 shadow-2xs">
                                    <Clock className="w-3.5 h-3.5 text-blue-600" />
                                    3-Hour Live Session
                                </span>
                                <span className="inline-flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-full border border-slate-200 shadow-2xs">
                                    <Users className="w-3.5 h-3.5 text-blue-600" />
                                    4,850+ Trained
                                </span>
                                <span className="inline-flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-full border border-slate-200 shadow-2xs">
                                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                                    4.9/5 Rating
                                </span>
                                <span className="inline-flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-full border border-slate-200 shadow-2xs">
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
                            <div className="relative max-w-md mx-auto">
                                <div className="relative rounded-3xl overflow-hidden border border-slate-200/90 shadow-[0_24px_60px_rgba(15,23,42,0.14)] bg-slate-900 aspect-[4/5]">
                                    <img
                                        src="/images/antony-praveen-trainer.jpg"
                                        alt="Antony Praveen - AI Specialist Engineer, Founder of Tech Tycoon"
                                        className="w-full h-full object-cover object-top"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />
                                    <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6 text-white">
                                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-blue-600/90 text-[10px] font-extrabold uppercase tracking-wider mb-2">
                                            Your Lead Trainer
                                        </span>
                                        <h2 className="text-xl sm:text-2xl font-black tracking-tight leading-tight">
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
                className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm px-4 py-3 rounded-full shadow-lg shadow-emerald-600/35 hover:shadow-xl hover:-translate-y-0.5 transition-all"
            >
                <MessageCircle className="w-5 h-5 shrink-0" />
                <span>WhatsApp Enquiry</span>
            </a>
        </div>
    );
};

export default AIMasterclassPage;
