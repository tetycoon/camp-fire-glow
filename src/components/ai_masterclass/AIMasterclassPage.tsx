import React, { useEffect } from "react";
import { useSearchParams, useParams, useLocation } from "react-router-dom";
import AIMasterclassNavbar from "./AIMasterclassNavbar";
import AIMasterclassHeroSection from "./AIMasterclassHeroSection";
import AIMasterclassTracksSection from "./AIMasterclassTracksSection";
import AIMasterclassWhySection from "./AIMasterclassWhySection";
import AIMasterclassModulesSection from "./AIMasterclassModulesSection";
import AIMasterclassSkillsSection from "./AIMasterclassSkillsSection";
import AIMasterclassTrainerSection from "./AIMasterclassTrainerSection";
import TestimonialCarousel from "./TestimonialCarousel";
import AIMasterclassBonusesSection from "./AIMasterclassBonusesSection";
import AIMasterclassPricingSection from "./AIMasterclassPricingSection";
import AIMasterclassFAQSection from "./AIMasterclassFAQSection";
import AIMasterclassFooter from "./AIMasterclassFooter";
import AIMasterclassRegisterModal from "./AIMasterclassRegisterModal";
import { AIMasterclassRegisterModalProvider, useAIMasterclassRegisterModal } from "./AIMasterclassRegisterModalContext";
import AIMasterclassWhatsApp from "./AIMasterclassWhatsApp";
import SocialProofToast from "../common/SocialProofToast";
import AIMasterclassStickyBar from "./AIMasterclassStickyBar";
import { AI_MASTERCLASS_CONFIG, MasterclassTrackId } from "./aiMasterclassConfig";

const AIMasterclassUrlTrigger: React.FC = () => {
    const { openRegisterModal } = useAIMasterclassRegisterModal();
    const [searchParams] = useSearchParams();
    const { slug } = useParams();
    const location = useLocation();

    useEffect(() => {
        // Optional track deep-link (?track=teachers | students | professionals | business)
        const trackParam = (searchParams.get("track") || "").toLowerCase();
        const validTrack: MasterclassTrackId | undefined =
            trackParam === "business" ||
            trackParam === "professionals" ||
            trackParam === "teachers" ||
            trackParam === "students"
                ? trackParam
                : undefined;

        // 1. Query parameter check (?ai=1000055, ?ref=..., ?affiliate=..., ?lead=...)
        let affiliateId =
            searchParams.get("ai") ||
            searchParams.get("ref") ||
            searchParams.get("affiliate") ||
            searchParams.get("lead");

        // 2. Slug check (/ai=1000055 or /1000055)
        if (!affiliateId && slug) {
            affiliateId = slug.startsWith("ai=") ? slug.replace(/^ai=/, "") : slug;
        }

        // 3. Fallback check for raw pathname containing /ai= or /ai_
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
                openRegisterModal(validTrack ? { trackId: validTrack } : undefined);
            }, 350);
            return () => clearTimeout(timer);
        }
    }, [searchParams, slug, location.pathname, openRegisterModal]);

    return null;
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
            <AIMasterclassUrlTrigger />
            <div className="min-h-screen bg-white text-slate-900 font-sans overflow-x-hidden relative pb-16">
                <AIMasterclassNavbar />
                <main>
                    <AIMasterclassHeroSection />
                    <AIMasterclassTracksSection />
                    <AIMasterclassWhySection />
                    <AIMasterclassModulesSection />
                    <AIMasterclassSkillsSection />
                    <AIMasterclassTrainerSection />
                    <TestimonialCarousel />
                    <AIMasterclassBonusesSection />
                    <AIMasterclassPricingSection />
                    <AIMasterclassFAQSection />
                </main>
                <AIMasterclassFooter />
                <AIMasterclassRegisterModal />
                <AIMasterclassWhatsApp />
                <SocialProofToast />
                <AIMasterclassStickyBar />
            </div>
        </AIMasterclassRegisterModalProvider>
    );
};

export default AIMasterclassPage;
