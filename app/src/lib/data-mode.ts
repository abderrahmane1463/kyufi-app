import { isFirebaseConfigured } from "@/lib/firebase-config";
import type { DataMode } from "@/types";

/**
 * Single source of truth for "are we talking to real Firebase or running
 * on deterministic mock data". Falls back to mock automatically if
 * Firebase env vars are missing, so `npm run dev` always works out of the
 * box for design/product review.
 */
export function getDataMode(): DataMode {
  const flag = import.meta.env.VITE_DATA_MODE as DataMode | undefined;
  if (flag === "firebase" && isFirebaseConfigured) return "firebase";
  return "mock";
}

export const IS_MOCK = getDataMode() === "mock";
