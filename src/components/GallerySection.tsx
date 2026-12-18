import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSiteContent } from "@/context/SiteContentContext";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { InlineEditableText } from "@/components/admin/inline/InlineEditableText";
import { InlineItemControls } from "@/components/admin/inline/InlineItemControls";
import {
  ImageField,
  moveItem,
  uid,
} from "@/components/admin/editors/FieldHelpers";

export const GallerySection = () => {
  const { content, updateSection } = useSiteContent();
  const { editMode } = useAdminAuth();
  const gallery = content.gallery;
  const { eyebrow, title, description, items } = gallery;
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  return (
    <section id="gallery" className="scroll-mt-16 py-[clamp(3.5rem,8dvh,7rem)] bg-card relative z-20">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-[clamp(2rem,5dvh,4rem)] animate-fade-in">
          <p className="text-primary font-semibold tracking-wider uppercase text-sm mb-2">
            <InlineEditableText
              value={eyebrow}
              label="Edit Gallery Eyebrow"
              onSave={(next) =>
                updateSection("gallery", { ...gallery, eyebrow: next })
              }
            />
          </p>
          <h2 className="text-[clamp(1.85rem,3.6vw,3rem)] font-bold text-foreground mb-4">
            <InlineEditableText
              value={title}
              label="Edit Gallery Title"
              onSave={(next) =>
                updateSection("gallery", { ...gallery, title: next })
              }
            />
          </h2>
          <p className="text-muted-foreground text-lg">
            <InlineEditableText
              value={description}
              multiline
              label="Edit Gallery Description"
              onSave={(next) =>
                updateSection("gallery", { ...gallery, description: next })
              }
            />
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-[clamp(0.65rem,2vw,1.5rem)]">
          {items.map((item, index) => (
            <div
              key={item.id}
              className="group relative aspect-square rounded-xl overflow-hidden bg-muted animate-fade-in"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {editMode && (
                <InlineItemControls
                  index={index}
                  total={items.length}
                  className="absolute top-3 right-3 z-20"
                  editTitle="Edit Gallery Photo"
                  onMovePrev={() =>
                    updateSection("gallery", {
                      ...gallery,
                      items: moveItem(items, index, -1),
                    })
                  }
                  onMoveNext={() =>
                    updateSection("gallery", {
                      ...gallery,
                      items: moveItem(items, index, 1),
                    })
                  }
                  onDelete={() =>
                    updateSection("gallery", {
                      ...gallery,
                      items: items.filter((_, i) => i !== index),
                    })
                  }
                  renderEditContent={(close) => (
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <Label className="text-xs">Title / Alt</Label>
                        <Input
                          value={item.alt}
                          onChange={(e) =>
                            updateSection("gallery", {
                              ...gallery,
                              items: items.map((g, i) =>
                                i === index ? { ...g, alt: e.target.value } : g,
                              ),
                            })
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Category Badge</Label>
                        <Input
                          value={item.category}
                          onChange={(e) =>
                            updateSection("gallery", {
                              ...gallery,
                              items: items.map((g, i) =>
                                i === index
                                  ? { ...g, category: e.target.value }
                                  : g,
                              ),
                            })
                          }
                        />
                      </div>
                      <ImageField
                        label="Photo"
                        value={item.src}
                        maxDimension={1200}
                        onChange={(src) =>
                          updateSection("gallery", {
                            ...gallery,
                            items: items.map((g, i) =>
                              i === index ? { ...g, src, fullSrc: src } : g,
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

              <button
                type="button"
                onClick={() => setSelectedImage(item.fullSrc || item.src)}
                className="w-full h-full cursor-pointer text-left"
              >
                {item.src ? (
                  <img
                    src={item.src}
                    alt={item.alt}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">
                    Click pencil to upload image
                  </div>
                )}
                <div
                  className={`absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent transition-opacity duration-300 ${
                    editMode ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                  }`}
                >
                  <div className="absolute bottom-4 left-4 text-left">
                    <span className="text-xs font-medium text-primary bg-primary/20 px-2 py-1 rounded">
                      {item.category}
                    </span>
                    <p className="text-sm font-medium text-foreground mt-2">
                      {item.alt}
                    </p>
                  </div>
                </div>
              </button>
            </div>
          ))}

          {editMode && (
            <button
              type="button"
              onClick={() =>
                updateSection("gallery", {
                  ...gallery,
                  items: [
                    ...items,
                    {
                      id: uid("gal"),
                      src: items[0]?.src || "",
                      fullSrc: items[0]?.fullSrc || "",
                      alt: "New training photo",
                      category: "Training",
                    },
                  ],
                })
              }
              className="aspect-square rounded-xl border-2 border-dashed border-primary/60 bg-background/40 hover:bg-primary/10 transition-colors flex flex-col items-center justify-center gap-2 text-primary font-semibold text-sm cursor-pointer"
            >
              <Plus className="w-7 h-7" />
              <span>Add Photo</span>
            </button>
          )}
        </div>
      </div>

      {/* Lightbox Dialog */}
      <Dialog open={!!selectedImage} onOpenChange={() => setSelectedImage(null)}>
        <DialogContent className="max-w-4xl p-0 bg-background border-border">
          <button
            onClick={() => setSelectedImage(null)}
            className="absolute top-4 right-4 z-10 p-2 rounded-full bg-background/80 text-foreground hover:bg-background transition-colors"
            aria-label="Close image preview"
          >
            <X size={20} />
          </button>
          {selectedImage && (
            <img
              src={selectedImage}
              alt="Gallery image"
              className="w-full h-auto rounded-lg"
            />
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
};
