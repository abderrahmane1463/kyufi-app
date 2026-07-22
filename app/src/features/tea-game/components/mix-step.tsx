import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Flavor } from "@/lib/constants/brand";

interface MixStepProps {
  flavor: Flavor;
  onComplete: (quality: number) => void;
}

const TARGET_RADIANS = Math.PI * 4; // two full turns feels satisfying without dragging on

/** Step 4 — swirl the glass with a circular gesture. Progress persists even if the player pauses, so nothing is ever lost. */
export function MixStep({ flavor, onComplete }: MixStepProps) {
  const [progress, setProgress] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const lastAngleRef = useRef<number | null>(null);
  const accumulatedRef = useRef(0);
  const [isDragging, setIsDragging] = useState(false);

  const done = progress >= 1;

  function angleAt(clientX: number, clientY: number) {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return 0;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return Math.atan2(clientY - cy, clientX - cx);
  }

  function handlePointerDown(e: React.PointerEvent) {
    if (done) return;
    setIsDragging(true);
    lastAngleRef.current = angleAt(e.clientX, e.clientY);
  }

  function handlePointerMove(e: React.PointerEvent) {
    if (!isDragging || done || lastAngleRef.current === null) return;
    const angle = angleAt(e.clientX, e.clientY);
    let delta = angle - lastAngleRef.current;
    if (delta > Math.PI) delta -= 2 * Math.PI;
    if (delta < -Math.PI) delta += 2 * Math.PI;
    accumulatedRef.current += Math.abs(delta);
    lastAngleRef.current = angle;
    setProgress(Math.min(1, accumulatedRef.current / TARGET_RADIANS));
  }

  function handlePointerUp() {
    setIsDragging(false);
    lastAngleRef.current = null;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-6 rounded-3xl bg-gradient-to-b from-kyufi-pine to-[#043d26] p-6 text-center text-white"
    >
      <div>
        <h2 className="font-display text-2xl font-semibold">Mélangez</h2>
        <p className="mx-auto mt-2 max-w-xs text-sm text-white/80">
          Faites tourner le verre du bout du doigt pour bien mélanger.
        </p>
      </div>

      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className="relative flex h-48 w-48 touch-none items-center justify-center rounded-full"
      >
        <svg viewBox="0 0 100 100" className="absolute h-full w-full -rotate-90">
          <circle cx="50" cy="50" r="46" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="4" />
          <motion.circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke="var(--kyufi-yellow, #ffd735)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={2 * Math.PI * 46}
            animate={{ strokeDashoffset: 2 * Math.PI * 46 * (1 - progress) }}
            transition={{ duration: 0.1 }}
          />
        </svg>

        <motion.div
          className="flex h-24 w-24 items-center justify-center rounded-full shadow-premium"
          style={{ backgroundColor: flavor.color }}
          animate={isDragging ? { rotate: 360 } : {}}
          transition={{ duration: 1, repeat: isDragging ? Infinity : 0, ease: "linear" }}
        >
          <RefreshCw className="h-8 w-8 text-white/70" />
        </motion.div>
      </div>

      {done ? (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-xs">
          <p className="mb-3 text-sm font-semibold">Mélange réussi !</p>
          <Button variant="accent" className="w-full" onClick={() => onComplete(Math.min(1, progress))}>
            Continuer
          </Button>
        </motion.div>
      ) : (
        <p className="text-xs text-white/60">{Math.round(progress * 100)}%</p>
      )}
    </motion.div>
  );
}
