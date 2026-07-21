import { AlertTriangle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** "default" for a neutral confirmation, "destructive" for sign-out/delete-class actions. */
  variant?: "default" | "destructive";
  isLoading?: boolean;
  onConfirm: () => void;
}

/**
 * The product's one reusable "are you sure" surface — built on top of the
 * low-level Dialog primitive. Anywhere the app needs to interrupt with a
 * yes/no decision (sign-out today; delete-class actions later) should use
 * this rather than hand-rolling another Dialog composition, so every
 * confirmation in the product looks and behaves identically.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirmer",
  cancelLabel = "Annuler",
  variant = "default",
  isLoading = false,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="text-center">
        <DialogHeader className="items-center">
          {variant === "destructive" && (
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-kyufi-red/10">
              <AlertTriangle className="h-6 w-6 text-kyufi-red" />
            </div>
          )}
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="mt-5 flex gap-3">
          <Button variant="outline" className="flex-1" onClick={() => onOpenChange(false)} disabled={isLoading}>
            {cancelLabel}
          </Button>
          <Button
            variant={variant === "destructive" ? "destructive" : "default"}
            className="flex-1"
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading ? <Spinner size={16} /> : confirmLabel}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
