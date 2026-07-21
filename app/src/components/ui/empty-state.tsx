import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  /** Compact = tighter padding for use inside a table/list slot rather than a full page section. */
  compact?: boolean;
}

/** The single empty-state look used everywhere a list/collection can legitimately have zero items. */
export function EmptyState({ icon: Icon, title, description, actionLabel, onAction, compact = false }: EmptyStateProps) {
  return (
    <div className={`flex flex-col items-center gap-3 text-center ${compact ? "py-8" : "py-16"}`}>
      <Icon className="h-9 w-9 text-muted-foreground" />
      <div>
        <p className="font-semibold">{title}</p>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actionLabel && onAction && (
        <Button size="sm" onClick={onAction} className="mt-1">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
