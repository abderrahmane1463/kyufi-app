import { motion } from "framer-motion";
import { CheckCircle2, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { FLAVORS } from "@/lib/constants/brand";
import type { ScanEvent } from "@/types";

export function ScanResultCard({
  scan,
  pointsAwarded,
  onDone,
}: {
  scan: ScanEvent;
  pointsAwarded: number;
  onDone: () => void;
}) {
  const flavor = FLAVORS.find((f) => f.id === scan.flavorId);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className="flex flex-col items-center gap-4 rounded-3xl border border-border bg-card p-6 text-center shadow-premium-lg"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.1 }}
      >
        <CheckCircle2 className="h-14 w-14 text-kyufi-pine" />
      </motion.div>

      <div>
        <h2 className="font-display text-xl font-semibold">Produit reconnu !</h2>
        {flavor && <p className="mt-1 text-muted-foreground">{flavor.name}</p>}
      </div>

      {flavor && (
        <img
          src={flavor.image.sucre ?? flavor.image.sansSucre}
          alt={flavor.name}
          className="h-40 w-auto rounded-xl object-contain"
        />
      )}

      <div className="flex items-center gap-2">
        <Badge variant="success" className="text-sm">
          <Star className="h-3.5 w-3.5" /> +<AnimatedNumber value={pointsAwarded} startFromZero duration={0.9} /> points
        </Badge>
        {scan.isFirstScan && <Badge variant="accent">Premier scan</Badge>}
        {scan.method === "ai-vision" && (
          <Badge variant="outline">Reconnaissance IA · {Math.round(scan.confidence * 100)}%</Badge>
        )}
      </div>

      <Button className="w-full" onClick={onDone}>
        Continuer
      </Button>
    </motion.div>
  );
}
