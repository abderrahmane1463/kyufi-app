import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ScanLine, Sparkles, Trophy, ArrowRight, Flame, Award } from "lucide-react";
import { MotionPage } from "@/components/layout/motion-page";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { useCurrentUser } from "@/hooks/use-current-user";
import { FLAGSHIP_FLAVOR, BRAND } from "@/lib/constants/brand";

export function HomePage() {
  const { data: user, isLoading } = useCurrentUser();

  return (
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
