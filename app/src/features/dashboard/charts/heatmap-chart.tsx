import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ScrollFade } from "@/components/ui/scroll-fade";
import { formatNumber } from "@/lib/utils";
import type { HeatmapCell } from "@/types";

const DAY_LABELS = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];

interface HeatmapChartProps {
  cells: HeatmapCell[];
  color?: string;
}

function hexToRgb(hex: string) {
  const clean = hex.replace("#", "");
  const num = parseInt(clean, 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

/** Hour-of-day × day-of-week activity grid — reveals when players actually scan, for scheduling pushes/live ops. */
export function HeatmapChart({ cells, color = "#076640" }: HeatmapChartProps) {
  const [hovered, setHovered] = useState<HeatmapCell | null>(null);
  const max = useMemo(() => Math.max(...cells.map((c) => c.value), 1), [cells]);
  const { r, g, b } = useMemo(() => hexToRgb(color), [color]);

  const byKey = useMemo(() => {
    const map = new Map<string, HeatmapCell>();
    cells.forEach((c) => map.set(`${c.dayOfWeek}-${c.hour}`, c));
    return map;
  }, [cells]);

  return (
    <div className="w-full">
      <ScrollFade>
        <div className="inline-flex min-w-full flex-col gap-1">
          <div className="flex gap-1 pl-9">
            {Array.from({ length: 24 }).map((_, hour) => (
              <div key={hour} className="w-4 shrink-0 text-center text-[9px] text-muted-foreground">
                {hour % 6 === 0 ? hour : ""}
              </div>
            ))}
          </div>

          {DAY_LABELS.map((label, dayOfWeek) => (
            <div key={label} className="flex items-center gap-1">
              <span className="w-8 shrink-0 text-right text-[10px] font-medium text-muted-foreground">{label}</span>
              {Array.from({ length: 24 }).map((_, hour) => {
                const cell = byKey.get(`${dayOfWeek}-${hour}`);
                const intensity = cell ? cell.value / max : 0;
                return (
                  <motion.button
                    key={hour}
                    type="button"
                    onMouseEnter={() => setHovered(cell ?? null)}
                    onFocus={() => setHovered(cell ?? null)}
                    onMouseLeave={() => setHovered(null)}
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.25, delay: (dayOfWeek * 24 + hour) * 0.003 }}
                    className="h-4 w-4 shrink-0 rounded-[3px] outline-none ring-kyufi-pine focus-visible:ring-2"
                    style={{ backgroundColor: `rgba(${r}, ${g}, ${b}, ${0.08 + intensity * 0.85})` }}
                    aria-label={`${label} ${hour}h : ${cell?.value ?? 0} scans`}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </ScrollFade>

      <div className="mt-3 flex h-6 items-center justify-center text-xs text-muted-foreground">
        {hovered ? (
          <span>
            <strong className="text-foreground">{formatNumber(hovered.value)} scans</strong> — {DAY_LABELS[hovered.dayOfWeek]}{" "}
            {hovered.hour}h–{(hovered.hour + 1) % 24}h
          </span>
        ) : (
          "Survolez une cellule pour le détail"
        )}
      </div>
    </div>
  );
}
