import { Suspense, lazy } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AdminAuthProvider } from "@/context/AdminAuthContext";
import { SiteContentProvider, useSiteContent } from "@/context/SiteContentContext";
import { ContentProtectionGuard } from "@/components/security/ContentProtectionGuard";
import Index from "./pages/Index";

const Admin = lazy(() => import("./pages/Admin"));
const AnalysisLibrary = lazy(() => import("./pages/AnalysisLibrary"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

/** Avoids flashing stale default content on a first visit while the live content loads. */
const AppRoutes = () => {
  const { ready } = useSiteContent();
  if (!ready) return <div className="min-h-screen bg-background" />;
  return (
    <BrowserRouter>
      <Suspense fallback={<div className="min-h-screen bg-background" />}>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/analysis/:featureId" element={<AnalysisLibrary />} />
          <Route path="/admin" element={<Admin />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AdminAuthProvider>
        <ContentProtectionGuard />
        <SiteContentProvider>
          <Toaster />
          <Sonner />
          <AppRoutes />
        </SiteContentProvider>
      </AdminAuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
