import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface StepperProps {
  total: number;
  /** 0-indexed current step. */
  current: number;
  className?: string;
}

/**
 * Segmented step indicator for multi-step flows. Distinct from `Progress`
 * (a continuous percentage fill, used for the onboarding header bar
 * itself) — Stepper is for cases that want each discrete step to be
 * individually inspectable (completed / active / upcoming), such as a
 * future multi-step checkout-style flow.
 */
export function Stepper({ total, current, className }: StepperProps) {
  return (
    <div className={cn("flex items-center", className)} role="progressbar" aria-valuenow={current + 1} aria-valuemax={total}>
      {Array.from({ length: total }).map((_, i) => {
        const isComplete = i < current;
        const isActive = i === current;

        return (
          <div key={i} className="flex flex-1 items-center last:flex-none">
            <motion.div
              initial={false}
              animate={{
                backgroundColor: isComplete || isActive ? "#076640" : "transparent",
                borderColor: isComplete || isActive ? "#076640" : "#d8e3dc",
                scale: isActive ? 1.1 : 1,
              }}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold text-white"
            >
              {isComplete ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : <span className={cn(!isActive && !isComplete && "text-muted-foreground")}>{i + 1}</span>}
            </motion.div>
            {i < total - 1 && (
              <div className="mx-1.5 h-0.5 flex-1 overflow-hidden rounded-full bg-muted">
                <motion.div
                  className="h-full bg-kyufi-pine"
                  initial={false}
                  animate={{ width: isComplete ? "100%" : "0%" }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
