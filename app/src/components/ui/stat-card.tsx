import type { LucideIcon } from "lucide-react";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { motion } from "framer-motion";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { formatCompactNumber } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface StatCardProps {
  icon?: LucideIcon;
  label: string;
  value: number;
  format?: (n: number) => string;
  suffix?: string;
  /** % change vs. a prior period — omit entirely when there's no comparison to show. */
  delta?: number;
  /** Appended after the delta percentage, e.g. " vs période précédente" for dashboard KPI context. */
  deltaSuffix?: string;
  /** "surface" = card on a light background (Profile, Dashboard). "inverse" = white text for use on a colored hero (Home). */
  tone?: "surface" | "inverse";
  className?: string;
}

/**
 * The one reusable "a number that matters" card — used by Profile's stat
 * strip, the dashboard KPI row, and Home's hero stats (in "inverse" tone).
 * Consolidating this in one place is what keeps every points/scans/spins
 * display in the product formatted, animated, and delta-labeled identically.
 */
export function StatCard({
  icon: Icon,
  label,
  value,
  format = formatCompactNumber,
  suffix,
  delta,
  deltaSuffix = "",
  tone = "surface",
  className,
}: StatCardProps) {
  const isInverse = tone === "inverse";
  const isPositive = (delta ?? 0) >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "rounded-2xl p-4",
        isInverse ? "bg-white/10" : "border border-border bg-card",
        className
      )}
    >
      <div className="flex items-center justify-between">
        <span className={cn("text-xs font-medium", isInverse ? "text-white/75" : "text-muted-foreground")}>
          {label}
        </span>
        {Icon && (
          <div
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded-full",
              isInverse ? "bg-white/15" : "bg-kyufi-pine/10"
            )}
          >
            <Icon className={cn("h-3.5 w-3.5", isInverse ? "text-white" : "text-kyufi-pine")} />
          </div>
        )}
      </div>

      <p className={cn("mt-1.5 font-display text-2xl font-bold", isInverse && "text-white")}>
        <AnimatedNumber value={value} format={format} />
        {suffix}
      </p>

      {delta !== undefined && (
        <div
          className={cn(
            "mt-1 flex items-center gap-0.5 text-xs font-semibold",
            isInverse ? "text-white/80" : isPositive ? "text-kyufi-pine" : "text-kyufi-red"
          )}
        >
          {isPositive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
          {Math.abs(delta).toFixed(1)}%{deltaSuffix}
        </div>
      )}
    </motion.div>
  );
}
