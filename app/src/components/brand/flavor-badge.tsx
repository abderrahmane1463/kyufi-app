import type { Flavor } from "@/lib/constants/brand";
import { cn } from "@/lib/utils";

export function FlavorBadge({ flavor, className }: { flavor: Flavor; className?: string }) {
  return (
    <span
      className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-white", className)}
      style={{ backgroundColor: flavor.color }}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-white/80" />
      {flavor.short}
    </span>
  );
}
