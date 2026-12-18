import { useState } from "react";
import { ArrowLeft, ArrowRight, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface InlinePopoverEditorProps {
  title: string;
  triggerLabel?: string;
  children: (close: () => void) => React.ReactNode;
  className?: string;
  align?: "start" | "center" | "end";
  contentClassName?: string;
}

export const InlinePopoverEditor = ({
  title,
  triggerLabel,
  children,
  className,
  contentClassName,
}: InlinePopoverEditorProps) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        data-inline-editor="true"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen(true);
        }}
        title={title}
        aria-label={title}
        className={cn(
          "inline-flex items-center gap-1 rounded-full bg-background/95 backdrop-blur-md border border-primary/80 text-primary hover:bg-primary hover:text-primary-foreground shadow-lg transition-colors text-xs font-semibold cursor-pointer",
          triggerLabel ? "px-2.5 py-1" : "w-7 h-7 justify-center",
          className,
        )}
      >
        <Pencil className="w-3 h-3 shrink-0" />
        {triggerLabel && <span>{triggerLabel}</span>}
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className={cn(
            "sm:max-w-lg max-h-[85vh] overflow-y-auto z-[60] bg-card border-primary/40 text-foreground shadow-2xl space-y-3",
            contentClassName,
          )}
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <DialogHeader>
            <DialogTitle className="text-base text-primary">{title}</DialogTitle>
            <DialogDescription className="text-xs">
              Edit details, upload files, or paste URLs. Changes update live.
            </DialogDescription>
          </DialogHeader>
          {children(() => setOpen(false))}
        </DialogContent>
      </Dialog>
    </>
  );
};

interface InlineItemControlsProps {
  index: number;
  total: number;
  onMovePrev?: () => void;
  onMoveNext?: () => void;
  onDelete: () => void;
  disableDelete?: boolean;
  editTitle?: string;
  renderEditContent?: (close: () => void) => React.ReactNode;
  className?: string;
}

export const InlineItemControls = ({
  index,
  total,
  onMovePrev,
  onMoveNext,
  onDelete,
  disableDelete = false,
  editTitle = "Edit item",
  renderEditContent,
  className,
}: InlineItemControlsProps) => (
  <div
    data-inline-editor="true"
    className={cn(
      "inline-flex items-center gap-1 rounded-full bg-background/90 backdrop-blur-md border border-border/80 px-1.5 py-1 shadow-lg",
      className,
    )}
    onClick={(e) => e.stopPropagation()}
  >
    {renderEditContent && (
      <InlinePopoverEditor
        title={editTitle}
        className="w-6 h-6 border-primary/60 shadow-none"
      >
        {renderEditContent}
      </InlinePopoverEditor>
    )}
    {onMovePrev && (
      <button
        type="button"
        disabled={index === 0}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onMovePrev();
        }}
        title="Move earlier"
        aria-label="Move earlier"
        className="w-6 h-6 inline-flex items-center justify-center rounded-full text-muted-foreground hover:text-foreground disabled:opacity-30 cursor-pointer"
      >
        <ArrowLeft className="w-3 h-3" />
      </button>
    )}
    {onMoveNext && (
      <button
        type="button"
        disabled={index >= total - 1}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onMoveNext();
        }}
        title="Move later"
        aria-label="Move later"
        className="w-6 h-6 inline-flex items-center justify-center rounded-full text-muted-foreground hover:text-foreground disabled:opacity-30 cursor-pointer"
      >
        <ArrowRight className="w-3 h-3" />
      </button>
    )}
    <button
      type="button"
      disabled={disableDelete}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onDelete();
      }}
      title="Delete"
      aria-label="Delete"
      className="w-6 h-6 inline-flex items-center justify-center rounded-full text-destructive hover:bg-destructive/15 disabled:opacity-30 cursor-pointer"
    >
      <Trash2 className="w-3 h-3" />
    </button>
  </div>
);

interface InlineAddButtonProps {
  label: string;
  onClick: () => void;
  className?: string;
}

export const InlineAddButton = ({ label, onClick, className }: InlineAddButtonProps) => (
  <Button
    type="button"
    variant="outline"
    size="sm"
    data-inline-editor="true"
    onClick={(e) => {
      e.preventDefault();
      e.stopPropagation();
      onClick();
    }}
    className={cn(
      "border-dashed border-primary/70 text-primary hover:bg-primary hover:text-primary-foreground h-8 text-xs font-semibold",
      className,
    )}
  >
    <Plus className="w-3.5 h-3.5 mr-1" />
    {label}
  </Button>
);
