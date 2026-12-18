import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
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

export const ServicesSection = () => {
  const { content, updateSection } = useSiteContent();
  const { editMode } = useAdminAuth();
  const services = content.services;
  const { eyebrow, title, items } = services;

  const scrollToContact = () => {
    const element = document.querySelector("#contact");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      id="services"
      className="scroll-mt-16 py-[clamp(3.5rem,8dvh,6.5rem)] bg-background relative z-20 flex flex-col"
    >
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-10 animate-fade-in space-y-2">
          <p className="text-primary font-semibold tracking-wider uppercase text-sm">
            <InlineEditableText
              value={eyebrow}
              label="Edit Services Eyebrow"
              onSave={(next) =>
                updateSection("services", { ...services, eyebrow: next })
              }
            />
          </p>
          <h2 className="text-[clamp(1.85rem,3.6vw,3rem)] font-bold text-foreground mb-4">
            <InlineEditableText
              value={title}
              label="Edit Services Title"
              onSave={(next) =>
                updateSection("services", { ...services, title: next })
              }
            />
          </h2>
          {editMode && (
            <div className="pt-2">
              <InlineAddButton
                label="Add Service"
                onClick={() =>
                  updateSection("services", {
                    ...services,
                    items: [
                      ...items,
                      {
                        id: uid("srv"),
                        icon: "Zap",
                        title: "New Service",
                        description: "Describe this coaching service...",
                        benefits: ["Benefit 1", "Benefit 2", "Benefit 3"],
                        included: false,
                        includedLabel: "Included in Personal & Team Plans",
                        ctaLabel: "Get Started",
                      },
                    ],
                  })
                }
              />
            </div>
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
          {items.map((service, index) => {
            const IconComponent = getFeatureIcon(service.icon);
            return (
              <Card
                key={service.id}
                className="relative group bg-card border-border hover:border-primary/50 transition-all duration-300 animate-fade-in overflow-hidden flex flex-col h-full"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {editMode && (
                  <InlineItemControls
                    index={index}
                    total={items.length}
                    className="absolute top-3 right-3 z-20"
                    editTitle="Service Icon & Mode"
                    onMovePrev={() =>
                      updateSection("services", {
                        ...services,
                        items: moveItem(items, index, -1),
                      })
                    }
                    onMoveNext={() =>
                      updateSection("services", {
                        ...services,
                        items: moveItem(items, index, 1),
                      })
                    }
                    onDelete={() =>
                      updateSection("services", {
                        ...services,
                        items: items.filter((_, i) => i !== index),
                      })
                    }
                    renderEditContent={(close) => (
                      <div className="space-y-3">
                        <IconSelectField
                          value={service.icon}
                          onChange={(icon) =>
                            updateSection("services", {
                              ...services,
                              items: items.map((s, i) =>
                                i === index ? { ...s, icon } : s,
                              ),
                            })
                          }
                        />
                        <div className="flex items-center justify-between gap-2 pt-1">
                          <Label className="text-xs">
                            Show "Included" text instead of CTA button
                          </Label>
                          <Switch
                            checked={service.included}
                            onCheckedChange={(included) =>
                              updateSection("services", {
                                ...services,
                                items: items.map((s, i) =>
                                  i === index ? { ...s, included } : s,
                                ),
                              })
                            }
                          />
                        </div>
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

                <CardHeader className="p-6 pb-4 flex-1">
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors shrink-0">
                      <IconComponent className="w-6 h-6 text-primary" />
                    </div>
                    <CardTitle className="text-xl md:text-2xl font-bold text-foreground text-center px-4">
                      <InlineEditableText
                        value={service.title}
                        label="Edit Service Title"
                        onSave={(nextTitle) =>
                          updateSection("services", {
                            ...services,
                            items: items.map((s, i) =>
                              i === index ? { ...s, title: nextTitle } : s,
                            ),
                          })
                        }
                      />
                    </CardTitle>
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors shrink-0">
                      <IconComponent className="w-6 h-6 text-primary" />
                    </div>
                  </div>
                  <CardDescription className="text-muted-foreground text-base text-left">
                    <InlineEditableText
                      value={service.description}
                      multiline
                      label="Edit Service Description"
                      onSave={(description) =>
                        updateSection("services", {
                          ...services,
                          items: items.map((s, i) =>
                            i === index ? { ...s, description } : s,
                          ),
                        })
                      }
                    />
                  </CardDescription>
                </CardHeader>

                <CardContent className="px-6 pb-4 pt-0 space-y-4">
                  <div>
                    <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-2 w-full">
                      {service.benefits.map((benefit, i) => (
                        <li
                          key={i}
                          className={`flex items-center gap-1.5 text-sm text-muted-foreground ${
                            i === 0
                              ? "justify-self-start"
                              : i === 1
                                ? "justify-self-start sm:justify-self-center"
                                : "justify-self-start sm:justify-self-end"
                          }`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                          <InlineEditableText
                            value={benefit}
                            label="Edit Benefit"
                            onSave={(nextBenefit) =>
                              updateSection("services", {
                                ...services,
                                items: items.map((s, sIdx) =>
                                  sIdx === index
                                    ? {
                                        ...s,
                                        benefits: s.benefits.map((b, bIdx) =>
                                          bIdx === i ? nextBenefit : b,
                                        ),
                                      }
                                    : s,
                                ),
                              })
                            }
                          />
                          {editMode && service.benefits.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                updateSection("services", {
                                  ...services,
                                  items: items.map((s, sIdx) =>
                                    sIdx === index
                                      ? {
                                          ...s,
                                          benefits: s.benefits.filter(
                                            (_, bIdx) => bIdx !== i,
                                          ),
                                        }
                                      : s,
                                  ),
                                })
                              }
                              className="text-destructive hover:opacity-80"
                              aria-label="Remove benefit"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </li>
                      ))}
                    </ul>
                    {editMode && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs text-primary"
                        onClick={() =>
                          updateSection("services", {
                            ...services,
                            items: items.map((s, sIdx) =>
                              sIdx === index
                                ? { ...s, benefits: [...s.benefits, "New benefit"] }
                                : s,
                            ),
                          })
                        }
                      >
                        <Plus className="w-3 h-3 mr-1" /> Add Benefit
                      </Button>
                    )}
                  </div>

                  {service.included ? (
                    <p className="text-primary font-bold text-sm text-center py-2 uppercase tracking-wide">
                      <InlineEditableText
                        value={service.includedLabel || "Included in Personal & Team Plans"}
                        label="Edit Included Badge Text"
                        onSave={(includedLabel) =>
                          updateSection("services", {
                            ...services,
                            items: items.map((s, i) =>
                              i === index ? { ...s, includedLabel } : s,
                            ),
                          })
                        }
                      />
                    </p>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        className="w-full border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                        onClick={scrollToContact}
                      >
                        {service.ctaLabel || "Get Started"}
                      </Button>
                      {editMode && (
                        <InlineEditableText
                          value={service.ctaLabel || "Get Started"}
                          label="Edit CTA Button Label"
                          onSave={(ctaLabel) =>
                            updateSection("services", {
                              ...services,
                              items: items.map((s, i) =>
                                i === index ? { ...s, ctaLabel } : s,
                              ),
                            })
                          }
                        >
                          <span className="sr-only">Edit CTA</span>
                        </InlineEditableText>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};
