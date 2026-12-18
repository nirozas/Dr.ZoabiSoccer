import { Suspense, lazy, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Film,
  Image as ImageIcon,
  Maximize2,
  MessageSquareQuote,
  Plus,
  Quote,
} from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { useSiteContent } from "@/context/SiteContentContext";
import {
  type AnalysisCardItem,
  type AnalysisCardType,
} from "@/data/siteContent";
import { getFeatureIcon } from "@/lib/iconRegistry";
import { parseVideoSource } from "@/lib/imageUpload";
import { InlineEditableText } from "@/components/admin/inline/InlineEditableText";
import { InlineItemControls } from "@/components/admin/inline/InlineItemControls";
import {
  ImageField,
  VideoField,
  moveItem,
  uid,
} from "@/components/admin/editors/FieldHelpers";

const LiveAdminBar = lazy(() =>
  import("@/components/admin/LiveAdminBar").then((m) => ({
    default: m.LiveAdminBar,
  })),
);

const CARD_TYPE_META: Record<
  AnalysisCardType,
  { label: string; icon: typeof ImageIcon }
> = {
  image: { label: "Image / GIF", icon: ImageIcon },
  video: { label: "Video", icon: Film },
  statement: { label: "Statement", icon: MessageSquareQuote },
};

function CardMediaPreview({
  card,
  expanded = false,
  onExpand,
}: {
  card: AnalysisCardItem;
  expanded?: boolean;
  onExpand?: () => void;
}) {
  const { isAuthenticated } = useAdminAuth();

  if (card.type === "statement") {
    return (
      <div
        className={`rounded-xl border-l-4 border-primary bg-primary/10 p-5 ${
          expanded ? "text-lg md:text-xl" : "text-sm md:text-base"
        }`}
      >
        <Quote className="w-6 h-6 text-primary/60 mb-2" />
        <p className="font-semibold text-foreground leading-relaxed whitespace-pre-line">
          {card.statement || "Add tactical statement..."}
        </p>
      </div>
    );
  }

  if (card.type === "video") {
    const parsed = parseVideoSource(card.mediaUrl);
    if (!parsed) {
      return (
        <div className="aspect-video rounded-xl bg-muted/50 border border-dashed border-border flex items-center justify-center text-xs text-muted-foreground p-4 text-center">
          No video added yet — click Edit in Admin Mode to upload a clip or paste a URL
        </div>
      );
    }

    if (parsed.kind === "youtube" || parsed.kind === "vimeo") {
      return (
        <div className="aspect-video rounded-xl overflow-hidden bg-black border border-border">
          <iframe
            src={parsed.src}
            title={card.title}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      );
    }

    return (
      <div className="aspect-video rounded-xl overflow-hidden bg-black border border-border">
        <video
          src={parsed.src}
          controls
          playsInline
          preload="metadata"
          controlsList={!isAuthenticated ? "nodownload" : undefined}
          disablePictureInPicture={!isAuthenticated}
          onContextMenu={!isAuthenticated ? (e) => e.preventDefault() : undefined}
          className="w-full h-full object-contain"
        />
      </div>
    );
  }

  // Image or GIF
  if (!card.mediaUrl) {
    return (
      <div className="aspect-video rounded-xl bg-muted/50 border border-dashed border-border flex items-center justify-center text-xs text-muted-foreground p-4 text-center">
        No image or GIF added yet — click Edit in Admin Mode to upload or paste a URL
      </div>
    );
  }

  return (
    <div className="relative aspect-video rounded-xl overflow-hidden bg-black/40 border border-border group/img">
      <img
        src={card.mediaUrl}
        alt={card.title}
        loading="lazy"
        decoding="async"
        draggable={isAuthenticated ? undefined : false}
        className={`w-full h-full ${
          expanded ? "object-contain max-h-[65vh]" : "object-cover"
        }`}
      />
      {!expanded && onExpand && (
        <button
          type="button"
          onClick={onExpand}
          aria-label="Expand media"
          className="absolute bottom-2 right-2 p-2 rounded-full bg-background/85 border border-border text-foreground opacity-0 group-hover/img:opacity-100 transition-opacity hover:border-primary"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

export default function AnalysisLibrary() {
  const { featureId } = useParams<{ featureId: string }>();
  const { content, updateSection } = useSiteContent();
  const { isAuthenticated, editMode } = useAdminAuth();

  const [filter, setFilter] = useState<"all" | AnalysisCardType>("all");
  const [expandedCard, setExpandedCard] = useState<AnalysisCardItem | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [featureId]);

  const analysis = content.analysis;
  const featureIndex = analysis.features.findIndex((f) => f.id === featureId);
  const feature = featureIndex >= 0 ? analysis.features[featureIndex] : null;
  const cards = useMemo(() => feature?.cards ?? [], [feature]);

  const filteredCards = useMemo(() => {
    if (filter === "all") return cards;
    return cards.filter((c) => c.type === filter);
  }, [cards, filter]);

  const counts = useMemo(
    () => ({
      all: cards.length,
      image: cards.filter((c) => c.type === "image").length,
      video: cards.filter((c) => c.type === "video").length,
      statement: cards.filter((c) => c.type === "statement").length,
    }),
    [cards],
  );

  const updateCards = (nextCards: AnalysisCardItem[]) => {
    if (featureIndex < 0) return;
    updateSection("analysis", {
      ...analysis,
      features: analysis.features.map((f, idx) =>
        idx === featureIndex ? { ...f, cards: nextCards } : f,
      ),
    });
  };

  const addCard = (type: AnalysisCardType) => {
    const newCard: AnalysisCardItem = {
      id: uid("card"),
      type,
      title:
        type === "image"
          ? "New Diagram / GIF"
          : type === "video"
            ? "New Video Breakdown"
            : "New Tactical Statement",
      mediaUrl: type === "video" ? "" : type === "image" ? "" : undefined,
      statement:
        type === "statement"
          ? "Write your key tactical statement or coaching cue..."
          : undefined,
      tag: "Tactics",
      notes: "Add detailed coaching notes here...",
    };
    updateCards([...cards, newCard]);
    setFilter("all");
  };

  const updateSingleCard = (cardId: string, patch: Partial<AnalysisCardItem>) => {
    updateCards(
      cards.map((c) => (c.id === cardId ? { ...c, ...patch } : c)),
    );
  };

  if (!feature) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center px-4 pt-24 pb-16">
          <div className="text-center space-y-4">
            <h1 className="text-3xl font-bold text-foreground">
              Analysis Library Not Found
            </h1>
            <p className="text-muted-foreground">
              This analysis category may have been removed or renamed.
            </p>
            <Button asChild>
              <Link to="/#analysis">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Analysis Board
              </Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const FeatureIcon = getFeatureIcon(feature.icon);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1 pt-24 md:pt-28 pb-28">
        <div className="container mx-auto px-4 space-y-8">
          {/* Top Navigation & Category Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
              to="/#analysis"
              className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Analysis Board
            </Link>

            <div className="flex flex-wrap items-center gap-2">
              {analysis.features.map((item) => (
                <Link
                  key={item.id}
                  to={`/analysis/${item.id}`}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                    item.id === feature.id
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-card text-muted-foreground border-border hover:border-primary/60 hover:text-foreground"
                  }`}
                >
                  {item.title}
                </Link>
              ))}
            </div>
          </div>

          {/* Section Title & Description */}
          <div className="rounded-2xl bg-card border border-border p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                <FeatureIcon className="w-6 h-6 text-primary" />
              </div>
              <div className="space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                  {analysis.title} Library
                </p>
                <h1 className="text-[clamp(1.5rem,3.2vw,2.5rem)] font-bold text-foreground">
                  <InlineEditableText
                    value={feature.title}
                    label="Edit Library Title"
                    onSave={(nextTitle) =>
                      updateSection("analysis", {
                        ...analysis,
                        features: analysis.features.map((f, idx) =>
                          idx === featureIndex ? { ...f, title: nextTitle } : f,
                        ),
                      })
                    }
                  />
                </h1>
                <p className="text-muted-foreground max-w-2xl">
                  <InlineEditableText
                    value={feature.description}
                    multiline
                    label="Edit Library Description"
                    onSave={(nextDesc) =>
                      updateSection("analysis", {
                        ...analysis,
                        features: analysis.features.map((f, idx) =>
                          idx === featureIndex
                            ? { ...f, description: nextDesc }
                            : f,
                        ),
                      })
                    }
                  />
                </p>
              </div>
            </div>

            {editMode && (
              <div className="flex flex-wrap gap-2 shrink-0">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="border-primary/60 text-primary hover:bg-primary hover:text-primary-foreground"
                  onClick={() => addCard("image")}
                >
                  <Plus className="w-3.5 h-3.5 mr-1.5" />
                  Image / GIF
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="border-primary/60 text-primary hover:bg-primary hover:text-primary-foreground"
                  onClick={() => addCard("video")}
                >
                  <Plus className="w-3.5 h-3.5 mr-1.5" />
                  Video
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="border-primary/60 text-primary hover:bg-primary hover:text-primary-foreground"
                  onClick={() => addCard("statement")}
                >
                  <Plus className="w-3.5 h-3.5 mr-1.5" />
                  Statement
                </Button>
              </div>
            )}
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { key: "all", label: `All (${counts.all})` },
                { key: "image", label: `Images & GIFs (${counts.image})` },
                { key: "video", label: `Videos (${counts.video})` },
                { key: "statement", label: `Statements (${counts.statement})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  filter === tab.key
                    ? "bg-primary/15 text-primary border-primary"
                    : "bg-card text-muted-foreground border-border hover:text-foreground"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Card Library Grid */}
          {filteredCards.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card/40 p-12 text-center space-y-3">
              <p className="text-foreground font-medium">
                No cards in this view yet.
              </p>
              <p className="text-sm text-muted-foreground">
                {editMode
                  ? "Use the + Image / GIF, + Video, or + Statement buttons above to add your first card."
                  : "Sign in as Admin to add images, GIFs, videos, or tactical statements with notes."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-[clamp(1rem,2vw,1.5rem)]">
              {filteredCards.map((card) => {
                const actualIndex = cards.findIndex((c) => c.id === card.id);
                const meta = CARD_TYPE_META[card.type];
                const TypeIcon = meta.icon;

                return (
                  <article
                    key={card.id}
                    className="relative rounded-2xl bg-card border border-border hover:border-primary/50 transition-colors p-5 flex flex-col gap-4"
                  >
                    {editMode && actualIndex >= 0 && (
                      <InlineItemControls
                        index={actualIndex}
                        total={cards.length}
                        className="absolute top-3 right-3 z-20"
                        editTitle="Edit Analysis Card"
                        onMovePrev={() =>
                          updateCards(moveItem(cards, actualIndex, -1))
                        }
                        onMoveNext={() =>
                          updateCards(moveItem(cards, actualIndex, 1))
                        }
                        onDelete={() =>
                          updateCards(cards.filter((c) => c.id !== card.id))
                        }
                        renderEditContent={(close) => (
                          <div className="space-y-3">
                            <div className="space-y-1">
                              <Label className="text-xs">Card Type</Label>
                              <Select
                                value={card.type}
                                onValueChange={(nextType) =>
                                  updateSingleCard(card.id, {
                                    type: nextType as AnalysisCardType,
                                  })
                                }
                              >
                                <SelectTrigger className="h-8 text-xs">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="z-[70]">
                                  <SelectItem value="image">
                                    Image / GIF + Notes
                                  </SelectItem>
                                  <SelectItem value="video">
                                    Video + Notes
                                  </SelectItem>
                                  <SelectItem value="statement">
                                    Statement + Notes
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                              <div className="space-y-1">
                                <Label className="text-xs">Card Title</Label>
                                <Input
                                  value={card.title}
                                  onChange={(e) =>
                                    updateSingleCard(card.id, {
                                      title: e.target.value,
                                    })
                                  }
                                />
                              </div>
                              <div className="space-y-1">
                                <Label className="text-xs">Tag / Label</Label>
                                <Input
                                  value={card.tag || ""}
                                  placeholder="e.g. Pressing"
                                  onChange={(e) =>
                                    updateSingleCard(card.id, {
                                      tag: e.target.value,
                                    })
                                  }
                                />
                              </div>
                            </div>

                            {card.type === "image" && (
                              <ImageField
                                label="Image or Animated GIF"
                                value={card.mediaUrl || ""}
                                maxDimension={1400}
                                helperText="GIFs keep animation"
                                onChange={(mediaUrl) =>
                                  updateSingleCard(card.id, { mediaUrl })
                                }
                              />
                            )}

                            {card.type === "video" && (
                              <VideoField
                                label="Video File or YouTube / Vimeo URL"
                                value={card.mediaUrl || ""}
                                onChange={(mediaUrl) =>
                                  updateSingleCard(card.id, { mediaUrl })
                                }
                              />
                            )}

                            {card.type === "statement" && (
                              <div className="space-y-1">
                                <Label className="text-xs">
                                  Statement / Tactical Cue
                                </Label>
                                <Textarea
                                  rows={3}
                                  value={card.statement || ""}
                                  onChange={(e) =>
                                    updateSingleCard(card.id, {
                                      statement: e.target.value,
                                    })
                                  }
                                />
                              </div>
                            )}

                            <div className="space-y-1">
                              <Label className="text-xs">Coach Notes</Label>
                              <Textarea
                                rows={3}
                                value={card.notes}
                                onChange={(e) =>
                                  updateSingleCard(card.id, {
                                    notes: e.target.value,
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

                    {/* Card Badges */}
                    <div className="flex items-center justify-between gap-2 pr-16">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary bg-primary/15 px-2.5 py-0.5 rounded-full">
                          <TypeIcon className="w-3 h-3" />
                          {meta.label}
                        </span>
                        {(card.tag || editMode) && (
                          <span className="text-[11px] font-medium text-muted-foreground bg-muted/60 px-2 py-0.5 rounded-full">
                            <InlineEditableText
                              value={card.tag || "Add tag"}
                              label="Edit Card Tag"
                              onSave={(tag) =>
                                updateSingleCard(card.id, { tag })
                              }
                            />
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Card Title */}
                    <h2 className="text-lg font-bold text-foreground">
                      <InlineEditableText
                        value={card.title}
                        label="Edit Card Title"
                        onSave={(title) => updateSingleCard(card.id, { title })}
                      />
                    </h2>

                    {/* Media or Statement */}
                    <CardMediaPreview
                      card={card}
                      onExpand={() => setExpandedCard(card)}
                    />

                    {/* Statement inline edit when in statement mode */}
                    {card.type === "statement" && editMode && (
                      <div className="text-xs text-muted-foreground">
                        <InlineEditableText
                          value={card.statement || ""}
                          multiline
                          label="Edit Statement Text"
                          onSave={(statement) =>
                            updateSingleCard(card.id, { statement })
                          }
                        >
                          <span className="text-primary underline cursor-pointer">
                            Edit statement text
                          </span>
                        </InlineEditableText>
                      </div>
                    )}

                    {/* Notes */}
                    <div className="flex-1 pt-2 border-t border-border/70 space-y-1">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Notes
                      </p>
                      <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                        <InlineEditableText
                          value={card.notes}
                          multiline
                          label="Edit Card Notes"
                          onSave={(notes) =>
                            updateSingleCard(card.id, { notes })
                          }
                        />
                      </p>
                    </div>

                    {/* Expand Link */}
                    <div className="pt-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => setExpandedCard(card)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                      >
                        <Maximize2 className="w-3 h-3" />
                        View Full Card
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <Footer />

      {/* Full Card Lightbox */}
      <Dialog
        open={expandedCard !== null}
        onOpenChange={(open) => {
          if (!open) setExpandedCard(null);
        }}
      >
        <DialogContent className="max-w-3xl bg-card border-border text-foreground max-h-[90vh] overflow-y-auto">
          {expandedCard && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-semibold text-primary bg-primary/15 px-2.5 py-0.5 rounded-full">
                    {CARD_TYPE_META[expandedCard.type].label}
                  </span>
                  {expandedCard.tag && (
                    <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                      {expandedCard.tag}
                    </span>
                  )}
                </div>
                <DialogTitle className="text-xl font-bold">
                  {expandedCard.title}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <CardMediaPreview card={expandedCard} expanded />
                <div className="space-y-1.5 pt-2 border-t border-border">
                  <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                    Coach Notes
                  </p>
                  <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                    {expandedCard.notes}
                  </p>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {isAuthenticated && (
        <Suspense fallback={null}>
          <LiveAdminBar />
        </Suspense>
      )}
    </div>
  );
}
