import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { repository } from "@/lib/repository";
import { queryKeys } from "@/lib/query-client";
import { useGameStore } from "@/store/useGameStore";
import { track } from "@/lib/analytics";

export function useRewards() {
  return useQuery({
    queryKey: queryKeys.rewards,
    queryFn: () => repository.getRewards(),
    staleTime: 5 * 60_000,
  });
}

export function useSpin() {
  const queryClient = useQueryClient();
  const { startSpin, setPendingResult } = useGameStore();

  return useMutation({
    mutationFn: async () => {
      startSpin();
      track("spin_started");
      return repository.spin();
    },
    onSuccess: (payload) => {
      // Wheel animation (not this callback) is what triggers the reveal —
      // see SpinWheel's onSpinComplete -> useGameStore.revealResult().
      setPendingResult(payload);
      track("spin_result", { rewardId: payload.reward.id, tier: payload.reward.tier });
      queryClient.invalidateQueries({ queryKey: queryKeys.user });
      queryClient.invalidateQueries({ queryKey: queryKeys.spinHistory });
    },
  });
}
