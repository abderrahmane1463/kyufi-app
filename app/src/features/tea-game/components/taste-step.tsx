import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Star, RotateCcw, Home, Sparkles, Trophy, Leaf, ShieldCheck } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { Confetti } from "@/components/brand/confetti";
import { ACHIEVEMENTS_BY_ID } from "@/lib/constants/achievements";
import { STAR_LABELS } from "@/lib/constants/tea-game-scoring";
import type { Flavor } from "@/lib/constants/brand";
import type { GameResult } from "@/types";

const ACHIEVEMENT_ICONS: Record<string, LucideIcon> = {
  sparkles: Sparkles,
  flame: Trophy,
  leaf: Leaf,
  "shield-check": ShieldCheck,
  trophy: Trophy,
  star: Star,
};

interface TasteStepProps {
  flavor: Flavor;
  result?: GameResult;
  isSubmitting: boolean;
  onReplay: () => void;
  onQuit: () => void;
}

/** Step 5 + end screen — the quality reveal. Stars, score breakdown, XP/points, achievements, replay. */
export function TasteStep({ flavor, result, isSubmitting, onReplay, onQuit }: TasteStepProps) {
  const hasUnlocks = (result?.newlyUnlockedAchievements.length ?? 0) > 0;
  const stars = result?.stars ?? 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="absolute inset-0 z-20 flex flex-col overflow-y-auto rounded-3xl bg-kyufi-pine p-6 text-white"
    >
      {stars === 5 && <Confetti count={50} />}

      <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
        <div
          className="flex h-16 w-16 items-center justify-center rounded-full shadow-premium"
          style={{ backgroundColor: flavor.color }}
        >
          <Sparkles className="h-7 w-7 text-white" />
        </div>

        {isSubmitting || !result ? (
          <div className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm">
            <Spinner size={16} /> Dégustation en cours...
          </div>
        ) : (
          <>
            <div className="flex gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.15 + i * 0.08, type: "spring", stiffness: 300 }}
                >
                  <Star
                    className={`h-7 w-7 ${i < stars ? "text-kyufi-yellow" : "text-white/20"}`}
                    fill={i < stars ? "currentColor" : "none"}
                  />
                </motion.div>
              ))}
            </div>
            <p className="font-display text-xl font-semibold">{STAR_LABELS[stars] ?? ""}</p>

            <p className="font-display text-4xl font-bold">
              <AnimatedNumber value={result.totalScore} startFromZero duration={1} />
              <span className="text-lg font-normal text-white/60"> /200</span>
            </p>

            <div className="w-full max-w-xs space-y-3">
              <div className="grid grid-cols-2 gap-2 text-left text-xs">
                <ScoreLine label="Eau" value={result.scoreBreakdown.water} max={50} />
                <ScoreLine label="Timing" value={result.scoreBreakdown.timing} max={25} />
                <ScoreLine label="Mélange" value={result.scoreBreakdown.mixing} max={15} />
                <ScoreLine label="Rapidité" value={result.scoreBreakdown.speed} max={10} />
              </div>
              {result.scoreBreakdown.perfectBonus > 0 && (
                <div className="rounded-2xl bg-kyufi-yellow/20 px-4 py-2 text-sm font-semibold">
                  + Bonus tasse parfaite : {result.scoreBreakdown.perfectBonus}
                </div>
              )}

              <div className="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3">
                <span className="text-sm">XP gagnée</span>
                <span className="font-display font-bold">+{result.xpEarned}</span>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3">
                <span className="text-sm">Points crédités</span>
                <span className="font-display font-bold">+{result.pointsEarned}</span>
              </div>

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

              <Link to="/leaderboard" className="block text-center text-xs font-medium text-white/70 underline underline-offset-4">
                Voir le classement
              </Link>
            </div>
          </>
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

function ScoreLine({ label, value, max }: { label: string; value: number; max: number }) {
  return (
    <div className="rounded-xl bg-white/10 px-3 py-2">
      <div className="flex items-center justify-between">
        <span className="text-white/70">{label}</span>
        <span className="font-semibold">
          {value}/{max}
        </span>
      </div>
    </div>
  );
}
