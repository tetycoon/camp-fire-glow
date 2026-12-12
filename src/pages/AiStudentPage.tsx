import React from "react";
import EmbeddedTrackLandingPage from "@/components/ai_masterclass/EmbeddedTrackLandingPage";

const AiStudentPage: React.FC = () => (
    <EmbeddedTrackLandingPage
        iframeSrc="/ai-student-landing/index.html?embed=ai_student"
        pageTitle="AI for Students (Career Guidance with AI) | TECH TYCOON DIGITAL SOLUTION LLP"
        embedEvent="OPEN_AI_STUDENT_REGISTER"
        trackId="students"
        metaContentName="AI for Students (Career Guidance with AI)"
    />
);

export default AiStudentPage;
