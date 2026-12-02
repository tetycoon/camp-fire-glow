import React from "react";
import { ArrowRight, FileText, Cpu, Bot, Globe, Sparkles } from "lucide-react";
import { useAIMasterclassRegisterModal } from "./AIMasterclassRegisterModalContext";
import { AI_MASTERCLASS_CONFIG } from "./aiMasterclassConfig";

const toolkitIcons = [FileText, Cpu, Bot, Globe];

const AIMasterclassBonusesSection: React.FC = () => {
    const { openRegisterModal, selectedTrackId } = useAIMasterclassRegisterModal();
    const isOpen = AI_MASTERCLASS_CONFIG.ADMISSIONS_OPEN;

    return (
        <section id="bonuses" className="py-16 sm:py-20 px-4 bg-white border-t border-slate-200/90 relative">
            <div className="max-w-6xl mx-auto">
                <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 rounded-2xl p-8 sm:p-12 border border-slate-800 relative overflow-hidden shadow-2xl">
                    <div className="absolute -top-24 -right-24 w-72 h-72 bg-blue-500/15 rounded-full blur-3xl pointer-events-none" />

                    <div className="relative z-10 text-center max-w-3xl mx-auto mb-10">
                        <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-md bg-blue-500/15 text-[11px] font-bold text-blue-300 tracking-widest uppercase mb-3 border border-blue-400/25">
                            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                            <span>COMPLETE RESOURCE TOOLKIT • ALL 4 TRACKS</span>
                        </span>
                        <h3 className="text-2xl sm:text-4xl font-black text-white mb-3 tracking-tight">
                            Any Live 3-Hour Masterclass + ₹10,000 Resource Toolkit ={" "}
                            <span className="text-blue-400">₹{AI_MASTERCLASS_CONFIG.PRICING.completePrice}</span>
                        </h3>
                        <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                            Upgrade your ₹99 seat across Business, Working Professionals, Teachers, or Students to unlock our complete downloadable implementation bundle.
                        </p>
                    </div>

                    {/* 4 Toolkit Cards */}
                    <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-9">
                        {AI_MASTERCLASS_CONFIG.TOOLKIT_ITEMS.map((item, idx) => {
                            const Icon = toolkitIcons[idx] || FileText;
                            return (
                                <div
                                    key={item.number}
                                    className="bg-white/5 border border-white/10 rounded-xl p-5 text-left hover:bg-white/10 transition-colors"
                                >
                                    <div className="w-9 h-9 rounded-lg bg-blue-500/20 border border-blue-400/30 text-blue-300 flex items-center justify-center mb-3.5">
                                        <Icon className="w-4 h-4" />
                                    </div>
                                    <h4 className="text-sm font-bold text-white mb-1">
                                        {item.number}. {item.title}
                                    </h4>
                                    <p className="text-xs text-slate-300 leading-relaxed">{item.desc}</p>
                                </div>
                            );
                        })}
                    </div>

                    <div className="relative z-10 text-center">
                        {isOpen ? (
                            <button
                                onClick={() => openRegisterModal({ trackId: selectedTrackId, includePdfMaterial: true })}
                                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm sm:text-base px-8 py-4 rounded-xl shadow-lg shadow-blue-600/30 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer inline-flex items-center gap-2"
                            >
                                <span>
                                    Unlock Live Pass + Complete Toolkit — ₹{AI_MASTERCLASS_CONFIG.PRICING.completePrice}
                                </span>
                                <ArrowRight className="w-4 h-4 text-white" />
                            </button>
                        ) : (
                            <button
                                disabled
                                className="bg-slate-700 text-slate-400 font-bold text-base px-8 py-4 rounded-xl cursor-not-allowed inline-flex items-center gap-2"
                            >
                                <span>Admissions Paused</span>
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default AIMasterclassBonusesSection;
