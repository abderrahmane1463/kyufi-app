import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { repository } from "@/lib/repository";
import { queryKeys } from "@/lib/query-client";
import { track } from "@/lib/analytics";
import type { FlavorId } from "@/lib/constants/brand";

export function useAchievements() {
  return useQuery({
    queryKey: queryKeys.achievements,
    queryFn: () => repository.getAchievements(),
    staleTime: 30_000,
  });
}

interface SubmitGameResultInput {
  chosenFlavorId: FlavorId;
  pourAccuracy: number;
  mixQuality: number;
  prepDurationMs: number;
}

export function useSubmitGameResult() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: SubmitGameResultInput) => {
      track("catch_game_over", { flavorId: input.chosenFlavorId, prepDurationMs: input.prepDurationMs });
      return repository.submitGameResult(input);
    },
    onSuccess: (result) => {
      if (result.newlyUnlockedAchievements.length > 0) {
        track("achievement_unlocked", { ids: result.newlyUnlockedAchievements });
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.user });
      queryClient.invalidateQueries({ queryKey: queryKeys.achievements });
    },
  });
}
