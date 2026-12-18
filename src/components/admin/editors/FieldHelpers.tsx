import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, Film, FolderOpen, ImagePlus, Trash2, Upload, X } from "lucide-react";
import { MediaLibraryDialog } from "@/components/admin/MediaLibraryDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import {
  formatBytes,
  parseVideoSource,
  processUploadedImage,
  processUploadedVideo,
} from "@/lib/imageUpload";
import {
  FEATURE_ICON_OPTIONS,
  SOCIAL_ICON_OPTIONS,
  getFeatureIcon,
  getSocialIcon,
} from "@/lib/iconRegistry";

export function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function moveItem<T>(items: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (target < 0 || target >= items.length) return items;
  const copy = [...items];
  const [item] = copy.splice(index, 1);
  copy.splice(target, 0, item);
  return copy;
}

interface ItemListToolbarProps {
  index: number;
  total: number;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDelete: () => void;
  disableDelete?: boolean;
}

export const ItemListToolbar = ({
  index,
  total,
  onMoveUp,
  onMoveDown,
  onDelete,
  disableDelete = false,
}: ItemListToolbarProps) => (
  <div className="flex items-center gap-1">
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="h-7 w-7"
      disabled={index === 0}
      onClick={onMoveUp}
      title="Move up"
      aria-label="Move up"
    >
      <ArrowUp className="h-3.5 w-3.5" />
    </Button>
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="h-7 w-7"
      disabled={index >= total - 1}
      onClick={onMoveDown}
      title="Move down"
      aria-label="Move down"
    >
      <ArrowDown className="h-3.5 w-3.5" />
    </Button>
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="h-7 w-7 text-destructive hover:text-destructive"
      disabled={disableDelete}
      onClick={onDelete}
      title="Delete item"
      aria-label="Delete item"
    >
      <Trash2 className="h-3.5 w-3.5" />
    </Button>
  </div>
);

const DESTINATION_MESSAGE = {
  "cloudflare-r2": "Saved to Cloudflare R2",
} as const;

interface ImageFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  maxDimension?: number;
  helperText?: string;
}

export const ImageField = ({
  label,
  value,
  onChange,
  maxDimension = 1200,
  helperText,
}: ImageFieldProps) => {
  const { toast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsProcessing(true);
    try {
      const processed = await processUploadedImage(file, { maxDimension });
      onChange(processed.url);
      toast({
        title: "Image ready",
        description: `${DESTINATION_MESSAGE[processed.destination]} (${formatBytes(processed.byteSize)})`,
      });
    } catch (err) {
      toast({
        title: "Upload failed",
        description: err instanceof Error ? err.message : "Could not process image.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
      <div className="flex items-start gap-3">
        <div className="w-16 h-16 rounded-lg border border-border bg-muted/40 overflow-hidden flex items-center justify-center shrink-0">
          {value ? (
            <img
              src={value}
              alt={label}
              className="w-full h-full object-cover"
            />
          ) : (
            <ImagePlus className="w-5 h-5 text-muted-foreground" />
          )}
        </div>
        <div className="flex-1 space-y-2 min-w-0">
          <div className="flex items-center gap-1.5">
            <Input
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="https://... or pick from library"
              className="text-xs flex-1"
            />
            {value && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-9 w-8 shrink-0"
                title="Clear URL"
                onClick={() => onChange("")}
              >
                <X className="w-3.5 h-3.5" />
              </Button>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7 text-xs"
              disabled={isProcessing}
              onClick={() => inputRef.current?.click()}
            >
              <Upload className="w-3.5 h-3.5 mr-1.5" />
              {isProcessing ? "Uploading..." : "Upload Image / GIF"}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7 text-xs"
              onClick={() => setLibraryOpen(true)}
            >
              <FolderOpen className="w-3.5 h-3.5 mr-1.5" />
              Library
            </Button>
            {helperText && (
              <span className="text-[11px] text-muted-foreground">{helperText}</span>
            )}
          </div>
        </div>
      </div>
      <MediaLibraryDialog
        open={libraryOpen}
        onOpenChange={setLibraryOpen}
        kind="image"
        onPick={onChange}
      />
    </div>
  );
};

interface VideoFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

export const VideoField = ({ label, value, onChange }: VideoFieldProps) => {
  const { toast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const parsed = parseVideoSource(value);

  const handleVideoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsProcessing(true);
    try {
      const result = await processUploadedVideo(file);
      onChange(result.url);
      toast({
        title: "Video ready",
        description: `${DESTINATION_MESSAGE[result.destination]} (${formatBytes(result.byteSize)})`,
      });
    } catch (err) {
      toast({
        title: "Video upload failed",
        description: err instanceof Error ? err.message : "Could not process video.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
      <div className="flex items-center gap-1.5">
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="YouTube / Vimeo URL, or upload / pick a file"
          className="text-xs flex-1"
        />
        {value && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-9 w-8 shrink-0"
            title="Clear URL"
            onClick={() => onChange("")}
          >
            <X className="w-3.5 h-3.5" />
          </Button>
        )}
      </div>

      {parsed?.kind === "video" && (
        <video
          src={parsed.src}
          controls
          playsInline
          preload="metadata"
          className="w-full max-h-36 rounded-lg bg-black border border-border object-contain"
        />
      )}

      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="video/mp4,video/webm,video/quicktime,video/*"
          className="hidden"
          onChange={handleVideoChange}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-7 text-xs"
          disabled={isProcessing}
          onClick={() => inputRef.current?.click()}
        >
          <Film className="w-3.5 h-3.5 mr-1.5" />
          {isProcessing ? "Uploading..." : "Upload Video"}
        </Button>
        <span className="text-[11px] text-muted-foreground">
          Paste URL or upload MP4/WebM (under 90 MB)
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-7 text-xs"
          onClick={() => setLibraryOpen(true)}
        >
          <FolderOpen className="w-3.5 h-3.5 mr-1.5" />
          Library
        </Button>
      </div>
      <MediaLibraryDialog
        open={libraryOpen}
        onOpenChange={setLibraryOpen}
        kind="video"
        onPick={onChange}
      />
    </div>
  );
};

interface IconSelectFieldProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  variant?: "feature" | "social";
}

export const IconSelectField = ({
  label = "Icon",
  value,
  onChange,
  variant = "feature",
}: IconSelectFieldProps) => {
  const options = variant === "social" ? SOCIAL_ICON_OPTIONS : FEATURE_ICON_OPTIONS;
  const resolveIcon = variant === "social" ? getSocialIcon : getFeatureIcon;

  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="h-9 text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="z-[70]">
          {options.map((iconName) => {
            const Icon = resolveIcon(iconName);
            return (
              <SelectItem key={iconName} value={iconName}>
                <span className="flex items-center gap-2">
                  <Icon className="w-3.5 h-3.5 text-primary" />
                  <span>{iconName}</span>
                </span>
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>
    </div>
  );
};
