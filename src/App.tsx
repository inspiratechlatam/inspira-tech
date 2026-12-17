import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Inscripcion from "./pages/Inscripcion";
import Gracias from "./pages/Gracias";
import Privacidad from "./pages/Privacidad";
import Terminos from "./pages/Terminos";
import Empresas from "./pages/Empresas";
import Recursos, { RecursoDetalle } from "./pages/Recursos";
import AnalyticsEvents from "./components/AnalyticsEvents";
import ConsentBanner from "./components/ConsentBanner";
import ScrollToTop from "./components/ScrollToTop";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <ScrollToTop />
        <AnalyticsEvents />
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/inscripcion" element={<Inscripcion />} />
          <Route path="/gracias" element={<Gracias />} />
          <Route path="/privacidad" element={<Privacidad />} />
          <Route path="/terminos" element={<Terminos />} />
          <Route path="/empresas" element={<Empresas />} />
          <Route path="/recursos" element={<Recursos />} />
          <Route path="/recursos/:id" element={<RecursoDetalle />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        <ConsentBanner />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
