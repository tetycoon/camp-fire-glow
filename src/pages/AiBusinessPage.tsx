import React from "react";
import EmbeddedTrackLandingPage from "@/components/ai_masterclass/EmbeddedTrackLandingPage";

const AiBusinessPage: React.FC = () => (
    <EmbeddedTrackLandingPage
        iframeSrc="/ai-business-landing/index.html?embed=ai_business"
        pageTitle="AI for Business | TECH TYCOON DIGITAL SOLUTION LLP"
        embedEvent="OPEN_AI_BUSINESS_REGISTER"
        trackId="business"
        metaContentName="AI for Business"
    />
);

export default AiBusinessPage;
