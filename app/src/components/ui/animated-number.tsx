import { useEffect, useRef } from "react";
import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { formatNumber } from "@/lib/utils";

interface AnimatedNumberProps {
  value: number;
  format?: (n: number) => string;
  duration?: number;
  className?: string;
  /**
   * Opt-in: always count up from 0 on mount, instead of snapping. Use this
   * for a one-shot celebratory reveal (e.g. "+15 points" appearing for the
   * first time on a scan/reward result). Leave it off (default) for any
   * number that represents already-existing data being displayed (Home,
   * Profile, Dashboard stats) — those should never fake a count-up from
   * zero just because the component happened to just mount.
   */
  startFromZero?: boolean;
}

/**
 * Counts up/down to a new value instead of snapping — used anywhere a
 * number is the emotional payload of the screen (points, scans, KPIs).
 * Snaps instantly on first mount by default (no count-up from 0 on initial
 * load) and only animates on subsequent value changes, so it reads as
 * "this just changed" rather than a decorative tick-up every time the
 * component renders. See `startFromZero` for the one deliberate exception.
 */
export function AnimatedNumber({
  value,
  format = formatNumber,
  duration = 0.8,
  className,
  startFromZero = false,
}: AnimatedNumberProps) {
  const motionValue = useMotionValue(startFromZero ? 0 : value);
  const rounded = useTransform(motionValue, (latest) => format(Math.round(latest)));
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      if (!startFromZero) {
        motionValue.set(value);
        return;
      }
    }
    const controls = animate(motionValue, value, { duration, ease: [0.22, 1, 0.36, 1] });
    return controls.stop;
  }, [value, duration, motionValue, startFromZero]);

  return <motion.span className={className}>{rounded}</motion.span>;
}
