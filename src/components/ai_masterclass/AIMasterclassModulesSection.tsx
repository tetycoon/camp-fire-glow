import React from "react";
import {
    BookOpen,
    CheckCircle2,
    Clock,
    ArrowRight,
    Building2,
    Briefcase,
    GraduationCap,
    Calendar,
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

const AIMasterclassModulesSection: React.FC = () => {
    const { openRegisterModal, selectedTrackId, setSelectedTrackId } = useAIMasterclassRegisterModal();
    const isOpen = AI_MASTERCLASS_CONFIG.ADMISSIONS_OPEN;
    const activeTrack = getMasterclassTrack(selectedTrackId);

    return (
        <section
            id="modules"
            className="py-20 sm:py-24 px-4 bg-gradient-to-b from-white via-slate-50/60 to-white relative overflow-hidden"
        >
            <div className="absolute top-1/3 left-10 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

            <div className="max-w-6xl mx-auto relative z-10">
                <div className="text-center mb-10">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-white rounded-md text-[11px] font-bold uppercase tracking-widest text-blue-700 border border-slate-200 shadow-2xs mb-4">
                        <BookOpen className="w-3.5 h-3.5 text-blue-600" />
                        <span>Field-Specific 3-Hour Syllabus</span>
                    </div>
                    <h2 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight mb-4">
                        Structured{" "}
                        <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 bg-clip-text text-transparent">
                            3-Hour Live Curriculum
                        </span>
                    </h2>
                    <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
                        Switch between the 4 specialized tracks below to preview the exact modules, AI tools, and practical deliverables for your field.
                    </p>
                </div>

                {/* 4-Track Tab Switcher */}
                <div className="flex flex-wrap items-center justify-center gap-2.5 mb-8">
                    {MASTERCLASS_TRACKS.map((track) => {
                        const Icon = trackIcons[track.id];
                        const isActive = track.id === activeTrack.id;
                        return (
                            <button
                                key={track.id}
                                type="button"
                                onClick={() => setSelectedTrackId(track.id)}
                                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer border ${
                                    isActive
                                        ? "bg-slate-900 text-white border-slate-900 shadow-md"
                                        : "bg-white text-slate-700 border-slate-200 hover:border-blue-300 hover:text-blue-700"
                                }`}
                            >
                                <Icon className={`w-4 h-4 ${isActive ? "text-blue-400" : "text-slate-500"}`} />
                                <span>{track.name}</span>
                            </button>
                        );
                    })}
                </div>

                {/* Active Track Schedule Strip */}
                <div
                    className={`rounded-2xl p-4 sm:p-5 mb-8 border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                        activeTrack.scheduleFixed
                            ? "bg-blue-50/70 border-blue-200"
                            : "bg-amber-50/70 border-amber-200"
                    }`}
                >
                    <div className="flex items-start gap-3">
                        <Calendar
                            className={`w-5 h-5 shrink-0 mt-0.5 ${
                                activeTrack.scheduleFixed ? "text-blue-600" : "text-amber-600"
                            }`}
                        />
                        <div>
                            <div className="text-sm font-black text-slate-900">
                                {activeTrack.name} —{" "}
                                {activeTrack.scheduleFixed
                                    ? `${activeTrack.scheduleDay} (${activeTrack.scheduleTime})`
                                    : "Upcoming Batch (Date Announced Soon)"}
                            </div>
                            <p className="text-xs text-slate-600 mt-0.5">{activeTrack.scheduleNote}</p>
                        </div>
                    </div>
                    <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-700 shrink-0">
                        {activeTrack.audienceLabel}
                    </span>
                </div>

                {/* Modules Stack for Active Track */}
                <div className="space-y-6 mb-14">
                    {activeTrack.modules.map((m) => (
                        <div
                            key={`${activeTrack.id}-${m.number}`}
                            className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 hover:border-blue-400/40 shadow-[0_10px_30px_rgba(15,23,42,0.03)] hover:shadow-[0_20px_40px_rgba(15,23,42,0.08)] hover:-translate-y-0.5 transition-all duration-300"
                        >
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                                {/* Left: Number & Header */}
                                <div className="lg:col-span-4 flex flex-col justify-between h-full">
                                    <div>
                                        <div className="flex items-center gap-2.5 mb-3">
                                            <span className="text-[11px] font-bold text-white bg-slate-900 px-3 py-1 rounded-md uppercase tracking-wider shadow-2xs">
                                                {m.label}
                                            </span>
                                            <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                                                <Clock className="w-3.5 h-3.5 text-blue-600" /> {m.duration}
                                            </span>
                                        </div>

                                        <h3 className="text-xl sm:text-2xl font-bold text-slate-900 mb-3 leading-snug">
                                            {m.title}
                                        </h3>

                                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
                                            {m.desc}
                                        </p>
                                    </div>

                                    {/* Tools Pill Bar */}
                                    <div className="pt-3 border-t border-slate-100">
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                                            Frameworks &amp; Tools Covered:
                                        </span>
                                        <div className="flex flex-wrap gap-1.5">
                                            {m.tools.map((t, idx) => (
                                                <span
                                                    key={idx}
                                                    className="text-[11px] font-semibold text-slate-700 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-md"
                                                >
                                                    {t}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Right: Key Topics & Practical Deliverable */}
                                <div className="lg:col-span-8 bg-slate-50/80 border border-slate-200/80 rounded-xl p-5 sm:p-6 flex flex-col justify-between h-full">
                                    <div>
                                        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-3">
                                            Key Implementation Topics:
                                        </span>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
                                            {m.points.map((pt, idx) => (
                                                <div key={idx} className="flex items-start gap-2.5">
                                                    <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                                                    <span className="text-xs sm:text-sm text-slate-700 leading-snug font-medium">
                                                        {pt}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Deliverable Badge */}
                                    <div className="bg-white border border-blue-200/80 rounded-xl p-3.5 flex items-center gap-3 shadow-2xs">
                                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shrink-0 font-bold text-xs shadow-xs">
                                            ✓
                                        </div>
                                        <div>
                                            <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider block">
                                                Practical Outcome &amp; Deliverable:
                                            </span>
                                            <span className="text-xs font-bold text-slate-900">{m.deliverable}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Bottom CTA */}
                <div className="text-center">
                    {isOpen ? (
                        <button
                            onClick={() => openRegisterModal({ trackId: activeTrack.id, includePdfMaterial: false })}
                            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm sm:text-base px-8 py-4 rounded-xl shadow-lg shadow-blue-600/25 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition-all inline-flex items-center gap-2 cursor-pointer"
                        >
                            <span>
                                Enroll in {activeTrack.name} — ₹{AI_MASTERCLASS_CONFIG.PRICING.standardPrice}
                            </span>
                            <ArrowRight className="w-4 h-4 text-white" />
                        </button>
                    ) : (
                        <button
                            disabled
                            className="bg-slate-200 text-slate-500 font-bold text-sm sm:text-base px-8 py-4 rounded-xl cursor-not-allowed inline-flex items-center gap-2"
                        >
                            <span>Admissions Paused</span>
                        </button>
                    )}
                </div>
            </div>
        </section>
    );
};

export default AIMasterclassModulesSection;
