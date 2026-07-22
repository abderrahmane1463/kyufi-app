import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Droplet } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Flavor } from "@/lib/constants/brand";

interface PourStepProps {
  flavor: Flavor;
  onComplete: (accuracy: number) => void;
}

const FILL_RATE_PER_SEC = 55; // 0 -> 100 in ~1.8s of holding
const TARGET_CENTER = 55;
const TARGET_HALF_WIDTH = 10; // 45–65 counts as "in the zone"
const PERFECT_HALF_WIDTH = 4; // 51–59 counts as "excellent équilibre"

type Verdict = "concentre" | "parfait" | "bon" | "dilue";

function verdictFor(level: number): Verdict {
  if (level < TARGET_CENTER - TARGET_HALF_WIDTH) return "concentre";
  if (level > TARGET_CENTER + TARGET_HALF_WIDTH) return "dilue";
  if (Math.abs(level - TARGET_CENTER) <= PERFECT_HALF_WIDTH) return "parfait";
  return "bon";
}

const VERDICT_COPY: Record<Verdict, { label: string; tip: string }> = {
  concentre: { label: "Trop concentré", tip: "Un peu plus d'eau la prochaine fois pour un thé plus doux." },
  dilue: { label: "Trop dilué", tip: "Un peu moins d'eau la prochaine fois pour plus de caractère." },
  bon: { label: "Bon équilibre", tip: "Presque parfait — encore un peu de précision et c'est gagné." },
  parfait: { label: "Excellent équilibre !", tip: "Exactement la bonne quantité d'eau pour un thé parfait." },
};

/** Step 3 — the main educational mechanic: stop pouring exactly at the ideal level. */
export function PourStep({ flavor, onComplete }: PourStepProps) {
  const [level, setLevel] = useState(0);
  const [locked, setLocked] = useState(false);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);
  const levelAtStartRef = useRef(0);

  function stepFill(now: number) {
    if (startRef.current === null) startRef.current = now;
    const elapsedSec = (now - startRef.current) / 1000;
    const next = Math.min(100, levelAtStartRef.current + elapsedSec * FILL_RATE_PER_SEC);
    setLevel(next);
    if (next < 100) {
      rafRef.current = requestAnimationFrame(stepFill);
    } else {
      setLocked(true);
    }
  }

  function handlePointerDown() {
    if (locked) return;
    startRef.current = null;
    levelAtStartRef.current = level;
    rafRef.current = requestAnimationFrame(stepFill);
  }

  function stopPouring() {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    setLocked(true);
  }

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const verdict = verdictFor(level);
  const accuracy = Math.max(0, 1 - Math.abs(level - TARGET_CENTER) / TARGET_CENTER);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-5 rounded-3xl bg-gradient-to-b from-kyufi-pine to-[#043d26] p-6 text-center text-white"
    >
      <div>
        <h2 className="font-display text-2xl font-semibold">Versez l'eau</h2>
        <p className="mx-auto mt-2 max-w-xs text-sm text-white/80">
          Maintenez pour verser, relâchez dans la zone idéale — ni trop concentré, ni trop dilué.
        </p>
      </div>

      <div className="flex items-end gap-4">
        <div className="relative h-56 w-10 overflow-hidden rounded-full bg-white/15">
          <div
            className="absolute inset-x-0 rounded-full bg-kyufi-yellow/30"
            style={{ bottom: `${TARGET_CENTER - TARGET_HALF_WIDTH}%`, height: `${TARGET_HALF_WIDTH * 2}%` }}
          />
          <motion.div
            className="absolute inset-x-0 bottom-0 rounded-full"
            style={{ backgroundColor: flavor.color }}
            animate={{ height: `${level}%` }}
            transition={{ duration: 0 }}
          />
        </div>

        <div className="relative flex h-40 w-32 items-end justify-center">
          <svg viewBox="0 0 100 90" className="h-full w-full">
            <path
              d="M15 10 H85 L78 80 Q78 88 70 88 H30 Q22 88 22 80 Z"
              fill="rgba(255,255,255,0.08)"
              stroke="rgba(255,255,255,0.5)"
              strokeWidth="3"
            />
            <clipPath id="pourCupClip">
              <path d="M17 12 H83 L77 79 Q77 85 70 85 H30 Q23 85 23 79 Z" />
            </clipPath>
            <motion.rect
              x="10"
              width="80"
              height="90"
              fill={flavor.color}
              clipPath="url(#pourCupClip)"
              animate={{ y: 90 - level * 0.78 }}
              transition={{ duration: 0 }}
            />
          </svg>
        </div>
      </div>

      {!locked ? (
        <button
          type="button"
          onPointerDown={handlePointerDown}
          onPointerUp={stopPouring}
          onPointerLeave={stopPouring}
          className="flex h-16 w-16 items-center justify-center rounded-full bg-kyufi-yellow text-kyufi-black shadow-premium active:scale-95"
          aria-label="Maintenir pour verser"
        >
          <Droplet className="h-7 w-7" fill="currentColor" />
        </button>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex w-full max-w-xs flex-col items-center gap-3"
        >
          <p className="font-display text-xl font-semibold">{VERDICT_COPY[verdict].label}</p>
          <p className="text-xs text-white/80">{VERDICT_COPY[verdict].tip}</p>
          <Button variant="accent" className="w-full" onClick={() => onComplete(accuracy)}>
            Continuer
          </Button>
        </motion.div>
      )}
    </motion.div>
  );
}
