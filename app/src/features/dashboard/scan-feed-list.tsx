import { motion } from "framer-motion";
import { ScanLine, Sparkles, Radio } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { getCityById, getFlavorById } from "@/lib/constants/brand";
import type { ScanEvent } from "@/types";

function timeAgo(iso: string) {
  const diffMin = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  if (diffMin < 1) return "à l'instant";
  if (diffMin < 60) return `il y a ${diffMin} min`;
  const diffH = Math.round(diffMin / 60);
  if (diffH < 24) return `il y a ${diffH} h`;
  return `il y a ${Math.round(diffH / 24)} j`;
}

export function ScanFeedList({ scans }: { scans: ScanEvent[] }) {
  if (scans.length === 0) {
    return <EmptyState icon={Radio} title="Aucun scan pour l'instant" description="Les scans en direct apparaîtront ici." compact />;
  }

  return (
    <div className="max-h-80 space-y-1.5 overflow-y-auto pr-1">
      {scans.slice(0, 20).map((scan, i) => {
        const flavor = getFlavorById(scan.flavorId);
        const city = getCityById(scan.city);

        return (
          <motion.div
            key={scan.id}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: Math.min(i * 0.02, 0.3) }}
            className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-muted/60"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-kyufi-pine/10">
              {scan.method === "ai-vision" ? (
                <Sparkles className="h-3.5 w-3.5 text-kyufi-pine" />
              ) : (
                <ScanLine className="h-3.5 w-3.5 text-kyufi-pine" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm">
                <span className="font-semibold">{flavor?.short ?? "Produit"}</span> scanné à {city?.name}
              </p>
              <p className="text-xs text-muted-foreground">{timeAgo(scan.createdAt)}</p>
            </div>
            <span className="shrink-0 text-xs font-semibold text-kyufi-pine">+{scan.pointsAwarded}</span>
          </motion.div>
        );
      })}
    </div>
  );
}
