import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      gcTime: 5 * 60_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});

export const queryKeys = {
  user: ["user"] as const,
  dailyMetrics: ["metrics", "daily"] as const,
  cityMetrics: ["metrics", "city"] as const,
  flavorMetrics: ["metrics", "flavor"] as const,
  scanMethodMetrics: ["metrics", "scan-method"] as const,
  activityHeatmap: ["metrics", "activity-heatmap"] as const,
  storePoints: ["store-points"] as const,
  leaderboard: (city?: string) => ["leaderboard", city ?? "all"] as const,
  rewards: ["rewards"] as const,
  influencerCampaigns: ["influencer-campaigns"] as const,
  scanFeed: ["scan-feed"] as const,
  spinHistory: ["spin-history"] as const,
  achievements: ["achievements"] as const,
};
