import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSiteContent } from "@/context/SiteContentContext";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { InlineEditableText } from "@/components/admin/inline/InlineEditableText";
import {
  InlineAddButton,
  InlineItemControls,
  InlinePopoverEditor,
} from "@/components/admin/inline/InlineItemControls";
import { moveItem, uid } from "@/components/admin/editors/FieldHelpers";

export const Header = () => {
  const { content, updateSection } = useSiteContent();
  const { isAuthenticated, editMode, setEditMode } = useAdminAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const header = content.header;
  const { brandName, navLinks, ctaLabel, ctaHref } = header;
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");

  useEffect(() => {
    if (location.pathname.startsWith("/analysis")) {
      setActiveSection("analysis");
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      {
        threshold: 0,
        rootMargin: "-50% 0px -50% 0px",
      },
    );

    navLinks.forEach((link) => {
      if (link.href.startsWith("#")) {
        const element = document.querySelector(link.href);
        if (element) observer.observe(element);
      }
    });

    return () => observer.disconnect();
  }, [navLinks, location.pathname]);

  const scrollToSection = (href: string) => {
    if (href.startsWith("#")) {
      if (location.pathname !== "/") {
        try {
          sessionStorage.removeItem("drzoabi_return_section");
        } catch {
          // Ignore storage failures
        }
        navigate(`/${href}`);
        setIsMenuOpen(false);
        return;
      }
      const element = document.querySelector(href);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      window.location.assign(href);
    }
    setIsMenuOpen(false);
  };

  const renderNavLinkEditor = (
    link: (typeof navLinks)[number],
    idx: number,
    compact = false,
  ) => (
    <InlineItemControls
      index={idx}
      total={navLinks.length}
      className={compact ? "px-1 py-0.5 scale-90" : "px-1 py-0.5"}
      editTitle="Edit Nav Link"
      onMovePrev={() =>
        updateSection("header", {
          ...header,
          navLinks: moveItem(navLinks, idx, -1),
        })
      }
      onMoveNext={() =>
        updateSection("header", {
          ...header,
          navLinks: moveItem(navLinks, idx, 1),
        })
      }
      onDelete={() =>
        updateSection("header", {
          ...header,
          navLinks: navLinks.filter((_, i) => i !== idx),
        })
      }
      renderEditContent={(close) => (
        <div className="space-y-3">
          <div className="space-y-1">
            <Label className="text-xs">Label</Label>
            <Input
              value={link.name}
              onChange={(e) =>
                updateSection("header", {
                  ...header,
                  navLinks: navLinks.map((item, i) =>
                    i === idx ? { ...item, name: e.target.value } : item,
                  ),
                })
              }
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Target (#section or URL)</Label>
            <Input
              value={link.href}
              onChange={(e) =>
                updateSection("header", {
                  ...header,
                  navLinks: navLinks.map((item, i) =>
                    i === idx ? { ...item, href: e.target.value } : item,
                  ),
                })
              }
            />
          </div>
          <Button type="button" size="sm" className="w-full" onClick={close}>
            Done
          </Button>
        </div>
      )}
    />
  );

  const renderCtaEditor = () => (
    <InlinePopoverEditor title="Edit Header CTA">
      {(close) => (
        <div className="space-y-3">
          <div className="space-y-1">
            <Label className="text-xs">Button Label</Label>
            <Input
              value={ctaLabel}
              onChange={(e) =>
                updateSection("header", {
                  ...header,
                  ctaLabel: e.target.value,
                })
              }
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Target (#section or URL)</Label>
            <Input
              value={ctaHref}
              onChange={(e) =>
                updateSection("header", {
                  ...header,
                  ctaHref: e.target.value,
                })
              }
            />
          </div>
          <Button type="button" size="sm" className="w-full" onClick={close}>
            Done
          </Button>
        </div>
      )}
    </InlinePopoverEditor>
  );

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/60 backdrop-blur-md border-b border-border/50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-[clamp(3.75rem,8dvh,5rem)] gap-3">
          <div className="flex items-center gap-1.5 shrink-0">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("#home");
              }}
              className="text-[clamp(1.15rem,2.2vw,1.5rem)] font-bold text-primary whitespace-nowrap"
            >
              {brandName}
            </a>
            {editMode && (
              <InlineEditableText
                value={brandName}
                label="Edit Brand Name"
                onSave={(next) =>
                  updateSection("header", { ...header, brandName: next })
                }
              >
                <span className="sr-only">{brandName}</span>
              </InlineEditableText>
            )}
          </div>

          {/* Desktop Navigation (lg+ so tablets/foldables don't overflow) */}
          <nav
            className={`hidden ${
              editMode ? "xl:flex" : "lg:flex"
            } items-center gap-[clamp(0.85rem,1.6vw,2rem)] min-w-0`}
          >
            {navLinks.map((link, idx) => (
              <div key={link.id} className="flex items-center gap-1 shrink-0">
                <a
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(link.href);
                  }}
                  className={`text-sm font-medium transition-colors whitespace-nowrap ${
                    activeSection === link.href.replace(/^#/, "")
                      ? "text-[#39ff14]"
                      : "text-muted-foreground hover:text-primary"
                  }`}
                >
                  {link.name}
                </a>
                {editMode && renderNavLinkEditor(link, idx, true)}
              </div>
            ))}
            {editMode && (
              <InlineAddButton
                label="Link"
                onClick={() =>
                  updateSection("header", {
                    ...header,
                    navLinks: [
                      ...navLinks,
                      { id: uid("nav"), name: "New", href: "#home" },
                    ],
                  })
                }
              />
            )}
          </nav>

          {/* Desktop Right CTA + Admin */}
          <div
            className={`hidden ${
              editMode ? "xl:flex" : "lg:flex"
            } items-center gap-3 shrink-0`}
          >
            <div className="flex items-center gap-1.5">
              <Button
                onClick={() => scrollToSection(ctaHref)}
                className="bg-transparent text-primary hover:bg-primary hover:text-primary-foreground border border-primary transition-all whitespace-nowrap"
              >
                {ctaLabel}
              </Button>
              {editMode && renderCtaEditor()}
            </div>

            {isAuthenticated ? (
              <button
                type="button"
                onClick={() => setEditMode(!editMode)}
                className={`text-xs font-semibold transition-colors ${
                  editMode ? "text-primary" : "text-muted-foreground hover:text-primary"
                }`}
                title="Toggle live edit mode"
              >
                {editMode ? "Editing" : "Admin"}
              </button>
            ) : (
              <Link
                to="/admin"
                className="text-xs font-medium text-muted-foreground/70 hover:text-primary transition-colors"
              >
                Admin
              </Link>
            )}
          </div>

          {/* Phone & Tablet Right Controls */}
          <div
            className={`${
              editMode ? "xl:hidden" : "lg:hidden"
            } flex items-center gap-2.5 shrink-0`}
          >
            {isAuthenticated ? (
              <button
                type="button"
                onClick={() => setEditMode(!editMode)}
                className={`text-xs font-semibold transition-colors ${
                  editMode ? "text-primary" : "text-muted-foreground hover:text-primary"
                }`}
              >
                {editMode ? "Editing" : "Admin"}
              </button>
            ) : (
              <Link
                to="/admin"
                className="text-xs font-medium text-muted-foreground/70 hover:text-primary transition-colors"
              >
                Admin
              </Link>
            )}
            <button
              className="p-2 text-foreground"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="Toggle menu"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Phone & Tablet Navigation Drawer */}
        {isMenuOpen && (
          <nav
            className={`${
              editMode ? "xl:hidden" : "lg:hidden"
            } py-4 border-t border-border animate-fade-in max-h-[calc(100dvh-4.5rem)] overflow-y-auto`}
          >
            <div className="flex flex-col gap-3">
              {navLinks.map((link, idx) => (
                <div
                  key={link.id}
                  className="flex items-center justify-between gap-2"
                >
                  <a
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(link.href);
                    }}
                    className={`text-base font-medium transition-colors ${
                      activeSection === link.href.replace(/^#/, "")
                        ? "text-[#39ff14]"
                        : "text-muted-foreground hover:text-primary"
                    }`}
                  >
                    {link.name}
                  </a>
                  {editMode && renderNavLinkEditor(link, idx, true)}
                </div>
              ))}
              {editMode && (
                <div className="pt-1">
                  <InlineAddButton
                    label="Add Nav Link"
                    onClick={() =>
                      updateSection("header", {
                        ...header,
                        navLinks: [
                          ...navLinks,
                          { id: uid("nav"), name: "New", href: "#home" },
                        ],
                      })
                    }
                  />
                </div>
              )}
              <div className="flex items-center gap-2 mt-2">
                <Button
                  onClick={() => scrollToSection(ctaHref)}
                  className="flex-1 bg-transparent text-primary hover:bg-primary hover:text-primary-foreground border border-primary transition-all"
                >
                  {ctaLabel}
                </Button>
                {editMode && renderCtaEditor()}
              </div>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
};
