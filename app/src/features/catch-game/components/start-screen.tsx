import { useState } from "react";
import { motion } from "framer-motion";
import { Trophy, Bug } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FLAVORS } from "@/lib/constants/brand";
import type { FlavorId } from "@/lib/constants/brand";

interface StartScreenProps {
  highScore: number;
  onStart: (chosenFlavorId: FlavorId) => void;
}

/** Picking a flavor first is what makes the catch phase mean something — you're not just catching leaves, you're gathering YOUR tea. */
export function StartScreen({ highScore, onStart }: StartScreenProps) {
  const [chosen, setChosen] = useState<FlavorId | null>(null);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 overflow-y-auto rounded-3xl bg-kyufi-pine/95 p-6 text-center text-white backdrop-blur-sm"
    >
      <div>
        <h2 className="font-display text-2xl font-semibold">Prépare ton thé</h2>
        <p className="mx-auto mt-2 max-w-xs text-sm text-white/85">
          Choisis ton parfum, attrape-le en évitant les insectes, puis verse la bonne quantité d'eau — ni trop
          concentré, ni trop dilué.
        </p>
      </div>

      <div className="grid w-full max-w-xs grid-cols-3 gap-2">
        {FLAVORS.map((flavor) => (
          <button
            key={flavor.id}
            type="button"
            onClick={() => setChosen(flavor.id)}
            className={`flex flex-col items-center gap-1.5 rounded-2xl border-2 p-2.5 transition-colors ${
              chosen === flavor.id ? "border-kyufi-yellow bg-white/15" : "border-white/20 bg-white/5"
            }`}
          >
            <span
              className="h-7 w-7 rounded-full border border-white/30"
              style={{ backgroundColor: flavor.color }}
            />
            <span className="text-[10px] font-medium leading-tight">{flavor.short}</span>
          </button>
        ))}
      </div>

      <div className="flex items-center gap-4 text-sm text-white/80">
        <span className="flex items-center gap-1.5">
          <Bug className="h-4 w-4" /> = -1 vie
        </span>
        <span className="flex items-center gap-1.5">
          <Trophy className="h-4 w-4" /> Record : {highScore}
        </span>
      </div>

      <Button
        size="lg"
        variant="accent"
        disabled={!chosen}
        onClick={() => chosen && onStart(chosen)}
        className="w-full max-w-xs"
      >
        {chosen ? "Commencer" : "Choisis un parfum"}
      </Button>
    </motion.div>
  );
}
