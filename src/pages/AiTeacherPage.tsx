import React, { useEffect } from "react";
import {
    BookOpen,
    Calendar,
    Clock,
    Languages,
    Video,
    ArrowRight,
    ShieldCheck,
    Sparkles,
    Phone,
    Mail,
    Award,
} from "lucide-react";
import {
    AIMasterclassRegisterModalProvider,
    useAIMasterclassRegisterModal,
} from "@/components/ai_masterclass/AIMasterclassRegisterModalContext";
import AIMasterclassRegisterModal from "@/components/ai_masterclass/AIMasterclassRegisterModal";
import { AI_MASTERCLASS_CONFIG } from "@/components/ai_masterclass/aiMasterclassConfig";

const AI_TEACHER_PRICING = {
    livePrice: 299,
    liveOriginalPrice: 999,
    completePrice: 799,
};

const discoveryPoints = [
    "Improve your teaching skills using AI.",
    "Create better learning materials for your students.",
    "Make complex topics easier to understand.",
    "Save time on routine academic tasks.",
    "Handle other institutional work more efficiently.",
];

const AiTeacherHeroContent: React.FC = () => {
    const { openRegisterModal } = useAIMasterclassRegisterModal();

    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50 via-white to-slate-50 text-slate-900 font-sans">
            {/* Minimal Executive Top Header */}
            <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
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

                    <button
                        onClick={() => openRegisterModal({ trackId: "teachers", includePdfMaterial: false })}
                        className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs sm:text-sm font-bold px-4 sm:px-5 py-2.5 rounded-xl shadow-md shadow-blue-600/20 hover:shadow-lg transition-all cursor-pointer"
                    >
                        <span>Register Now — ₹{AI_TEACHER_PRICING.livePrice}</span>
                        <ArrowRight className="w-4 h-4" />
                    </button>
                </div>
            </header>

            {/* Simple, High-Trust Hero Section */}
            <main className="flex-1 flex items-center relative overflow-hidden px-4 py-12 sm:py-16 lg:py-20">
                {/* Subtle Architectural Dot Grid */}
                <div
                    className="absolute inset-0 pointer-events-none opacity-[0.04]"
                    style={{
                        backgroundImage: `radial-gradient(circle at 1px 1px, #0f172a 1px, transparent 0)`,
                        backgroundSize: "24px 24px",
                    }}
                />
                {/* Soft Ambient Accent */}
                <div className="absolute -top-24 right-1/4 w-[420px] h-[420px] bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-0 left-10 w-[360px] h-[360px] bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

                <div className="relative z-10 max-w-6xl mx-auto w-full">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                        {/* Left Column: Educator Synopsis */}
                        <div className="lg:col-span-7 text-left">
                            <div className="inline-flex items-center gap-2 mb-5 px-3.5 py-1.5 rounded-full bg-slate-900 text-white border border-slate-800 shadow-sm">
                                <BookOpen className="w-3.5 h-3.5 text-blue-400" />
                                <span className="text-[11px] font-bold uppercase tracking-widest text-blue-200">
                                    Hands-On Live AI Training Session
                                </span>
                            </div>

                            <h1 className="text-3xl sm:text-5xl font-black leading-[1.12] text-slate-900 tracking-tight mb-4">
                                AI for{" "}
                                <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 bg-clip-text text-transparent">
                                    Teachers &amp; College Professors
                                </span>
                            </h1>

                            <p className="text-lg sm:text-xl font-bold text-slate-800 mb-3">
                                Are you a school teacher or a college professor?
                            </p>

                            <p className="text-base sm:text-lg text-slate-600 leading-relaxed mb-7 max-w-2xl">
                                Teaching is not just about knowledge. It&apos;s about how effectively you communicate that knowledge to your students.
                            </p>

                            {/* 5-Point Discovery Card */}
                            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-[0_12px_36px_rgba(15,23,42,0.05)] mb-7">
                                <p className="text-xs font-extrabold uppercase tracking-wider text-blue-700 mb-4">
                                    Discover how AI can help you:
                                </p>
                                <ol className="space-y-3">
                                    {discoveryPoints.map((point, index) => (
                                        <li key={index} className="flex items-start gap-3">
                                            <span className="w-6 h-6 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                                                {index + 1}
                                            </span>
                                            <span className="text-sm sm:text-base font-semibold text-slate-800 leading-snug">
                                                {point}
                                            </span>
                                        </li>
                                    ))}
                                </ol>
                            </div>

                            {/* Hands-On Training Callout */}
                            <div className="border-l-4 border-blue-600 pl-4 py-1 mb-7">
                                <p className="text-base sm:text-lg font-black text-slate-900">
                                    Join our Hands-on AI Training Session!
                                </p>
                                <p className="text-sm sm:text-base text-slate-600 mt-0.5">
                                    Learn practical AI tools and techniques through a live, interactive session.
                                </p>
                            </div>

                            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                                <button
                                    onClick={() => openRegisterModal({ trackId: "teachers", includePdfMaterial: false })}
                                    className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-700 hover:to-indigo-700 text-white text-base sm:text-lg font-bold px-8 py-4 rounded-xl flex items-center justify-center gap-3 shadow-lg shadow-blue-600/30 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
                                >
                                    <span>Register Now — ₹{AI_TEACHER_PRICING.livePrice}</span>
                                    <span className="text-xs font-semibold line-through text-blue-200/80">
                                        ₹{AI_TEACHER_PRICING.liveOriginalPrice}
                                    </span>
                                    <ArrowRight className="w-5 h-5" />
                                </button>
                                <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                                    Click the button and register now!
                                </span>
                            </div>
                        </div>

                        {/* Right Column: Clean Session Details & Registration Card */}
                        <div className="lg:col-span-5 flex justify-center lg:justify-end">
                            <div className="w-full max-w-[440px] bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/90 shadow-[0_24px_60px_rgba(15,23,42,0.09)] relative overflow-hidden">
                                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-slate-900 via-blue-600 to-indigo-600" />

                                <div className="flex items-center justify-between mb-5 pb-3.5 border-b border-slate-100">
                                    <span className="text-[11px] font-bold uppercase tracking-widest text-slate-500 flex items-center gap-1.5">
                                        <Award className="w-3.5 h-3.5 text-blue-600" />
                                        EDUCATOR SESSION PASS
                                    </span>
                                    <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                        Admissions Open
                                    </span>
                                </div>

                                <div className="bg-slate-50/90 border border-slate-200/80 rounded-xl p-4 space-y-4 mb-6">
                                    <div className="flex items-start gap-3">
                                        <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 text-amber-600 flex items-center justify-center shrink-0 shadow-2xs">
                                            <Calendar className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                                Session Date
                                            </div>
                                            <div className="text-sm sm:text-base font-black text-slate-900">
                                                To Be Announced
                                            </div>
                                            <div className="text-[11px] font-medium text-amber-700">
                                                Confirmed date shared in Teachers WhatsApp Community
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-3">
                                        <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 text-blue-600 flex items-center justify-center shrink-0 shadow-2xs">
                                            <Clock className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                                Timing
                                            </div>
                                            <div className="text-sm sm:text-base font-black text-slate-900">
                                                5:30 PM – 8:30 PM IST
                                            </div>
                                            <div className="text-[11px] font-medium text-slate-500">
                                                3-Hours Hands-on Live Interactive Session
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-3">
                                        <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs">
                                            <Languages className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                                Language &amp; Format
                                            </div>
                                            <div className="text-sm font-bold text-slate-900">
                                                Tamil &amp; English (Bilingual)
                                            </div>
                                            <div className="text-[11px] font-medium text-slate-500">
                                                Zero coding prerequisite • Live Q&amp;A included
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-3">
                                        <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 text-slate-700 flex items-center justify-center shrink-0 shadow-2xs">
                                            <Video className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                                Mode
                                            </div>
                                            <div className="text-sm font-bold text-slate-900">
                                                Live Online Classroom
                                            </div>
                                            <div className="text-[11px] font-medium text-slate-500">
                                                Led by Antony Praveen (AI Engineer &amp; Trainer)
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2.5">
                                    <button
                                        onClick={() => openRegisterModal({ trackId: "teachers", includePdfMaterial: false })}
                                        className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm sm:text-base py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-md shadow-blue-600/25 hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
                                    >
                                        <span>Register Now — ₹{AI_TEACHER_PRICING.livePrice}</span>
                                        <ArrowRight className="w-4 h-4" />
                                    </button>

                                    <button
                                        onClick={() => openRegisterModal({ trackId: "teachers", includePdfMaterial: true })}
                                        className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer border border-slate-800"
                                    >
                                        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                                        <span>
                                            Live Pass + Complete AI Resource Toolkit — ₹{AI_TEACHER_PRICING.completePrice}
                                        </span>
                                    </button>

                                    <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-slate-500 pt-1">
                                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                                        <span>Razorpay Verified • Instant Confirmation</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Minimal Corporate Footer */}
            <footer className="bg-slate-950 text-slate-400 py-6 px-4 border-t border-slate-800">
                <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                    <p>© 2026 {AI_MASTERCLASS_CONFIG.ORGANIZATION_NAME}. All Rights Reserved.</p>
                    <div className="flex items-center gap-5">
                        <a
                            href={`tel:${AI_MASTERCLASS_CONFIG.LINKS.supportPhoneRaw}`}
                            className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
                        >
                            <Phone className="w-3.5 h-3.5 text-blue-400" />
                            <span>{AI_MASTERCLASS_CONFIG.LINKS.supportPhoneDisplay}</span>
                        </a>
                        <a
                            href={`mailto:${AI_MASTERCLASS_CONFIG.LINKS.supportEmail}`}
                            className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
                        >
                            <Mail className="w-3.5 h-3.5 text-blue-400" />
                            <span>{AI_MASTERCLASS_CONFIG.LINKS.supportEmail}</span>
                        </a>
                    </div>
                </div>
            </footer>

            <AIMasterclassRegisterModal
                lockedTrackId="teachers"
                basePriceOverride={AI_TEACHER_PRICING.livePrice}
                completePriceOverride={AI_TEACHER_PRICING.completePrice}
                hideGst={true}
            />
        </div>
    );
};

const AiTeacherPage: React.FC = () => {
    useEffect(() => {
        document.title = "AI for Teachers & College Professors | TECH TYCOON DIGITAL SOLUTION LLP";
        if (typeof (window as any).fbq === "function") {
            (window as any).fbq("track", "ViewContent", {
                content_name: "AI Teacher Session",
                value: AI_TEACHER_PRICING.livePrice,
                currency: "INR",
            });
        }
    }, []);

    return (
        <AIMasterclassRegisterModalProvider>
            <AiTeacherHeroContent />
        </AIMasterclassRegisterModalProvider>
    );
};

export default AiTeacherPage;
