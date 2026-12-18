import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  CloudUpload,
  Download,
  Eye,
  EyeOff,
  History,
  ImageIcon,
  Layers,
  Loader2,
  LogOut,
  Pencil,
  Plus,
  RotateCcw,
  Settings,
  Trash2,
  Undo2,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { AddSectionDialog } from "@/components/admin/AddSectionDialog";
import { MediaLibraryDialog } from "@/components/admin/MediaLibraryDialog";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { useSiteContent } from "@/context/SiteContentContext";
import { mergeWithDefaults } from "@/data/siteContent";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { downloadJsonBackup } from "@/lib/backup";
import { useLayoutActions } from "@/lib/layoutActions";
import { cn } from "@/lib/utils";

interface HistoryItem {
  key: string;
  size: number;
  savedAt: string;
}

const smallIcon =
  "w-7 h-7 inline-flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted disabled:opacity-30";

export const LiveAdminBar = () => {
  const { username, editMode, setEditMode, logout } = useAdminAuth();
  const {
    content,
    isDirty,
    isSaving,
    lastSavedAt,
    updateSection,
    replaceContent,
    save,
    discard,
    exportJson,
    importJson,
    resetAll,
  } = useSiteContent();
  const { layout, labelFor, isBuiltin, moveSection, toggleHidden, deleteCustom } =
    useLayoutActions();
  const { toast } = useToast();

  const [sectionsOpen, setSectionsOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const importRef = useRef<HTMLInputElement>(null);

  // Ctrl/Cmd+S saves
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (isDirty && !isSaving) void save();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isDirty, isSaving, save]);

  const loadHistory = useCallback(async () => {
    setHistoryLoading(true);
    try {
      const res = await api<{ items: HistoryItem[] }>("/api/history");
      setHistory(res.items);
    } catch (err) {
      toast({
        title: "Could not load history",
        description: err instanceof Error ? err.message : "Unknown error",
        variant: "destructive",
      });
    } finally {
      setHistoryLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    if (settingsOpen) void loadHistory();
  }, [settingsOpen, loadHistory]);

  const restoreVersion = async (item: HistoryItem) => {
    if (
      !window.confirm(
        `Restore the version saved ${new Date(item.savedAt).toLocaleString()}? The current live version is kept in history.`,
      )
    ) {
      return;
    }
    try {
      const res = await api<{ ok: boolean; content: unknown }>("/api/history/restore", {
        json: { key: item.key },
      });
      replaceContent(mergeWithDefaults(res.content), { markSaved: true });
      toast({ title: "Version restored and live" });
      void loadHistory();
    } catch (err) {
      toast({
        title: "Restore failed",
        description: err instanceof Error ? err.message : "Unknown error",
        variant: "destructive",
      });
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const result = importJson(await file.text());
      toast(
        result.ok
          ? { title: "Imported", description: "Review the page, then click Save to publish." }
          : { title: "Import failed", description: result.error, variant: "destructive" },
      );
    } finally {
      e.target.value = "";
    }
  };

  return (
    <>
      <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-1.25rem)] max-w-3xl rounded-2xl bg-card/95 backdrop-blur-md border border-primary/40 shadow-2xl px-3 py-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
            <Pencil className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Live</span> Admin
          </span>
          <div className="flex items-center gap-1.5">
            <Switch id="live-edit-toggle" checked={editMode} onCheckedChange={setEditMode} />
            <Label htmlFor="live-edit-toggle" className="text-[11px] sm:text-xs cursor-pointer">
              {editMode ? "Edit ON" : "Edit OFF"}
            </Label>
          </div>
          <span
            className={cn(
              "hidden md:inline text-[11px] font-medium",
              isDirty ? "text-amber-400" : "text-muted-foreground",
            )}
          >
            {isDirty ? "● Unsaved changes" : "✓ All changes live"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 text-xs px-2.5"
            onClick={() => setAddOpen(true)}
            title="Add a new section"
          >
            <Plus className="w-3.5 h-3.5 sm:mr-1" />
            <span className="hidden sm:inline">Section</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 text-xs px-2.5"
            onClick={() => setSectionsOpen(true)}
            title="Reorder, hide or delete sections"
          >
            <Layers className="w-3.5 h-3.5 sm:mr-1" />
            <span className="hidden sm:inline">Layout</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 text-xs px-2.5"
            onClick={() => setMediaOpen(true)}
            title="Media library"
          >
            <ImageIcon className="w-3.5 h-3.5 sm:mr-1" />
            <span className="hidden sm:inline">Media</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 text-xs px-2.5"
            onClick={() => setSettingsOpen(true)}
            title="SEO, history, backup"
          >
            <Settings className="w-3.5 h-3.5 sm:mr-1" />
            <span className="hidden sm:inline">Settings</span>
          </Button>

          {isDirty && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 text-xs px-2 text-muted-foreground"
              disabled={isSaving}
              onClick={() => {
                if (window.confirm("Discard all unsaved changes?")) discard();
              }}
              title="Discard unsaved changes"
            >
              <Undo2 className="w-3.5 h-3.5 sm:mr-1" />
              <span className="hidden sm:inline">Discard</span>
            </Button>
          )}

          <Button
            type="button"
            size="sm"
            className="h-8 text-xs font-semibold px-3"
            disabled={!isDirty || isSaving}
            onClick={() => void save()}
            title="Save and publish (Ctrl+S)"
          >
            {isSaving ? (
              <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" />
            ) : (
              <CloudUpload className="w-3.5 h-3.5 mr-1" />
            )}
            {isSaving ? "Saving..." : "Save"}
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-8 text-xs px-2 text-muted-foreground hover:text-destructive"
            onClick={() => {
              if (isDirty && !window.confirm("You have unsaved changes. Log out anyway?")) return;
              void logout();
            }}
            title={`Sign out ${username}`}
          >
            <LogOut className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      <AddSectionDialog open={addOpen} onOpenChange={setAddOpen} afterId={null} />
      <MediaLibraryDialog open={mediaOpen} onOpenChange={setMediaOpen} />

      {/* Layout manager */}
      <Dialog open={sectionsOpen} onOpenChange={setSectionsOpen}>
        <DialogContent className="sm:max-w-md bg-card border-border text-foreground max-h-[85vh] overflow-y-auto z-[80]">
          <DialogHeader>
            <DialogTitle>Page layout</DialogTitle>
            <DialogDescription className="text-xs">
              Reorder sections, hide them from visitors, or delete custom sections.
            </DialogDescription>
          </DialogHeader>
          <ul className="space-y-1.5">
            {layout.order.map((id, i) => {
              const hidden = layout.hidden.includes(id);
              return (
                <li
                  key={id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background/60 px-2.5 py-1.5"
                >
                  <button
                    type="button"
                    className={cn(
                      "text-sm text-left truncate flex-1 hover:text-primary",
                      hidden && "text-muted-foreground line-through",
                    )}
                    onClick={() => {
                      setSectionsOpen(false);
                      window.setTimeout(
                        () =>
                          document.getElementById(id === "hero" ? "home" : id)?.scrollIntoView({
                            behavior: "smooth",
                          }),
                        200,
                      );
                    }}
                    title="Jump to section"
                  >
                    {labelFor(id)}
                    {!isBuiltin(id) && (
                      <span className="ml-2 text-[10px] uppercase text-primary">custom</span>
                    )}
                  </button>
                  <div className="flex items-center shrink-0">
                    <button
                      type="button"
                      className={smallIcon}
                      disabled={i === 0}
                      onClick={() => moveSection(id, -1)}
                      aria-label="Move up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      className={smallIcon}
                      disabled={i === layout.order.length - 1}
                      onClick={() => moveSection(id, 1)}
                      aria-label="Move down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      className={smallIcon}
                      onClick={() => toggleHidden(id)}
                      aria-label={hidden ? "Show" : "Hide"}
                      title={hidden ? "Show to visitors" : "Hide from visitors"}
                    >
                      {hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                    {!isBuiltin(id) && (
                      <button
                        type="button"
                        className={cn(smallIcon, "text-destructive hover:text-destructive")}
                        onClick={() => {
                          if (window.confirm("Delete this section?")) deleteCustom(id);
                        }}
                        aria-label="Delete section"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full border-dashed border-primary/60 text-primary"
            onClick={() => {
              setSectionsOpen(false);
              setAddOpen(true);
            }}
          >
            <Plus className="w-3.5 h-3.5 mr-1.5" />
            Add new section
          </Button>
        </DialogContent>
      </Dialog>

      {/* Settings */}
      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent className="sm:max-w-lg bg-card border-border text-foreground max-h-[85vh] overflow-y-auto z-[80]">
          <DialogHeader>
            <DialogTitle>Settings</DialogTitle>
            <DialogDescription>
              Signed in as {username || "admin"}. Everything is stored in your Cloudflare R2 bucket.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            <div className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-primary">
                Site Metadata (SEO)
              </h4>
              <div className="space-y-1.5">
                <Label className="text-xs">Browser Tab Title</Label>
                <Input
                  value={content.seo.title}
                  onChange={(e) => updateSection("seo", { ...content.seo, title: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Meta Description</Label>
                <Textarea
                  rows={2}
                  value={content.seo.description}
                  onChange={(e) =>
                    updateSection("seo", { ...content.seo, description: e.target.value })
                  }
                />
              </div>
              <p className="text-[11px] text-muted-foreground">
                Remember to click Save to publish changes.
              </p>
            </div>

            <div className="space-y-3 pt-4 border-t border-border">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-primary flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5" /> Version history
                </h4>
                {lastSavedAt && (
                  <span className="text-[11px] text-muted-foreground">
                    Live since {new Date(lastSavedAt).toLocaleString()}
                  </span>
                )}
              </div>
              {historyLoading ? (
                <Loader2 className="w-4 h-4 animate-spin text-primary" />
              ) : history.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  Previous versions appear here after your next save (last 25 are kept).
                </p>
              ) : (
                <ul className="max-h-40 overflow-y-auto space-y-1">
                  {history.map((item) => (
                    <li
                      key={item.key}
                      className="flex items-center justify-between rounded-md border border-border px-2.5 py-1 text-xs"
                    >
                      <span>{new Date(item.savedAt).toLocaleString()}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-6 text-[11px]"
                        onClick={() => void restoreVersion(item)}
                      >
                        Restore
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="space-y-3 pt-4 border-t border-border">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-primary">
                Backup
              </h4>
              <input
                ref={importRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={handleImportFile}
              />
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => downloadJsonBackup(exportJson(), "dr-zoabi-site-content.json")}
                >
                  <Download className="w-3.5 h-3.5 mr-1.5" />
                  Download JSON
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => importRef.current?.click()}
                >
                  <Upload className="w-3.5 h-3.5 mr-1.5" />
                  Import JSON
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    if (window.confirm("Reset the whole page to the original default content? (Not saved until you click Save.)")) {
                      resetAll();
                      toast({ title: "Reset to defaults (unsaved)" });
                    }
                  }}
                >
                  <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                  Reset to defaults
                </Button>
              </div>
            </div>

            <p className="text-[11px] text-muted-foreground pt-2 border-t border-border">
              The admin password is a Cloudflare secret. Change it with{" "}
              <code>npx wrangler secret put ADMIN_PASSWORD</code>.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
