import { IS_MOCK } from "@/lib/data-mode";

export type AnalyticsEvent =
  | "onboarding_complete"
  | "scan_started"
  | "scan_success"
  | "scan_failed"
  | "spin_started"
  | "spin_result"
  | "spin_claimed"
  | "reward_redeemed"
  | "leaderboard_viewed"
  | "dashboard_viewed"
  | "store_request_clicked"
  | "catch_game_started"
  | "catch_game_over"
  | "achievement_unlocked";

/**
 * Wraps Firebase Analytics' logEvent so feature code never touches the SDK
 * directly. Both `@/lib/firebase` and `firebase/analytics` are imported
 * dynamically here (not at module top-level) so the ~500KB firebase SDK
 * chunk is never fetched at all in mock mode — see lib/repository.ts for
 * the same pattern applied to the data layer.
 */
export async function track(event: AnalyticsEvent, params: Record<string, unknown> = {}) {
  if (IS_MOCK) {
    // eslint-disable-next-line no-console
    console.info(`[analytics:mock] ${event}`, params);
    return;
  }

  if (import.meta.env.VITE_ENABLE_ANALYTICS !== "true") return;

  try {
    const { getFirebaseAnalytics } = await import("@/lib/firebase");
    const analytics = await getFirebaseAnalytics();
    if (!analytics) return;
    const { logEvent } = await import("firebase/analytics");
    logEvent(analytics, event, params);
  } catch (err) {
    console.error("Analytics logging failed", err);
  }
}
