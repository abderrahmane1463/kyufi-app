import { Crown } from "lucide-react";
import { cn } from "@/lib/utils";

interface RankBadgeProps {
  rank: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const MEDAL: Record<number, { bg: string; fg: string }> = {
  1: { bg: "#ffd735", fg: "#4a3a00" },
  2: { bg: "#e2e8f0", fg: "#334155" },
  3: { bg: "#e2b48a", fg: "#5c3a1e" },
};

const SIZE = {
  sm: "h-6 w-6 text-[11px]",
  md: "h-8 w-8 text-sm",
  lg: "h-11 w-11 text-base",
};

/**
 * Reusable rank indicator — gold/silver/bronze medal styling for the top
 * 3, a plain numbered circle beyond that. Used by the leaderboard podium
 * and rows, and anywhere else a ranked position needs to be shown (future
 * per-flavor or per-city mini-leaderboards).
 */
export function RankBadge({ rank, size = "md", className }: RankBadgeProps) {
  const medal = MEDAL[rank];

  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center rounded-full font-display font-bold",
        SIZE[size],
        !medal && "bg-muted text-muted-foreground",
        className
      )}
      style={medal ? { backgroundColor: medal.bg, color: medal.fg } : undefined}
    >
      {rank === 1 && (
        <Crown
          className="absolute -top-2.5 left-1/2 h-3.5 w-3.5 -translate-x-1/2 text-kyufi-yellow"
          fill="currentColor"
        />
      )}
      {rank}
    </div>
  );
}
