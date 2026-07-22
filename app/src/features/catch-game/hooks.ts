import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { repository } from "@/lib/repository";
import { queryKeys } from "@/lib/query-client";
import { track } from "@/lib/analytics";
import type { GameOverSummary } from "@/features/catch-game/engine";
import type { FlavorId } from "@/lib/constants/brand";

type SubmitGameResultInput = GameOverSummary & { chosenFlavorId?: FlavorId; pourAccuracy?: number };

export function useAchievements() {
  return useQuery({
    queryKey: queryKeys.achievements,
    queryFn: () => repository.getAchievements(),
    staleTime: 30_000,
  });
}

export function useSubmitGameResult() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (summary: SubmitGameResultInput) => {
      track("catch_game_over", {
        score: summary.score,
        maxCombo: summary.maxCombo,
        endReason: summary.endReason,
      });
      return repository.submitGameResult(summary);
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
