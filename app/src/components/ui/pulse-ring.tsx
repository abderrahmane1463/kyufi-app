import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface PulseRingProps {
  size?: number;
  className?: string;
  ringClassName?: string;
}

/**
 * A soft, concentric pulsing ring — the "thinking" indicator used for
 * scan/AI-recognition analysis states, distinct from Spinner (which
 * signals "waiting on a network call") and LoadingDots (which signals
 * "app is starting"). Reads as "actively looking," not "stalled."
 */
export function PulseRing({ size = 72, className, ringClassName }: PulseRingProps) {
  return (
    <div
      className={cn("relative flex items-center justify-center", className)}
      style={{ width: size, height: size }}
      role="status"
      aria-label="Analyse en cours"
    >
      {[0, 1].map((i) => (
        <motion.span
          key={i}
          className={cn("absolute rounded-full border-2 border-kyufi-pine", ringClassName)}
          style={{ width: size, height: size }}
          animate={{ scale: [0.6, 1.4], opacity: [0.6, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.9, ease: "easeOut" }}
        />
      ))}
      <span className="h-3 w-3 rounded-full bg-kyufi-pine" />
    </div>
  );
}
