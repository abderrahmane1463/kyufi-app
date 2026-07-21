import { Flame, Star, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { cn } from "@/lib/utils";

interface GameHudProps {
  points: number;
  streakDays?: number;
  spinsRemaining?: number;
  spinsTotal?: number;
  /** "bar" — compact single row (top of Home/Game). "card" — fuller card treatment (Profile). */
  variant?: "bar" | "card";
  tone?: "surface" | "inverse";
  className?: string;
}

/**
 * The at-a-glance status readout for the game loop — points, streak, and
 * spins-remaining in one reusable unit. This is the one place those three
 * numbers are composed together, so Home, Game, and any future screen
 * needing a quick status glance don't each reinvent the layout.
 */
export function GameHud({
  points,
  streakDays,
  spinsRemaining,
  spinsTotal,
  variant = "bar",
  tone = "surface",
  className,
}: GameHudProps) {
  const isInverse = tone === "inverse";
  const textMuted = isInverse ? "text-white/75" : "text-muted-foreground";
  const textStrong = isInverse ? "text-white" : "text-foreground";

  return (
    <div
      className={cn(
        "flex items-center gap-5",
        variant === "card" && ["rounded-2xl p-4", isInverse ? "bg-white/10" : "border border-border bg-card"],
        className
      )}
    >
      <div className="flex items-center gap-1.5">
        <Star className={cn("h-4 w-4", isInverse ? "text-kyufi-yellow" : "text-kyufi-yellow")} fill="currentColor" />
        <span className={cn("font-display text-lg font-bold", textStrong)}>
          <AnimatedNumber value={points} />
        </span>
        <span className={cn("text-xs", textMuted)}>pts</span>
      </div>

      {streakDays !== undefined && streakDays > 0 && (
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className={cn(
            "flex items-center gap-1 rounded-full px-2.5 py-1",
            isInverse ? "bg-white/15" : "bg-kyufi-yellow/25"
          )}
        >
          <Flame className={cn("h-3.5 w-3.5", isInverse ? "text-white" : "text-amber-700")} />
          <span className={cn("text-xs font-semibold", isInverse ? "text-white" : "text-amber-800")}>
            {streakDays}j
          </span>
        </motion.div>
      )}

      {spinsRemaining !== undefined && spinsTotal !== undefined && (
        <div className="flex items-center gap-1">
          <Sparkles className={cn("h-4 w-4", isInverse ? "text-kyufi-raspberry" : "text-kyufi-raspberry")} />
          <span className={cn("text-xs font-semibold", textMuted)}>
            {spinsRemaining}/{spinsTotal} essais
          </span>
        </div>
      )}
    </div>
  );
}
