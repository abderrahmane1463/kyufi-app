import { useState } from "react";
import { motion } from "framer-motion";
import { FLAVORS } from "@/lib/constants/brand";
import type { FlavorId } from "@/lib/constants/brand";

interface FlavorStepProps {
  onSelect: (flavorId: FlavorId) => void;
}

/** Step 1 — beautiful animated flavor cards. Tapping one plays a short "chosen" beat before advancing, so the pick feels ceremonial rather than instant. */
export function FlavorStep({ onSelect }: FlavorStepProps) {
  const [chosen, setChosen] = useState<FlavorId | null>(null);

  function handlePick(id: FlavorId) {
    if (chosen) return;
    setChosen(id);
    window.setTimeout(() => onSelect(id), 420);
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-5 overflow-y-auto rounded-3xl bg-gradient-to-b from-kyufi-pine to-[#043d26] p-6 text-center text-white"
    >
      <div>
        <h2 className="font-display text-2xl font-semibold">Choisissez votre parfum</h2>
        <p className="mx-auto mt-2 max-w-xs text-sm text-white/80">
          Chaque thé KYUFI se prépare avec la même précision — à vous de la maîtriser.
        </p>
      </div>

      <div className="grid w-full max-w-sm grid-cols-3 gap-3">
        {FLAVORS.map((flavor, i) => {
          const isChosen = chosen === flavor.id;
          const isFaded = chosen !== null && !isChosen;
          return (
            <motion.button
              key={flavor.id}
              type="button"
              onClick={() => handlePick(flavor.id)}
              initial={{ opacity: 0, y: 10 }}
              animate={{
                opacity: isFaded ? 0.3 : 1,
                y: 0,
                scale: isChosen ? 1.08 : 1,
              }}
              transition={{ delay: i * 0.05, duration: 0.35 }}
              className="relative flex flex-col items-center gap-2 rounded-2xl border-2 p-3"
              style={{ borderColor: isChosen ? "var(--kyufi-yellow, #ffd735)" : "rgba(255,255,255,0.18)" }}
            >
              {isChosen && (
                <motion.div
                  className="absolute -top-1.5 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-kyufi-yellow"
                  animate={{ y: [-2, -6, -2], opacity: [0.4, 1, 0.4] }}
                  transition={{ duration: 1.1, repeat: Infinity }}
                />
              )}
              <div
                className="flex h-14 w-14 items-center justify-center rounded-full border border-white/25"
                style={{ backgroundColor: flavor.color }}
              />
              <span className="text-[11px] font-semibold leading-tight">{flavor.short}</span>
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}
