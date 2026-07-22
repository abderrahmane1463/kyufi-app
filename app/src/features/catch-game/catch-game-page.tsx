import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { MotionPage } from "@/components/layout/motion-page";
import { GameCanvas } from "@/features/catch-game/components/game-canvas";
import { HudOverlay } from "@/features/catch-game/components/hud-overlay";
import { StartScreen } from "@/features/catch-game/components/start-screen";
import { PauseOverlay } from "@/features/catch-game/components/pause-overlay";
import { PourScreen } from "@/features/catch-game/components/pour-screen";
import { GameOverScreen } from "@/features/catch-game/components/game-over-screen";
import { useGameEngine } from "@/features/catch-game/hooks/use-game-engine";
import { useSubmitGameResult } from "@/features/catch-game/hooks";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useToast } from "@/components/ui/use-toast";
import { track } from "@/lib/analytics";
import { getFlavorById } from "@/lib/constants/brand";
import type { FlavorId } from "@/lib/constants/brand";
import type { GameOverSummary } from "@/features/catch-game/engine";

type Phase = "start" | "running" | "paused" | "pouring" | "game-over";

export function CatchGamePage() {
  const navigate = useNavigate();
  const { data: user } = useCurrentUser();
  const { toast } = useToast();
  const submitResult = useSubmitGameResult();

  const [phase, setPhase] = useState<Phase>("start");
  const [summary, setSummary] = useState<GameOverSummary | null>(null);
  const [chosenFlavorId, setChosenFlavorId] = useState<FlavorId | null>(null);

  const handleGameOver = useCallback((finalSummary: GameOverSummary) => {
    // Don't submit yet — the round isn't over until the pour phase adds its
    // own accuracy score, so both feed into one combined result.
    setSummary(finalSummary);
    setPhase("pouring");
  }, []);

  const { canvasRef, containerRef, snapshot, start, pause, resume } = useGameEngine({
    onGameOver: handleGameOver,
  });

  function handleStart(flavorId: FlavorId) {
    track("catch_game_started");
    submitResult.reset();
    setSummary(null);
    setChosenFlavorId(flavorId);
    setPhase("running");
    start();
  }

  function handlePourComplete(pourAccuracy: number) {
    if (!summary) return;
    setPhase("game-over");
    submitResult.mutate(
      { ...summary, chosenFlavorId: chosenFlavorId ?? undefined, pourAccuracy },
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

  function handleReplay() {
    // Back to flavor selection rather than instantly re-spinning — the player might want a different tea this time.
    submitResult.reset();
    setSummary(null);
    setPhase("start");
  }

  function handlePause() {
    pause();
    setPhase("paused");
  }

  function handleResume() {
    resume();
    setPhase("running");
  }

  function handleQuitToGame() {
    navigate("/game");
  }

  return (
    <MotionPage className="mx-auto flex max-w-lg flex-col gap-4">
      <div className="text-center">
        <h1 className="font-display text-2xl font-semibold">Attrape les feuilles</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Choisis ton parfum, attrape-le, puis apprends le bon dosage pour un thé parfait.
        </p>
      </div>

      <div className="relative aspect-[3/4] w-full shadow-premium-lg">
        <GameCanvas containerRef={containerRef} canvasRef={canvasRef} />

        {snapshot && phase === "running" && <HudOverlay snapshot={snapshot} onPause={handlePause} />}

        <AnimatePresence>
          {phase === "start" && <StartScreen key="start" highScore={user?.gameHighScore ?? 0} onStart={handleStart} />}
          {phase === "paused" && <PauseOverlay key="pause" onResume={handleResume} onQuit={handleQuitToGame} />}
          {phase === "pouring" && chosenFlavorId && (
            <PourScreen key="pouring" flavor={getFlavorById(chosenFlavorId)!} onComplete={handlePourComplete} />
          )}
          {phase === "game-over" && summary && (
            <GameOverScreen
              key="game-over"
              summary={summary}
              result={submitResult.data}
              isSubmitting={submitResult.isPending}
              onReplay={handleReplay}
              onQuit={handleQuitToGame}
            />
          )}
        </AnimatePresence>
      </div>
    </MotionPage>
  );
}
