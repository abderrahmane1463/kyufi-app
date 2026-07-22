import { create } from "zustand";

const DAILY_PLAY_LIMIT = 3;

interface TeaGameState {
  dailyPlaysUsed: number;
  dailyPlayLimit: number;
  /** Extra plays earned by scanning a product once today's free plays run out. */
  bonusPlays: number;
  registerPlay: () => void;
  addBonusPlays: (n: number) => void;
}

/**
 * Client-side "tea energy" tracker — same lightweight pattern as
 * useGameStore's dailySpinsUsed (resets on reload rather than a real
 * server-side day boundary). Acceptable for this demo; would need a proper
 * server-tracked day boundary before a real production launch.
 */
export const useTeaGameStore = create<TeaGameState>((set) => ({
  dailyPlaysUsed: 0,
  dailyPlayLimit: DAILY_PLAY_LIMIT,
  bonusPlays: 0,
  registerPlay: () => set((s) => ({ dailyPlaysUsed: s.dailyPlaysUsed + 1 })),
  addBonusPlays: (n) => set((s) => ({ bonusPlays: s.bonusPlays + n })),
}));
