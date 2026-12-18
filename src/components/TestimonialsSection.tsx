import { Quote } from "lucide-react";
import { useSiteContent } from "@/context/SiteContentContext";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { InlineEditableText } from "@/components/admin/inline/InlineEditableText";
import {
  InlineAddButton,
  InlineItemControls,
} from "@/components/admin/inline/InlineItemControls";
import { moveItem, uid } from "@/components/admin/editors/FieldHelpers";

export const TestimonialsSection = () => {
  const { content, updateSection } = useSiteContent();
  const { editMode } = useAdminAuth();
  const testimonials = content.testimonials;
  const { eyebrow, title, description, items } = testimonials;

  return (
    <section className="py-[clamp(3.5rem,8dvh,7rem)] bg-card relative z-20">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-[clamp(2rem,5dvh,4rem)] animate-fade-in">
          <p className="text-primary font-semibold tracking-wider uppercase text-sm mb-2">
            <InlineEditableText
              value={eyebrow}
              label="Edit Testimonials Eyebrow"
              onSave={(next) =>
                updateSection("testimonials", { ...testimonials, eyebrow: next })
              }
            />
          </p>
          <h2 className="text-[clamp(1.85rem,3.6vw,3rem)] font-bold text-foreground mb-4">
            <InlineEditableText
              value={title}
              label="Edit Testimonials Title"
              onSave={(next) =>
                updateSection("testimonials", { ...testimonials, title: next })
              }
            />
          </h2>
          <p className="text-muted-foreground text-lg">
            <InlineEditableText
              value={description}
              multiline
              label="Edit Testimonials Description"
              onSave={(next) =>
                updateSection("testimonials", {
                  ...testimonials,
                  description: next,
                })
              }
            />
          </p>
          {editMode && (
            <div className="pt-4">
              <InlineAddButton
                label="Add Testimonial"
                onClick={() =>
                  updateSection("testimonials", {
                    ...testimonials,
                    items: [
                      ...items,
                      {
                        id: uid("test"),
                        quote: "Share what this player or parent experienced...",
                        name: "Player Name",
                        role: "Club Player",
                      },
                    ],
                  })
                }
              />
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[clamp(1rem,2.5vw,2rem)]">
          {items.map((testimonial, index) => (
            <div
              key={testimonial.id}
              className="relative p-6 lg:p-8 rounded-2xl bg-background border border-border hover:border-primary/50 transition-colors animate-fade-in"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {editMode && (
                <InlineItemControls
                  index={index}
                  total={items.length}
                  className="absolute top-3 right-3 z-20"
                  onMovePrev={() =>
                    updateSection("testimonials", {
                      ...testimonials,
                      items: moveItem(items, index, -1),
                    })
                  }
                  onMoveNext={() =>
                    updateSection("testimonials", {
                      ...testimonials,
                      items: moveItem(items, index, 1),
                    })
                  }
                  onDelete={() =>
                    updateSection("testimonials", {
                      ...testimonials,
                      items: items.filter((_, i) => i !== index),
                    })
                  }
                />
              )}

              <Quote className="w-10 h-10 text-primary/20 mb-4" />
              <blockquote className="text-muted-foreground text-base leading-relaxed mb-6">
                <InlineEditableText
                  value={testimonial.quote}
                  multiline
                  label="Edit Testimonial Quote"
                  onSave={(quote) =>
                    updateSection("testimonials", {
                      ...testimonials,
                      items: items.map((t, i) =>
                        i === index ? { ...t, quote } : t,
                      ),
                    })
                  }
                >
                  "{testimonial.quote}"
                </InlineEditableText>
              </blockquote>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <span className="text-primary font-bold text-lg">
                    {testimonial.name.charAt(0)}
                  </span>
                </div>
                <div>
                  <p className="font-semibold text-foreground">
                    <InlineEditableText
                      value={testimonial.name}
                      label="Edit Author Name"
                      onSave={(name) =>
                        updateSection("testimonials", {
                          ...testimonials,
                          items: items.map((t, i) =>
                            i === index ? { ...t, name } : t,
                          ),
                        })
                      }
                    />
                  </p>
                  <p className="text-sm text-muted-foreground">
                    <InlineEditableText
                      value={testimonial.role}
                      label="Edit Author Role"
                      onSave={(role) =>
                        updateSection("testimonials", {
                          ...testimonials,
                          items: items.map((t, i) =>
                            i === index ? { ...t, role } : t,
                          ),
                        })
                      }
                    />
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
