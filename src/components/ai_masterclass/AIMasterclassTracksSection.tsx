import React from "react";
import {
    Building2,
    Briefcase,
    BookOpen,
    GraduationCap,
    Calendar,
    Clock,
    CheckCircle2,
    ArrowRight,
    Sparkles,
    Layers,
} from "lucide-react";
import { MASTERCLASS_TRACKS, MasterclassTrackId, AI_MASTERCLASS_CONFIG } from "./aiMasterclassConfig";
import { useAIMasterclassRegisterModal } from "./AIMasterclassRegisterModalContext";

const trackIcons: Record<MasterclassTrackId, React.ElementType> = {
    business: Building2,
    professionals: Briefcase,
    teachers: BookOpen,
    students: GraduationCap,
};

const AIMasterclassTracksSection: React.FC = () => {
    const { openRegisterModal, selectedTrackId, setSelectedTrackId } = useAIMasterclassRegisterModal();
    const isOpen = AI_MASTERCLASS_CONFIG.ADMISSIONS_OPEN;

    const handleInspectSyllabus = (trackId: MasterclassTrackId) => {
        setSelectedTrackId(trackId);
        document.getElementById("modules")?.scrollIntoView({ behavior: "smooth" });
    };

    return (
        <section
            id="tracks"
            className="py-20 sm:py-24 px-4 bg-white border-y border-slate-200/80 relative overflow-hidden"
        >
            <div className="absolute top-0 left-1/3 w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

            <div className="max-w-7xl mx-auto relative z-10">
                <div className="text-center mb-14">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-slate-100 rounded-md text-[11px] font-bold uppercase tracking-widest text-blue-700 border border-slate-200 mb-4 shadow-2xs">
                        <Layers className="w-3.5 h-3.5 text-blue-600" />
                        <span>4 Specialized Live AI Programs</span>
                    </div>
                    <h2 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight mb-4">
                        Choose The{" "}
                        <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 bg-clip-text text-transparent">
                            AI Masterclass
                        </span>{" "}
                        Built For Your Field
                    </h2>
                    <p className="text-base sm:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed">
                        Every profession uses AI differently. Select your field below to see what you&apos;ll master live—and choose your exact track when you click <strong>Register Now</strong>.
                    </p>
                </div>

                {/* 4 Specialized Track Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-7">
                    {MASTERCLASS_TRACKS.map((track) => {
                        const Icon = trackIcons[track.id];
                        const isSelected = selectedTrackId === track.id;

                        return (
                            <div
                                key={track.id}
                                className={`rounded-2xl p-6 sm:p-8 flex flex-col justify-between transition-all duration-300 border relative overflow-hidden ${
                                    track.scheduleFixed
                                        ? "bg-gradient-to-b from-blue-50/40 via-white to-white border-blue-200 shadow-[0_14px_38px_rgba(37,99,235,0.08)]"
                                        : isSelected
                                        ? "bg-white border-indigo-400 shadow-[0_14px_38px_rgba(79,70,229,0.09)]"
                                        : "bg-white border-slate-200/90 shadow-[0_10px_28px_rgba(15,23,42,0.04)] hover:border-blue-300 hover:shadow-[0_18px_40px_rgba(15,23,42,0.08)]"
                                }`}
                            >
                                {/* Top Accent Line */}
                                <div
                                    className={`absolute top-0 left-0 right-0 h-1 ${
                                        track.scheduleFixed
                                            ? "bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700"
                                            : "bg-gradient-to-r from-slate-300 via-indigo-400 to-slate-300"
                                    }`}
                                />

                                <div>
                                    {/* Card Header: Icon + Schedule Pill */}
                                    <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
                                        <div className="flex items-center gap-3">
                                            <div
                                                className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 shadow-xs border ${
                                                    track.scheduleFixed
                                                        ? "bg-gradient-to-br from-blue-600 to-indigo-600 text-white border-blue-500"
                                                        : "bg-slate-50 text-blue-600 border-slate-200"
                                                }`}
                                            >
                                                <Icon className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 block">
                                                    {track.audienceLabel}
                                                </span>
                                                <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-tight">
                                                    {track.name}
                                                </h3>
                                            </div>
                                        </div>

                                        {track.scheduleFixed ? (
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                <span>Every Friday • 5:30–8:30 PM</span>
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold">
                                                <Clock className="w-3 h-3 text-amber-600" />
                                                <span>Date Announced Soon</span>
                                            </span>
                                        )}
                                    </div>

                                    {/* Subtitle & Description */}
                                    <p className="text-sm font-bold text-blue-700 mb-2">{track.outcomeHeadline}</p>
                                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-5">
                                        {track.description}
                                    </p>

                                    {/* Schedule Info Box */}
                                    <div
                                        className={`rounded-xl px-4 py-3 mb-5 border text-xs flex items-start gap-2.5 ${
                                            track.scheduleFixed
                                                ? "bg-blue-50/70 border-blue-200/80 text-slate-800"
                                                : "bg-slate-50 border-slate-200/80 text-slate-700"
                                        }`}
                                    >
                                        <Calendar
                                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                                                track.scheduleFixed ? "text-blue-600" : "text-slate-500"
                                            }`}
                                        />
                                        <div>
                                            <span className="font-bold text-slate-900 block">
                                                {track.scheduleFixed
                                                    ? `Schedule: ${track.scheduleDay} (${track.scheduleTime})`
                                                    : "Schedule: Upcoming Batch (Date Not Fixed Yet)"}
                                            </span>
                                            <span className="text-[11px] text-slate-600">
                                                {track.scheduleFixed
                                                    ? "Fixed weekly live evening session • Tamil & English Bilingual"
                                                    : "Pre-book your ₹99 seat now — batch date & Zoom link announced in WhatsApp Community."}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Key Highlights */}
                                    <ul className="space-y-2.5 mb-6">
                                        {track.highlights.map((item, idx) => (
                                            <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 font-medium">
                                                <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                                                <span>{item}</span>
                                            </li>
                                        ))}
                                    </ul>

                                    {/* Tools Row */}
                                    <div className="flex flex-wrap gap-1.5 mb-6 pt-3 border-t border-slate-100">
                                        {track.tools.map((tool, i) => (
                                            <span
                                                key={i}
                                                className="text-[11px] font-semibold text-slate-600 bg-slate-50 border border-slate-200 px-2.5 py-0.5 rounded-md"
                                            >
                                                {tool}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                {/* Card Actions */}
                                <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                                    {isOpen ? (
                                        <button
                                            onClick={() => openRegisterModal({ trackId: track.id, includePdfMaterial: false })}
                                            className={`flex-1 font-bold text-xs sm:text-sm py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
                                                track.scheduleFixed
                                                    ? "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-md shadow-blue-600/25 hover:shadow-lg"
                                                    : "bg-slate-900 hover:bg-blue-600 text-white shadow-sm hover:shadow-md"
                                            }`}
                                        >
                                            <span>
                                                Register Now — ₹{AI_MASTERCLASS_CONFIG.PRICING.standardPrice}
                                            </span>
                                            <ArrowRight className="w-4 h-4" />
                                        </button>
                                    ) : (
                                        <button
                                            disabled
                                            className="flex-1 bg-slate-200 text-slate-500 font-bold text-sm py-3.5 px-4 rounded-xl cursor-not-allowed"
                                        >
                                            Admissions Paused
                                        </button>
                                    )}

                                    <button
                                        onClick={() => handleInspectSyllabus(track.id)}
                                        className="sm:w-auto bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs sm:text-sm py-3.5 px-4 rounded-xl border border-slate-300 hover:border-slate-400 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                                    >
                                        <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                                        <span>Syllabus</span>
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};

export default AIMasterclassTracksSection;
