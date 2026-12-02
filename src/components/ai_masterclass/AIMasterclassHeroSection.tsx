import React from "react";
import heroBg from "@/assets/hero-bg.jpg";
import {
    Clock,
    Video,
    Languages,
    ShieldCheck,
    CheckCircle2,
    ArrowRight,
    Zap,
    Cpu,
    Building2,
    Calendar,
    Sparkles,
    Award,
    Briefcase,
    BookOpen,
    GraduationCap,
} from "lucide-react";
import { useAIMasterclassRegisterModal } from "./AIMasterclassRegisterModalContext";
import {
    AI_MASTERCLASS_CONFIG,
    MASTERCLASS_TRACKS,
    MasterclassTrackId,
    getMasterclassTrack,
} from "./aiMasterclassConfig";

const trackIcons: Record<MasterclassTrackId, React.ElementType> = {
    business: Building2,
    professionals: Briefcase,
    teachers: BookOpen,
    students: GraduationCap,
};

const AIMasterclassHeroSection: React.FC = () => {
    const { openRegisterModal, selectedTrackId, setSelectedTrackId } = useAIMasterclassRegisterModal();
    const isOpen = AI_MASTERCLASS_CONFIG.ADMISSIONS_OPEN;
    const activeTrack = getMasterclassTrack(selectedTrackId);

    const scrollTo = (id: string) => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    };

    const benefitPills = [
        { icon: Zap, label: "4 Dedicated AI Tracks" },
        { icon: CheckCircle2, label: "Zero Coding Required" },
        { icon: Languages, label: "Tamil & English Bilingual" },
        { icon: Cpu, label: "10+ Modern AI Tools & Agents" },
    ];

    const trustLogos = [
        "Amazon Web Services",
        "Tata Consultancy Services",
        "Cognizant",
        "Zoho Corporation",
        "Freshworks",
        "Infosys",
        "HCLTech",
    ];

    return (
        <section className="relative flex flex-col justify-between px-4 pt-10 sm:pt-14 pb-14 bg-gradient-to-b from-slate-50 via-white to-slate-50/90 overflow-hidden">
            {/* Subtle Background Image Layer */}
            <div
                className="absolute inset-0 bg-cover bg-center pointer-events-none transform scale-105 opacity-20"
                style={{
                    backgroundImage: `url(${heroBg})`,
                    filter: "saturate(0.8)",
                }}
            />

            {/* Clean Corporate Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-b from-white/95 via-white/88 to-slate-50/95 pointer-events-none" />

            {/* Subtle Architectural Dot Grid */}
            <div
                className="absolute inset-0 pointer-events-none opacity-[0.04]"
                style={{
                    backgroundImage: `radial-gradient(circle at 1px 1px, #0f172a 1px, transparent 0)`,
                    backgroundSize: "24px 24px",
                }}
            />

            {/* Ambient Glows */}
            <div className="absolute top-6 left-1/4 w-[480px] h-[480px] bg-gradient-to-br from-blue-500/10 to-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute top-28 right-8 w-[420px] h-[420px] bg-gradient-to-bl from-indigo-500/10 to-blue-600/5 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-7xl mx-auto w-full my-auto">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                    {/* Left Column: Multi-Track Value Proposition */}
                    <div className="lg:col-span-7 flex flex-col items-start text-left">
                        {/* Executive Program Badge */}
                        <div
                            className={`inline-flex items-center gap-2.5 mb-5 px-4 py-1.5 rounded-full shadow-sm border backdrop-blur-md ${
                                isOpen
                                    ? "bg-slate-900 text-white border-slate-800"
                                    : "bg-amber-950/95 text-white border-amber-800/80"
                            }`}
                        >
                            <span className="relative flex h-2 w-2">
                                <span
                                    className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                                        isOpen ? "bg-emerald-400" : "bg-amber-400"
                                    }`}
                                />
                                <span
                                    className={`relative inline-flex rounded-full h-2 w-2 ${
                                        isOpen ? "bg-emerald-400" : "bg-amber-400"
                                    }`}
                                />
                            </span>
                            <span
                                className={`text-[11px] font-bold uppercase tracking-widest ${
                                    isOpen ? "text-blue-200" : "text-amber-200"
                                }`}
                            >
                                {isOpen
                                    ? "4 SPECIALIZED LIVE MASTERCLASSES • SELECT YOUR FIELD"
                                    : "SESSIONS CURRENTLY ON HOLD • ADMISSIONS PAUSED"}
                            </span>
                        </div>

                        {/* Corporate Headline */}
                        <h1 className="text-3xl sm:text-5xl lg:text-[3.4rem] font-black leading-[1.1] text-slate-900 mb-5 tracking-tight">
                            AI Secrets{" "}
                            <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 bg-clip-text text-transparent">
                                Revealed
                            </span>{" "}
                            <br className="hidden sm:block" />
                            For Your Exact Career &amp; Field
                        </h1>

                        {/* Subheadline */}
                        <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed mb-5 font-normal">
                            Choose from <strong>4 tailored 3-hour live AI Masterclasses</strong> designed specifically for{" "}
                            <span className="font-semibold text-slate-800">Business Owners</span>,{" "}
                            <span className="font-semibold text-slate-800">Working Professionals</span>,{" "}
                            <span className="font-semibold text-slate-800">Teachers</span>, and{" "}
                            <span className="font-semibold text-slate-800">Students (Career Guidance with AI)</span>.
                        </p>

                        {/* Benefit Pills */}
                        <div className="flex flex-wrap items-center gap-2.5 mb-6">
                            {benefitPills.map((pill, i) => {
                                const Icon = pill.icon;
                                return (
                                    <span
                                        key={i}
                                        className="text-xs font-semibold text-slate-700 bg-white/95 border border-slate-200/90 shadow-2xs hover:border-blue-400/60 hover:-translate-y-0.5 transition-all px-3.5 py-2 rounded-lg flex items-center gap-2"
                                    >
                                        <Icon className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                                        <span>{pill.label}</span>
                                    </span>
                                );
                            })}
                        </div>

                        {/* Executive Rating & Social Proof */}
                        <div className="flex flex-wrap items-center gap-3 mb-7 bg-white/95 border border-slate-200/90 rounded-xl px-4 py-3 shadow-xs">
                            <div className="flex gap-0.5">
                                {[...Array(5)].map((_, i) => (
                                    <svg key={i} className="w-4 h-4 text-amber-400 fill-amber-400" viewBox="0 0 20 20">
                                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                    </svg>
                                ))}
                            </div>
                            <div className="h-4 w-px bg-slate-200 hidden sm:block" />
                            <p className="text-xs sm:text-sm text-slate-600 font-medium">
                                Rated <span className="font-bold text-slate-900">{AI_MASTERCLASS_CONFIG.STATS.rating}</span> by{" "}
                                <span className="font-bold text-slate-900">{AI_MASTERCLASS_CONFIG.STATS.delegatesCount}</span> founders, professionals, educators &amp; students
                            </p>
                        </div>

                        {/* Primary CTA Group */}
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
                            {isOpen ? (
                                <button
                                    onClick={() => openRegisterModal({ trackId: activeTrack.id, includePdfMaterial: false })}
                                    className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-700 hover:to-indigo-700 text-white text-base sm:text-lg font-bold px-8 py-4 rounded-xl flex items-center justify-center gap-3 transition-all shadow-lg shadow-blue-600/30 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                                >
                                    <span>
                                        Register Now — ₹{AI_MASTERCLASS_CONFIG.PRICING.standardPrice}
                                    </span>
                                    <span className="text-xs font-semibold line-through text-blue-200/80">
                                        ₹{AI_MASTERCLASS_CONFIG.PRICING.standardOriginalPrice}
                                    </span>
                                    <ArrowRight className="w-4 h-4 text-white shrink-0" />
                                </button>
                            ) : (
                                <button
                                    disabled
                                    className="bg-slate-200 text-slate-500 text-base sm:text-lg font-bold px-8 py-4 rounded-xl flex items-center justify-center gap-3 cursor-not-allowed"
                                >
                                    <span>Admissions Paused</span>
                                </button>
                            )}

                            <button
                                onClick={() => scrollTo("tracks")}
                                className="bg-white hover:bg-slate-50 text-slate-700 text-sm font-bold px-6 py-4 rounded-xl border border-slate-300 hover:border-slate-400 flex items-center justify-center gap-2 transition-all shadow-2xs hover:shadow-xs cursor-pointer"
                            >
                                <span>Explore All 4 Tracks</span>
                                <ArrowRight className="w-4 h-4 text-slate-500" />
                            </button>
                        </div>

                        {/* Trust Footnote */}
                        {isOpen ? (
                            <div className="flex items-center gap-2 mt-3.5 text-xs font-semibold text-slate-600">
                                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                                <span>Select your field inside Register Now • Official GST Tax Invoice Included</span>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2 mt-3.5 text-xs font-semibold text-amber-800 bg-amber-50 px-3.5 py-2 rounded-xl border border-amber-200/80">
                                <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
                                <span>Live masterclass sessions are currently on hold.</span>
                            </div>
                        )}
                    </div>

                    {/* Right Column: Interactive Track Selector & Delegate Pass Card */}
                    <div className="lg:col-span-5 flex justify-center lg:justify-end">
                        <div className="w-full max-w-[450px] bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/90 shadow-[0_24px_60px_rgba(15,23,42,0.09)] transition-all duration-300 relative overflow-hidden">
                            {/* Top Royal Accent Bar */}
                            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-slate-900 via-blue-600 to-indigo-600" />

                            <div className="flex items-center justify-between mb-3.5 pb-3 border-b border-slate-100">
                                <span className="text-[11px] font-bold uppercase tracking-widest text-slate-500 flex items-center gap-1.5">
                                    <Building2 className="w-3.5 h-3.5 text-blue-600" />
                                    SELECT YOUR TRACK
                                </span>
                                {isOpen ? (
                                    <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                        ₹{AI_MASTERCLASS_CONFIG.PRICING.standardPrice} Pass
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center gap-1.5 bg-amber-100 text-amber-800 border border-amber-300 px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider">
                                        Paused
                                    </span>
                                )}
                            </div>

                            {/* 4 Interactive Track Selector Buttons */}
                            <div className="grid grid-cols-2 gap-2 mb-4">
                                {MASTERCLASS_TRACKS.map((track) => {
                                    const Icon = trackIcons[track.id];
                                    const active = track.id === activeTrack.id;
                                    return (
                                        <button
                                            key={track.id}
                                            type="button"
                                            onClick={() => setSelectedTrackId(track.id)}
                                            className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                                                active
                                                    ? "bg-blue-50/90 border-blue-600 ring-1 ring-blue-600/20 shadow-2xs"
                                                    : "bg-slate-50/70 border-slate-200 hover:bg-white hover:border-slate-300"
                                            }`}
                                        >
                                            <div className="flex items-center gap-2 mb-1">
                                                <Icon
                                                    className={`w-3.5 h-3.5 shrink-0 ${
                                                        active ? "text-blue-600" : "text-slate-500"
                                                    }`}
                                                />
                                                <span
                                                    className={`text-xs font-bold leading-tight ${
                                                        active ? "text-blue-950" : "text-slate-800"
                                                    }`}
                                                >
                                                    {track.shortName}
                                                </span>
                                            </div>
                                            <span
                                                className={`text-[10px] font-semibold block leading-tight ${
                                                    track.scheduleFixed
                                                        ? "text-emerald-700"
                                                        : "text-amber-700"
                                                }`}
                                            >
                                                {track.scheduleFixed ? "Every Friday Eve" : "Date Announced Soon"}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Active Track Details Box */}
                            <div className="bg-slate-50/90 border border-slate-200/80 rounded-xl p-4 space-y-3 mb-4">
                                <div className="flex items-start gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-blue-600 flex items-center justify-center shrink-0 shadow-2xs">
                                        <Calendar className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <div className="text-xs sm:text-sm font-bold text-slate-900">
                                            {activeTrack.scheduleFixed
                                                ? `${activeTrack.scheduleDay} • ${activeTrack.scheduleTime}`
                                                : "Upcoming Batch • Date TBA"}
                                        </div>
                                        <div
                                            className={`text-[10px] font-bold uppercase tracking-wider ${
                                                activeTrack.scheduleFixed ? "text-emerald-700" : "text-amber-700"
                                            }`}
                                        >
                                            {activeTrack.scheduleFixed
                                                ? "Fixed Weekly Live Cohort"
                                                : "Date Announced in WhatsApp Community"}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs">
                                        <Clock className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <div className="text-xs sm:text-sm font-bold text-slate-900">
                                            {activeTrack.name}
                                        </div>
                                        <div className="text-[11px] font-medium text-slate-500">
                                            3-Hours Intensive Live Workshop • {AI_MASTERCLASS_CONFIG.SCHEDULE.language}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-700 flex items-center justify-center shrink-0 shadow-2xs">
                                        <Video className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <div className="text-xs sm:text-sm font-bold text-slate-900">
                                            Live Online Classroom + Q&amp;A
                                        </div>
                                        <div className="text-[11px] font-medium text-slate-500">
                                            Led by Antony Praveen • Official WhatsApp Updates
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Quick Pass CTAs */}
                            {isOpen ? (
                                <div className="space-y-2.5 pt-2 border-t border-slate-100">
                                    <button
                                        onClick={() =>
                                            openRegisterModal({ trackId: activeTrack.id, includePdfMaterial: false })
                                        }
                                        className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-md shadow-blue-600/25 hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
                                    >
                                        <span>
                                            Enroll: {activeTrack.shortName} — ₹{AI_MASTERCLASS_CONFIG.PRICING.standardPrice}
                                        </span>
                                        <ArrowRight className="w-4 h-4 text-white shrink-0" />
                                    </button>
                                    <button
                                        onClick={() =>
                                            openRegisterModal({ trackId: activeTrack.id, includePdfMaterial: true })
                                        }
                                        className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer border border-slate-800"
                                    >
                                        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                                        <span>
                                            Live Pass + ₹10,000 Toolkit — ₹{AI_MASTERCLASS_CONFIG.PRICING.completePrice}
                                        </span>
                                    </button>
                                    <div className="flex items-center justify-center gap-1.5 text-[10px] font-semibold text-slate-500 pt-0.5">
                                        <Award className="w-3.5 h-3.5 text-blue-600" />
                                        <span>Instant Registration Confirmation &amp; GST Invoice</span>
                                    </div>
                                </div>
                            ) : (
                                <div className="pt-2 border-t border-slate-100">
                                    <button
                                        disabled
                                        className="w-full bg-slate-200 text-slate-500 font-bold text-sm py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 cursor-not-allowed"
                                    >
                                        <span>Admissions Paused</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Corporate Trust Logos */}
                <div className="mt-14 pt-8 border-t border-slate-200/90 w-full text-center">
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-4">
                        ATTENDED BY PROFESSIONALS, EDUCATORS, STUDENTS &amp; BUSINESS LEADERS FROM
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5 text-slate-600 font-bold text-xs uppercase tracking-wider">
                        {trustLogos.map((org, idx) => (
                            <span
                                key={idx}
                                className="px-3.5 py-1.5 rounded-lg bg-white border border-slate-200/80 text-slate-600 text-[11px] font-bold tracking-wider shadow-2xs"
                            >
                                {org}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default AIMasterclassHeroSection;
