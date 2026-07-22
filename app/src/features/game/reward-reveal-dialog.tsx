import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Confetti } from "@/components/brand/confetti";
import { Badge } from "@/components/ui/badge";
import { TierBadge } from "@/components/ui/tier-badge";
import { useGameStore } from "@/store/useGameStore";
import { Gift, Sparkles, Trophy, Percent, Crown, RefreshCw, ScanLine } from "lucide-react";

const ICONS = { gift: Gift, sparkles: Sparkles, trophy: Trophy, percent: Percent, crown: Crown, "refresh-cw": RefreshCw };

/** The "Results" screen — this dialog IS the game's results moment (see UX_DESIGN.md Screen M). */
export function RewardRevealDialog() {
  const { isRevealOpen, lastResult, closeReveal } = useGameStore();
  const navigate = useNavigate();
  if (!lastResult) return null;

  const { reward, result } = lastResult;
  const Icon = ICONS[reward.icon as keyof typeof ICONS] ?? Gift;
  const isWin = reward.tier !== "none";
  const needsValidation = isWin && !result.claimed;

  function goScan() {
    closeReveal();
    navigate("/scan");
  }

  return (
    <Dialog open={isRevealOpen} onOpenChange={(open) => !open && closeReveal()}>
      <DialogContent className="text-center">
        {isWin && <Confetti count={reward.tier === "jackpot" || reward.tier === "large" ? 90 : 45} />}

        <DialogHeader className="items-center">
          <div
            className="mb-3 flex h-20 w-20 items-center justify-center rounded-full shadow-premium"
            style={{ backgroundColor: reward.color }}
          >
            <Icon className="h-9 w-9 text-white" />
          </div>
          <DialogTitle>{isWin ? "Félicitations !" : "Pas de chance cette fois"}</DialogTitle>
          <DialogDescription>{reward.description}</DialogDescription>
        </DialogHeader>

        <div className="my-4 rounded-2xl bg-muted p-4">
          <div className="mb-2 flex justify-center">
            <TierBadge tier={reward.tier} />
          </div>
          <p className="font-display text-2xl font-bold">{reward.label}</p>
          {isWin && (
            <div className="mt-2 flex items-center justify-center gap-2">
              <Badge variant="outline">Code : {result.redemptionCode}</Badge>
            </div>
          )}
        </div>

        {needsValidation && (
          <div className="mb-4 flex items-center gap-3 rounded-2xl border border-kyufi-yellow/50 bg-kyufi-yellow/10 p-3 text-left">
            <ScanLine className="h-5 w-5 shrink-0 text-amber-700" />
            <p className="text-xs text-amber-900">
              <strong className="font-semibold">Gain en attente.</strong> Scannez un produit KYUFI pour le valider et
              recevoir vos points.
            </p>
          </div>
        )}

        {isWin && reward.tier !== "small" && (
          <p className="mb-4 text-xs text-muted-foreground">
            Présentez ce code chez un revendeur partenaire pour le récupérer.
          </p>
        )}

        {needsValidation ? (
          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={closeReveal}>
              Plus tard
            </Button>
            <Button className="flex-1" onClick={goScan}>
              <ScanLine className="h-4 w-4" /> Scanner
            </Button>
          </div>
        ) : (
          <Button className="w-full" onClick={closeReveal}>
            {isWin ? "Super !" : "Compris"}
          </Button>
        )}
      </DialogContent>
    </Dialog>
  );
}
