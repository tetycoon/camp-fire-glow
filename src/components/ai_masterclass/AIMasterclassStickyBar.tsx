import React, { useState, useEffect } from "react";
import { Clock, ArrowRight, ShieldCheck } from "lucide-react";
import { useAIMasterclassRegisterModal } from "./AIMasterclassRegisterModalContext";
import { AI_MASTERCLASS_CONFIG, getMasterclassTrack } from "./aiMasterclassConfig";

const AIMasterclassStickyBar: React.FC = () => {
    const { openRegisterModal, selectedTrackId } = useAIMasterclassRegisterModal();
    const [isVisible, setIsVisible] = useState(false);
    const isOpen = AI_MASTERCLASS_CONFIG.ADMISSIONS_OPEN;
    const activeTrack = getMasterclassTrack(selectedTrackId);

    useEffect(() => {
        const handleScroll = () => {
            setIsVisible(window.scrollY > 420);
        };
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    if (!isVisible) return null;

    return (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-xl border-t border-slate-200/90 px-4 py-3 shadow-[0_-10px_35px_rgba(15,23,42,0.08)] transition-all duration-300 animate-in slide-in-from-bottom-5">
            <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
                {/* Desktop Left Info */}
                <div className="hidden md:flex items-center gap-6">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="relative flex h-2 w-2">
                                <span
                                    className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                                        isOpen ? "bg-emerald-500" : "bg-amber-500"
                                    }`}
                                />
                                <span
                                    className={`relative inline-flex rounded-full h-2 w-2 ${
                                        isOpen ? "bg-emerald-600" : "bg-amber-600"
                                    }`}
                                />
                            </span>
                            <span
                                className={`text-[11px] font-bold uppercase tracking-wider ${
                                    isOpen ? "text-emerald-700" : "text-amber-700"
                                }`}
                            >
                                {isOpen ? "4 SPECIALIZED AI TRACKS OPEN" : "AI MASTERCLASS SESSIONS ON HOLD"}
                            </span>
                        </div>
                        <p className="text-sm font-bold text-slate-900 tracking-tight">
                            {isOpen
                                ? "Business (Every Friday Eve) • Working Pros • Teachers • Students"
                                : "Admissions Temporarily Paused • Sessions On Hold"}
                        </p>
                    </div>

                    <div className="h-8 w-px bg-slate-200" />

                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                        {isOpen ? (
                            <>
                                <ShieldCheck className="w-4 h-4 text-blue-600" />
                                <span>Select Your Field Inside Register Now</span>
                            </>
                        ) : (
                            <>
                                <Clock className="w-4 h-4 text-amber-600" />
                                <span>Sessions Currently Paused</span>
                            </>
                        )}
                    </div>
                </div>

                {/* Right Side / Mobile Layout */}
                <div className="flex items-center justify-between w-full md:w-auto gap-4">
                    <div className="flex flex-col md:hidden">
                        <span
                            className={`text-[10px] font-bold uppercase tracking-widest ${
                                isOpen ? "text-blue-700" : "text-amber-700"
                            }`}
                        >
                            {isOpen ? "4 AI TRACKS • SELECT FIELD" : "ADMISSIONS PAUSED"}
                        </span>
                        <div className="flex items-baseline gap-1.5">
                            {isOpen ? (
                                <>
                                    <span className="text-base font-black text-slate-900">
                                        ₹{AI_MASTERCLASS_CONFIG.PRICING.standardPrice}
                                    </span>
                                    <span className="text-xs text-slate-400 line-through font-semibold">
                                        ₹{AI_MASTERCLASS_CONFIG.PRICING.standardOriginalPrice}
                                    </span>
                                    <span className="text-[10px] font-semibold text-slate-500">Incl. GST</span>
                                </>
                            ) : (
                                <span className="text-xs font-bold text-slate-900">Sessions On Hold</span>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        {isOpen ? (
                            <button
                                onClick={() =>
                                    openRegisterModal({ trackId: activeTrack.id, includePdfMaterial: false })
                                }
                                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs sm:text-sm font-bold px-5 py-2.5 sm:px-6 sm:py-3 rounded-xl shadow-md shadow-blue-600/25 hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap"
                            >
                                <span>Register Now — ₹{AI_MASTERCLASS_CONFIG.PRICING.standardPrice}</span>
                                <ArrowRight className="w-4 h-4 text-white" />
                            </button>
                        ) : (
                            <button
                                disabled
                                className="bg-slate-200 text-slate-500 text-xs sm:text-sm font-bold px-5 py-2.5 sm:px-6 sm:py-3 rounded-xl cursor-not-allowed whitespace-nowrap"
                            >
                                <span>Admissions Paused</span>
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AIMasterclassStickyBar;
