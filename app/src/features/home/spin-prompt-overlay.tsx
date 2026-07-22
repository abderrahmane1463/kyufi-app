import { useEffect } from "react";
import { motion } from "framer-motion";
import { X, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SpinWheel } from "@/features/game/spin-wheel";
import { useRewards, useSpin } from "@/features/game/hooks";
import { useGameStore } from "@/store/useGameStore";

interface SpinPromptOverlayProps {
  onDismiss: () => void;
}

/**
 * The viral hook: shown full-screen the moment Home loads (once per day, if
 * the free spin hasn't been used yet) — no navigating to find the wheel
 * first. Spinning stays instant and free; the win itself only becomes real
 * once the player validates it with a product scan (see reward-reveal-dialog.tsx).
 */
export function SpinPromptOverlay({ onDismiss }: SpinPromptOverlayProps) {
  const { data: rewards, isLoading } = useRewards();
  const spin = useSpin();
  const { isSpinning, pendingResult, isRevealOpen, revealResult } = useGameStore();

  // Once the wheel lands and the reveal dialog takes over, this overlay has done its job.
  useEffect(() => {
    if (isRevealOpen) onDismiss();
  }, [isRevealOpen, onDismiss]);

  const isBusy = isSpinning || spin.isPending;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-6 bg-gradient-to-b from-kyufi-pine to-[#043d26] px-6 text-center text-white safe-top safe-bottom"
    >
      <button
        type="button"
        onClick={onDismiss}
        className="absolute right-4 top-[calc(env(safe-area-inset-top,0px)+1rem)] flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white"
        aria-label="Plus tard"
      >
        <X className="h-4 w-4" />
      </button>

      <div>
        <p className="flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wide text-kyufi-yellow">
          <Sparkles className="h-3.5 w-3.5" /> Essai gratuit du jour
        </p>
        <h1 className="mt-2 font-display text-2xl font-semibold">Tournez la roue KYUFI !</h1>
        <p className="mt-1 text-sm text-white/80">
          Un gain vous attend — validez-le ensuite en scannant un produit.
        </p>
      </div>

      {isLoading || !rewards ? (
        <Skeleton className="h-72 w-72 rounded-full bg-white/10" />
      ) : (
        <SpinWheel
          rewards={rewards}
          isSpinning={isSpinning}
          targetRewardId={pendingResult?.reward.id}
          spinId={pendingResult?.result.id}
          onSpinComplete={revealResult}
        />
      )}

      <Button size="lg" variant="accent" className="w-full max-w-xs" disabled={isBusy} onClick={() => spin.mutate()}>
        {isBusy ? "Ça tourne..." : "Lancer la roue"}
      </Button>

      <button
        type="button"
        onClick={onDismiss}
        className="text-sm font-medium text-white/70 underline underline-offset-4"
      >
        Plus tard
      </button>
    </motion.div>
  );
}
