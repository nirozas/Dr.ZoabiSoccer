import { Suspense, lazy, useEffect, useState } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, Trash2 } from "lucide-react";
import { Header } from "@/components/Header";
import { HeroSection } from "@/components/HeroSection";
import { AboutSection } from "@/components/AboutSection";
import { ServicesSection } from "@/components/ServicesSection";
import { AnalysisSection } from "@/components/AnalysisSection";
import { GallerySection } from "@/components/GallerySection";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { ContactSection } from "@/components/ContactSection";
import { Footer } from "@/components/Footer";
import { CustomSectionBlock } from "@/components/admin/CustomSectionBlock";
import { AddSectionDialog } from "@/components/admin/AddSectionDialog";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { useSiteContent } from "@/context/SiteContentContext";
import { useLayoutActions } from "@/lib/layoutActions";
import { cn } from "@/lib/utils";

const LiveAdminBar = lazy(() =>
  import("@/components/admin/LiveAdminBar").then((m) => ({
    default: m.LiveAdminBar,
  })),
);

const RETURN_SECTION_KEY = "drzoabi_return_section";

const BUILTIN_COMPONENTS: Record<string, React.ComponentType> = {
  hero: HeroSection,
  about: AboutSection,
  services: ServicesSection,
  analysis: AnalysisSection,
  gallery: GallerySection,
  testimonials: TestimonialsSection,
  contact: ContactSection,
};

const iconBtn =
  "w-7 h-7 inline-flex items-center justify-center rounded-full text-foreground hover:bg-primary hover:text-primary-foreground disabled:opacity-30 cursor-pointer transition-colors";

const Index = () => {
  const { isAuthenticated, editMode } = useAdminAuth();
  const { content } = useSiteContent();
  const { layout, labelFor, isBuiltin, moveSection, toggleHidden, deleteCustom } =
    useLayoutActions();
  const location = useLocation();
  const navigationType = useNavigationType();
  const [addAfter, setAddAfter] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    let targetSelector = location.hash;

    if (!targetSelector && navigationType === "POP") {
      try {
        targetSelector = sessionStorage.getItem(RETURN_SECTION_KEY) || "";
      } catch {
        targetSelector = "";
      }
    }

    try {
      sessionStorage.removeItem(RETURN_SECTION_KEY);
    } catch {
      // Ignore storage failures
    }

    if (!targetSelector) return;

    const scrollToTarget = (behavior: ScrollBehavior) => {
      const target = document.querySelector(targetSelector);
      if (target) {
        target.scrollIntoView({ behavior, block: "start" });
      }
    };

    // Align immediately after layout and re-align once GSAP ScrollTrigger refreshes
    const raf = window.requestAnimationFrame(() => scrollToTarget("auto"));
    const timer = window.setTimeout(() => scrollToTarget("auto"), 180);

    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [location.hash, navigationType]);

  const renderSection = (id: string) => {
    const Builtin = BUILTIN_COMPONENTS[id];
    if (Builtin) return <Builtin />;
    const custom = content.customSections.find((s) => s.id === id);
    return custom ? <CustomSectionBlock section={custom} /> : null;
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        {layout.order.map((id, index) => {
          const hidden = layout.hidden.includes(id);
          if (hidden && !editMode) return null;
          const node = renderSection(id);
          if (!node) return null;

          if (!editMode) return <div key={id} className="contents">{node}</div>;

          return (
            <div key={id} className="relative group/section">
              <div
                data-inline-editor="true"
                className="absolute top-[4.75rem] left-3 z-40 inline-flex items-center gap-0.5 rounded-full bg-background/95 backdrop-blur-md border border-primary/60 px-2 py-0.5 shadow-lg"
              >
                <span className="text-[11px] font-semibold text-primary px-1.5 max-w-[10rem] truncate">
                  {labelFor(id)}
                  {hidden ? " (hidden)" : ""}
                </span>
                <button
                  type="button"
                  className={iconBtn}
                  disabled={index === 0}
                  onClick={() => moveSection(id, -1)}
                  title="Move section up"
                  aria-label="Move section up"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  className={iconBtn}
                  disabled={index === layout.order.length - 1}
                  onClick={() => moveSection(id, 1)}
                  title="Move section down"
                  aria-label="Move section down"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  className={iconBtn}
                  onClick={() => toggleHidden(id)}
                  title={hidden ? "Show to visitors" : "Hide from visitors"}
                  aria-label={hidden ? "Show section" : "Hide section"}
                >
                  {hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
                {!isBuiltin(id) && (
                  <button
                    type="button"
                    className={cn(iconBtn, "text-destructive")}
                    onClick={() => {
                      if (window.confirm("Delete this section?")) deleteCustom(id);
                    }}
                    title="Delete section"
                    aria-label="Delete section"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className={cn(hidden && "opacity-40")}>{node}</div>

              <div className="relative z-30 flex justify-center py-1 bg-background">
                <button
                  type="button"
                  data-inline-editor="true"
                  onClick={() => setAddAfter(id)}
                  className="inline-flex items-center gap-1 rounded-full border border-dashed border-primary/60 px-3 py-0.5 text-[11px] font-semibold text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
                >
                  <Plus className="w-3 h-3" />
                  Add section here
                </button>
              </div>
            </div>
          );
        })}
      </main>
      <Footer />

      {isAuthenticated && (
        <Suspense fallback={null}>
          <LiveAdminBar />
        </Suspense>
      )}

      {editMode && (
        <AddSectionDialog
          open={addAfter !== undefined}
          onOpenChange={(o) => !o && setAddAfter(undefined)}
          afterId={addAfter ?? null}
        />
      )}
    </div>
  );
};

export default Index;
