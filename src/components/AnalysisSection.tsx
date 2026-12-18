import { ArrowRight, FolderOpen } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useSiteContent } from "@/context/SiteContentContext";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { getFeatureIcon } from "@/lib/iconRegistry";
import { InlineEditableText } from "@/components/admin/inline/InlineEditableText";
import {
  InlineAddButton,
  InlineItemControls,
} from "@/components/admin/inline/InlineItemControls";
import {
  IconSelectField,
  moveItem,
  uid,
} from "@/components/admin/editors/FieldHelpers";

export const AnalysisSection = () => {
  const { content, updateSection } = useSiteContent();
  const { editMode } = useAdminAuth();
  const navigate = useNavigate();
  const analysis = content.analysis;
  const { eyebrow, title, description, features, statLabel, statValue } = analysis;

  const rememberSectionReturn = () => {
    try {
      sessionStorage.setItem("drzoabi_return_section", "#analysis");
    } catch {
      // Ignore storage failures
    }
  };

  return (
    <section id="analysis" className="scroll-mt-16 py-[clamp(3.5rem,8dvh,7rem)] bg-background relative z-20">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-[clamp(2rem,4vw,4rem)] items-center">
          {/* Content */}
          <div className="space-y-8 animate-fade-in">
            <div className="space-y-2">
              <p className="text-primary font-semibold tracking-wider uppercase text-sm">
                <InlineEditableText
                  value={eyebrow}
                  label="Edit Analysis Eyebrow"
                  onSave={(next) =>
                    updateSection("analysis", { ...analysis, eyebrow: next })
                  }
                />
              </p>
              <h2 className="text-[clamp(1.85rem,3.6vw,3rem)] font-bold text-foreground">
                <InlineEditableText
                  value={title}
                  label="Edit Analysis Title"
                  onSave={(next) =>
                    updateSection("analysis", { ...analysis, title: next })
                  }
                />
              </h2>
              <p className="text-muted-foreground text-lg pt-2">
                <InlineEditableText
                  value={description}
                  multiline
                  label="Edit Analysis Description"
                  onSave={(next) =>
                    updateSection("analysis", { ...analysis, description: next })
                  }
                />
              </p>
            </div>

            <div className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-6">
                {features.map((feature, idx) => {
                  const IconComponent = getFeatureIcon(feature.icon);
                  const cardCount = feature.cards?.length ?? 0;

                  return (
                    <div
                      key={feature.id}
                      role="link"
                      tabIndex={0}
                      onClick={(e) => {
                        if (
                          (e.target as HTMLElement).closest(
                            '[data-inline-editor], [role="dialog"], button, a, input, textarea',
                          )
                        ) {
                          return;
                        }
                        rememberSectionReturn();
                        navigate(`/analysis/${feature.id}`);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && e.target === e.currentTarget) {
                          rememberSectionReturn();
                          navigate(`/analysis/${feature.id}`);
                        }
                      }}
                      className="group relative flex flex-col justify-between space-y-3 p-4 rounded-xl bg-card border border-border hover:border-primary/70 hover:bg-card/80 transition-all cursor-pointer"
                    >
                      {editMode && (
                        <InlineItemControls
                          index={idx}
                          total={features.length}
                          className="absolute -top-3 right-2 z-20 scale-90"
                          editTitle="Change Feature Icon"
                          onMovePrev={() =>
                            updateSection("analysis", {
                              ...analysis,
                              features: moveItem(features, idx, -1),
                            })
                          }
                          onMoveNext={() =>
                            updateSection("analysis", {
                              ...analysis,
                              features: moveItem(features, idx, 1),
                            })
                          }
                          onDelete={() =>
                            updateSection("analysis", {
                              ...analysis,
                              features: features.filter((_, i) => i !== idx),
                            })
                          }
                          renderEditContent={(close) => (
                            <div className="space-y-3">
                              <IconSelectField
                                value={feature.icon}
                                onChange={(icon) =>
                                  updateSection("analysis", {
                                    ...analysis,
                                    features: features.map((f, i) =>
                                      i === idx ? { ...f, icon } : f,
                                    ),
                                  })
                                }
                              />
                              <Button
                                type="button"
                                size="sm"
                                className="w-full"
                                onClick={close}
                              >
                                Done
                              </Button>
                            </div>
                          )}
                        />
                      )}

                      <div className="space-y-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 group-hover:bg-primary/20 flex items-center justify-center transition-colors">
                          <IconComponent className="w-5 h-5 text-primary" />
                        </div>
                        <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                          <InlineEditableText
                            value={feature.title}
                            label="Edit Feature Title"
                            onSave={(nextTitle) =>
                              updateSection("analysis", {
                                ...analysis,
                                features: features.map((f, i) =>
                                  i === idx ? { ...f, title: nextTitle } : f,
                                ),
                              })
                            }
                          />
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          <InlineEditableText
                            value={feature.description}
                            multiline
                            label="Edit Feature Description"
                            onSave={(nextDesc) =>
                              updateSection("analysis", {
                                ...analysis,
                                features: features.map((f, i) =>
                                  i === idx ? { ...f, description: nextDesc } : f,
                                ),
                              })
                            }
                          />
                        </p>
                      </div>

                      <Link
                        to={`/analysis/${feature.id}`}
                        onClick={rememberSectionReturn}
                        className="pt-2 border-t border-border/60 flex items-center justify-between text-xs font-medium text-primary"
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <FolderOpen className="w-3.5 h-3.5" />
                          {cardCount === 1 ? "1 card" : `${cardCount} cards`}
                        </span>
                        <span className="inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                          Open Library
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </Link>
                    </div>
                  );
                })}
              </div>

              {editMode && (
                <InlineAddButton
                  label="Add Analysis Section"
                  onClick={() =>
                    updateSection("analysis", {
                      ...analysis,
                      features: [
                        ...features,
                        {
                          id: uid("ana"),
                          icon: "LineChart",
                          title: "New Analysis Library",
                          description: "Describe this analysis category...",
                          cards: [],
                        },
                      ],
                    })
                  }
                />
              )}
            </div>
          </div>

          {/* Tactics Board Visualization */}
          <div className="relative animate-fade-in">
            <div className="aspect-[4/3] rounded-2xl bg-card border border-border p-[clamp(0.75rem,2vw,1.5rem)] overflow-hidden">
              <div className="relative w-full h-full bg-primary/5 rounded-xl border-2 border-primary/30">
                <div className="absolute inset-0">
                  <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-primary/30" />
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[22%] aspect-square rounded-full border-2 border-primary/30" />
                  <div className="absolute top-1/4 left-0 w-[14%] h-1/2 border-2 border-l-0 border-primary/30 rounded-r-lg" />
                  <div className="absolute top-1/4 right-0 w-[14%] h-1/2 border-2 border-r-0 border-primary/30 rounded-l-lg" />
                </div>

                <div className="absolute top-1/4 left-1/4 w-4 h-4 rounded-full bg-primary animate-pulse" />
                <div className="absolute top-1/2 left-1/3 w-4 h-4 rounded-full bg-primary animate-pulse delay-100" />
                <div className="absolute top-3/4 left-1/4 w-4 h-4 rounded-full bg-primary animate-pulse delay-200" />
                <div className="absolute top-1/3 left-1/2 w-4 h-4 rounded-full bg-primary animate-pulse delay-300" />
                <div className="absolute top-2/3 left-1/2 w-4 h-4 rounded-full bg-primary animate-pulse delay-500" />
                <div className="absolute top-1/2 left-2/3 w-4 h-4 rounded-full bg-accent animate-pulse delay-400" />
                <div className="absolute top-1/4 right-1/4 w-4 h-4 rounded-full bg-accent animate-pulse delay-100" />
                <div className="absolute top-3/4 right-1/4 w-4 h-4 rounded-full bg-accent animate-pulse delay-300" />

                <svg
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  viewBox="0 0 100 100"
                >
                  <defs>
                    <marker
                      id="arrowhead"
                      markerWidth="10"
                      markerHeight="7"
                      refX="9"
                      refY="3.5"
                      orient="auto"
                    >
                      <polygon points="0 0, 10 3.5, 0 7" className="fill-primary/60" />
                    </marker>
                  </defs>
                  <path
                    d="M 25 50 Q 40 40 50 35"
                    className="stroke-primary/60 fill-none"
                    strokeWidth="1"
                    markerEnd="url(#arrowhead)"
                  />
                  <path
                    d="M 25 75 Q 35 60 45 55"
                    className="stroke-primary/60 fill-none"
                    strokeWidth="1"
                    markerEnd="url(#arrowhead)"
                  />
                </svg>
              </div>

              {/* Stats overlay */}
              <div className="absolute bottom-2 right-2 bg-background/90 backdrop-blur-sm rounded-lg p-3 border border-border">
                <div className="text-xs text-muted-foreground mb-1">
                  <InlineEditableText
                    value={statLabel}
                    label="Edit Stat Label"
                    onSave={(next) =>
                      updateSection("analysis", { ...analysis, statLabel: next })
                    }
                  />
                </div>
                <div className="text-lg font-bold text-primary">
                  <InlineEditableText
                    value={statValue}
                    label="Edit Stat Value"
                    onSave={(next) =>
                      updateSection("analysis", { ...analysis, statValue: next })
                    }
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
