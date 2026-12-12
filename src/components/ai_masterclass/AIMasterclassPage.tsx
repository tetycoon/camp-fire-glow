import React, { useEffect, useState } from "react";
import { useSearchParams, useParams, useLocation } from "react-router-dom";
import {
    Calendar,
    Clock,
    ArrowRight,
    ExternalLink,
    Video,
    Star,
    Users,
    Sparkles,
    Languages,
} from "lucide-react";
import AIMasterclassFooter from "./AIMasterclassFooter";
import AIMasterclassRegisterModal from "./AIMasterclassRegisterModal";
import {
    AIMasterclassRegisterModalProvider,
    useAIMasterclassRegisterModal,
} from "./AIMasterclassRegisterModalContext";
import {
    AI_MASTERCLASS_CONFIG,
    MASTERCLASS_TRACKS,
    MasterclassTrackId,
} from "./aiMasterclassConfig";

interface TrackCardMeta {
    image: string;
    detailUrl: string;
    price: number;
    catchyTag: string;
    hideGst?: boolean;
}

const TRACK_CARD_META: Record<MasterclassTrackId, TrackCardMeta> = {
    business: {
        image: "/working-professionals/assets/hero-training-1280.jpg",
        detailUrl: "/ai-business/",
        price: 99,
        catchyTag: "Automate Marketing, Sales & Brand Systems",
    },
    teachers: {
        image: "/ai-training-for-teachers/assets/teachers-session-live.jpg",
        detailUrl: "/ai_teacher/",
        price: 299,
        catchyTag: "Teach Smarter & Cut Prep Time by 70%",
        hideGst: true,
    },
    professionals: {
        image: "/working-professionals/assets/hero-classroom-1280.jpg",
        detailUrl: "/working-professionals/",
        price: 99,
        catchyTag: "Cut 10+ Hours of Weekly Office Work",
    },
    students: {
        image: "/images/summer_camp.jpg",
        detailUrl: "/ai-student/",
        price: 99,
        catchyTag: "Your 90-Day AI Career & Placement Edge",
    },
};

const DISPLAY_ORDER: MasterclassTrackId[] = [
    "business",
    "teachers",
    "professionals",
    "students",
];

interface ModalOverrides {
    lockedTrackId?: MasterclassTrackId;
    basePriceOverride?: number;
    completePriceOverride?: number;
    hideGst?: boolean;
}

const AIMasterclassUrlTrigger: React.FC<{
    onSelectModalConfig: (cfg: ModalOverrides) => void;
}> = ({ onSelectModalConfig }) => {
    const { openRegisterModal } = useAIMasterclassRegisterModal();
    const [searchParams] = useSearchParams();
    const { slug } = useParams();
    const location = useLocation();

    useEffect(() => {
        const trackParam = (searchParams.get("track") || "").toLowerCase();
        const validTrack: MasterclassTrackId | undefined =
            trackParam === "business" ||
            trackParam === "professionals" ||
            trackParam === "teachers" ||
            trackParam === "students"
                ? trackParam
                : undefined;

        let affiliateId =
            searchParams.get("ai") ||
            searchParams.get("ref") ||
            searchParams.get("affiliate") ||
            searchParams.get("lead");

        if (!affiliateId && slug) {
            affiliateId = slug.startsWith("ai=") ? slug.replace(/^ai=/, "") : slug;
        }

        if (!affiliateId) {
            const match = location.pathname.match(/\/ai[=_]([a-zA-Z0-9_-]+)/i);
            if (
                match &&
                match[1] &&
                match[1].toLowerCase() !== "masterclass" &&
                match[1].toLowerCase() !== "masterclass2"
            ) {
                affiliateId = match[1];
            }
        }

        if (affiliateId) {
            sessionStorage.setItem("ai_affiliate_id", affiliateId);
            localStorage.setItem("ai_affiliate_id", affiliateId);
        }

        const shouldOpen =
            AI_MASTERCLASS_CONFIG.ADMISSIONS_OPEN &&
            (Boolean(affiliateId) ||
                searchParams.get("popup") === "true" ||
                searchParams.get("popup") === "open" ||
                searchParams.get("register") === "true" ||
                searchParams.get("open") === "true" ||
                searchParams.get("form") === "true" ||
                window.location.hash === "#register");

        if (shouldOpen) {
            const timer = setTimeout(() => {
                if (validTrack === "teachers") {
                    onSelectModalConfig({
                        lockedTrackId: "teachers",
                        basePriceOverride: 299,
                        completePriceOverride: 799,
                        hideGst: true,
                    });
                } else if (validTrack) {
                    onSelectModalConfig({ lockedTrackId: validTrack });
                }
                openRegisterModal(validTrack ? { trackId: validTrack } : undefined);
            }, 350);
            return () => clearTimeout(timer);
        }
    }, [searchParams, slug, location.pathname, openRegisterModal, onSelectModalConfig]);

    return null;
};

const AIMasterclassCardsHub: React.FC = () => {
    const { openRegisterModal } = useAIMasterclassRegisterModal();
    const [modalConfig, setModalConfig] = useState<ModalOverrides>({});
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        const raf = requestAnimationFrame(() => setMounted(true));
        return () => cancelAnimationFrame(raf);
    }, []);

    const orderedTracks = DISPLAY_ORDER.map((id) =>
        MASTERCLASS_TRACKS.find((t) => t.id === id)!
    );

    const handleRegisterClick = (trackId: MasterclassTrackId) => {
        if (trackId === "teachers") {
            setModalConfig({
                lockedTrackId: "teachers",
                basePriceOverride: 299,
                completePriceOverride: 799,
                hideGst: true,
            });
        } else {
            setModalConfig({ lockedTrackId: trackId });
        }
        openRegisterModal({ trackId, includePdfMaterial: false });
    };

    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50 via-white to-blue-50/30 text-slate-900 font-sans relative overflow-x-hidden">
            <AIMasterclassUrlTrigger onSelectModalConfig={setModalConfig} />

            {/* Keyframe styles for smooth card & hero entrance */}
            <style>{`
                @keyframes floatSlow {
                    0%, 100% { transform: translateY(0px) scale(1); }
                    50% { transform: translateY(-14px) scale(1.03); }
                }
                @keyframes shineSweep {
                    0% { transform: translateX(-120%) skewX(-20deg); }
                    100% { transform: translateX(220%) skewX(-20deg); }
                }
                .hub-shine:hover::after {
                    animation: shineSweep 0.75s ease forwards;
                }
                .hub-shine {
                    position: relative;
                    overflow: hidden;
                }
                .hub-shine::after {
                    content: "";
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 45%;
                    height: 100%;
                    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.28), transparent);
                    transform: translateX(-120%) skewX(-20deg);
                    pointer-events: none;
                }
            `}</style>

            {/* Clean Executive Header */}
            <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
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

                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold">
                        <Video className="w-3.5 h-3.5" />
                        3-Hour Live Online Sessions
                    </span>
                </div>
            </header>

            {/* 4-Card AI Masterclass Hub */}
            <main className="flex-1 relative py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
                {/* Ambient Animated Background Blobs */}
                <div
                    className="absolute -top-20 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"
                    style={{ animation: "floatSlow 8s ease-in-out infinite" }}
                />
                <div
                    className="absolute top-1/3 right-1/5 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"
                    style={{ animation: "floatSlow 10s ease-in-out infinite 1.5s" }}
                />

                <div className="relative z-10 max-w-6xl mx-auto">
                    <div
                        className={`text-center max-w-3xl mx-auto mb-10 sm:mb-14 transition-all duration-700 ease-out ${
                            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
                        }`}
                    >
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold mb-5 shadow-2xs">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            <span>All Classes Are 3-Hour Live Online Interactive Sessions (Join from Anywhere)</span>
                        </div>

                        <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900 leading-[1.1] mb-4">
                            Master AI for Your{" "}
                            <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 bg-clip-text text-transparent">
                                Exact Role.
                            </span>
                            <br className="hidden sm:inline" />{" "}
                            Work 10x Faster. Grow Without Limits.
                        </h1>

                        <p className="text-sm sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto mb-6">
                            Skip generic tutorials. Pick your specialized 3-hour{" "}
                            <strong className="text-slate-900">live online hands-on session</strong>{" "}
                            built for your exact daily work — zero coding required, no offline travel.
                        </p>

                        {/* Compact Trust Strip */}
                        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5 text-xs font-bold text-slate-700">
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
                            <span className="inline-flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-full border border-slate-200 shadow-2xs">
                                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                                100% Practical &amp; Code-Free
                            </span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
                        {orderedTracks.map((track, idx) => {
                            const meta = TRACK_CARD_META[track.id];
                            return (
                                <article
                                    key={track.id}
                                    style={{ transitionDelay: `${120 + idx * 100}ms` }}
                                    className={`group bg-white rounded-2xl border border-slate-200/90 hover:border-blue-300 shadow-[0_14px_40px_rgba(15,23,42,0.06)] hover:shadow-[0_24px_60px_rgba(37,99,235,0.14)] hover:-translate-y-1.5 transition-all duration-500 ease-out overflow-hidden flex flex-col ${
                                        mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                                    }`}
                                >
                                    {/* Course Image */}
                                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-900">
                                        <img
                                            src={meta.image}
                                            alt={track.name}
                                            loading="lazy"
                                            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent" />
                                        <span className="absolute top-3 left-3 inline-flex items-center px-3 py-1 rounded-full bg-white/95 backdrop-blur-sm text-slate-900 text-[11px] font-extrabold uppercase tracking-wider shadow-sm">
                                            {track.shortName}
                                        </span>
                                        <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-600/95 backdrop-blur-sm text-white text-[10px] font-extrabold uppercase tracking-wider shadow-sm">
                                            <Video className="w-3 h-3" />
                                            Live Online
                                        </span>
                                        <span className="absolute bottom-3 left-4 right-4 text-xs font-bold text-blue-200 tracking-wide">
                                            {meta.catchyTag}
                                        </span>
                                    </div>

                                    {/* Card Content */}
                                    <div className="p-6 flex-1 flex flex-col">
                                        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mb-2 group-hover:text-blue-700 transition-colors">
                                            {track.name}
                                        </h2>
                                        <p className="text-sm text-slate-600 leading-relaxed mb-5 flex-1">
                                            {track.description}
                                        </p>

                                        {/* Session Date, Time & Mode */}
                                        <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 mb-5 space-y-2 text-xs">
                                            <div className="flex items-center gap-2 text-slate-800 font-semibold">
                                                <Calendar className="w-4 h-4 text-blue-600 shrink-0" />
                                                <span>
                                                    <strong className="text-slate-900">Session Date:</strong>{" "}
                                                    {track.scheduleDay}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2 text-slate-800 font-semibold">
                                                <Clock className="w-4 h-4 text-indigo-600 shrink-0" />
                                                <span>
                                                    <strong className="text-slate-900">Timing:</strong>{" "}
                                                    {track.scheduleTime}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2 text-emerald-700 font-bold">
                                                <Video className="w-4 h-4 text-emerald-600 shrink-0" />
                                                <span>Mode: 3-Hour Live Online Session</span>
                                            </div>
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            <button
                                                type="button"
                                                onClick={() => handleRegisterClick(track.id)}
                                                className="hub-shine w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm py-3 px-4 rounded-xl flex items-center justify-center gap-2 shadow-md shadow-blue-600/20 hover:shadow-lg transition-all cursor-pointer"
                                            >
                                                <span>Register Now — ₹{meta.price}</span>
                                                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                                            </button>

                                            <a
                                                href={meta.detailUrl}
                                                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold text-sm py-3 px-4 rounded-xl flex items-center justify-center gap-2 border border-slate-200 transition-colors"
                                            >
                                                <span>View Detail</span>
                                                <ExternalLink className="w-4 h-4 text-slate-500" />
                                            </a>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </div>
            </main>

            <AIMasterclassFooter />

            <AIMasterclassRegisterModal
                lockedTrackId={modalConfig.lockedTrackId}
                basePriceOverride={modalConfig.basePriceOverride}
                completePriceOverride={modalConfig.completePriceOverride}
                hideGst={modalConfig.hideGst}
            />
        </div>
    );
};

interface AIMasterclassPageProps {
    showLeadGate?: boolean;
}

const AIMasterclassPage: React.FC<AIMasterclassPageProps> = () => {
    useEffect(() => {
        document.title = `${AI_MASTERCLASS_CONFIG.PROGRAM_FULL_NAME} | ${AI_MASTERCLASS_CONFIG.ORGANIZATION_NAME}`;
        if (typeof (window as any).fbq === "function") {
            (window as any).fbq("track", "ViewContent", {
                content_name: "AI Secrets Revealed",
            });
        }
    }, []);

    return (
        <AIMasterclassRegisterModalProvider>
            <AIMasterclassCardsHub />
        </AIMasterclassRegisterModalProvider>
    );
};

export default AIMasterclassPage;
