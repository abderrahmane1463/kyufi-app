import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ScanLine, Battery, Gift, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Shown once today's free plays are used up — the product-activation loop from the brief: scan a real box to keep playing. */
export function EnergyUpsell() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-5 rounded-3xl bg-kyufi-pine/95 p-6 text-center text-white backdrop-blur-sm"
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/15">
        <Battery className="h-8 w-8" />
      </div>

      <div>
        <h2 className="font-display text-2xl font-semibold">Besoin de plus d'énergie thé ?</h2>
        <p className="mx-auto mt-2 max-w-xs text-sm text-white/85">
          Scannez l'avant d'une vraie boîte KYUFI pour continuer à jouer.
        </p>
      </div>

      <div className="flex w-full max-w-xs flex-col gap-2 text-left text-sm">
        <Perk icon={Zap} label="+5 essais de jeu" />
        <Perk icon={Gift} label="Badge exclusif" />
        <Perk icon={ScanLine} label="XP doublée sur la prochaine tasse" />
      </div>

      <Button size="lg" variant="accent" className="w-full max-w-xs" asChild>
        <Link to="/scan">
          <ScanLine className="h-4 w-4" /> Scanner un produit
        </Link>
      </Button>
    </motion.div>
  );
}

function Perk({ icon: Icon, label }: { icon: typeof Zap; label: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-2.5">
      <Icon className="h-4 w-4 shrink-0 text-kyufi-yellow" />
      <span>{label}</span>
    </div>
  );
}
