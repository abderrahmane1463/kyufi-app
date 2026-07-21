import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface SpinnerProps {
  size?: number;
  className?: string;
  /** Track opacity — lower for spinners sitting on a colored/dark background. */
  trackOpacity?: number;
}

/**
 * Brand-colored circular spinner — replaces the browser-default spinner
 * everywhere a button or inline loading state needs one. Uses currentColor
 * for the active arc so it inherits button/text color automatically.
 */
export function Spinner({ size = 18, className, trackOpacity = 0.25 }: SpinnerProps) {
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={cn("shrink-0", className)}
      animate={{ rotate: 360 }}
      transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
      role="status"
      aria-label="Chargement"
    >
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity={trackOpacity} strokeWidth="3" />
      <path
        d="M22 12a10 10 0 0 0-10-10"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </motion.svg>
  );
}
