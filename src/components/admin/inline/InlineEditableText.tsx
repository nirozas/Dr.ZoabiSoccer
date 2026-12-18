import { useEffect, useState } from "react";
import { Check, Pencil } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { cn } from "@/lib/utils";

interface InlineEditableTextProps {
  value: string;
  onSave: (next: string) => void;
  multiline?: boolean;
  label?: string;
  hrefValue?: string;
  onSaveHref?: (nextHref: string) => void;
  className?: string;
  asBlock?: boolean;
  children?: React.ReactNode;
}

export const InlineEditableText = ({
  value,
  onSave,
  multiline = false,
  label = "Edit text",
  hrefValue,
  onSaveHref,
  className,
  asBlock = false,
  children,
}: InlineEditableTextProps) => {
  const { editMode } = useAdminAuth();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  const [draftHref, setDraftHref] = useState(hrefValue ?? "");

  useEffect(() => {
    if (open) {
      setDraft(value);
      setDraftHref(hrefValue ?? "");
    }
  }, [open, value, hrefValue]);

  if (!editMode) {
    return <>{children ?? value}</>;
  }

  const handleSave = () => {
    onSave(draft);
    if (onSaveHref) {
      onSaveHref(draftHref);
    }
    setOpen(false);
  };

  const WrapperTag = asBlock ? "div" : "span";

  return (
    <WrapperTag
      data-inline-editor="true"
      className={cn(
        "group/inline-text relative rounded-md transition-all hover:ring-1 hover:ring-primary/50",
        asBlock ? "block" : "inline-flex items-center gap-1.5 flex-wrap",
        className,
      )}
    >
      <span>{children ?? value}</span>

      <button
        type="button"
        data-inline-editor="true"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen(true);
        }}
        title={label}
        aria-label={label}
        className={cn(
          "inline-flex items-center justify-center rounded-full bg-background/95 border border-primary/80 text-primary hover:bg-primary hover:text-primary-foreground shadow-md transition-colors shrink-0 cursor-pointer",
          asBlock
            ? "absolute -top-2.5 -right-2.5 w-6 h-6 z-30"
            : "w-5 h-5 align-middle",
        )}
      >
        <Pencil className="w-3 h-3" />
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className="sm:max-w-md z-[60] bg-card border-primary/40 text-foreground shadow-2xl"
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <DialogHeader>
            <DialogTitle className="text-base text-primary">{label}</DialogTitle>
            <DialogDescription className="text-xs">
              Edit content below and click Apply to update live.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSave();
            }}
            className="space-y-4"
          >
            {multiline ? (
              <Textarea
                rows={5}
                value={draft}
                autoFocus
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                    e.preventDefault();
                    handleSave();
                  }
                }}
                className="text-sm bg-background"
              />
            ) : (
              <Input
                value={draft}
                autoFocus
                onChange={(e) => setDraft(e.target.value)}
                className="text-sm bg-background"
              />
            )}

            {onSaveHref && (
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">
                  Link / Target (#section or URL)
                </Label>
                <Input
                  value={draftHref}
                  onChange={(e) => setDraftHref(e.target.value)}
                  placeholder="#contact or https://..."
                  className="text-xs bg-background"
                />
              </div>
            )}

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm">
                <Check className="w-3.5 h-3.5 mr-1.5" />
                Apply
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </WrapperTag>
  );
};
