import { AnimatePresence, motion } from "framer-motion";
import { Flame, Pause } from "lucide-react";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { LivesDisplay } from "@/features/catch-game/components/lives-display";
import type { GameSnapshot } from "@/features/catch-game/engine";

interface HudOverlayProps {
  snapshot: GameSnapshot;
  onPause: () => void;
}

/**
 * Pure overlay, absolutely positioned above the canvas. Re-renders at the
 * throttled HUD rate (~10/s, see use-game-engine.ts) — the canvas
 * underneath keeps redrawing at 60fps regardless of this component's
 * render rate, since the two are fully decoupled.
 */
export function HudOverlay({ snapshot, onPause }: HudOverlayProps) {
  const totalSeconds = Math.ceil(snapshot.timeRemainingMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const isLowTime = totalSeconds <= 10;

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-col gap-2 p-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 rounded-full bg-black/35 px-3 py-1.5 backdrop-blur">
          <span className="font-display text-lg font-bold text-white">
            <AnimatedNumber value={snapshot.score} />
          </span>
          <span className="text-xs text-white/70">pts</span>
        </div>

        <span
          className={`rounded-full px-3 py-1.5 font-display text-base font-bold backdrop-blur ${
            isLowTime ? "bg-kyufi-red/80 text-white" : "bg-black/35 text-white"
          }`}
        >
          {minutes}:{seconds.toString().padStart(2, "0")}
        </span>

        <button
          type="button"
          onClick={onPause}
          className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur"
          aria-label="Pause"
        >
          <Pause className="h-4 w-4" fill="currentColor" />
        </button>
      </div>

      <div className="flex items-center justify-between">
        <LivesDisplay lives={snapshot.lives} maxLives={snapshot.maxLives} />

        <AnimatePresence>
          {snapshot.combo > 0 && (
            <motion.div
              key={snapshot.comboMultiplier}
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.7, opacity: 0 }}
              className="flex items-center gap-1 rounded-full bg-kyufi-raspberry/90 px-3 py-1 text-white backdrop-blur"
            >
              <Flame className="h-3.5 w-3.5" />
              <span className="text-xs font-bold">Combo x{snapshot.comboMultiplier}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
