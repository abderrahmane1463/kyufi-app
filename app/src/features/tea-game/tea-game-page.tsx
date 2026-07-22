import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, Trophy } from "lucide-react";
import { MotionPage } from "@/components/layout/motion-page";
import { Button } from "@/components/ui/button";
import { FlavorStep } from "@/features/tea-game/components/flavor-step";
import { StickStep } from "@/features/tea-game/components/stick-step";
import { PourStep } from "@/features/tea-game/components/pour-step";
import { MixStep } from "@/features/tea-game/components/mix-step";
import { TasteStep } from "@/features/tea-game/components/taste-step";
import { EnergyUpsell } from "@/features/tea-game/components/energy-upsell";
import { GameTopBar } from "@/features/tea-game/components/game-top-bar";
import { useSubmitGameResult } from "@/features/tea-game/hooks";
import { useTeaGameStore } from "@/store/useTeaGameStore";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useToast } from "@/components/ui/use-toast";
import { track } from "@/lib/analytics";
import { getFlavorById } from "@/lib/constants/brand";
import { computeScoreBreakdown } from "@/lib/constants/tea-game-scoring";
import type { FlavorId } from "@/lib/constants/brand";

type Phase = "start" | "flavor" | "stick" | "pour" | "mix" | "taste";

export function TeaGamePage() {
  const navigate = useNavigate();
  const { data: user } = useCurrentUser();
  const { toast } = useToast();
  const submitResult = useSubmitGameResult();
  const { dailyPlaysUsed, dailyPlayLimit, bonusPlays, registerPlay } = useTeaGameStore();

  const [phase, setPhase] = useState<Phase>("start");
  const [chosenFlavorId, setChosenFlavorId] = useState<FlavorId | null>(null);
  const [pourAccuracy, setPourAccuracy] = useState(0);
  const [liveScore, setLiveScore] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);

  const startTimeRef = useRef<number>(0);
  const flavor = chosenFlavorId ? getFlavorById(chosenFlavorId) : undefined;

  const playsLeft = Math.max(0, dailyPlayLimit + bonusPlays - dailyPlaysUsed);
  const isPlaying = phase !== "start" && phase !== "taste";

  useEffect(() => {
    if (!isPlaying) return;
    const interval = window.setInterval(() => setElapsedMs(Date.now() - startTimeRef.current), 200);
    return () => window.clearInterval(interval);
  }, [isPlaying]);

  const handleBeginPrep = useCallback(() => {
    track("catch_game_started");
    submitResult.reset();
    setChosenFlavorId(null);
    setPourAccuracy(0);
    setLiveScore(0);
    setElapsedMs(0);
    startTimeRef.current = Date.now();
    setPhase("flavor");
  }, [submitResult]);

  function handleFlavorSelected(flavorId: FlavorId) {
    setChosenFlavorId(flavorId);
    setPhase("stick");
  }

  function handleStickComplete() {
    setPhase("pour");
  }

  function handlePourComplete(accuracy: number) {
    setPourAccuracy(accuracy);
    const waterScore = computeScoreBreakdown({ pourAccuracy: accuracy, mixQuality: 0, prepDurationMs: 0 }).water;
    setLiveScore((s) => s + waterScore);
    setPhase("mix");
  }

  function handleMixComplete(mixQuality: number) {
    const mixScore = computeScoreBreakdown({ pourAccuracy: 0, mixQuality, prepDurationMs: 0 }).mixing;
    setLiveScore((s) => s + mixScore);

    const prepDurationMs = Date.now() - startTimeRef.current;
    registerPlay();
    setPhase("taste");

    if (!chosenFlavorId) return;
    submitResult.mutate(
      { chosenFlavorId, pourAccuracy, mixQuality, prepDurationMs },
      {
        onSuccess: (result) => {
          if (result.newlyUnlockedAchievements.length > 0) {
            toast({
              title: "Succès débloqué !",
              description: `${result.newlyUnlockedAchievements.length} nouveau(x) succès — voir le récapitulatif.`,
              variant: "reward",
            });
          }
        },
      }
    );
  }

  function handleQuitToGame() {
    navigate("/game");
  }

  return (
    <MotionPage className="mx-auto flex max-w-lg flex-col gap-4">
      <div className="text-center">
        <h1 className="font-display text-2xl font-semibold">KYUFI Perfect Tea Challenge</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Préparez le thé parfait avant que KYUFI ne le fasse pour vous.
        </p>
      </div>

      <div className="relative aspect-[3/4] w-full shadow-premium-lg">
        {isPlaying && <GameTopBar step={stepNumber(phase)} elapsedMs={elapsedMs} score={liveScore} />}

        <AnimatePresence mode="wait">
          {phase === "start" &&
            (playsLeft > 0 ? (
              <StartCard key="start" highScore={user?.gameHighScore ?? 0} playsLeft={playsLeft} onStart={handleBeginPrep} />
            ) : (
              <EnergyUpsell key="energy" />
            ))}
          {phase === "flavor" && <FlavorStep key="flavor" onSelect={handleFlavorSelected} />}
          {phase === "stick" && flavor && <StickStep key="stick" flavor={flavor} onComplete={handleStickComplete} />}
          {phase === "pour" && flavor && <PourStep key="pour" flavor={flavor} onComplete={handlePourComplete} />}
          {phase === "mix" && flavor && <MixStep key="mix" flavor={flavor} onComplete={handleMixComplete} />}
          {phase === "taste" && flavor && (
            <TasteStep
              key="taste"
              flavor={flavor}
              result={submitResult.data}
              isSubmitting={submitResult.isPending}
              onReplay={handleBeginPrep}
              onQuit={handleQuitToGame}
            />
          )}
        </AnimatePresence>
      </div>
    </MotionPage>
  );
}

function stepNumber(phase: Phase): number {
  switch (phase) {
    case "flavor":
      return 1;
    case "stick":
      return 2;
    case "pour":
      return 3;
    case "mix":
      return 4;
    default:
      return 5;
  }
}

function StartCard({
  highScore,
  playsLeft,
  onStart,
}: {
  highScore: number;
  playsLeft: number;
  onStart: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-5 rounded-3xl bg-kyufi-pine/95 p-6 text-center text-white backdrop-blur-sm"
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/15">
        <Sparkles className="h-8 w-8" />
      </div>
      <div>
        <h2 className="font-display text-2xl font-semibold">Prêt à préparer votre thé ?</h2>
        <p className="mx-auto mt-2 max-w-xs text-sm text-white/85">
          Choisissez un parfum, ajoutez le stick, versez l'eau et mélangez — la précision fait tout.
        </p>
      </div>
      <div className="flex items-center gap-4 text-sm text-white/80">
        <span className="flex items-center gap-1.5">
          <Trophy className="h-4 w-4" /> Record : {highScore}/200
        </span>
      </div>
      <Button size="lg" variant="accent" onClick={onStart} className="w-full max-w-xs">
        Commencer ({playsLeft} essai{playsLeft > 1 ? "s" : ""} restant{playsLeft > 1 ? "s" : ""})
      </Button>
    </motion.div>
  );
}
