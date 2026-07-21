import { useQuery } from "@tanstack/react-query";
import { repository } from "@/lib/repository";
import { queryKeys } from "@/lib/query-client";

export function useDailyMetrics() {
  return useQuery({ queryKey: queryKeys.dailyMetrics, queryFn: () => repository.getDailyMetrics(), staleTime: 60_000 });
}

export function useCityMetrics() {
  return useQuery({ queryKey: queryKeys.cityMetrics, queryFn: () => repository.getCityMetrics(), staleTime: 60_000 });
}

export function useFlavorMetrics() {
  return useQuery({
    queryKey: queryKeys.flavorMetrics,
    queryFn: () => repository.getFlavorMetrics(),
    staleTime: 60_000,
  });
}

export function useScanMethodMetrics() {
  return useQuery({
    queryKey: queryKeys.scanMethodMetrics,
    queryFn: () => repository.getScanMethodMetrics(),
    staleTime: 60_000,
  });
}

export function useActivityHeatmap() {
  return useQuery({
    queryKey: queryKeys.activityHeatmap,
    queryFn: () => repository.getActivityHeatmap(),
    staleTime: 60_000,
  });
}

export function useInfluencerCampaigns() {
  return useQuery({
    queryKey: queryKeys.influencerCampaigns,
    queryFn: () => repository.getInfluencerCampaigns(),
    staleTime: 60_000,
  });
}

export function useScanFeed() {
  return useQuery({
    queryKey: queryKeys.scanFeed,
    queryFn: () => repository.getScanFeed(),
    staleTime: 20_000,
    refetchInterval: 20_000,
  });
}
