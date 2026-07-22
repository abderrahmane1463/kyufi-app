import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { ScanLine, Sparkles, Trophy, ArrowRight, Flame, Award, MapPin, Gift } from "lucide-react";
import { MotionPage } from "@/components/layout/motion-page";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useSpinHistory } from "@/features/rewards/hooks";
import { SpinPromptOverlay } from "@/features/home/spin-prompt-overlay";
import { useGameStore } from "@/store/useGameStore";
import { FLAGSHIP_FLAVOR, BRAND } from "@/lib/constants/brand";

function todaysPromptKey() {
  return `kyufi:spin-prompt-shown:${new Date().toISOString().slice(0, 10)}`;
}

export function HomePage() {
  const { data: user, isLoading } = useCurrentUser();
  const { data: spinHistory } = useSpinHistory();
  const { dailySpinsUsed, dailySpinLimit } = useGameStore();
  const [showSpinPrompt, setShowSpinPrompt] = useState(false);

  const pendingClaim = spinHistory?.find((entry) => !entry.result.claimed);

  useEffect(() => {
    if (!user) return;
    const spinsLeft = Math.max(0, dailySpinLimit + (user.bonusSpins ?? 0) - dailySpinsUsed);
    if (spinsLeft > 0 && !localStorage.getItem(todaysPromptKey())) {
      setShowSpinPrompt(true);
    }
  }, [user, dailySpinLimit, dailySpinsUsed]);

  function dismissSpinPrompt() {
    localStorage.setItem(todaysPromptKey(), "1");
    setShowSpinPrompt(false);
  }

  return (
    <>
      <AnimatePresence>{showSpinPrompt && <SpinPromptOverlay onDismiss={dismissSpinPrompt} />}</AnimatePresence>
      <MotionPage className="max-w-2xl space-y-6">
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-kyufi-pine to-[#0a8f58] p-6 text-white shadow-premium-lg">
        <p className="text-sm font-medium text-white/80">Bonjour{user ? `, ${user.displayName.split(" ")[0]}` : ""} 👋</p>
        <h1 className="mt-1 font-display text-3xl font-semibold leading-tight">
          {BRAND.keyMessage}
        </h1>

        {isLoading ? (
          <Skeleton className="mt-5 h-16 w-full bg-white/20" />
        ) : (
          <div className="mt-5 flex items-center gap-6">
            <Stat label="Points" value={user?.points ?? 0} />
            <Stat label="Scans" value={user?.scans ?? 0} />
            {(user?.streakDays ?? 0) > 0 && (
              <div className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5">
                <Flame className="h-4 w-4" />
                <span className="text-sm font-semibold">{user?.streakDays} jours</span>
              </div>
            )}
          </div>
        )}
      </section>

      {pendingClaim && (
        <Link to="/scan">
          <Card className="border-kyufi-yellow/50 bg-kyufi-yellow/10 transition-colors hover:bg-kyufi-yellow/20">
            <CardContent className="flex items-center gap-4 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-kyufi-yellow/30">
                <Gift className="h-5 w-5 text-amber-800" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold">Gain en attente : {pendingClaim.reward.label}</p>
                <p className="text-xs text-muted-foreground">Scannez un produit KYUFI pour le débloquer.</p>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-amber-800" />
            </CardContent>
          </Card>
        </Link>
      )}

      <section className="grid grid-cols-2 gap-4">
        <QuickAction to="/scan" icon={ScanLine} label="Scanner un produit" desc="Gagnez des points" tone="pine" />
        <QuickAction to="/game" icon={Sparkles} label="Jouer" desc="Tentez votre chance" tone="raspberry" />
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">Produit du moment</h2>
          <Link to="/rewards" className="flex items-center text-sm font-semibold text-kyufi-pine">
            Voir tout <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </div>
        <Card className="overflow-hidden">
          <div className="flex">
            <img
              src={FLAGSHIP_FLAVOR.image.sucre}
              alt={FLAGSHIP_FLAVOR.name}
              className="h-36 w-28 object-cover"
            />
            <CardContent className="flex flex-1 flex-col justify-center gap-1 p-4">
              <span className="text-xs font-semibold uppercase tracking-wide text-kyufi-pine">Produit phare</span>
              <h3 className="font-display text-lg font-semibold">{FLAGSHIP_FLAVOR.name}</h3>
              <p className="text-sm text-muted-foreground">Prêt en {BRAND.prepTimeSeconds} secondes, chaud ou glacé.</p>
            </CardContent>
          </div>
        </Card>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">Vos badges</h2>
          <Link to="/leaderboard" className="flex items-center text-sm font-semibold text-kyufi-pine">
            Classement <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </div>
        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
          {["Premier scan", "Série 3 jours", "Explorateur de saveurs"].map((badge, i) => (
            <motion.div
              key={badge}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.08 }}
              className="flex min-w-[140px] flex-col items-center gap-2 rounded-2xl border border-border bg-card p-4 text-center"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-kyufi-yellow/25">
                <Award className="h-6 w-6 text-amber-700" />
              </div>
              <span className="text-xs font-semibold">{badge}</span>
            </motion.div>
          ))}
        </div>
      </section>

      <section>
        <Link to="/points-de-vente">
          <Card className="border-kyufi-pine/30 bg-kyufi-pine/5 transition-colors hover:bg-kyufi-pine/10">
            <CardContent className="flex items-center gap-4 p-5">
              <MapPin className="h-8 w-8 shrink-0 text-kyufi-pine" />
              <div className="flex-1">
                <p className="text-sm font-semibold">Points de vente & dégustations</p>
                <p className="text-xs text-muted-foreground">Trouvez KYUFI près de chez vous, ou testez-le gratuitement.</p>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-kyufi-pine" />
            </CardContent>
          </Card>
        </Link>
      </section>

      <section>
        <Card className="border-kyufi-sky/40 bg-kyufi-sky/10">
          <CardContent className="flex items-center gap-4 p-5">
            <Trophy className="h-8 w-8 shrink-0 text-kyufi-pine" />
            <div className="flex-1">
              <p className="text-sm font-semibold">KYUFI n'est pas en rayon près de chez vous ?</p>
              <p className="text-xs text-muted-foreground">Demandez-le à votre épicier en un clic.</p>
            </div>
            <Button size="sm" variant="outline" asChild>
              <Link to="/scan?intent=store-request">Demander</Link>
            </Button>
          </CardContent>
        </Card>
      </section>
      </MotionPage>
    </>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <AnimatedNumber value={value} className="font-display text-2xl font-bold leading-none" />
      <p className="text-xs text-white/75">{label}</p>
    </div>
  );
}

function QuickAction({
  to,
  icon: Icon,
  label,
  desc,
  tone,
}: {
  to: string;
  icon: typeof ScanLine;
  label: string;
  desc: string;
  tone: "pine" | "raspberry";
}) {
  return (
    <Link to={to}>
      <motion.div
        whileTap={{ scale: 0.97 }}
        className={
          tone === "pine"
            ? "flex h-full flex-col justify-between rounded-2xl bg-kyufi-pine p-4 text-white shadow-premium"
            : "flex h-full flex-col justify-between rounded-2xl bg-kyufi-raspberry p-4 text-white shadow-premium"
        }
      >
        <Icon className="h-6 w-6" />
        <div className="mt-6">
          <p className="font-display text-base font-semibold">{label}</p>
          <p className="text-xs text-white/80">{desc}</p>
        </div>
      </motion.div>
    </Link>
  );
}
