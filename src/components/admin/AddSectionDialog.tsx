import { useState } from "react";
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
import { SECTION_TYPE_OPTIONS, useLayoutActions } from "@/lib/layoutActions";
import type { CustomSectionType } from "@/data/siteContent";
import { cn } from "@/lib/utils";

interface AddSectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Insert the new section after this section id (end of page if omitted). */
  afterId?: string | null;
}

export const AddSectionDialog = ({ open, onOpenChange, afterId }: AddSectionDialogProps) => {
  const { addCustom } = useLayoutActions();
  const [type, setType] = useState<CustomSectionType>("text");
  const [navLabel, setNavLabel] = useState("");

  const handleAdd = () => {
    const id = addCustom(type, { afterId, navLabel });
    setNavLabel("");
    onOpenChange(false);
    window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 250);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-lg z-[80] bg-card border-primary/40 text-foreground"
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
      >
        <DialogHeader>
          <DialogTitle className="text-primary">Add a new section</DialogTitle>
          <DialogDescription className="text-xs">
            Pick a layout. You can edit every part directly on the page afterwards.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-2">
          {SECTION_TYPE_OPTIONS.map((opt) => (
            <button
              key={opt.type}
              type="button"
              onClick={() => setType(opt.type)}
              className={cn(
                "text-left rounded-lg border px-3 py-2.5 transition-colors",
                type === opt.type
                  ? "border-primary bg-primary/10"
                  : "border-border hover:border-primary/50",
              )}
            >
              <span className="block text-sm font-semibold text-foreground">{opt.label}</span>
              <span className="block text-xs text-muted-foreground">{opt.description}</span>
            </button>
          ))}
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs">Menu link label (optional)</Label>
          <Input
            value={navLabel}
            onChange={(e) => setNavLabel(e.target.value)}
            placeholder="Leave empty to not add a menu link"
          />
        </div>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" size="sm" onClick={handleAdd}>
            Add section
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
