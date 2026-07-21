import type { RefObject } from "react";
import { cn } from "@/lib/utils";

interface GameCanvasProps {
  containerRef: RefObject<HTMLDivElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  className?: string;
}

/**
 * Pure layout shell — sizing and drawing both happen imperatively via
 * use-game-engine.ts (ResizeObserver + the engine's own render loop), so
 * this component has no props that change per-frame and therefore never
 * re-renders during gameplay.
 */
export function GameCanvas({ containerRef, canvasRef, className }: GameCanvasProps) {
  return (
    <div
      ref={containerRef}
      className={cn("relative h-full w-full touch-none select-none overflow-hidden rounded-3xl", className)}
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
