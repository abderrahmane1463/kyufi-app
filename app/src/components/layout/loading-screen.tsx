import { motion } from "framer-motion";
import { Logo } from "@/components/brand/logo";
import { LoadingDots } from "@/components/ui/loading-dots";

/**
 * The app's splash/cold-boot screen — shown while the session store
 * rehydrates from localStorage (see App.tsx's useHasHydrated gate) so a
 * returning, already-authenticated user never sees a flash of the Login
 * screen before being routed to Home. Also the fallback for any future
 * React.lazy/Suspense boundary.
 */
export function LoadingScreen() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-kyufi-pine">
      <motion.div
        animate={{ scale: [1, 1.06, 1], opacity: [0.85, 1, 0.85] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
      >
        <Logo variant="wordmark" className="h-10" />
      </motion.div>
      <LoadingDots className="text-white/80" />
    </div>
  );
}
