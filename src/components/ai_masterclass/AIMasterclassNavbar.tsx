import React, { useEffect, useState } from "react";
import { Menu, X, ArrowRight, Building2, Calendar } from "lucide-react";
import { useAIMasterclassRegisterModal } from "./AIMasterclassRegisterModalContext";
import { AI_MASTERCLASS_CONFIG } from "./aiMasterclassConfig";

const AIMasterclassNavbar: React.FC = () => {
    const [open, setOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const { openRegisterModal } = useAIMasterclassRegisterModal();
    const isOpen = AI_MASTERCLASS_CONFIG.ADMISSIONS_OPEN;

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 16);
        };
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const scrollTo = (id: string) => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
        setOpen(false);
    };

    const navItems = [
        { id: "tracks", label: "4 Tracks" },
        { id: "about", label: "Overview" },
        { id: "modules", label: "Curriculum" },
        { id: "trainer", label: "Lead Faculty" },
        { id: "pricing", label: "Pass & Fee" },
        { id: "faq", label: "FAQ" },
    ];

    return (
        <header className="sticky top-0 left-0 right-0 z-50">
            {/* Top Executive Announcement Strip */}
            {isOpen ? (
                <div className="bg-slate-950 text-white py-2 px-4 text-center text-[11px] sm:text-xs font-semibold flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-b border-slate-800">
                    <span className="inline-flex items-center gap-1.5 text-emerald-400 font-bold uppercase tracking-wider">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                        </span>
                        4 Specialized AI Tracks Open
                    </span>
                    <span className="hidden sm:inline text-slate-600">|</span>
                    <span className="inline-flex items-center gap-1.5 text-slate-200">
                        <Calendar className="w-3.5 h-3.5 text-blue-400" />
                        <span>Business: Every Friday 5:30–8:30 PM IST • Other Tracks: Dates Announced Soon</span>
                    </span>
                    <button
                        onClick={() => openRegisterModal({ includePdfMaterial: false })}
                        className="text-blue-400 hover:text-blue-300 underline underline-offset-2 font-bold cursor-pointer ml-1"
                    >
                        Register Now →
                    </button>
                </div>
            ) : (
                <div className="bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-white py-2 px-4 text-center text-xs sm:text-sm font-bold flex items-center justify-center gap-2">
                    <span className="inline-block w-2 h-2 rounded-full bg-amber-300 animate-ping" />
                    <span>Notice: AI Masterclass Live Sessions Are Currently Paused • Admissions On Hold</span>
                </div>
            )}

            {/* Main Executive Navigation Bar */}
            <nav
                className={`transition-all duration-300 ${
                    scrolled
                        ? "bg-white/95 shadow-md shadow-slate-900/5 border-b border-slate-200/90 backdrop-blur-md py-1.5"
                        : "bg-white/90 border-b border-slate-200/70 backdrop-blur-sm py-2.5"
                }`}
            >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-14">
                        <a
                            href="/"
                            className="flex items-center gap-3 hover:opacity-90 transition-opacity"
                            title={AI_MASTERCLASS_CONFIG.ORGANIZATION_NAME}
                        >
                            <img
                                src="/logo.png"
                                alt={AI_MASTERCLASS_CONFIG.ORGANIZATION_NAME}
                                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-slate-200 shadow-2xs shrink-0"
                            />
                            <div className="flex flex-col text-left leading-none">
                                <span className="text-sm sm:text-base font-black tracking-tight text-slate-900">
                                    TECH TYCOON
                                </span>
                                <span className="text-[9px] sm:text-[10px] font-bold tracking-widest text-slate-500 uppercase mt-0.5">
                                    DIGITAL SOLUTION LLP
                                </span>
                            </div>
                        </a>

                        {/* Desktop Navigation Links */}
                        <div className="hidden lg:flex items-center gap-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                            {navItems.map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => scrollTo(item.id)}
                                    className="hover:text-blue-600 transition-colors cursor-pointer py-1"
                                >
                                    {item.label}
                                </button>
                            ))}
                        </div>

                        {/* Desktop Actions */}
                        <div className="hidden md:flex items-center gap-3">
                            <a
                                href="/"
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100/90 hover:bg-slate-200/90 border border-slate-200/80 px-3.5 py-2 rounded-lg transition-all"
                            >
                                <Building2 className="w-3.5 h-3.5 text-slate-500" />
                                <span>Corporate Hub</span>
                            </a>

                            {isOpen ? (
                                <button
                                    onClick={() => openRegisterModal({ includePdfMaterial: false })}
                                    className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl transition-all duration-200 shadow-md shadow-blue-600/25 hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                                >
                                    <span>Register Now — ₹{AI_MASTERCLASS_CONFIG.PRICING.standardPrice}</span>
                                    <ArrowRight className="w-4 h-4" />
                                </button>
                            ) : (
                                <button
                                    disabled
                                    className="inline-flex items-center justify-center gap-2 bg-slate-200 text-slate-500 text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl cursor-not-allowed"
                                >
                                    <span>Admissions Paused</span>
                                </button>
                            )}
                        </div>

                        {/* Mobile Quick Action + Menu Button */}
                        <div className="flex items-center gap-2 md:hidden">
                            {isOpen ? (
                                <button
                                    onClick={() => openRegisterModal({ includePdfMaterial: false })}
                                    className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold px-3.5 py-2 rounded-lg shadow-sm cursor-pointer"
                                >
                                    Register ₹{AI_MASTERCLASS_CONFIG.PRICING.standardPrice}
                                </button>
                            ) : (
                                <span className="bg-slate-200 text-slate-500 text-xs font-bold px-3 py-2 rounded-lg">
                                    Paused
                                </span>
                            )}
                            <button
                                className="text-slate-900 hover:text-blue-600 transition-colors p-1.5 cursor-pointer"
                                onClick={() => setOpen(!open)}
                                aria-label="Toggle menu"
                            >
                                {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile Menu Dropdown */}
                {open && (
                    <div className="md:hidden bg-white border-b border-slate-200 px-4 pb-6 pt-2 shadow-xl animate-in slide-in-from-top-2">
                        <div className="flex flex-col gap-1.5 text-sm font-semibold text-slate-700">
                            {navItems.map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => scrollTo(item.id)}
                                    className="text-left py-2.5 border-b border-slate-100 hover:text-blue-600"
                                >
                                    {item.label}
                                </button>
                            ))}

                            {isOpen ? (
                                <button
                                    onClick={() => {
                                        setOpen(false);
                                        openRegisterModal({ includePdfMaterial: false });
                                    }}
                                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-bold px-5 py-3.5 rounded-xl mt-3 shadow-md shadow-blue-600/20 flex items-center justify-center gap-2 cursor-pointer"
                                >
                                    <span>Register Now — ₹{AI_MASTERCLASS_CONFIG.PRICING.standardPrice}</span>
                                    <ArrowRight className="w-4 h-4" />
                                </button>
                            ) : (
                                <div className="w-full bg-slate-200 text-slate-500 text-sm font-bold px-5 py-3 rounded-xl mt-2 text-center">
                                    Admissions Paused
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </nav>
        </header>
    );
};

export default AIMasterclassNavbar;
