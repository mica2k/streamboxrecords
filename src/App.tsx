import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { Suspense, lazy } from "react";
import { HelmetProvider } from "react-helmet-async";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { useScrollToHash } from "@/hooks/useScrollToHash";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import GeoRedirectBanner from "@/components/GeoRedirectBanner";
// A failed chunk load (e.g. after a redeploy) must never blank the page: fall back to no chat.
const ChatWidget = lazy(() =>
  import("@/components/ChatWidget").catch(() => ({ default: () => null }))
);
import PageTransition from "@/components/PageTransition";
import Index from "./pages/Index";
const EthosPage = lazy(() => import("./pages/EthosPage"));
const InvestorLoginPage = lazy(() => import("./pages/InvestorLoginPage"));
const DemosPage = lazy(() => import("./pages/DemosPage"));
const UnsubscribePage = lazy(() => import("./pages/UnsubscribePage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
// Start the private page download in parallel with the main bundle when it is the landing route.
const selectionImport = () => import("./pages/SelectionPage");
const selectionEarly = typeof window !== "undefined" && window.location.pathname.startsWith("/selection") ? selectionImport() : null;
const SelectionPage = lazy(() => selectionEarly ?? selectionImport());
const SelectionAdminPage = lazy(() => import("./pages/SelectionAdminPage"));
const SelectionDashboardPage = lazy(() => import("./pages/SelectionDashboardPage"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

const ScrollToHash = () => {
  useScrollToHash();
  useScrollReveal();
  return null;
};

const SiteExtras = () => {
  const { pathname } = useLocation();
  if (pathname.startsWith("/selection")) return null;
  return (
    <>
      <GeoRedirectBanner />
      <Suspense fallback={null}>
        <ChatWidget />
      </Suspense>
    </>
  );
};

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <LanguageProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <ScrollToHash />
          <PageTransition>
            <Suspense fallback={<div className="min-h-screen bg-background" />}>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/vision" element={<EthosPage />} />
              <Route path="/demos" element={<DemosPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/investors" element={<InvestorLoginPage />} />
              <Route path="/selection" element={<SelectionPage />} />
              <Route path="/selection/admin" element={<SelectionAdminPage />} />
              <Route path="/selection/admin/dashboard" element={<SelectionDashboardPage />} />
              <Route path="/unsubscribe" element={<UnsubscribePage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            </Suspense>
          </PageTransition>
          <SiteExtras />
        </BrowserRouter>
        </LanguageProvider>
      </TooltipProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
