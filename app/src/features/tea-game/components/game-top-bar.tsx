import { Pause } from "lucide-react";
import { AnimatedNumber } from "@/components/ui/animated-number";

const STEP_LABELS = ["Parfum", "Le stick", "L'eau", "Mélange", "Dégustation"];

interface GameTopBarProps {
  step: number; // 1-5
  elapsedMs: number;
  score: number;
  onPause?: () => void;
}

/**
 * A 20s countdown here is purely atmospheric — it echoes KYUFI's "ready in
 * 20 seconds" promise, but it never fails the round. Going over just means
 * the timing bonus fades a little; it can't block or end the game, per the
 * "easy, never blocks the player" requirement.
 */
export function GameTopBar({ step, elapsedMs, score, onPause }: GameTopBarProps) {
  const elapsedSec = Math.floor(elapsedMs / 1000);
  const isOverTarget = elapsedSec > 20;

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex flex-col gap-2 p-3">
      <div className="flex items-center justify-between">
        <div
          className={`rounded-full px-3 py-1.5 font-display text-sm font-bold backdrop-blur ${
            isOverTarget ? "bg-black/35 text-white/70" : "bg-kyufi-yellow/90 text-kyufi-black"
          }`}
        >
          {elapsedSec}s
        </div>

        <div className="flex items-center gap-2 rounded-full bg-black/35 px-3 py-1.5 backdrop-blur">
          <span className="font-display text-sm font-bold text-white">
            <AnimatedNumber value={score} />
          </span>
          <span className="text-[10px] text-white/70">pts</span>
        </div>

        {onPause && (
          <button
            type="button"
            onClick={onPause}
            className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur"
            aria-label="Pause"
          >
            <Pause className="h-4 w-4" fill="currentColor" />
          </button>
        )}
      </div>

      <div className="flex items-center gap-1">
        {STEP_LABELS.map((label, i) => {
          const idx = i + 1;
          const state = idx < step ? "done" : idx === step ? "current" : "upcoming";
          return (
            <div key={label} className="flex flex-1 flex-col items-center gap-1">
              <div
                className={`h-1.5 w-full rounded-full ${
                  state === "upcoming" ? "bg-white/20" : state === "current" ? "bg-kyufi-yellow" : "bg-white/70"
                }`}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
