import { Heart } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function LivesDisplay({ lives, maxLives, className }: { lives: number; maxLives: number; className?: string }) {
  return (
    <div className={cn("flex items-center gap-1", className)}>
      {Array.from({ length: maxLives }).map((_, i) => {
        const filled = i < lives;
        return (
          <motion.span key={i} animate={filled ? { scale: 1 } : { scale: [1, 1.3, 1] }} transition={{ duration: 0.3 }}>
            <Heart
              className={cn("h-5 w-5", filled ? "fill-kyufi-red text-kyufi-red" : "fill-none text-white/40")}
              strokeWidth={2}
            />
          </motion.span>
        );
      })}
    </div>
  );
}
