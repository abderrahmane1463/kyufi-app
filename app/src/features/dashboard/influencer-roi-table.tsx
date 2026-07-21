import { Instagram, Music2, Youtube, Megaphone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ScrollFade } from "@/components/ui/scroll-fade";
import { getCityById } from "@/lib/constants/brand";
import { cn, formatNumber } from "@/lib/utils";
import type { InfluencerCampaign } from "@/types";

const PLATFORM_ICON = { instagram: Instagram, tiktok: Music2, youtube: Youtube } as const;

export function InfluencerRoiTable({ campaigns }: { campaigns: InfluencerCampaign[] }) {
  const sorted = [...campaigns].sort((a, b) => b.roi - a.roi);

  if (sorted.length === 0) {
    return <EmptyState icon={Megaphone} title="Aucune campagne active" description="Les partenariats créateurs apparaîtront ici une fois lancés." compact />;
  }

  return (
    <ScrollFade>
      <table className="w-full min-w-[640px] text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs text-muted-foreground">
            <th className="py-2 pr-3 font-medium">Créateur</th>
            <th className="py-2 pr-3 font-medium">Ville</th>
            <th className="py-2 pr-3 text-right font-medium">Reach</th>
            <th className="py-2 pr-3 text-right font-medium">Engagement</th>
            <th className="py-2 pr-3 text-right font-medium">Essais générés</th>
            <th className="py-2 pr-3 text-right font-medium">Coût/essai</th>
            <th className="py-2 text-right font-medium">ROI</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((c) => {
            const Icon = PLATFORM_ICON[c.platform];
            const city = getCityById(c.city);

            return (
              <tr key={c.id} className="border-b border-border/60 last:border-0">
                <td className="py-2.5 pr-3">
                  <div className="flex items-center gap-2">
                    <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="font-medium">{c.handle}</span>
                  </div>
                </td>
                <td className="py-2.5 pr-3 text-muted-foreground">{city?.name}</td>
                <td className="py-2.5 pr-3 text-right tabular-nums">{formatNumber(c.reach)}</td>
                <td className="py-2.5 pr-3 text-right tabular-nums">{(c.engagementRate * 100).toFixed(1)}%</td>
                <td className="py-2.5 pr-3 text-right tabular-nums">{formatNumber(c.trialsAttributed)}</td>
                <td className="py-2.5 pr-3 text-right tabular-nums">{formatNumber(c.costPerTrialDzd)} DA</td>
                <td className="py-2.5 text-right">
                  <Badge variant={c.roi >= 0 ? "success" : "destructive"} className={cn("tabular-nums")}>
                    {c.roi >= 0 ? "+" : ""}
                    {(c.roi * 100).toFixed(0)}%
                  </Badge>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </ScrollFade>
  );
}
