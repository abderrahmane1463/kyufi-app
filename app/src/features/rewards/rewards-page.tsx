import { Gift, Sparkles, Trophy, Percent, Crown, RefreshCw, Clock } from "lucide-react";
import { MotionPage } from "@/components/layout/motion-page";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TierBadge } from "@/components/ui/tier-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { useRewards, useSpinHistory } from "@/features/rewards/hooks";
import { formatNumber } from "@/lib/utils";

const ICONS = { gift: Gift, sparkles: Sparkles, trophy: Trophy, percent: Percent, crown: Crown, "refresh-cw": RefreshCw };

export function RewardsPage() {
  const { data: rewards, isLoading: rewardsLoading } = useRewards();
  const { data: history, isLoading: historyLoading } = useSpinHistory();
  const catalogEntries = rewards?.filter((r) => r.tier !== "none") ?? [];

  return (
    <MotionPage className="max-w-lg">
      <div className="mb-4 text-center">
        <h1 className="font-display text-2xl font-semibold">Récompenses</h1>
        <p className="mt-1 text-sm text-muted-foreground">Ce que vous pouvez gagner, et ce que vous avez déjà gagné.</p>
      </div>

      <Tabs defaultValue="catalog">
        <TabsList className="mx-auto grid w-full max-w-xs grid-cols-2">
          <TabsTrigger value="catalog">Catalogue</TabsTrigger>
          <TabsTrigger value="history">Historique</TabsTrigger>
        </TabsList>

        <TabsContent value="catalog" className="space-y-3">
          {rewardsLoading || !rewards ? (
            Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-2xl" />)
          ) : catalogEntries.length === 0 ? (
            <EmptyState icon={Gift} title="Aucune récompense disponible" description="Le catalogue de récompenses n'est pas encore disponible." />
          ) : (
            catalogEntries.map((reward) => {
              const Icon = ICONS[reward.icon as keyof typeof ICONS] ?? Gift;
              return (
                <Card key={reward.id}>
                  <CardContent className="flex items-center gap-4 p-4">
                    <div
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full"
                      style={{ backgroundColor: reward.color }}
                    >
                      <Icon className="h-5 w-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold">{reward.label}</p>
                      <p className="text-xs text-muted-foreground">{reward.description}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1.5">
                      <TierBadge tier={reward.tier} />
                      <Badge variant="outline" className="text-[10px]">
                        {Math.round(reward.probability * 100)}%
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </TabsContent>

        <TabsContent value="history" className="space-y-3">
          {historyLoading ? (
            Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-2xl" />)
          ) : !history || history.length === 0 ? (
            <EmptyState icon={Clock} title="Aucun gain pour l'instant" description="Tentez la roue pour commencer votre historique." />
          ) : (
            history.map(({ result, reward }) => {
              const Icon = ICONS[reward.icon as keyof typeof ICONS] ?? Gift;
              return (
                <Card key={result.id}>
                  <CardContent className="flex items-center gap-4 p-4">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                      style={{ backgroundColor: reward.color }}
                    >
                      <Icon className="h-4 w-4 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold">{reward.label}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(result.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}
                        {reward.points > 0 && ` · +${formatNumber(reward.points)} pts`}
                      </p>
                    </div>
                    <Badge variant={!result.claimed ? "warning" : result.redeemed ? "success" : "secondary"}>
                      {!result.claimed ? "Scan requis" : result.redeemed ? "Récupéré" : "Validé"}
                    </Badge>
                  </CardContent>
                </Card>
              );
            })
          )}
        </TabsContent>
      </Tabs>
    </MotionPage>
  );
}
