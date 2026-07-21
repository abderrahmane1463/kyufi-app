import { useId, useMemo } from "react";
import { motion } from "framer-motion";
import { cn, formatNumber, formatPercent } from "@/lib/utils";

interface DonutDatum {
  label: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  data: DonutDatum[];
  centerLabel?: string;
  size?: number;
}

const RADIUS = 42;
const STROKE = 14;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** Hand-rolled stacked-arc donut — same no-library approach as TrendChart/BarChart. */
export function DonutChart({ data, centerLabel, size = 168 }: DonutChartProps) {
  const gradientBase = useId();
  const total = data.reduce((s, d) => s + d.value, 0);

  const segments = useMemo(() => {
    let offset = 0;
    return data.map((d) => {
      const fraction = total > 0 ? d.value / total : 0;
      const length = fraction * CIRCUMFERENCE;
      const segment = { ...d, fraction, length, offset };
      offset += length;
      return segment;
    });
  }, [data, total]);

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center sm:justify-center sm:gap-8">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg viewBox="0 0 100 100" className="-rotate-90" width={size} height={size}>
          <circle cx="50" cy="50" r={RADIUS} fill="none" stroke="currentColor" className="text-muted" strokeWidth={STROKE} />
          {segments.map((s, i) => (
            <motion.circle
              key={`${gradientBase}-${s.label}`}
              cx="50"
              cy="50"
              r={RADIUS}
              fill="none"
              stroke={s.color}
              strokeWidth={STROKE}
              strokeLinecap="butt"
              strokeDasharray={`${s.length} ${CIRCUMFERENCE - s.length}`}
              initial={{ strokeDashoffset: -0 - s.offset, opacity: 0 }}
              animate={{ strokeDashoffset: -s.offset, opacity: 1 }}
              transition={{ duration: 0.7, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
              pathLength={CIRCUMFERENCE}
            />
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-xl font-bold">{formatNumber(total)}</span>
          {centerLabel && <span className="text-[10px] uppercase tracking-wide text-muted-foreground">{centerLabel}</span>}
        </div>
      </div>

      <ul className="flex w-full flex-col gap-2 sm:w-auto">
        {segments.map((s) => (
          <li key={s.label} className="flex items-center gap-2 text-sm">
            <span className={cn("h-2.5 w-2.5 shrink-0 rounded-full")} style={{ backgroundColor: s.color }} />
            <span className="flex-1 truncate text-muted-foreground">{s.label}</span>
            <span className="font-semibold tabular-nums">{formatNumber(s.value)}</span>
            <span className="w-12 shrink-0 text-right text-xs text-muted-foreground tabular-nums">
              {formatPercent(s.fraction)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
