import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Phone, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { OtpInput } from "@/components/ui/otp-input";
import { Spinner } from "@/components/ui/spinner";
import { Logo } from "@/components/brand/logo";
import { MotionPage } from "@/components/layout/motion-page";
import { useUserStore } from "@/store/useUserStore";
import { IS_MOCK } from "@/lib/data-mode";
import { sleep } from "@/lib/utils";

/**
 * Phone-first auth (Firebase Phone Auth in production) — this is Algeria
 * retail: email is friction, a phone number is what a sampling-event
 * hostess actually collects. In mock mode this simulates the OTP round
 * trip without a real SMS provider so the flow is fully demoable.
 */
export function LoginPage() {
  const navigate = useNavigate();
  const setSession = useUserStore((s) => s.setSession);
  const hasOnboarded = useUserStore((s) => s.hasOnboarded);
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handlePhoneSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!/^0[5-7]\d{8}$/.test(phone.replace(/\s/g, ""))) {
      setError("Entrez un numéro algérien valide (ex : 0555 12 34 56).");
      return;
    }
    setIsSubmitting(true);
    await sleep(600); // TODO(firebase): signInWithPhoneNumber + RecaptchaVerifier
    setIsSubmitting(false);
    setStep("otp");
  }

  async function handleOtpSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (otp.length !== 4) {
      setError("Le code contient 4 chiffres.");
      return;
    }
    setIsSubmitting(true);
    await sleep(700); // TODO(firebase): confirmationResult.confirm(otp)
    setIsSubmitting(false);
    setSession(IS_MOCK ? "demo-user" : `uid-${phone}`);
    navigate(hasOnboarded ? "/" : "/onboarding", { replace: true });
  }

  return (
    <MotionPage className="flex min-h-dvh max-w-md flex-col items-center justify-center gap-8">
      <Logo className="h-16" />

      <div className="w-full text-center">
        <h1 className="font-display text-2xl font-semibold">Bienvenue</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Scannez, jouez, gagnez — connectez-vous avec votre numéro.
        </p>
      </div>

      {step === "phone" ? (
        <motion.form
          key="phone"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          onSubmit={handlePhoneSubmit}
          className="w-full space-y-3"
        >
          <div className="relative">
            <Phone className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="tel"
              inputMode="numeric"
              placeholder="0555 12 34 56"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="pl-11"
              error={error ?? undefined}
              autoFocus
            />
          </div>
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Spinner size={16} /> Envoi...
              </>
            ) : (
              <>
                Recevoir le code <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </motion.form>
      ) : (
        <motion.form
          key="otp"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          onSubmit={handleOtpSubmit}
          className="w-full space-y-4"
        >
          <p className="text-center text-sm text-muted-foreground">
            Code envoyé au <span className="font-semibold text-foreground">{phone}</span>
          </p>
          <OtpInput
            length={4}
            value={otp}
            onChange={(v) => setOtp(v)}
            error={error ?? undefined}
            disabled={isSubmitting}
            autoFocus
          />
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Spinner size={16} /> Vérification...
              </>
            ) : (
              "Confirmer"
            )}
          </Button>
          <button
            type="button"
            onClick={() => setStep("phone")}
            className="w-full text-center text-sm text-muted-foreground underline-offset-4 hover:underline"
          >
            Changer de numéro
          </button>
        </motion.form>
      )}

      {IS_MOCK && (
        <button
          type="button"
          onClick={() => {
            setSession("demo-admin", true);
            useUserStore.getState().completeOnboarding();
            navigate("/admin", { replace: true });
          }}
          className="text-xs text-muted-foreground underline-offset-4 hover:underline"
        >
          Accéder à la démo du tableau de bord admin
        </button>
      )}
    </MotionPage>
  );
}
