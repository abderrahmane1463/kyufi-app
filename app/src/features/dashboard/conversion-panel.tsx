import { BarChart3 } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { ScrollFade } from "@/components/ui/scroll-fade";
import { FunnelChart, type FunnelStage } from "@/features/dashboard/charts/funnel-chart";
import { BRAND_COLORS, getCityById } from "@/lib/constants/brand";
import { formatPercent } from "@/lib/utils";
import type { CityMetric, DailyMetric } from "@/types";

interface ConversionPanelProps {
  daily: DailyMetric[];
  cities: CityMetric[];
}

export function ConversionPanel({ daily, cities }: ConversionPanelProps) {
  const last30 = daily.slice(-30);
  const sum = (key: keyof DailyMetric) => last30.reduce((s, d) => s + (d[key] as number), 0);

  const stages: FunnelStage[] = [
    { label: "Scans produit", value: sum("scans"), color: BRAND_COLORS.pine },
    { label: "Essais déclarés", value: sum("trials"), color: BRAND_COLORS.raspberry },
    { label: "Réachats", value: sum("repeatPurchases"), color: BRAND_COLORS.violet },
    { label: "Demandes en magasin", value: sum("storeRequests"), color: BRAND_COLORS.sky },
  ];

  const cityRows = [...cities]
    .map((c) => ({ ...c, trialRate: c.scans > 0 ? c.trials / c.scans : 0 }))
    .sort((a, b) => b.trialRate - a.trialRate);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <div>
        <h3 className="mb-3 text-sm font-semibold text-muted-foreground">Entonnoir de conversion · 30 jours</h3>
        <FunnelChart stages={stages} />
      </div>

      <div>
        <h3 className="mb-3 text-sm font-semibold text-muted-foreground">Conversion par ville</h3>
        {cityRows.length === 0 ? (
          <EmptyState icon={BarChart3} title="Aucune donnée de conversion" compact />
        ) : (
          <ScrollFade>
            <table className="w-full min-w-[420px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted-foreground">
                  <th className="py-2 pr-3 font-medium">Ville</th>
                  <th className="py-2 pr-3 text-right font-medium">Scans → Essai</th>
                  <th className="py-2 text-right font-medium">Réachat</th>
                </tr>
              </thead>
              <tbody>
                {cityRows.map((c) => {
                  const city = getCityById(c.cityId);
                  return (
                    <tr key={c.cityId} className="border-b border-border/60 last:border-0">
                      <td className="py-2.5 pr-3 font-medium">{city?.name}</td>
                      <td className="py-2.5 pr-3 text-right tabular-nums">{formatPercent(c.trialRate)}</td>
                      <td className="py-2.5 text-right tabular-nums">{formatPercent(c.repeatRate)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </ScrollFade>
        )}
      </div>
    </div>
  );
}
