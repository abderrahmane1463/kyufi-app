import { ArrowDown, ArrowUp, Minus, Crown, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ScrollFade } from "@/components/ui/scroll-fade";
import { getCityById } from "@/lib/constants/brand";
import { cn, formatNumber } from "@/lib/utils";
import type { LeaderboardEntry } from "@/types";

const BADGE_LABEL: Record<string, string> = {
  legende: "Légende",
  ambassadeur: "Ambassadeur",
  "serie-7-jours": "Série 7j",
};

export function AdminLeaderboardTable({ entries }: { entries: LeaderboardEntry[] }) {
  const top = entries.slice(0, 15);

  if (top.length === 0) {
    return <EmptyState icon={Trophy} title="Aucun joueur classé" description="Le classement apparaîtra dès les premiers scans." compact />;
  }

  return (
    <ScrollFade>
      <table className="w-full min-w-[560px] text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs text-muted-foreground">
            <th className="py-2 pr-3 font-medium">Rang</th>
            <th className="py-2 pr-3 font-medium">Joueur</th>
            <th className="py-2 pr-3 font-medium">Ville</th>
            <th className="py-2 pr-3 font-medium">Badges</th>
            <th className="py-2 text-right font-medium">Points</th>
          </tr>
        </thead>
        <tbody>
          {top.map((entry) => {
            const city = getCityById(entry.city);
            const delta = entry.previousRank !== undefined ? entry.previousRank - entry.rank : 0;

            return (
              <tr key={entry.uid} className="border-b border-border/60 last:border-0">
                <td className="py-2.5 pr-3">
                  <div className="flex items-center gap-1.5">
                    <span className={cn("font-display text-sm font-bold", entry.rank <= 3 && "text-kyufi-pine")}>
                      #{entry.rank}
                    </span>
                    {entry.rank === 1 && <Crown className="h-3.5 w-3.5 text-kyufi-yellow" fill="currentColor" />}
                    {delta > 0 && <ArrowUp className="h-3 w-3 text-kyufi-pine" />}
                    {delta < 0 && <ArrowDown className="h-3 w-3 text-kyufi-red" />}
                    {delta === 0 && <Minus className="h-3 w-3 text-muted-foreground/50" />}
                  </div>
                </td>
                <td className="py-2.5 pr-3 font-medium">{entry.displayName}</td>
                <td className="py-2.5 pr-3 text-muted-foreground">{city?.name}</td>
                <td className="py-2.5 pr-3">
                  <div className="flex flex-wrap gap-1">
                    {entry.badges.map((b) => (
                      <Badge key={b} variant="secondary" className="text-[10px]">
                        {BADGE_LABEL[b] ?? b}
                      </Badge>
                    ))}
                  </div>
                </td>
                <td className="py-2.5 text-right font-display font-bold tabular-nums">{formatNumber(entry.points)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </ScrollFade>
  );
}
