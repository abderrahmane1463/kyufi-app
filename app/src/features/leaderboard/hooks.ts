import { useQuery } from "@tanstack/react-query";
import { repository } from "@/lib/repository";
import { queryKeys } from "@/lib/query-client";

export function useLeaderboard(city?: string) {
  return useQuery({
    queryKey: queryKeys.leaderboard(city),
    queryFn: () => repository.getLeaderboard(city),
    staleTime: 30_000,
  });
}
