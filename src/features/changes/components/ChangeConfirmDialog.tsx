import { Button } from "@shared/components/ui/Button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@shared/components/ui/Dialog";
import { Input } from "@shared/components/ui/Input";
import { useEffect, useState } from "react";

interface ChangeConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  action: "approve" | "reject";
  scope: "course" | "all";
  isPending?: boolean;
}

export function ChangeConfirmDialog({
  open,
  onOpenChange,
  onConfirm,
  action,
  scope,
  isPending = false,
}: ChangeConfirmDialogProps) {
  const confirmWord = action === "approve" ? "APPROVE" : "REJECT";
  const [value, setValue] = useState("");
  const isMatch = value === confirmWord;

  useEffect(() => {
    if (open) {
      setValue("");
    }
  }, [open]);

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && isMatch && !isPending) {
      onConfirm();
    }
  }

  const title =
    action === "approve"
      ? scope === "course"
        ? "Approve all fields for this course?"
        : "Approve all pending changes?"
      : scope === "course"
        ? "Reject all fields for this course?"
        : "Reject all pending changes?";

  const description =
    action === "approve"
      ? scope === "course"
        ? "All changed fields will be accepted and applied to the live product."
        : "All pending scraped changes will be accepted and applied to their respective products."
      : scope === "course"
        ? "All changed fields will be rejected. No updates will be applied to this product."
        : "All pending scraped changes will be rejected. No updates will be applied.";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">
            Type <span className="font-mono font-semibold text-foreground">{confirmWord}</span> to
            confirm.
          </p>
          <Input
            autoFocus
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={confirmWord}
            className="font-mono"
          />
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
            Cancel
          </Button>
          <Button
            variant={action === "approve" ? "default" : "destructive"}
            onClick={onConfirm}
            disabled={!isMatch || isPending}
          >
            {isPending
              ? action === "approve"
                ? "Approving…"
                : "Rejecting…"
              : action === "approve"
                ? "Confirm Approve"
                : "Confirm Reject"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
