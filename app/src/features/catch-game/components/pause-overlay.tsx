import { motion } from "framer-motion";
import { Play, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PauseOverlayProps {
  onResume: () => void;
  onQuit: () => void;
}

export function PauseOverlay({ onResume, onQuit }: PauseOverlayProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-5 rounded-3xl bg-black/60 p-6 text-center backdrop-blur-sm"
    >
      <h2 className="font-display text-2xl font-semibold text-white">Pause</h2>
      <div className="flex w-full max-w-xs flex-col gap-3">
        <Button size="lg" variant="accent" onClick={onResume}>
          <Play className="h-4 w-4" fill="currentColor" /> Reprendre
        </Button>
        <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10" onClick={onQuit}>
          <X className="h-4 w-4" /> Quitter
        </Button>
      </div>
    </motion.div>
  );
}
