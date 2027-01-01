import React, { useEffect, useRef } from "react";
import { PauseCircle, Phone, Mail } from "lucide-react";
import {
    AIMasterclassRegisterModalProvider,
    useAIMasterclassRegisterModal,
} from "@/components/ai_masterclass/AIMasterclassRegisterModalContext";
import AIMasterclassRegisterModal from "@/components/ai_masterclass/AIMasterclassRegisterModal";
import { trackMetaViewContent } from "@/lib/metaTracking";

// Toggle this flag to false when re-activating AI for Teachers
export const IS_AI_TEACHER_PAUSED = true;

const AI_TEACHER_PRICING = {
    livePrice: 299,
    completePrice: 799,
};

const AiTeacherEmbeddedContent: React.FC = () => {
    const { isOpen, openRegisterModal } = useAIMasterclassRegisterModal();
    const iframeRef = useRef<HTMLIFrameElement>(null);

    useEffect(() => {
        const handleMessage = (event: MessageEvent) => {
            if (event.origin !== window.location.origin) return;
            if (event.data && event.data.type === "OPEN_AI_TEACHER_REGISTER") {
                openRegisterModal({
                    trackId: "teachers",
                    includePdfMaterial: Boolean(event.data.includePdfMaterial),
                });
            }
        };

        window.addEventListener("message", handleMessage);
        return () => window.removeEventListener("message", handleMessage);
    }, [openRegisterModal]);

    useEffect(() => {
        const frameWindow = iframeRef.current?.contentWindow;
        if (!frameWindow) return;
        try {
            frameWindow.postMessage(
                { type: "AI_TEACHER_MODAL_STATE", open: isOpen },
                window.location.origin
            );
        } catch (_) {}
    }, [isOpen]);

    useEffect(() => {
        const prevHtmlOverflow = document.documentElement.style.overflow;
        const prevBodyOverflow = document.body.style.overflow;
        document.documentElement.style.overflow = "hidden";
        document.body.style.overflow = "hidden";
        return () => {
            document.documentElement.style.overflow = prevHtmlOverflow;
            document.body.style.overflow = prevBodyOverflow;
        };
    }, []);

    return (
        <div className="fixed inset-0 w-full h-[100dvh] bg-white overflow-hidden">
            <iframe
                ref={iframeRef}
                src="/ai-training-for-teachers/index.html?embed=ai_teacher"
                title="AI Skills for Teachers and Professors | Tech Tycoon Digital Solution LLP"
                className="w-full h-full border-0 block"
                allow="clipboard-write"
            />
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
        document.title = "AI Skills for Teachers and Professors | Tech Tycoon Digital Solution LLP";
        if (!IS_AI_TEACHER_PAUSED) {
            trackMetaViewContent({
                contentId: "ai_teacher",
                contentName: "AI Teacher Session",
                contentCategory: "AI Teacher Landing Page",
                value: AI_TEACHER_PRICING.livePrice,
                currency: "INR",
            });
        }
    }, []);

    if (IS_AI_TEACHER_PAUSED) {
        return (
            <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4 sm:p-6">
                <div className="max-w-lg w-full rounded-3xl bg-slate-900/90 border border-amber-400/30 p-6 sm:p-10 text-center shadow-2xl space-y-5">
                    <div className="w-16 h-16 rounded-full bg-amber-500/15 border border-amber-400/40 flex items-center justify-center mx-auto text-amber-400">
                        <PauseCircle className="w-8 h-8" />
                    </div>
                    <span className="inline-block px-3.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-xs font-bold uppercase tracking-wider">
                        Registrations Temporarily Paused
                    </span>
                    <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                        AI Skills for Teachers &amp; Professors
                    </h1>
                    <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                        We have temporarily paused this live session and new registrations are currently closed. We will reactivate this program soon with upcoming batch dates.
                    </p>
                    <div className="pt-2 border-t border-white/10 text-xs text-slate-400 space-y-2">
                        <p className="font-semibold text-slate-300">For inquiries or upcoming batch updates:</p>
                        <div className="flex flex-wrap items-center justify-center gap-4">
                            <a href="tel:+916379209689" className="inline-flex items-center gap-1.5 text-cyan-400 hover:text-cyan-300 font-semibold">
                                <Phone className="w-3.5 h-3.5" /> +91 63792 09689
                            </a>
                            <a href="mailto:support@techtycoon.in" className="inline-flex items-center gap-1.5 text-cyan-400 hover:text-cyan-300 font-semibold">
                                <Mail className="w-3.5 h-3.5" /> support@techtycoon.in
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <AIMasterclassRegisterModalProvider>
            <AiTeacherEmbeddedContent />
        </AIMasterclassRegisterModalProvider>
    );
};

export default AiTeacherPage;
