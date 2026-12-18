import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Copy, Film, Loader2, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import {
  deleteMedia,
  formatBytes,
  listMedia,
  processUploadedImage,
  processUploadedVideo,
  type MediaItem,
} from "@/lib/imageUpload";
import { cn } from "@/lib/utils";

interface MediaLibraryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** When provided, clicking a file picks it and closes the dialog. */
  onPick?: (url: string) => void;
  kind?: "image" | "video" | "all";
}

const isVideo = (item: MediaItem) => item.type.startsWith("video/");

export const MediaLibraryDialog = ({
  open,
  onOpenChange,
  onPick,
  kind = "all",
}: MediaLibraryDialogProps) => {
  const { toast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<MediaItem[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  const load = useCallback(
    async (next?: string | null) => {
      setLoading(true);
      try {
        const res = await listMedia(next);
        setItems((prev) => (next ? [...prev, ...res.items] : res.items));
        setCursor(res.cursor);
      } catch (err) {
        toast({
          title: "Could not load media",
          description: err instanceof Error ? err.message : "Unknown error",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    },
    [toast],
  );

  useEffect(() => {
    if (open) void load();
  }, [open, load]);

  const visible = items.filter((i) =>
    kind === "all" ? true : kind === "video" ? isVideo(i) : !isVideo(i),
  );

  const handleFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    let ok = 0;
    for (const file of Array.from(files)) {
      try {
        if (file.type.startsWith("video/")) await processUploadedVideo(file);
        else await processUploadedImage(file);
        ok++;
      } catch (err) {
        toast({
          title: `Upload failed: ${file.name}`,
          description: err instanceof Error ? err.message : "Unknown error",
          variant: "destructive",
        });
      }
    }
    setUploading(false);
    if (inputRef.current) inputRef.current.value = "";
    if (ok) {
      toast({ title: `${ok} file${ok > 1 ? "s" : ""} uploaded to Cloudflare R2` });
      await load();
    }
  };

  const handleDelete = async (item: MediaItem) => {
    if (!window.confirm("Delete this file permanently? Any place using it will show a broken image.")) {
      return;
    }
    try {
      await deleteMedia(item.key);
      setItems((prev) => prev.filter((i) => i.key !== item.key));
    } catch (err) {
      toast({
        title: "Delete failed",
        description: err instanceof Error ? err.message : "Unknown error",
        variant: "destructive",
      });
    }
  };

  const copyUrl = async (item: MediaItem) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${item.url}`);
      setCopied(item.key);
      window.setTimeout(() => setCopied(null), 1500);
    } catch {
      toast({ title: "Copy failed", variant: "destructive" });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-3xl max-h-[88vh] overflow-y-auto z-[80] bg-card border-primary/40 text-foreground"
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
      >
        <DialogHeader>
          <DialogTitle className="text-primary">Media Library</DialogTitle>
          <DialogDescription className="text-xs">
            {onPick
              ? "Click a file to use it. Files are stored in your Cloudflare R2 bucket."
              : "Everything you upload is stored in your Cloudflare R2 bucket."}
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center justify-between gap-2">
          <input
            ref={inputRef}
            type="file"
            multiple
            accept="image/*,video/mp4,video/webm,video/quicktime"
            className="hidden"
            onChange={(e) => void handleFiles(e.target.files)}
          />
          <Button
            type="button"
            size="sm"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
          >
            {uploading ? (
              <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
            ) : (
              <Upload className="w-3.5 h-3.5 mr-1.5" />
            )}
            {uploading ? "Uploading..." : "Upload files"}
          </Button>
          <span className="text-[11px] text-muted-foreground">{visible.length} files</span>
        </div>

        {loading && items.length === 0 ? (
          <div className="py-12 flex justify-center">
            <Loader2 className="w-5 h-5 animate-spin text-primary" />
          </div>
        ) : visible.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            No files yet. Upload your first image or video.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {visible.map((item) => (
              <div
                key={item.key}
                className="group relative rounded-lg border border-border bg-background overflow-hidden"
              >
                <button
                  type="button"
                  className={cn(
                    "block w-full aspect-square bg-muted/40",
                    onPick ? "cursor-pointer hover:ring-2 hover:ring-primary" : "cursor-default",
                  )}
                  onClick={() => {
                    if (onPick) {
                      onPick(item.url);
                      onOpenChange(false);
                    }
                  }}
                  title={onPick ? "Use this file" : item.key}
                >
                  {isVideo(item) ? (
                    <span className="w-full h-full flex items-center justify-center">
                      <Film className="w-8 h-8 text-muted-foreground" />
                    </span>
                  ) : (
                    <img
                      src={item.url}
                      alt={item.key}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  )}
                </button>
                <div className="flex items-center justify-between gap-1 px-1.5 py-1">
                  <span className="text-[10px] text-muted-foreground truncate">
                    {formatBytes(item.size)}
                  </span>
                  <div className="flex items-center">
                    <button
                      type="button"
                      className="w-6 h-6 inline-flex items-center justify-center text-muted-foreground hover:text-primary"
                      title="Copy URL"
                      onClick={() => void copyUrl(item)}
                    >
                      {copied === item.key ? (
                        <Check className="w-3 h-3" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                    <button
                      type="button"
                      className="w-6 h-6 inline-flex items-center justify-center text-destructive/80 hover:text-destructive"
                      title="Delete"
                      onClick={() => void handleDelete(item)}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {cursor && (
          <div className="flex justify-center">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={loading}
              onClick={() => void load(cursor)}
            >
              Load more
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
