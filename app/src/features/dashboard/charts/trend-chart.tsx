import { useId, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { formatCompactNumber } from "@/lib/utils";

interface TrendChartProps {
  data: { date: string; value: number }[];
  color?: string;
  height?: number;
  formatValue?: (v: number) => string;
}

/**
 * Custom SVG area/line chart, animated with Framer Motion. No charting
 * library — TECH_STACK.md doesn't list one, and this keeps the bundle
 * lean while still being a real, correctly-scaled data visualization
 * (not a decorative sparkline).
 */
export function TrendChart({ data, color = "#076640", height = 220, formatValue = formatCompactNumber }: TrendChartProps) {
  const gradientId = useId();
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const width = 600;
  const paddingX = 8;
  const paddingY = 16;

  const { points, path, areaPath, max, min } = useMemo(() => {
    const values = data.map((d) => d.value);
    const max = Math.max(...values, 1);
    const min = Math.min(...values, 0);
    const range = max - min || 1;
    const step = (width - paddingX * 2) / Math.max(data.length - 1, 1);

    const points = data.map((d, i) => ({
      x: paddingX + i * step,
      y: paddingY + (1 - (d.value - min) / range) * (height - paddingY * 2),
      value: d.value,
      date: d.date,
    }));

    const path = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
    const areaPath = `${path} L ${points[points.length - 1]?.x ?? 0} ${height} L ${points[0]?.x ?? 0} ${height} Z`;

    return { points, path, areaPath, max, min };
  }, [data, height]);

  const hovered = hoverIndex !== null ? points[hoverIndex] : null;

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full overflow-visible"
        onPointerLeave={() => setHoverIndex(null)}
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.35} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>

        {[0.25, 0.5, 0.75].map((f) => (
          <line
            key={f}
            x1={0}
            x2={width}
            y1={paddingY + f * (height - paddingY * 2)}
            y2={paddingY + f * (height - paddingY * 2)}
            stroke="currentColor"
            className="text-border"
            strokeDasharray="4 4"
          />
        ))}

        <motion.path
          d={areaPath}
          fill={`url(#${gradientId})`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
        />

        <motion.path
          d={path}
          fill="none"
          stroke={color}
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.1, ease: "easeInOut" }}
        />

        {points.map((p, i) => (
          <rect
            key={p.date}
            x={p.x - (width / points.length) / 2}
            y={0}
            width={width / points.length}
            height={height}
            fill="transparent"
            onPointerEnter={() => setHoverIndex(i)}
            onPointerDown={() => setHoverIndex(i)}
          />
        ))}

        {hovered && (
          <g>
            <line x1={hovered.x} x2={hovered.x} y1={0} y2={height} stroke={color} strokeOpacity={0.25} />
            <circle cx={hovered.x} cy={hovered.y} r={5} fill={color} stroke="white" strokeWidth={2} />
          </g>
        )}
      </svg>

      <div className="mt-1 flex justify-between text-xs text-muted-foreground">
        <span>{formatValue(min)}</span>
        <span>{formatValue(max)}</span>
      </div>

      {hovered && (
        <div
          className="pointer-events-none absolute -top-2 -translate-x-1/2 -translate-y-full rounded-lg bg-foreground px-2.5 py-1.5 text-xs font-semibold text-background shadow-lg"
          style={{ left: `${(hovered.x / width) * 100}%` }}
        >
          <div>{formatValue(hovered.value)}</div>
          <div className="font-normal opacity-70">
            {new Date(hovered.date).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}
          </div>
        </div>
      )}
    </div>
  );
}
