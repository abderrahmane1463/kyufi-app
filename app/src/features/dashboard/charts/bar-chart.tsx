import { motion } from "framer-motion";
import { formatCompactNumber } from "@/lib/utils";

interface BarChartDatum {
  label: string;
  value: number;
  color?: string;
}

export function BarChart({
  data,
  formatValue = formatCompactNumber,
}: {
  data: BarChartDatum[];
  formatValue?: (v: number) => string;
}) {
  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="flex flex-col gap-3">
      {data.map((d, i) => (
        <div key={d.label} className="flex items-center gap-3">
          <span className="w-20 shrink-0 truncate text-xs font-medium text-muted-foreground">{d.label}</span>
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-muted">
            <motion.div
              className="h-full rounded-full"
              style={{ backgroundColor: d.color ?? "#076640" }}
              initial={{ width: 0 }}
              animate={{ width: `${(d.value / max) * 100}%` }}
              transition={{ duration: 0.8, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
          <span className="w-12 shrink-0 text-right text-xs font-semibold">{formatValue(d.value)}</span>
        </div>
      ))}
    </div>
  );
}
