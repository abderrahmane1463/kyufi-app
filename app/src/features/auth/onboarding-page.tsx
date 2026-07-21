import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowLeft, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MotionPage } from "@/components/layout/motion-page";
import { Progress } from "@/components/ui/progress";
import { CITIES, FLAVORS, type FlavorId } from "@/lib/constants/brand";
import { cn } from "@/lib/utils";
import { useUserStore } from "@/store/useUserStore";
import { track } from "@/lib/analytics";
import type { UserProfile } from "@/types";

const AGE_RANGES: UserProfile["ageRange"][] = ["18-24", "25-34", "35-44", "45-55", "55+"];

const STEPS = ["name", "city", "age", "flavor"] as const;
type Step = (typeof STEPS)[number];

export function OnboardingPage() {
  const navigate = useNavigate();
  const completeOnboarding = useUserStore((s) => s.completeOnboarding);
  const [stepIndex, setStepIndex] = useState(0);
  const [name, setName] = useState("");
  const [city, setCity] = useState<string>();
  const [age, setAge] = useState<UserProfile["ageRange"]>();
  const [flavor, setFlavor] = useState<FlavorId>();

  const step: Step = STEPS[stepIndex];
  const progress = ((stepIndex + 1) / STEPS.length) * 100;

  const canContinue =
    (step === "name" && name.trim().length >= 2) ||
    (step === "city" && Boolean(city)) ||
    (step === "age" && Boolean(age)) ||
    (step === "flavor" && Boolean(flavor));

  function next() {
    if (stepIndex < STEPS.length - 1) {
      setStepIndex((i) => i + 1);
    } else {
      // TODO(firebase): repository.createUserProfile with the collected fields
      completeOnboarding();
      track("onboarding_complete", { city, age, flavor });
      navigate("/", { replace: true });
    }
  }

  return (
    <MotionPage className="flex min-h-dvh max-w-md flex-col gap-8">
      <div className="flex items-center gap-3">
        {stepIndex > 0 && (
          <button onClick={() => setStepIndex((i) => i - 1)} aria-label="Retour" className="rounded-full p-1.5 hover:bg-muted">
            <ArrowLeft className="h-5 w-5" />
          </button>
        )}
        <Progress value={progress} className="flex-1" />
      </div>

      <AnimatePresence>
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.25 }}
          className="flex flex-1 flex-col gap-6"
        >
          {step === "name" && (
            <>
              <Header title="Comment vous appelez-vous ?" subtitle="Votre prénom apparaîtra sur le classement." />
              <Input placeholder="Votre prénom" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
            </>
          )}

          {step === "city" && (
            <>
              <Header title="Vous êtes de quelle ville ?" subtitle="Pour un classement local et des offres près de chez vous." />
              <div className="grid grid-cols-2 gap-3">
                {CITIES.map((c) => (
                  <OptionCard key={c.id} selected={city === c.id} onClick={() => setCity(c.id)}>
                    {c.name}
                  </OptionCard>
                ))}
              </div>
            </>
          )}

          {step === "age" && (
            <>
              <Header title="Votre tranche d'âge ?" subtitle="Pour vous proposer les bonnes offres." />
              <div className="grid grid-cols-3 gap-3">
                {AGE_RANGES.map((a) => (
                  <OptionCard key={a} selected={age === a} onClick={() => setAge(a)}>
                    {a}
                  </OptionCard>
                ))}
              </div>
            </>
          )}

          {step === "flavor" && (
            <>
              <Header title="Votre saveur préférée ?" subtitle="On vous enverra ses nouveautés en priorité." />
              <div className="grid grid-cols-2 gap-3">
                {FLAVORS.map((f) => (
                  <OptionCard key={f.id} selected={flavor === f.id} onClick={() => setFlavor(f.id)}>
                    <span
                      className="mb-1 block h-2 w-8 rounded-full"
                      style={{ backgroundColor: f.color }}
                    />
                    {f.short}
                  </OptionCard>
                ))}
              </div>
            </>
          )}
        </motion.div>
      </AnimatePresence>

      <Button size="lg" className="w-full" disabled={!canContinue} onClick={next}>
        {stepIndex < STEPS.length - 1 ? "Continuer" : "C'est parti"}
        {stepIndex < STEPS.length - 1 ? <ArrowRight className="h-4 w-4" /> : <Check className="h-4 w-4" />}
      </Button>
    </MotionPage>
  );
}

function Header({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div>
      <h1 className="font-display text-2xl font-semibold">{title}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
    </div>
  );
}

function OptionCard({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.96 }}
      className={cn(
        "rounded-2xl border-2 p-4 text-left text-sm font-semibold transition-colors",
        selected ? "border-kyufi-pine bg-kyufi-pine/5 text-kyufi-pine" : "border-border text-foreground hover:border-kyufi-pine/40"
      )}
    >
      {children}
    </motion.button>
  );
}
