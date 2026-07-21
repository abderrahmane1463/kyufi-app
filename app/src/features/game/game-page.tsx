import { Link } from "react-router-dom";
import { Sparkles, Info, Gamepad2, ArrowRight } from "lucide-react";
import { MotionPage } from "@/components/layout/motion-page";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { GameHud } from "@/components/game";
import { SpinWheel } from "@/features/game/spin-wheel";
import { RewardRevealDialog } from "@/features/game/reward-reveal-dialog";
import { useRewards, useSpin } from "@/features/game/hooks";
import { useGameStore } from "@/store/useGameStore";
import { useCurrentUser } from "@/hooks/use-current-user";

export function GamePage() {
  const { data: rewards, isLoading } = useRewards();
  const { data: user } = useCurrentUser();
  const spin = useSpin();
  const { isSpinning, pendingResult, dailySpinsUsed, dailySpinLimit, revealResult } = useGameStore();

  // Achievements earned in "Attrape les feuilles" grant bonus spins here —
  // the two games share one reward loop rather than running two separate
  // currencies the player has to think about.
  const effectiveSpinLimit = dailySpinLimit + (user?.bonusSpins ?? 0);
  const spinsLeft = Math.max(0, effectiveSpinLimit - dailySpinsUsed);
  const canSpin = spinsLeft > 0 && !isSpinning && !spin.isPending;
  const isBusy = isSpinning || spin.isPending;

  return (
    <MotionPage className="flex max-w-lg flex-col items-center gap-6 text-center">
      <div>
        <h1 className="font-display text-2xl font-semibold">Roue KYUFI</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Tentez votre chance et gagnez des points, des réductions ou des produits.
        </p>
      </div>

      {user && (
        <GameHud
          points={user.points}
          streakDays={user.streakDays}
          spinsRemaining={spinsLeft}
          spinsTotal={effectiveSpinLimit}
          variant="card"
        />
      )}

      {isLoading || !rewards ? (
        <Skeleton className="h-80 w-80 rounded-full" />
      ) : (
        <SpinWheel
          rewards={rewards}
          isSpinning={isSpinning}
          targetRewardId={pendingResult?.reward.id}
          spinId={pendingResult?.result.id}
          onSpinComplete={revealResult}
        />
      )}

      <Button
        size="lg"
        variant="accent"
        className="w-full max-w-xs"
        disabled={!canSpin}
        onClick={() => spin.mutate()}
      >
        {isBusy ? <Spinner size={18} /> : <Sparkles className="h-4 w-4" />}
        {isBusy ? "Ça tourne..." : spinsLeft > 0 ? "Lancer la roue" : "Revenez demain"}
      </Button>

      <p className="text-xs text-muted-foreground">
        {spinsLeft > 0
          ? `${spinsLeft} essai${spinsLeft > 1 ? "s" : ""} disponible${spinsLeft > 1 ? "s" : ""} aujourd'hui`
          : "Nouvel essai disponible demain"}
      </p>

      <Card className="w-full border-kyufi-sky/40 bg-kyufi-sky/10 text-left">
        <CardContent className="flex gap-3 p-4">
          <Info className="h-5 w-5 shrink-0 text-kyufi-pine" />
          <p className="text-xs text-muted-foreground">
            Un essai gratuit par jour. Scannez un produit KYUFI pour débloquer un essai supplémentaire.
          </p>
        </CardContent>
      </Card>

      <Link to="/play" className="w-full">
        <Card className="w-full border-kyufi-raspberry/40 bg-kyufi-raspberry/5 text-left transition-colors hover:bg-kyufi-raspberry/10">
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-kyufi-raspberry/15">
              <Gamepad2 className="h-5 w-5 text-kyufi-raspberry" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold">Nouveau : Attrape les feuilles</p>
              <p className="text-xs text-muted-foreground">Un mini-jeu d'adresse — les succès débloquent des essais bonus ici.</p>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-kyufi-raspberry" />
          </CardContent>
        </Card>
      </Link>

      <RewardRevealDialog />
    </MotionPage>
  );
}
