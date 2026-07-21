import { create } from "zustand";
import type { Reward, SpinResult } from "@/types";

type ResultPayload = { result: SpinResult; reward: Reward };

interface GameState {
  /** True from the moment the spin request fires until the wheel finishes animating. */
  isSpinning: boolean;
  /** Server-resolved outcome, known before the wheel animation finishes — drives where the wheel lands. */
  pendingResult: ResultPayload | null;
  /** What the reveal dialog reads — only populated once the wheel has visually stopped. */
  lastResult: ResultPayload | null;
  isRevealOpen: boolean;
  dailySpinsUsed: number;
  dailySpinLimit: number;
  startSpin: () => void;
  setPendingResult: (payload: ResultPayload) => void;
  /** Called by SpinWheel's onAnimationComplete once it visually lands on pendingResult. */
  revealResult: () => void;
  closeReveal: () => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  isSpinning: false,
  pendingResult: null,
  lastResult: null,
  isRevealOpen: false,
  dailySpinsUsed: 0,
  dailySpinLimit: 1,
  startSpin: () => set({ isSpinning: true, pendingResult: null }),
  setPendingResult: (payload) => set({ pendingResult: payload }),
  revealResult: () => {
    const { pendingResult, dailySpinsUsed } = get();
    if (!pendingResult) return;
    set({
      isSpinning: false,
      lastResult: pendingResult,
      isRevealOpen: true,
      dailySpinsUsed: dailySpinsUsed + 1,
    });
  },
  closeReveal: () => set({ isRevealOpen: false }),
}));
