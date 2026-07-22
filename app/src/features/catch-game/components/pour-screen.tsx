import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Droplet } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Flavor } from "@/lib/constants/brand";

interface PourScreenProps {
  flavor: Flavor;
  onComplete: (accuracy: number) => void;
}

const FILL_RATE_PER_SEC = 55; // 0 -> 100 in ~1.8s of holding
const TARGET_CENTER = 55;
const TARGET_HALF_WIDTH = 10; // 45–65 counts as "in the zone"
const PERFECT_HALF_WIDTH = 4; // 51–59 counts as "parfait"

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
  bon: { label: "Bon dosage", tip: "Presque parfait — encore un peu de précision et c'est gagné." },
  parfait: { label: "Dosage parfait !", tip: "Exactement la bonne quantité d'eau pour un thé équilibré." },
};

/**
 * The educational payoff of the round: pouring isn't timing or reflexes,
 * it's the actual lesson — too little water concentrates the tea, too much
 * dilutes it. The target zone is deliberately wide enough to be learnable
 * in a few tries, narrow enough that "parfait" still means something.
 */
export function PourScreen({ flavor, onComplete }: PourScreenProps) {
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
  const accuracy = Math.max(0, 1 - Math.abs(level - TARGET_CENTER) / (TARGET_CENTER));

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-5 rounded-3xl bg-kyufi-pine/95 p-6 text-center text-white backdrop-blur-sm"
    >
      <div>
        <h2 className="font-display text-2xl font-semibold">Verse l'eau</h2>
        <p className="mx-auto mt-2 max-w-xs text-sm text-white/85">
          Maintiens pour verser l'eau sur ton {flavor.short}. Relâche dans la zone idéale — ni trop concentré, ni
          trop dilué.
        </p>
      </div>

      <div className="flex items-end gap-4">
        {/* Gauge with the target zone marked */}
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

        {/* Cup */}
        <div className="relative flex h-40 w-32 items-end justify-center">
          <svg viewBox="0 0 100 90" className="h-full w-full">
            <path
              d="M15 10 H85 L78 80 Q78 88 70 88 H30 Q22 88 22 80 Z"
              fill="rgba(255,255,255,0.08)"
              stroke="rgba(255,255,255,0.5)"
              strokeWidth="3"
            />
            <clipPath id="cupClip">
              <path d="M17 12 H83 L77 79 Q77 85 70 85 H30 Q23 85 23 79 Z" />
            </clipPath>
            <motion.rect
              x="10"
              width="80"
              height="90"
              fill={flavor.color}
              clipPath="url(#cupClip)"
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
