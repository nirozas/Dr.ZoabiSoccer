import { ImagePlus } from "lucide-react";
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
import { ImageField, VideoField, moveItem, uid } from "@/components/admin/editors/FieldHelpers";
import type { CustomSection, CustomSectionItem } from "@/data/siteContent";
import { parseVideoSource } from "@/lib/imageUpload";
import { cn } from "@/lib/utils";

const SectionLink = ({
  label,
  href,
  className,
}: {
  label: string;
  href: string;
  className?: string;
}) => {
  if (!label) return null;
  const external = /^https?:\/\//i.test(href);
  return (
    <Button asChild size="lg" className={className}>
      <a
        href={href || "#"}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        onClick={(e) => {
          if (href.startsWith("#") && href.length > 1) {
            const el = document.querySelector(href);
            if (el) {
              e.preventDefault();
              el.scrollIntoView({ behavior: "smooth" });
            }
          }
        }}
      >
        {label}
      </a>
    </Button>
  );
};

export const CustomSectionBlock = ({ section }: { section: CustomSection }) => {
  const { content, updateSection } = useSiteContent();
  const { editMode } = useAdminAuth();

  const patch = (changes: Partial<CustomSection>) =>
    updateSection(
      "customSections",
      content.customSections.map((s) => (s.id === section.id ? { ...s, ...changes } : s)),
    );

  const patchItem = (itemId: string, changes: Partial<CustomSectionItem>) =>
    patch({
      items: section.items.map((it) => (it.id === itemId ? { ...it, ...changes } : it)),
    });

  const text = (
    field: "eyebrow" | "title" | "body" | "ctaLabel",
    label: string,
    multiline = false,
  ) => (
    <InlineEditableText
      value={section[field]}
      multiline={multiline}
      label={label}
      onSave={(next) => patch({ [field]: next } as Partial<CustomSection>)}
    />
  );

  const ctaEditor = editMode && (
    <InlinePopoverEditor title="Edit Button" triggerLabel="Button" className="ml-2">
      {(close) => (
        <div className="space-y-3">
          <div className="space-y-1">
            <Label className="text-xs">Label (empty hides the button)</Label>
            <Input value={section.ctaLabel} onChange={(e) => patch({ ctaLabel: e.target.value })} />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Target (#section or URL)</Label>
            <Input value={section.ctaHref} onChange={(e) => patch({ ctaHref: e.target.value })} />
          </div>
          <Button type="button" size="sm" className="w-full" onClick={close}>
            Done
          </Button>
        </div>
      )}
    </InlinePopoverEditor>
  );

  const header = (centered = true) => (
    <div className={cn("max-w-3xl mb-[clamp(2rem,5dvh,3.5rem)]", centered && "text-center mx-auto")}>
      <p className="text-primary font-semibold tracking-wider uppercase text-sm mb-2">
        {text("eyebrow", "Edit Eyebrow")}
      </p>
      <h2 className="text-[clamp(1.85rem,3.6vw,3rem)] font-bold text-foreground mb-4">
        {text("title", "Edit Title")}
      </h2>
      {(section.type === "text" || section.type === "cards" || section.type === "video") && (
        <p className="text-muted-foreground text-lg whitespace-pre-line">
          {text("body", "Edit Description", true)}
        </p>
      )}
    </div>
  );

  const imageEditor = (
    <InlinePopoverEditor title="Change Image" triggerLabel="Image" className="absolute top-3 right-3 z-20">
      {(close) => (
        <div className="space-y-3">
          <ImageField label="Image" value={section.image} onChange={(image) => patch({ image })} />
          <Button type="button" size="sm" className="w-full" onClick={close}>
            Done
          </Button>
        </div>
      )}
    </InlinePopoverEditor>
  );

  let body: React.ReactNode = null;

  if (section.type === "text") {
    body = (
      <div className="container mx-auto px-4">
        {header()}
        {(section.ctaLabel || editMode) && (
          <div className="flex justify-center items-center">
            <SectionLink label={section.ctaLabel} href={section.ctaHref} />
            {ctaEditor}
          </div>
        )}
      </div>
    );
  }

  if (section.type === "imageText") {
    body = (
      <div className="container mx-auto px-4">
        <div
          className={cn(
            "grid md:grid-cols-2 gap-[clamp(1.5rem,4vw,4rem)] items-center",
            section.imageSide === "left" && "md:[&>*:first-child]:order-2",
          )}
        >
          <div>
            <p className="text-primary font-semibold tracking-wider uppercase text-sm mb-2">
              {text("eyebrow", "Edit Eyebrow")}
            </p>
            <h2 className="text-[clamp(1.85rem,3.6vw,3rem)] font-bold text-foreground mb-4">
              {text("title", "Edit Title")}
            </h2>
            <p className="text-muted-foreground text-lg leading-relaxed whitespace-pre-line mb-6">
              {text("body", "Edit Text", true)}
            </p>
            <div className="flex items-center flex-wrap gap-2">
              <SectionLink label={section.ctaLabel} href={section.ctaHref} />
              {ctaEditor}
              {editMode && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  data-inline-editor="true"
                  onClick={() => patch({ imageSide: section.imageSide === "left" ? "right" : "left" })}
                >
                  Flip image side
                </Button>
              )}
            </div>
          </div>
          <div className="relative rounded-2xl overflow-hidden border border-border bg-muted/30 aspect-[4/3]">
            {section.image ? (
              <img
                src={section.image}
                alt={section.title}
                loading="lazy"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-muted-foreground">
                <ImagePlus className="w-8 h-8" />
                {editMode && <span className="text-xs">Add an image with the Image button</span>}
              </div>
            )}
            {editMode && imageEditor}
          </div>
        </div>
      </div>
    );
  }

  if (section.type === "cards") {
    body = (
      <div className="container mx-auto px-4">
        {header()}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[clamp(1rem,2.5vw,2rem)]">
          {section.items.map((item, index) => {
            const card = (
              <div className="h-full rounded-2xl bg-card border border-border overflow-hidden hover:border-primary/50 transition-colors">
                {item.image && (
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className="w-full aspect-[16/10] object-cover"
                  />
                )}
                <div className="p-6">
                  <h3 className="text-xl font-bold text-foreground mb-2">
                    <InlineEditableText
                      value={item.title}
                      label="Edit Card Title"
                      onSave={(title) => patchItem(item.id, { title })}
                    />
                  </h3>
                  <p className="text-muted-foreground whitespace-pre-line">
                    <InlineEditableText
                      value={item.text}
                      multiline
                      label="Edit Card Text"
                      onSave={(t) => patchItem(item.id, { text: t })}
                    />
                  </p>
                </div>
              </div>
            );
            return (
              <div key={item.id} className="relative">
                {editMode && (
                  <InlineItemControls
                    index={index}
                    total={section.items.length}
                    className="absolute top-3 right-3 z-20"
                    editTitle="Edit Card"
                    onMovePrev={() => patch({ items: moveItem(section.items, index, -1) })}
                    onMoveNext={() => patch({ items: moveItem(section.items, index, 1) })}
                    onDelete={() => patch({ items: section.items.filter((_, i) => i !== index) })}
                    renderEditContent={(close) => (
                      <div className="space-y-3">
                        <ImageField
                          label="Card image"
                          value={item.image}
                          onChange={(image) => patchItem(item.id, { image })}
                        />
                        <div className="space-y-1">
                          <Label className="text-xs">Link (optional)</Label>
                          <Input
                            value={item.href}
                            placeholder="#contact or https://..."
                            onChange={(e) => patchItem(item.id, { href: e.target.value })}
                          />
                        </div>
                        <Button type="button" size="sm" className="w-full" onClick={close}>
                          Done
                        </Button>
                      </div>
                    )}
                  />
                )}
                {item.href && !editMode ? (
                  <a
                    href={item.href}
                    {...(/^https?:\/\//i.test(item.href)
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                    className="block h-full"
                  >
                    {card}
                  </a>
                ) : (
                  card
                )}
              </div>
            );
          })}
        </div>
        {editMode && (
          <div className="pt-6 flex justify-center">
            <InlineAddButton
              label="Add Card"
              onClick={() =>
                patch({
                  items: [
                    ...section.items,
                    { id: uid("card"), image: "", title: "New card", text: "Describe this card.", href: "" },
                  ],
                })
              }
            />
          </div>
        )}
      </div>
    );
  }

  if (section.type === "video") {
    const parsed = parseVideoSource(section.videoUrl);
    body = (
      <div className="container mx-auto px-4">
        {header()}
        <div className="relative max-w-4xl mx-auto rounded-2xl overflow-hidden border border-border bg-black aspect-video">
          {parsed?.kind === "video" ? (
            <video
              src={parsed.src}
              controls
              playsInline
              preload="metadata"
              className="w-full h-full object-contain"
            />
          ) : parsed ? (
            <iframe
              src={parsed.src}
              title={section.title}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-sm text-muted-foreground">
              {editMode ? "Add a video with the Video button" : ""}
            </div>
          )}
          {editMode && (
            <InlinePopoverEditor title="Change Video" triggerLabel="Video" className="absolute top-3 right-3 z-20">
              {(close) => (
                <div className="space-y-3">
                  <VideoField
                    label="Video"
                    value={section.videoUrl}
                    onChange={(videoUrl) => patch({ videoUrl })}
                  />
                  <Button type="button" size="sm" className="w-full" onClick={close}>
                    Done
                  </Button>
                </div>
              )}
            </InlinePopoverEditor>
          )}
        </div>
      </div>
    );
  }

  if (section.type === "banner") {
    body = (
      <div className="container mx-auto px-4">
        <div className="relative rounded-3xl overflow-hidden border border-primary/30 bg-card text-center px-6 py-[clamp(3rem,8dvh,6rem)]">
          {section.image && (
            <>
              <img
                src={section.image}
                alt=""
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-background/70" />
            </>
          )}
          <div className="relative z-10 max-w-2xl mx-auto">
            <p className="text-primary font-semibold tracking-wider uppercase text-sm mb-2">
              {text("eyebrow", "Edit Eyebrow")}
            </p>
            <h2 className="text-[clamp(1.85rem,3.6vw,3rem)] font-bold text-foreground mb-4">
              {text("title", "Edit Title")}
            </h2>
            <p className="text-muted-foreground text-lg mb-6 whitespace-pre-line">
              {text("body", "Edit Text", true)}
            </p>
            <div className="flex items-center justify-center">
              <SectionLink label={section.ctaLabel} href={section.ctaHref} />
              {ctaEditor}
            </div>
          </div>
          {editMode && imageEditor}
        </div>
      </div>
    );
  }

  return (
    <section
      id={section.id}
      className={cn(
        "scroll-mt-16 py-[clamp(3.5rem,8dvh,7rem)] relative z-20",
        section.background === "card" ? "bg-card" : "bg-background",
      )}
    >
      {body}
    </section>
  );
};
