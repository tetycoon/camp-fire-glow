import React from "react";
import { AlertCircle, CheckCircle2, TrendingUp, ArrowRight } from "lucide-react";
import { useAIMasterclassRegisterModal } from "./AIMasterclassRegisterModalContext";
import { AI_MASTERCLASS_CONFIG } from "./aiMasterclassConfig";

const comparisons = [
    {
        audience: "For Business & Working Professionals",
        withoutAi: "Spending 15–20 hours weekly on manual emails, reports, marketing copy, Excel work, and presentations.",
        withAi: "Automate executive communication, reporting, proposals, and marketing pipelines in a fraction of the time.",
        metric: "Save 15–20 Hrs/Week",
    },
    {
        audience: "For Teachers & Educators",
        withoutAi: "Spending late nights drafting lesson plans, slides, worksheets, quizzes, and differentiated notes from scratch.",
        withAi: "Generate syllabus-aligned lesson plans, visual slides, question banks, and bilingual aids in minutes.",
        metric: "5x Faster Prep",
    },
    {
        audience: "For Students & Job Seekers",
        withoutAi: "Feeling confused about career choices, sending generic resumes, and struggling with exam & interview prep.",
        withAi: "Build an AI-guided career roadmap, ATS-winning resume, project portfolio, and daily mock interview coach.",
        metric: "Career-Ready Faster",
    },
];

const AIMasterclassWhySection: React.FC = () => {
    const { openRegisterModal, selectedTrackId } = useAIMasterclassRegisterModal();
    const isOpen = AI_MASTERCLASS_CONFIG.ADMISSIONS_OPEN;

    return (
        <section id="about" className="py-20 sm:py-24 px-4 bg-slate-50/70 border-b border-slate-200/80 relative overflow-hidden">
            <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

            <div className="max-w-7xl mx-auto relative z-10">
                <div className="text-center mb-14">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-white rounded-md text-[11px] font-bold uppercase tracking-widest text-slate-700 border border-slate-200 mb-4 shadow-2xs">
                        <TrendingUp className="w-3.5 h-3.5 text-blue-600" />
                        <span>Real-World AI Advantage</span>
                    </div>
                    <h2 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight mb-4">
                        Why Every Field Is{" "}
                        <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 bg-clip-text text-transparent">
                            Upgrading With AI
                        </span>
                    </h2>
                    <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
                        Whether you run a business, work in corporate, teach in a classroom, or are planning your career—practical AI turns hours of effort into minutes.
                    </p>
                </div>

                {/* Comparison Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
                    {comparisons.map((c, i) => (
                        <div
                            key={i}
                            className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/90 shadow-[0_10px_30px_rgba(15,23,42,0.04)] hover:shadow-[0_20px_40px_rgba(15,23,42,0.08)] hover:border-blue-400/40 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group"
                        >
                            <div>
                                <div className="flex items-center justify-between gap-2 mb-5">
                                    <span className="inline-block px-3 py-1 rounded-md bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/70 text-blue-700 text-xs font-bold uppercase tracking-wider">
                                        {c.metric}
                                    </span>
                                    <span className="text-[11px] font-bold text-slate-500">{c.audience}</span>
                                </div>

                                <div className="space-y-4">
                                    <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/80">
                                        <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                                            <AlertCircle className="w-4 h-4 text-slate-400" />
                                            <span>Traditional Manual Effort</span>
                                        </div>
                                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{c.withoutAi}</p>
                                    </div>

                                    <div className="p-4 rounded-xl bg-gradient-to-br from-blue-50/70 via-indigo-50/40 to-blue-50/70 border border-blue-200/90 shadow-2xs">
                                        <div className="flex items-center gap-2 text-xs font-bold text-blue-800 uppercase tracking-wider mb-1.5">
                                            <CheckCircle2 className="w-4 h-4 text-blue-600" />
                                            <span>AI-Powered Workflow</span>
                                        </div>
                                        <p className="text-xs sm:text-sm text-slate-900 font-semibold leading-relaxed">{c.withAi}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Callout Strip */}
                <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 rounded-2xl p-7 sm:p-9 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl border border-slate-800/80 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
                    <div className="space-y-1.5 text-center md:text-left relative z-10">
                        <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                            Ready to master AI tailored to your exact field?
                        </h3>
                        <p className="text-sm text-slate-300">
                            Join {AI_MASTERCLASS_CONFIG.STATS.delegatesCount} learners across Business, Corporate, Education &amp; Student batches for ₹
                            {AI_MASTERCLASS_CONFIG.PRICING.standardPrice} (Incl. GST).
                        </p>
                    </div>

                    {isOpen ? (
                        <button
                            onClick={() => openRegisterModal({ trackId: selectedTrackId, includePdfMaterial: false })}
                            className="relative z-10 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm px-7 py-4 rounded-xl shadow-lg shadow-blue-600/30 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap"
                        >
                            <span>Register Now &amp; Select Your Field — ₹{AI_MASTERCLASS_CONFIG.PRICING.standardPrice}</span>
                            <ArrowRight className="w-4 h-4 text-white" />
                        </button>
                    ) : (
                        <button
                            disabled
                            className="relative z-10 bg-slate-700 text-slate-400 font-bold text-sm px-7 py-4 rounded-xl cursor-not-allowed whitespace-nowrap"
                        >
                            <span>Admissions Paused</span>
                        </button>
                    )}
                </div>
            </div>
        </section>
    );
};

export default AIMasterclassWhySection;
