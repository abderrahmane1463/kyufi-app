import * as React from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface OptionCardProps {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
  /** Small swatch rendered above the label — e.g. a flavor's brand color. */
  swatchColor?: string;
  className?: string;
  disabled?: boolean;
}

/**
 * Tappable selectable card — the generic building block behind any
 * single/multi-choice grid (onboarding's city/age/flavor steps, and any
 * future "pick one" surface). Selection is communicated through color +
 * a check icon, never through layout shift, so grids stay visually stable
 * as the user taps around.
 */
export function OptionCard({ selected, onClick, children, swatchColor, className, disabled }: OptionCardProps) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      whileTap={{ scale: 0.96 }}
      aria-pressed={selected}
      className={cn(
        "relative flex flex-col items-start gap-1.5 rounded-2xl border-2 p-4 text-left text-sm font-semibold transition-colors disabled:opacity-50",
        selected
          ? "border-kyufi-pine bg-kyufi-pine/5 text-kyufi-pine"
          : "border-border bg-background text-foreground hover:border-kyufi-pine/40",
        className
      )}
    >
      {swatchColor && <span className="h-2 w-8 rounded-full" style={{ backgroundColor: swatchColor }} />}
      {children}
      {selected && (
        <motion.span
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 400, damping: 20 }}
          className="absolute right-2.5 top-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-kyufi-pine text-white"
        >
          <Check className="h-3 w-3" strokeWidth={3} />
        </motion.span>
      )}
    </motion.button>
  );
}
