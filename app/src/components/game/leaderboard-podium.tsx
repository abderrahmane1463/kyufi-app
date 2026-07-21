import { motion } from "framer-motion";
import { Crown } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { formatNumber } from "@/lib/utils";
import type { LeaderboardPersonView } from "@/components/game/types";

interface LeaderboardPodiumProps {
  /** Exactly the top 3, ranks 1–3, in any order — the component re-orders for display. */
  top3: [LeaderboardPersonView, LeaderboardPersonView, LeaderboardPersonView];
}

const VISUAL_ORDER = [1, 0, 2]; // 2nd, 1st, 3rd — the eye lands on 1st last
const HEIGHTS = ["h-24", "h-32", "h-20"];

/** Top-3 podium staging — reusable wherever a ranked top-3 needs a hero treatment. */
export function LeaderboardPodium({ top3 }: LeaderboardPodiumProps) {
  const sorted = [...top3].sort((a, b) => a.rank - b.rank);

  return (
    <div className="flex items-end justify-center gap-3 px-4 pb-2 pt-6">
      {VISUAL_ORDER.map((entryIndex, visualIndex) => {
        const person = sorted[entryIndex];
        const isFirst = entryIndex === 0;

        return (
          <motion.div
            key={person.id}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: visualIndex * 0.1, type: "spring", stiffness: 200, damping: 20 }}
            className="flex flex-1 flex-col items-center gap-2"
          >
            <div className="relative">
              {isFirst && (
                <Crown className="absolute -top-5 left-1/2 h-5 w-5 -translate-x-1/2 text-kyufi-yellow drop-shadow" fill="currentColor" />
              )}
              <Avatar className={isFirst ? "h-16 w-16 ring-4 ring-kyufi-yellow" : "h-12 w-12 ring-2 ring-border"}>
                {person.avatarUrl && <AvatarImage src={person.avatarUrl} alt={person.name} />}
                <AvatarFallback className={isFirst ? "bg-kyufi-raspberry text-base" : ""}>
                  {person.name.slice(0, 2)}
                </AvatarFallback>
              </Avatar>
            </div>

            <div className="text-center">
              <p className="max-w-[80px] truncate text-xs font-semibold">{person.name}</p>
              {person.subtitle && <p className="text-[10px] text-muted-foreground">{person.subtitle}</p>}
            </div>

            <div
              className={`flex w-full flex-col items-center justify-start rounded-t-xl bg-gradient-to-b from-kyufi-pine to-kyufi-pine/80 pt-2 text-white ${HEIGHTS[visualIndex]}`}
            >
              <span className="font-display text-lg font-bold">#{person.rank}</span>
              <span className="text-[10px] text-white/80">{formatNumber(person.points)} pts</span>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
