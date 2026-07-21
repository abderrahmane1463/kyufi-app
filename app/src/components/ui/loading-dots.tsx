import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface LoadingDotsProps {
  className?: string;
  dotClassName?: string;
}

/**
 * Three-dot sequential bounce — the app's bespoke "waiting" indicator for
 * full-screen holding patterns (see LoadingScreen), used instead of a
 * generic spinner wherever the moment deserves a calmer, more branded cue.
 */
export function LoadingDots({ className, dotClassName }: LoadingDotsProps) {
  return (
    <div className={cn("flex items-center gap-1.5", className)} role="status" aria-label="Chargement">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className={cn("h-2 w-2 rounded-full bg-current", dotClassName)}
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
}
