import React, { useEffect, useRef } from "react";
import {
    AIMasterclassRegisterModalProvider,
    useAIMasterclassRegisterModal,
} from "@/components/ai_masterclass/AIMasterclassRegisterModalContext";
import AIMasterclassRegisterModal from "@/components/ai_masterclass/AIMasterclassRegisterModal";
import { trackMetaViewContent } from "@/lib/metaTracking";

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
        trackMetaViewContent({
            contentId: "ai_teacher",
            contentName: "AI Teacher Session",
            contentCategory: "AI Teacher Landing Page",
            value: AI_TEACHER_PRICING.livePrice,
            currency: "INR",
        });
    }, []);

    return (
        <AIMasterclassRegisterModalProvider>
            <AiTeacherEmbeddedContent />
        </AIMasterclassRegisterModalProvider>
    );
};

export default AiTeacherPage;
