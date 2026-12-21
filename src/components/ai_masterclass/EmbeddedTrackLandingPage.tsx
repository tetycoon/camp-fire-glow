import React, { useEffect, useRef } from "react";
import {
    AIMasterclassRegisterModalProvider,
    useAIMasterclassRegisterModal,
} from "@/components/ai_masterclass/AIMasterclassRegisterModalContext";
import AIMasterclassRegisterModal from "@/components/ai_masterclass/AIMasterclassRegisterModal";
import { AI_MASTERCLASS_CONFIG, MasterclassTrackId } from "@/components/ai_masterclass/aiMasterclassConfig";
import { trackMetaViewContent } from "@/lib/metaTracking";

interface EmbeddedTrackLandingPageProps {
    iframeSrc: string;
    pageTitle: string;
    embedEvent: string;
    trackId: MasterclassTrackId;
    metaContentName: string;
    basePrice?: number;
    completePrice?: number;
    hideGst?: boolean;
}

const EmbeddedTrackFrame: React.FC<EmbeddedTrackLandingPageProps> = ({
    iframeSrc,
    pageTitle,
    embedEvent,
    trackId,
    basePrice,
    completePrice,
    hideGst = false,
}) => {
    const { isOpen, openRegisterModal } = useAIMasterclassRegisterModal();
    const iframeRef = useRef<HTMLIFrameElement>(null);

    useEffect(() => {
        const handleMessage = (event: MessageEvent) => {
            if (event.origin !== window.location.origin) return;
            if (event.data && event.data.type === embedEvent) {
                openRegisterModal({
                    trackId,
                    includePdfMaterial: Boolean(event.data.includePdfMaterial),
                });
            }
        };

        window.addEventListener("message", handleMessage);
        return () => window.removeEventListener("message", handleMessage);
    }, [embedEvent, trackId, openRegisterModal]);

    useEffect(() => {
        const frameWindow = iframeRef.current?.contentWindow;
        if (!frameWindow) return;
        try {
            frameWindow.postMessage(
                { type: "AI_TRACK_MODAL_STATE", open: isOpen },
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
                src={iframeSrc}
                title={pageTitle}
                className="w-full h-full border-0 block"
                allow="clipboard-write"
            />
            <AIMasterclassRegisterModal
                lockedTrackId={trackId}
                basePriceOverride={basePrice}
                completePriceOverride={completePrice}
                hideGst={hideGst}
            />
        </div>
    );
};

const EmbeddedTrackLandingPage: React.FC<EmbeddedTrackLandingPageProps> = (props) => {
    const { pageTitle, metaContentName, basePrice } = props;
    const pixelValue = basePrice ?? AI_MASTERCLASS_CONFIG.PRICING.standardPrice;

    useEffect(() => {
        document.title = pageTitle;
        trackMetaViewContent({
            contentId: `ai_${props.trackId}`,
            contentName: metaContentName,
            contentCategory: "AI Masterclass Track Landing Page",
            value: pixelValue,
            currency: "INR",
        });
    }, [pageTitle, metaContentName, pixelValue, props.trackId]);

    return (
        <AIMasterclassRegisterModalProvider>
            <EmbeddedTrackFrame {...props} />
        </AIMasterclassRegisterModalProvider>
    );
};

export default EmbeddedTrackLandingPage;
