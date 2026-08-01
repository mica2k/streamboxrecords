import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { useScrollToHash } from "@/hooks/useScrollToHash";
import ChatWidget from "@/components/ChatWidget";
import PageTransition from "@/components/PageTransition";
import Index from "./pages/Index";
import EthosPage from "./pages/EthosPage";
import InvestorLoginPage from "./pages/InvestorLoginPage";
import DemosPage from "./pages/DemosPage";
import UnsubscribePage from "./pages/UnsubscribePage";
import ContactPage from "./pages/ContactPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const ScrollToHash = () => {
  useScrollToHash();
  return null;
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
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/vision" element={<EthosPage />} />
              <Route path="/demos" element={<DemosPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/investors" element={<InvestorLoginPage />} />
              <Route path="/unsubscribe" element={<UnsubscribePage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </PageTransition>
          <ChatWidget />
        </BrowserRouter>
        </LanguageProvider>
      </TooltipProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
