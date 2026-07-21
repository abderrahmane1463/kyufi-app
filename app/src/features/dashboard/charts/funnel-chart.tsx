import { motion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { formatNumber, formatPercent } from "@/lib/utils";

export interface FunnelStage {
  label: string;
  value: number;
  color: string;
}

interface FunnelChartProps {
  stages: FunnelStage[];
}

/** Each bar is width-proportional to the first stage; the label between bars is the conversion rate from the previous stage. */
export function FunnelChart({ stages }: FunnelChartProps) {
  const baseline = stages[0]?.value || 1;

  return (
    <div className="flex flex-col items-center gap-1.5">
      {stages.map((stage, i) => {
        const widthPct = Math.max((stage.value / baseline) * 100, 6);
        const prev = stages[i - 1];
        const stepConversion = prev && prev.value > 0 ? stage.value / prev.value : 1;

        return (
          <div key={stage.label} className="flex w-full flex-col items-center gap-1.5">
            {i > 0 && (
              <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <ArrowDown className="h-3 w-3" />
                {formatPercent(stepConversion)} de conversion
              </div>
            )}
            <motion.div
              initial={{ width: "6%", opacity: 0 }}
              animate={{ width: `${widthPct}%`, opacity: 1 }}
              transition={{ duration: 0.6, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="flex min-w-[140px] items-center justify-between gap-3 rounded-xl px-4 py-3 text-white shadow-sm"
              style={{ backgroundColor: stage.color }}
            >
              <span className="text-sm font-semibold">{stage.label}</span>
              <span className="font-display text-sm font-bold tabular-nums">{formatNumber(stage.value)}</span>
            </motion.div>
          </div>
        );
      })}
    </div>
  );
}
