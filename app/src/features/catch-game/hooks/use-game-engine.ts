import { useCallback, useEffect, useRef, useState } from "react";
import { CatchGameEngine } from "@/features/catch-game/engine";
import type { GameOverSummary, GameSnapshot } from "@/features/catch-game/engine";

/**
 * HUD state updates are throttled to ~10/s — plenty for text the eye reads
 * (score, timer, combo), and the difference between that and 60/s is
 * imperceptible. The canvas itself still redraws every rAF tick outside
 * React entirely; this throttle only governs how often React re-renders
 * the HUD overlay, which is the one place this game *does* touch React's
 * render cycle.
 */
const HUD_UPDATE_INTERVAL_MS = 100;

interface UseGameEngineOptions {
  onGameOver: (summary: GameOverSummary) => void;
  onComboMilestone?: (combo: number) => void;
  onBadHit?: () => void;
  onLifeLost?: (livesRemaining: number) => void;
}

export function useGameEngine({ onGameOver, onComboMilestone, onBadHit, onLifeLost }: UseGameEngineOptions) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<CatchGameEngine | null>(null);
  const hasAttachedRef = useRef(false);
  const lastHudUpdateRef = useRef(0);

  const [snapshot, setSnapshot] = useState<GameSnapshot | null>(null);

  // Engine instance — created once, destroyed on unmount. Callback identities
  // are intentionally captured only at creation time (the parent passes
  // stable handlers), so the engine's lifetime isn't tied to prop identity.
  useEffect(() => {
    const engine = new CatchGameEngine({
      onSnapshot: (snap) => {
        const now = performance.now();
        const isTerminal = snap.status !== "running";
        if (isTerminal || now - lastHudUpdateRef.current >= HUD_UPDATE_INTERVAL_MS) {
          lastHudUpdateRef.current = now;
          setSnapshot(snap);
        }
      },
      onGameOver,
      onComboMilestone,
      onBadHit,
      onLifeLost,
    });
    engineRef.current = engine;

    return () => {
      engine.destroy();
      engineRef.current = null;
      hasAttachedRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const syncCanvasSize = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    const engine = engineRef.current;
    if (!canvas || !container || !engine) return;

    const rect = container.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    if (!hasAttachedRef.current) {
      engine.attachCanvas(canvas, rect.width, rect.height);
      hasAttachedRef.current = true;
    } else {
      engine.resize(canvas, rect.width, rect.height);
    }
  }, []);

  useEffect(() => {
    syncCanvasSize();
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(() => syncCanvasSize());
    observer.observe(container);
    return () => observer.disconnect();
  }, [syncCanvasSize]);

  // Pointer/touch drag — the catcher follows the horizontal position of
  // whatever pointer is currently down inside the play area. Pointer
  // Events unify mouse and touch so this is the only input path needed.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let isDragging = false;

    const toLocalX = (clientX: number) => {
      const rect = container.getBoundingClientRect();
      return clientX - rect.left;
    };

    const handlePointerDown = (e: PointerEvent) => {
      isDragging = true;
      engineRef.current?.setCatcherTarget(toLocalX(e.clientX));
    };
    const handlePointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      engineRef.current?.setCatcherTarget(toLocalX(e.clientX));
    };
    const handlePointerUp = () => {
      isDragging = false;
    };

    container.addEventListener("pointerdown", handlePointerDown);
    container.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);

    return () => {
      container.removeEventListener("pointerdown", handlePointerDown);
      container.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
  }, []);

  const start = useCallback(() => engineRef.current?.start(), []);
  const pause = useCallback(() => engineRef.current?.pause(), []);
  const resume = useCallback(() => engineRef.current?.resume(), []);

  return { canvasRef, containerRef, snapshot, start, pause, resume };
}
