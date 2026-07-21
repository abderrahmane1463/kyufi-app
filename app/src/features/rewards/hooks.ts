import { useQuery } from "@tanstack/react-query";
import { repository } from "@/lib/repository";
import { queryKeys } from "@/lib/query-client";
import { useRewards } from "@/features/game/hooks";

export { useRewards };

export function useSpinHistory() {
  return useQuery({
    queryKey: queryKeys.spinHistory,
    queryFn: () => repository.getSpinHistory(),
    staleTime: 15_000,
  });
}
