import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { trackMetaPageView } from "@/lib/metaTracking";

const MetaPixelRouteTracker = () => {
  const location = useLocation();
  const lastTrackedUrlRef = useRef<string | null>(null);

  useEffect(() => {
    const currentUrl = location.pathname + location.search;
    // Guard against React StrictMode / duplicate effect execution on the same route
    if (lastTrackedUrlRef.current === currentUrl) {
      return;
    }
    lastTrackedUrlRef.current = currentUrl;

    trackMetaPageView();
  }, [location.pathname, location.search]);

  return null;
};

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};
import ClaudeMasterclassPage from "./pages/ClaudeMasterclassPage";
import Index from "./pages/Index";
import MainPage from "./pages/MainPage";
import BootcampPage from "./components/bootcamp/BootcampPage";
import College from "./pages/College";
import AIMasterclassPage from "./components/ai_masterclass/AIMasterclassPage";
import AIMasterclass2Page from "./components/ai_masterclass2/AIMasterclass2Page";
import UpscalePage from "./components/upscale_offline/UpscalePage";
import ThankYou from "./pages/ThankYou";
import Privacy from "./pages/Privacy";
import NotFound from "./pages/NotFound";
import WebinarAccess from "./pages/WebinarAccess";
import WatchRoom from "./pages/WatchRoom";
import AdminPanelPage from "./pages/AdminPanelPage";

import AcademyPreRegisterPage from "./pages/AcademyPreRegisterPage";
import AIBGMPage from "./pages/AIBGMPage";
import ProfessionalPage from "./pages/ProfessionalPage";
import ConsultingPage from "./pages/ConsultingPage";
import AiFilmmakingPage from "./pages/AiFilmmakingPage";
import AiTeacherPage from "./pages/AiTeacherPage";
import AiBusinessPage from "./pages/AiBusinessPage";
import AiStudentPage from "./pages/AiStudentPage";

const DynamicRootPage = () => {
  const host = typeof window !== "undefined" ? window.location.hostname.toLowerCase() : "";
  if (host.startsWith("consulting.") || host.startsWith("consultation.")) return <ConsultingPage />;
  if (host.startsWith("professionals.") || host.startsWith("professional.")) return <ProfessionalPage />;
  if (host.startsWith("bgm.") || host.startsWith("ai-bgm.") || host.startsWith("aibgm.")) return <AIBGMPage />;
  if (host.startsWith("bootcamp.")) return <BootcampPage />;
  if (host.startsWith("claude.") || host.startsWith("claude-masterclass.")) return <ClaudeMasterclassPage />;
  if (host.startsWith("upscale.")) return <UpscalePage />;
  if (host.startsWith("secrets.") || host.startsWith("masterclass.") || host.startsWith("ai-masterclass.")) return <AIMasterclassPage />;
  if (host.startsWith("advanced.") || host.startsWith("advanced-masterclass.")) {
    window.location.href = "/advanced_masterclass/";
    return null;
  }
  if (host.startsWith("academy.")) return <AcademyPreRegisterPage />;
  if (host.startsWith("college.")) return <College />;
  return <Index />;
};

const AdvancedMasterclassRedirect = () => {
  useEffect(() => {
    window.location.replace("/advanced_masterclass/");
  }, []);
  return null;
};

const ClaudeResourcesRedirect = () => {
  useEffect(() => {
    window.location.replace("/claude_resources/");
  }, []);
  return null;
};

const AiCybersecurityRedirect = () => {
  useEffect(() => {
    window.location.replace("/ai-cybersecurity/" + window.location.search + window.location.hash);
  }, []);
  return null;
};

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <MetaPixelRouteTracker />
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<DynamicRootPage />} />
          <Route path="/academy" element={<AcademyPreRegisterPage />} />
          <Route path="/academy/" element={<AcademyPreRegisterPage />} />
          <Route path="/academy-preregister" element={<AcademyPreRegisterPage />} />
          <Route path="/academy_preregister" element={<AcademyPreRegisterPage />} />
          <Route path="/academy/preregister" element={<AcademyPreRegisterPage />} />
          <Route path="/preregister" element={<AcademyPreRegisterPage />} />
          <Route path="/main" element={<MainPage />} />
          <Route path="/bootcamp" element={<BootcampPage />} />
          <Route path="/bootcamp/" element={<BootcampPage />} />
          <Route path="/college" element={<College />} />
          <Route path="/ai-masterclass" element={<AIMasterclassPage />} />
          <Route path="/ai-masterclass/" element={<AIMasterclassPage />} />
          <Route path="/ai_masterclass" element={<AIMasterclassPage />} />
          <Route path="/ai_masterclass/" element={<AIMasterclassPage />} />
          <Route path="/ai-masterclass2" element={<AIMasterclass2Page />} />
          <Route path="/ai-masterclass2/" element={<AIMasterclass2Page />} />
          <Route path="/ai_masterclass2" element={<AIMasterclass2Page />} />
          <Route path="/ai_masterclass2/" element={<AIMasterclass2Page />} />
          <Route path="/ai_masterclass2/:slug" element={<AIMasterclass2Page />} />
          <Route path="/ai-masterclass2/:slug" element={<AIMasterclass2Page />} />
          <Route path="/claude_masterclass" element={<ClaudeMasterclassPage />} />
          <Route path="/claude_masterclass/" element={<ClaudeMasterclassPage />} />
          <Route path="/claude_masterclass/online" element={<ClaudeMasterclassPage />} />
          <Route path="/claude_masterclass/offline" element={<ClaudeMasterclassPage />} />
          <Route path="/claude-masterclass" element={<ClaudeMasterclassPage />} />
          <Route path="/claude-masterclass/" element={<ClaudeMasterclassPage />} />
          <Route path="/claude-masterclass/online" element={<ClaudeMasterclassPage />} />
          <Route path="/claude-masterclass/offline" element={<ClaudeMasterclassPage />} />
          <Route path="/claude_masterclass/thank-you" element={<ThankYou />} />
          <Route path="/claude_masterclass/thankyou" element={<ThankYou />} />
          <Route path="/ai_masterclass/webinar" element={<WebinarAccess />} />
          <Route path="/ai_masterclass/watch" element={<WatchRoom />} />
          <Route path="/ai_masterclass/webinar-watch" element={<WatchRoom />} />
          <Route path="/ai_masterclass/thank-you" element={<ThankYou />} />
          <Route path="/ai_masterclass/thankyou" element={<ThankYou />} />
          <Route path="/ai_masterclass/webinar-access" element={<WebinarAccess />} />
          <Route path="/ai_masterclass/:slug" element={<AIMasterclassPage />} />
          <Route path="/ai-masterclass/:slug" element={<AIMasterclassPage />} />
          <Route path="/ai_teacher" element={<AiTeacherPage />} />
          <Route path="/ai_teacher/" element={<AiTeacherPage />} />
          <Route path="/ai-teacher" element={<AiTeacherPage />} />
          <Route path="/ai-teacher/" element={<AiTeacherPage />} />
          <Route path="/ai-training-for-teachers" element={<AiTeacherPage />} />
          <Route path="/ai-training-for-teachers/" element={<AiTeacherPage />} />
          <Route path="/ai_business" element={<Navigate to="/ai-business/" replace />} />
          <Route path="/ai_business/" element={<Navigate to="/ai-business/" replace />} />
          <Route path="/ai-business" element={<AiBusinessPage />} />
          <Route path="/ai-business/" element={<AiBusinessPage />} />
          <Route path="/ai_student" element={<AiStudentPage />} />
          <Route path="/ai_student/" element={<AiStudentPage />} />
          <Route path="/ai-student" element={<AiStudentPage />} />
          <Route path="/ai-student/" element={<AiStudentPage />} />
          
          <Route path="/advanced_masterclass" element={<AdvancedMasterclassRedirect />} />
          <Route path="/advanced_masterclass/" element={<AdvancedMasterclassRedirect />} />
          <Route path="/advanced-masterclass" element={<AdvancedMasterclassRedirect />} />
          <Route path="/advanced-masterclass/" element={<AdvancedMasterclassRedirect />} />
          <Route path="/ai_bgm" element={<AIBGMPage />} />
          <Route path="/ai_bgm/" element={<AIBGMPage />} />
          <Route path="/aibgm" element={<AIBGMPage />} />
          <Route path="/aibgm/" element={<AIBGMPage />} />
          <Route path="/ai-bgm" element={<AIBGMPage />} />
          <Route path="/ai-bgm/" element={<AIBGMPage />} />
          <Route path="/professionals" element={<ProfessionalPage />} />
          <Route path="/professionals/" element={<ProfessionalPage />} />
          <Route path="/professional" element={<ProfessionalPage />} />
          <Route path="/professional/" element={<ProfessionalPage />} />
          <Route path="/consulting" element={<ConsultingPage />} />
          <Route path="/consulting/" element={<ConsultingPage />} />
          <Route path="/consultation" element={<ConsultingPage />} />
          <Route path="/consultation/" element={<ConsultingPage />} />
          <Route path="/1on1" element={<ConsultingPage />} />
          <Route path="/1on1/" element={<ConsultingPage />} />
          <Route path="/upscale" element={<UpscalePage />} />
          <Route path="/upscale/" element={<UpscalePage />} />
          <Route path="/admin-panel" element={<AdminPanelPage />} />
          <Route path="/admin" element={<AdminPanelPage />} />
          <Route path="/thank-you" element={<ThankYou />} />
          <Route path="/thankyou" element={<ThankYou />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/webinar-access" element={<WebinarAccess />} />
          <Route path="/webinar" element={<WebinarAccess />} />
          <Route path="/watch" element={<WatchRoom />} />
          <Route path="/webinar-watch" element={<WatchRoom />} />
          <Route path="/ai_filmmaking" element={<AiFilmmakingPage />} />
          <Route path="/ai_filmmaking/" element={<AiFilmmakingPage />} />
          <Route path="/ai-filmmaking" element={<AiFilmmakingPage />} />
          <Route path="/ai-filmmaking/" element={<AiFilmmakingPage />} />
          <Route path="/ai_video_generation" element={<AiFilmmakingPage />} />
          <Route path="/ai_video_generation/" element={<AiFilmmakingPage />} />
          <Route path="/ai-video-generation" element={<AiFilmmakingPage />} />
          <Route path="/ai-video-generation/" element={<AiFilmmakingPage />} />
          <Route path="/claude_resources" element={<ClaudeResourcesRedirect />} />
          <Route path="/claude_resources/" element={<ClaudeResourcesRedirect />} />
          <Route path="/claude-resources" element={<ClaudeResourcesRedirect />} />
          <Route path="/claude-resources/" element={<ClaudeResourcesRedirect />} />
          <Route path="/ai-cybersecurity" element={<AiCybersecurityRedirect />} />
          <Route path="/ai_cybersecurity" element={<AiCybersecurityRedirect />} />
          <Route path="/ai_cybersecurity/" element={<AiCybersecurityRedirect />} />
          <Route path="/cybersecurity" element={<AiCybersecurityRedirect />} />
          <Route path="/cybersecurity/" element={<AiCybersecurityRedirect />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
