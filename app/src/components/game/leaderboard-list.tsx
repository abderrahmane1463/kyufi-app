import { Trophy } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { LeaderboardPodium } from "@/components/game/leaderboard-podium";
import { LeaderboardRow } from "@/components/game/leaderboard-row";
import type { LeaderboardPersonView } from "@/components/game/types";

interface LeaderboardListProps {
  entries: LeaderboardPersonView[];
  isLoading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
}

/**
 * The full leaderboard experience — podium + ranked list + loading and
 * empty states baked in, so any screen that needs "a leaderboard" gets a
 * complete, considered component rather than having to remember to wire
 * up all three states itself every time.
 */
export function LeaderboardList({
  entries,
  isLoading,
  emptyTitle = "Personne n'est encore classé ici",
  emptyDescription = "Soyez le premier ! Scannez un produit pour commencer.",
  emptyActionLabel,
  onEmptyAction,
}: LeaderboardListProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-end justify-center gap-3 px-4 pt-6">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-28 flex-1 rounded-2xl" />
          ))}
        </div>
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <EmptyState
        icon={Trophy}
        title={emptyTitle}
        description={emptyDescription}
        actionLabel={emptyActionLabel}
        onAction={onEmptyAction}
      />
    );
  }

  const top3 = entries.slice(0, 3);
  const rest = entries.slice(3);

  return (
    <div>
      {top3.length === 3 && (
        <LeaderboardPodium top3={top3 as [LeaderboardPersonView, LeaderboardPersonView, LeaderboardPersonView]} />
      )}
      <div className="mt-4 space-y-2">
        {(top3.length === 3 ? rest : entries).map((person, i) => (
          <LeaderboardRow key={person.id} person={person} index={i} />
        ))}
      </div>
    </div>
  );
}
