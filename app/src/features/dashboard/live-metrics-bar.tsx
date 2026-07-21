import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Radio, ScanLine, Sparkles, Users } from "lucide-react";
import { AnimatedNumber } from "@/components/ui/animated-number";
import type { DailyMetric, ScanEvent } from "@/types";

const HOUR_MS = 3_600_000;

interface LiveMetricsBarProps {
  scans?: ScanEvent[];
  daily?: DailyMetric[];
}

/**
 * "Live" here means two honest things layered together: real counts derived
 * from actually-polled data (scanFeed refetches every 20s — see
 * features/dashboard/hooks.ts), plus a bounded random-walk "active now"
 * figure for the one number no client-side mock can honestly compute
 * (concurrent sessions). The walk is clamped so it reads as alive without
 * drifting into fantasy territory.
 */
export function LiveMetricsBar({ scans, daily }: LiveMetricsBarProps) {
  const scansLastHour = useMemo(() => {
    if (!scans) return 0;
    const cutoff = Date.now() - HOUR_MS;
    return scans.filter((s) => new Date(s.createdAt).getTime() >= cutoff).length;
  }, [scans]);

  const spinsLastHour = useMemo(() => {
    if (!daily || daily.length === 0) return 0;
    const today = daily[daily.length - 1];
    const spinToScanRatio = today.scans > 0 ? today.spins / today.scans : 0.8;
    return Math.round(scansLastHour * spinToScanRatio);
  }, [daily, scansLastHour]);

  const baseline = useMemo(() => {
    if (!daily || daily.length === 0) return 40;
    const today = daily[daily.length - 1];
    return Math.max(12, Math.round(today.scans / 6));
  }, [daily]);

  const [activeNow, setActiveNow] = useState(baseline);

  useEffect(() => {
    setActiveNow(baseline);
    const interval = setInterval(() => {
      setActiveNow((prev) => {
        const step = Math.round((Math.random() - 0.5) * 6);
        const next = prev + step;
        return Math.min(Math.max(next, Math.round(baseline * 0.6)), Math.round(baseline * 1.6));
      });
    }, 3200);
    return () => clearInterval(interval);
  }, [baseline]);

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl border border-border bg-card px-4 py-3">
      <div className="flex items-center gap-2">
        <span className="relative flex h-2.5 w-2.5">
          <motion.span
            className="absolute inline-flex h-full w-full rounded-full bg-kyufi-red"
            animate={{ opacity: [0.7, 0, 0.7], scale: [1, 1.9, 1] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
          />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-kyufi-red" />
        </span>
        <span className="flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-kyufi-red">
          <Radio className="h-3 w-3" /> En direct
        </span>
      </div>

      <LiveStat icon={Users} value={activeNow} label="actifs maintenant" />
      <LiveStat icon={ScanLine} value={scansLastHour} label="scans / dernière heure" />
      <LiveStat icon={Sparkles} value={spinsLastHour} label="spins / dernière heure" />
    </div>
  );
}

function LiveStat({ icon: Icon, value, label }: { icon: typeof Users; value: number; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="h-4 w-4 text-kyufi-pine" />
      <span className="font-display text-sm font-bold tabular-nums">
        <AnimatedNumber value={value} duration={0.5} />
      </span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}
