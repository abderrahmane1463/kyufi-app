import { useMutation, useQueryClient } from "@tanstack/react-query";
import { repository } from "@/lib/repository";
import { queryKeys } from "@/lib/query-client";
import { track } from "@/lib/analytics";
import { useTeaGameStore } from "@/store/useTeaGameStore";
import type { FlavorId } from "@/lib/constants/brand";
import type { ScanEvent } from "@/types";

const SCAN_BONUS_TEA_GAME_PLAYS = 5;

export function useSubmitScan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: { method: ScanEvent["method"]; flavorId?: FlavorId }) => {
      track("scan_started", { method: input.method });
      return repository.submitScan(input);
    },
    onSuccess: (payload) => {
      track("scan_success", { flavorId: payload.scan.flavorId, points: payload.pointsAwarded });
      if (payload.claimedSpin) {
        track("spin_claimed", { rewardId: payload.claimedSpin.reward.id, points: payload.claimedSpin.reward.points });
      }
      // Product-activation loop: any successful scan tops up the Perfect Tea Challenge's daily energy.
      useTeaGameStore.getState().addBonusPlays(SCAN_BONUS_TEA_GAME_PLAYS);
      queryClient.invalidateQueries({ queryKey: queryKeys.user });
      queryClient.invalidateQueries({ queryKey: queryKeys.scanFeed });
      queryClient.invalidateQueries({ queryKey: queryKeys.spinHistory });
    },
    onError: () => {
      track("scan_failed");
    },
  });
}
