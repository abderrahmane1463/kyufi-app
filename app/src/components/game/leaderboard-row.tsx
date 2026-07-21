import { motion } from "framer-motion";
import { ArrowUp, ArrowDown, Minus } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { RankBadge } from "@/components/ui/rank-badge";
import { cn, formatNumber } from "@/lib/utils";
import type { LeaderboardPersonView } from "@/components/game/types";

interface LeaderboardRowProps {
  person: LeaderboardPersonView;
  index?: number;
}

/**
 * A single ranked row — reusable wherever a ranked list of people needs to
 * render (the main leaderboard, and any future scoped/mini leaderboard).
 * Pure/presentational: no data fetching, no knowledge of where `person`
 * came from.
 */
export function LeaderboardRow({ person, index = 0 }: LeaderboardRowProps) {
  const delta = (person.previousRank ?? person.rank) - person.rank;

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: Math.min(index * 0.02, 0.4) }}
      className={cn(
        "flex items-center gap-3 rounded-2xl border p-3",
        person.isCurrentUser ? "border-kyufi-pine bg-kyufi-pine/5" : "border-border bg-card"
      )}
    >
      <RankBadge rank={person.rank} size="sm" />

      <Avatar className="h-10 w-10">
        {person.avatarUrl && <AvatarImage src={person.avatarUrl} alt={person.name} />}
        <AvatarFallback>{person.name.slice(0, 2)}</AvatarFallback>
      </Avatar>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{person.name}</p>
        <div className="flex items-center gap-1.5">
          {person.subtitle && <p className="text-xs text-muted-foreground">{person.subtitle}</p>}
          {person.badges?.slice(0, 1).map((b) => (
            <Badge key={b} variant="secondary" className="px-1.5 py-0 text-[9px]">
              {b}
            </Badge>
          ))}
        </div>
      </div>

      <div
        className={cn(
          "flex items-center gap-0.5 text-xs font-semibold",
          delta > 0 && "text-kyufi-pine",
          delta < 0 && "text-kyufi-red",
          delta === 0 && "text-muted-foreground"
        )}
      >
        {delta > 0 && <ArrowUp className="h-3 w-3" />}
        {delta < 0 && <ArrowDown className="h-3 w-3" />}
        {delta === 0 && <Minus className="h-3 w-3" />}
        {Math.abs(delta) || ""}
      </div>

      <span className="w-16 shrink-0 text-right font-display text-sm font-bold">{formatNumber(person.points)}</span>
    </motion.div>
  );
}
