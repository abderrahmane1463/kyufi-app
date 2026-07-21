import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MotionPage } from "@/components/layout/motion-page";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LeaderboardList } from "@/components/game";
import type { LeaderboardPersonView } from "@/components/game";
import { useLeaderboard } from "@/features/leaderboard/hooks";
import { useCurrentUser } from "@/hooks/use-current-user";
import { PRIORITY_CITY_IDS, getCityById } from "@/lib/constants/brand";

/** Domain badge IDs (from lib/mock/generators.ts) → display-ready labels. Kept at the feature layer so the generic LeaderboardList never needs to know about badge IDs. */
const BADGE_LABEL: Record<string, string> = {
  legende: "Légende",
  ambassadeur: "Ambassadeur",
  "serie-7-jours": "Série 7j",
};

export function LeaderboardPage() {
  const [city, setCity] = useState<string>("all");
  const navigate = useNavigate();
  const { data: entries, isLoading } = useLeaderboard(city);
  const { data: currentUser } = useCurrentUser();

  const people: LeaderboardPersonView[] = useMemo(
    () =>
      (entries ?? []).map((e) => ({
        id: e.uid,
        name: e.displayName,
        subtitle: getCityById(e.city)?.name,
        points: e.points,
        rank: e.rank,
        previousRank: e.previousRank,
        badges: e.badges.map((b) => BADGE_LABEL[b] ?? b),
        isCurrentUser: currentUser?.uid === e.uid,
      })),
    [entries, currentUser?.uid]
  );

  return (
    <MotionPage className="max-w-lg">
      <div className="mb-4 text-center">
        <h1 className="font-display text-2xl font-semibold">Classement</h1>
        <p className="mt-1 text-sm text-muted-foreground">Les plus grands fans de KYUFI, cette semaine.</p>
      </div>

      <Tabs value={city} onValueChange={setCity}>
        <TabsList className="mx-auto flex w-full max-w-full justify-start gap-1 overflow-x-auto no-scrollbar">
          <TabsTrigger value="all">Toutes les villes</TabsTrigger>
          {PRIORITY_CITY_IDS.map((id) => (
            <TabsTrigger key={id} value={id}>
              {getCityById(id)?.name}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="mt-2">
        <LeaderboardList
          entries={people}
          isLoading={isLoading}
          emptyActionLabel="Scanner un produit"
          onEmptyAction={() => navigate("/scan")}
        />
      </div>
    </MotionPage>
  );
}
