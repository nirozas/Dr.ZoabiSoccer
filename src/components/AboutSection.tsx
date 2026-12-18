import { useMemo } from "react";
import { InteractiveCard } from "@/components/ui/InteractiveCard";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import AutoScroll from "embla-carousel-auto-scroll";
import { ImageMagnifier } from "@/components/ui/image-magnifier";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSiteContent } from "@/context/SiteContentContext";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { getFeatureIcon } from "@/lib/iconRegistry";
import { InlineEditableText } from "@/components/admin/inline/InlineEditableText";
import {
  InlineAddButton,
  InlineItemControls,
  InlinePopoverEditor,
} from "@/components/admin/inline/InlineItemControls";
import {
  IconSelectField,
  ImageField,
  moveItem,
  uid,
} from "@/components/admin/editors/FieldHelpers";

export const AboutSection = () => {
  const { content, updateSection } = useSiteContent();
  const { editMode } = useAdminAuth();
  const { about, players } = content;

  const autoScrollPlugin = useMemo(
    () =>
      AutoScroll({
        speed: players.scrollSpeed || 1,
        stopOnInteraction: false,
        stopOnMouseEnter: true,
      }),
    [players.scrollSpeed],
  );

  return (
    <section
      id="about"
      className="scroll-mt-16 py-[clamp(3.5rem,8dvh,7.5rem)] bg-card relative z-20 overflow-hidden"
    >
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-[clamp(2rem,4vw,4rem)] items-center">
          {/* Image / Interactive Card */}
          <div className="relative animate-fade-in w-full flex justify-center lg:justify-end pb-6 lg:pb-0">
            <InteractiveCard />
          </div>

          {/* Content */}
          <div className="space-y-6 animate-fade-in">
            <div className="space-y-2">
              <p className="text-primary font-semibold tracking-wider uppercase text-sm">
                <InlineEditableText
                  value={about.eyebrow}
                  label="Edit Section Eyebrow"
                  onSave={(eyebrow) =>
                    updateSection("about", { ...about, eyebrow })
                  }
                />
              </p>
              <h2 className="text-[clamp(1.85rem,3.6vw,3rem)] font-bold text-foreground">
                <InlineEditableText
                  value={about.title}
                  label="Edit Coach Title"
                  onSave={(title) =>
                    updateSection("about", { ...about, title })
                  }
                />
              </h2>
            </div>

            <div className="space-y-4 text-muted-foreground text-lg leading-relaxed">
              {about.paragraphs.map((paragraph, index) => (
                <div key={index} className="relative flex items-start gap-2">
                  <div className="flex-1">
                    <InlineEditableText
                      value={paragraph}
                      multiline
                      label={`Edit Paragraph ${index + 1}`}
                      onSave={(nextText) =>
                        updateSection("about", {
                          ...about,
                          paragraphs: about.paragraphs.map((p, i) =>
                            i === index ? nextText : p,
                          ),
                        })
                      }
                    />
                  </div>
                  {editMode && (
                    <InlineItemControls
                      index={index}
                      total={about.paragraphs.length}
                      disableDelete={about.paragraphs.length <= 1}
                      onMovePrev={() =>
                        updateSection("about", {
                          ...about,
                          paragraphs: moveItem(about.paragraphs, index, -1),
                        })
                      }
                      onMoveNext={() =>
                        updateSection("about", {
                          ...about,
                          paragraphs: moveItem(about.paragraphs, index, 1),
                        })
                      }
                      onDelete={() =>
                        updateSection("about", {
                          ...about,
                          paragraphs: about.paragraphs.filter(
                            (_, i) => i !== index,
                          ),
                        })
                      }
                    />
                  )}
                </div>
              ))}
              {editMode && (
                <InlineAddButton
                  label="Add Paragraph"
                  onClick={() =>
                    updateSection("about", {
                      ...about,
                      paragraphs: [...about.paragraphs, "New bio paragraph..."],
                    })
                  }
                />
              )}
            </div>

            {/* Achievements */}
            <div className="space-y-3 pt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-[clamp(0.75rem,2vw,1rem)]">
                {about.achievements.map((item, idx) => {
                  const IconComponent = getFeatureIcon(item.icon);
                  return (
                    <div
                      key={item.id}
                      className="relative flex items-center gap-3 p-4 rounded-lg bg-background border border-border"
                    >
                      <IconComponent className="w-6 h-6 text-primary flex-shrink-0" />
                      <span className="text-sm font-medium text-foreground flex-1">
                        {item.label}
                      </span>
                      {editMode && (
                        <InlineItemControls
                          index={idx}
                          total={about.achievements.length}
                          className="absolute -top-3 -right-2 z-20 scale-90"
                          editTitle="Edit Achievement"
                          onMovePrev={() =>
                            updateSection("about", {
                              ...about,
                              achievements: moveItem(about.achievements, idx, -1),
                            })
                          }
                          onMoveNext={() =>
                            updateSection("about", {
                              ...about,
                              achievements: moveItem(about.achievements, idx, 1),
                            })
                          }
                          onDelete={() =>
                            updateSection("about", {
                              ...about,
                              achievements: about.achievements.filter(
                                (_, i) => i !== idx,
                              ),
                            })
                          }
                          renderEditContent={(close) => (
                            <div className="space-y-3">
                              <IconSelectField
                                value={item.icon}
                                onChange={(icon) =>
                                  updateSection("about", {
                                    ...about,
                                    achievements: about.achievements.map((a, i) =>
                                      i === idx ? { ...a, icon } : a,
                                    ),
                                  })
                                }
                              />
                              <div className="space-y-1">
                                <Label className="text-xs">Label</Label>
                                <Input
                                  value={item.label}
                                  onChange={(e) =>
                                    updateSection("about", {
                                      ...about,
                                      achievements: about.achievements.map(
                                        (a, i) =>
                                          i === idx
                                            ? { ...a, label: e.target.value }
                                            : a,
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
                    </div>
                  );
                })}
              </div>
              {editMode && (
                <InlineAddButton
                  label="Add Achievement"
                  onClick={() =>
                    updateSection("about", {
                      ...about,
                      achievements: [
                        ...about.achievements,
                        {
                          id: uid("ach"),
                          icon: "Award",
                          label: "New Achievement",
                        },
                      ],
                    })
                  }
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Players Carousel */}
      <div className="mt-20 animate-fade-in w-full">
        {editMode && (
          <div className="container mx-auto px-4 mb-4 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-primary">
              Players Showcase ({players.items.length}) — Auto-scroll paused while editing
            </span>
            <div className="flex items-center gap-2">
              <InlinePopoverEditor
                title="Carousel Settings"
                triggerLabel={`Speed: ${players.scrollSpeed}`}
              >
                {(close) => (
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <Label className="text-xs">Scroll Speed (0.5 - 3)</Label>
                      <Input
                        type="number"
                        min={0.2}
                        max={5}
                        step={0.2}
                        value={players.scrollSpeed}
                        onChange={(e) =>
                          updateSection("players", {
                            ...players,
                            scrollSpeed: parseFloat(e.target.value) || 1,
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
              <InlineAddButton
                label="Add Player"
                onClick={() =>
                  updateSection("players", {
                    ...players,
                    items: [
                      ...players.items,
                      {
                        id: uid("player"),
                        name: "New Player",
                        image: players.items[0]?.image || "",
                        alt: "Player photo",
                      },
                    ],
                  })
                }
              />
            </div>
          </div>
        )}

        {players.items.length > 0 && (
          <Carousel
            key={`players-${players.items.length}-${players.scrollSpeed}-${editMode ? "edit" : "live"}`}
            plugins={editMode ? [] : [autoScrollPlugin]}
            opts={{
              align: "start",
              loop: !editMode && players.items.length > 1,
              dragFree: true,
            }}
            className="w-full"
          >
            <CarouselContent className="-ml-0">
              {players.items.map((player, idx) => (
                <CarouselItem
                  key={player.id}
                  className="pl-0 basis-[68%] sm:basis-1/2 lg:basis-1/3 xl:basis-1/4"
                >
                  <div className="p-1">
                    <div className="relative flex flex-col items-center justify-center p-2">
                      {editMode && (
                        <InlineItemControls
                          index={idx}
                          total={players.items.length}
                          className="absolute top-3 right-3 z-30"
                          editTitle={`Edit ${player.name || "Player"}`}
                          onMovePrev={() =>
                            updateSection("players", {
                              ...players,
                              items: moveItem(players.items, idx, -1),
                            })
                          }
                          onMoveNext={() =>
                            updateSection("players", {
                              ...players,
                              items: moveItem(players.items, idx, 1),
                            })
                          }
                          onDelete={() =>
                            updateSection("players", {
                              ...players,
                              items: players.items.filter((_, i) => i !== idx),
                            })
                          }
                          renderEditContent={(close) => (
                            <div className="space-y-3">
                              <div className="space-y-1">
                                <Label className="text-xs">Player Name</Label>
                                <Input
                                  value={player.name}
                                  onChange={(e) =>
                                    updateSection("players", {
                                      ...players,
                                      items: players.items.map((p, i) =>
                                        i === idx
                                          ? { ...p, name: e.target.value }
                                          : p,
                                      ),
                                    })
                                  }
                                />
                              </div>
                              <div className="space-y-1">
                                <Label className="text-xs">Alt Text</Label>
                                <Input
                                  value={player.alt}
                                  onChange={(e) =>
                                    updateSection("players", {
                                      ...players,
                                      items: players.items.map((p, i) =>
                                        i === idx
                                          ? { ...p, alt: e.target.value }
                                          : p,
                                      ),
                                    })
                                  }
                                />
                              </div>
                              <ImageField
                                label="Player Photo"
                                value={player.image}
                                maxDimension={1000}
                                onChange={(image) =>
                                  updateSection("players", {
                                    ...players,
                                    items: players.items.map((p, i) =>
                                      i === idx ? { ...p, image } : p,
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
                      <ImageMagnifier
                        src={player.image}
                        alt={player.alt || player.name}
                        loading="lazy"
                        decoding="async"
                        className="w-auto h-[clamp(13.5rem,40dvh,25rem)]"
                        zoomLevel={2.5}
                      />
                      <p className="mt-2 text-sm font-medium text-muted-foreground">
                        <InlineEditableText
                          value={player.name}
                          label="Edit Player Name"
                          onSave={(name) =>
                            updateSection("players", {
                              ...players,
                              items: players.items.map((p, i) =>
                                i === idx ? { ...p, name } : p,
                              ),
                            })
                          }
                        />
                      </p>
                    </div>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="hidden" />
            <CarouselNext className="hidden" />
          </Carousel>
        )}
      </div>
    </section>
  );
};
