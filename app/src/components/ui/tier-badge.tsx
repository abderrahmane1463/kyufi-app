import { Sparkles, Gift, Trophy, Crown, RefreshCw, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type RewardTier = "small" | "medium" | "large" | "jackpot" | "none";

const TIER_CONFIG: Record<RewardTier, { color: string; icon: LucideIcon; label: string }> = {
  small: { color: "#6fd6e5", icon: Sparkles, label: "Bonus" },
  medium: { color: "#076640", icon: Gift, label: "Cadeau" },
  large: { color: "#d1266f", icon: Trophy, label: "Grand prix" },
  jackpot: { color: "#431c76", icon: Crown, label: "Jackpot" },
  none: { color: "#c90010", icon: RefreshCw, label: "Retentez" },
};

interface TierBadgeProps {
  tier: RewardTier;
  /** Overrides the default tier label if the caller wants custom copy. */
  label?: string;
  size?: "sm" | "md";
  className?: string;
}

/**
 * Color-coded reward-tier pill — the same tier → color mapping used on the
 * spin wheel, the reveal dialog's icon circle, and the rewards catalogue,
 * centralized here so all three never drift out of sync.
 */
export function TierBadge({ tier, label, size = "sm", className }: TierBadgeProps) {
  const config = TIER_CONFIG[tier];
  const Icon = config.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full font-semibold text-white",
        size === "sm" ? "px-2.5 py-0.5 text-xs" : "px-3 py-1 text-sm",
        className
      )}
      style={{ backgroundColor: config.color }}
    >
      <Icon className={size === "sm" ? "h-3 w-3" : "h-3.5 w-3.5"} />
      {label ?? config.label}
    </span>
  );
}

export { TIER_CONFIG };
