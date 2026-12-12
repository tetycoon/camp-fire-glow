import React, { useEffect, useState } from "react";
import { useSearchParams, useParams, useLocation } from "react-router-dom";
import { Calendar, Clock, ArrowRight, ExternalLink, Sparkles, Video } from "lucide-react";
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
    hideGst?: boolean;
}

const TRACK_CARD_META: Record<MasterclassTrackId, TrackCardMeta> = {
    business: {
        image: "/working-professionals/assets/hero-training-1280.jpg",
        detailUrl: "/ai-business/",
        price: 99,
    },
    teachers: {
        image: "/ai-training-for-teachers/assets/teachers-session-live.jpg",
        detailUrl: "/ai_teacher/",
        price: 299,
        hideGst: true,
    },
    professionals: {
        image: "/working-professionals/assets/hero-classroom-1280.jpg",
        detailUrl: "/working-professionals/",
        price: 99,
    },
    students: {
        image: "/images/summer_camp.jpg",
        detailUrl: "/ai-student/",
        price: 99,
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
        <div className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50 via-white to-slate-50 text-slate-900 font-sans">
            <AIMasterclassUrlTrigger onSelectModalConfig={setModalConfig} />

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
                        100% Live Online Sessions
                    </span>
                </div>
            </header>

            {/* 4-Card AI Masterclass Hub */}
            <main className="flex-1 py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
                <div className="max-w-6xl mx-auto">
                    <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold mb-4">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            <span>All Classes Are 100% Live Online Interactive Sessions (Join from Anywhere)</span>
                        </div>
                        <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 mb-3">
                            AI Secrets Revealed{" "}
                            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                                Masterclasses
                            </span>
                        </h1>
                        <p className="text-sm sm:text-base text-slate-600">
                            Choose your category below to register directly or view full session details. Every batch is conducted live online — no travel or offline attendance required.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
                        {orderedTracks.map((track) => {
                            const meta = TRACK_CARD_META[track.id];
                            return (
                                <article
                                    key={track.id}
                                    className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_14px_40px_rgba(15,23,42,0.06)] hover:shadow-[0_20px_50px_rgba(15,23,42,0.1)] transition-all overflow-hidden flex flex-col"
                                >
                                    {/* Course Image */}
                                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-900">
                                        <img
                                            src={meta.image}
                                            alt={track.name}
                                            loading="lazy"
                                            className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
                                        <span className="absolute top-3 left-3 inline-flex items-center px-3 py-1 rounded-full bg-white/95 backdrop-blur-sm text-slate-900 text-[11px] font-extrabold uppercase tracking-wider shadow-sm">
                                            {track.shortName}
                                        </span>
                                        <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-600/95 backdrop-blur-sm text-white text-[10px] font-extrabold uppercase tracking-wider shadow-sm">
                                            <Video className="w-3 h-3" />
                                            Live Online
                                        </span>
                                    </div>

                                    {/* Card Content */}
                                    <div className="p-6 flex-1 flex flex-col">
                                        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mb-2">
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
                                                <span>Mode: 100% Live Online Session</span>
                                            </div>
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            <button
                                                type="button"
                                                onClick={() => handleRegisterClick(track.id)}
                                                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm py-3 px-4 rounded-xl flex items-center justify-center gap-2 shadow-md shadow-blue-600/20 hover:shadow-lg transition-all cursor-pointer"
                                            >
                                                <span>Register Now — ₹{meta.price}</span>
                                                <ArrowRight className="w-4 h-4" />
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
