import { Sparkles, Target } from "lucide-react";
import { DonutChart } from "@/features/dashboard/charts/donut-chart";
import { BRAND_COLORS, getFlavorById } from "@/lib/constants/brand";
import { formatPercent } from "@/lib/utils";
import type { FlavorMetric, ScanEvent, ScanMethodMetric } from "@/types";

const METHOD_LABEL: Record<ScanEvent["method"], string> = {
  "ai-vision": "Vision IA",
  qr: "Code QR",
  barcode: "Code-barres",
  manual: "Saisie manuelle",
};

const METHOD_COLOR: Record<ScanEvent["method"], string> = {
  "ai-vision": BRAND_COLORS.raspberry,
  qr: BRAND_COLORS.pine,
  barcode: BRAND_COLORS.sky,
  manual: BRAND_COLORS.violet,
};

interface ScanAnalyticsPanelProps {
  flavorMetrics: FlavorMetric[];
  methodMetrics: ScanMethodMetric[];
}

export function ScanAnalyticsPanel({ flavorMetrics, methodMetrics }: ScanAnalyticsPanelProps) {
  const flavorData = flavorMetrics
    .map((m) => {
      const flavor = getFlavorById(m.flavorId);
      return { label: flavor?.short ?? m.flavorId, value: m.scans, color: flavor?.color ?? BRAND_COLORS.pine };
    })
    .sort((a, b) => b.value - a.value);

  const methodData = methodMetrics
    .map((m) => ({ label: METHOD_LABEL[m.method], value: m.count, color: METHOD_COLOR[m.method] }))
    .sort((a, b) => b.value - a.value);

  const aiVision = methodMetrics.find((m) => m.method === "ai-vision");
  const avgConfidence = flavorMetrics.length
    ? flavorMetrics.reduce((s, m) => s + m.avgConfidence, 0) / flavorMetrics.length
    : 0;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div>
        <h3 className="mb-3 text-sm font-semibold text-muted-foreground">Scans par saveur</h3>
        <DonutChart data={flavorData} centerLabel="scans" />
      </div>

      <div>
        <h3 className="mb-3 text-sm font-semibold text-muted-foreground">Méthode de reconnaissance</h3>
        <DonutChart data={methodData} centerLabel="scans" />

        <div className="mt-4 flex flex-col gap-2 rounded-xl bg-muted/60 p-3 text-xs">
          <div className="flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-kyufi-raspberry" />
            <span className="text-muted-foreground">
              Part de la reconnaissance IA : <strong className="text-foreground">{formatPercent(aiVision?.share ?? 0)}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Target className="h-3.5 w-3.5 text-kyufi-pine" />
            <span className="text-muted-foreground">
              Confiance moyenne du modèle : <strong className="text-foreground">{formatPercent(avgConfidence)}</strong>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
