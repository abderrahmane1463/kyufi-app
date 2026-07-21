import { AnimatePresence, motion } from "framer-motion";
import { Camera, Layers, ScanSearch, Sparkles, CheckCircle2, type LucideIcon } from "lucide-react";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { cn } from "@/lib/utils";
import type { ScanPhase } from "@/features/scanner/use-scan-recognition";

const STAGE_ORDER: ScanPhase[] = ["capturing", "analyzing", "detecting", "classifying", "done"];

const STAGE_META: Record<Exclude<ScanPhase, "idle">, { label: string; icon: LucideIcon }> = {
  capturing: { label: "Capture de l'image…", icon: Camera },
  analyzing: { label: "Analyse de la texture…", icon: Layers },
  detecting: { label: "Détection de l'emballage…", icon: ScanSearch },
  classifying: { label: "Identification du parfum…", icon: Sparkles },
  done: { label: "Produit identifié !", icon: CheckCircle2 },
};

interface ScanStatusPanelProps {
  phase: ScanPhase;
  confidence: number;
}

/** A staged read-out of the recognizer's progress — the same shape whether the simulation or a real TF.js model is driving it. */
export function ScanStatusPanel({ phase, confidence }: ScanStatusPanelProps) {
  if (phase === "idle") return null;

  const meta = STAGE_META[phase];
  const Icon = meta.icon;
  const stepIndex = STAGE_ORDER.indexOf(phase);
  const showConfidence = phase === "classifying" || phase === "done";

  return (
    <div className="mt-3 flex flex-col items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-premium">
      <AnimatePresence mode="popLayout">
        <motion.div
          key={phase}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
          className="flex items-center gap-2"
        >
          <motion.span
            animate={phase !== "done" ? { rotate: [0, 8, -8, 0] } : { rotate: 0 }}
            transition={{ duration: 1.4, repeat: phase !== "done" ? Infinity : 0, ease: "easeInOut" }}
            className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
              phase === "done" ? "bg-kyufi-pine text-white" : "bg-kyufi-lime/20 text-kyufi-pine"
            )}
          >
            <Icon className="h-4 w-4" />
          </motion.span>
          <span className="text-sm font-medium text-kyufi-pine">{meta.label}</span>
        </motion.div>
      </AnimatePresence>

      <div className="flex w-full items-center gap-3">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-kyufi-lime to-kyufi-pine"
            initial={false}
            animate={{ width: `${((stepIndex + 1) / STAGE_ORDER.length) * 100}%` }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          />
        </div>

        {showConfidence && (
          <span className="w-11 shrink-0 text-right font-display text-sm font-bold tabular-nums text-kyufi-pine">
            <AnimatedNumber value={Math.round(confidence * 100)} />%
          </span>
        )}
      </div>
    </div>
  );
}
