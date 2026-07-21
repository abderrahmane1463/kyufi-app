import { motion } from "framer-motion";
import { Leaf, Trophy, Bug } from "lucide-react";
import { Button } from "@/components/ui/button";

interface StartScreenProps {
  highScore: number;
  onStart: () => void;
}

export function StartScreen({ highScore, onStart }: StartScreenProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-5 rounded-3xl bg-kyufi-pine/95 p-6 text-center text-white backdrop-blur-sm"
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/15">
        <Leaf className="h-8 w-8" />
      </div>

      <div>
        <h2 className="font-display text-2xl font-semibold">Attrape les feuilles</h2>
        <p className="mx-auto mt-2 max-w-xs text-sm text-white/85">
          Faites glisser votre doigt pour attraper les feuilles, citrons et sticks KYUFI. Évitez les insectes — KYUFI
          est sans pesticides !
        </p>
      </div>

      <div className="flex items-center gap-4 text-sm text-white/80">
        <span className="flex items-center gap-1.5">
          <Bug className="h-4 w-4" /> = -1 vie
        </span>
        <span className="flex items-center gap-1.5">
          <Trophy className="h-4 w-4" /> Record : {highScore}
        </span>
      </div>

      <Button size="lg" variant="accent" onClick={onStart} className="w-full max-w-xs">
        Commencer
      </Button>
    </motion.div>
  );
}
