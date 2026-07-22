import { motion } from "framer-motion";
import { RotateCcw, Home, Sparkles, Flame, Leaf, ShieldCheck, Trophy, Star } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { Confetti } from "@/components/brand/confetti";
import { ACHIEVEMENTS_BY_ID } from "@/lib/constants/achievements";
import type { GameOverSummary } from "@/features/catch-game/engine";
import type { GameResult } from "@/types";

const ACHIEVEMENT_ICONS: Record<string, LucideIcon> = {
  sparkles: Sparkles,
  flame: Flame,
  leaf: Leaf,
  "shield-check": ShieldCheck,
  trophy: Trophy,
  star: Star,
};

interface GameOverScreenProps {
  summary: GameOverSummary;
  result?: GameResult;
  isSubmitting: boolean;
  onReplay: () => void;
  onQuit: () => void;
}

export function GameOverScreen({ summary, result, isSubmitting, onReplay, onQuit }: GameOverScreenProps) {
  const hasUnlocks = (result?.newlyUnlockedAchievements.length ?? 0) > 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="absolute inset-0 z-20 flex flex-col overflow-y-auto rounded-3xl bg-kyufi-pine p-6 text-white"
    >
      {hasUnlocks && <Confetti count={40} />}

      <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
        <p className="text-sm font-medium text-white/75">
          {summary.endReason === "timeout" ? "Partie terminée — temps écoulé !" : "Partie terminée — plus de vies"}
        </p>

        <div>
          <p className="font-display text-5xl font-bold">
            <AnimatedNumber value={summary.score} startFromZero duration={1.1} />
          </p>
          <p className="text-sm text-white/75">points</p>
        </div>

        <div className="flex gap-6 text-sm text-white/85">
          <Stat label="Combo max" value={`x${summary.maxCombo}`} />
          <Stat label="Attrapées" value={summary.itemsCaught} />
          <Stat label="Ratées" value={summary.itemsMissed} />
        </div>

        {isSubmitting ? (
          <div className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm">
            <Spinner size={16} /> Calcul des récompenses...
          </div>
        ) : (
          result && (
            <div className="w-full max-w-xs space-y-3">
              <div className="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3">
                <span className="text-sm">XP gagnée</span>
                <span className="font-display font-bold">+{result.xpEarned}</span>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3">
                <span className="text-sm">Points crédités</span>
                <span className="font-display font-bold">+{result.pointsEarned}</span>
              </div>

              {result.pourAccuracy !== undefined && (
                <div className="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3">
                  <span className="text-sm">Précision du dosage</span>
                  <span className="font-display font-bold">{Math.round(result.pourAccuracy * 100)}%</span>
                </div>
              )}

              {hasUnlocks && (
                <div className="space-y-2 pt-2 text-left">
                  <p className="text-center text-xs font-semibold uppercase tracking-wide text-white/70">
                    Succès débloqués
                  </p>
                  {result.newlyUnlockedAchievements.map((id) => {
                    const achievement = ACHIEVEMENTS_BY_ID.get(id);
                    if (!achievement) return null;
                    const Icon = ACHIEVEMENT_ICONS[achievement.icon] ?? Star;
                    return (
                      <motion.div
                        key={id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-3 rounded-2xl bg-kyufi-yellow/20 px-3 py-2"
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-kyufi-yellow text-kyufi-black">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">{achievement.label}</p>
                          <p className="truncate text-xs text-white/70">{achievement.description}</p>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>
          )
        )}
      </div>

      <div className="mt-4 flex gap-3">
        <Button variant="outline" className="flex-1 border-white text-white hover:bg-white/10" onClick={onQuit}>
          <Home className="h-4 w-4" /> Quitter
        </Button>
        <Button variant="accent" className="flex-1" onClick={onReplay} disabled={isSubmitting}>
          <RotateCcw className="h-4 w-4" /> Rejouer
        </Button>
      </div>
    </motion.div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <p className="font-display text-lg font-bold">{value}</p>
      <p className="text-xs text-white/70">{label}</p>
    </div>
  );
}
