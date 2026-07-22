import { useRef, useState } from "react";
import { motion, useAnimationControls } from "framer-motion";
import type { Flavor } from "@/lib/constants/brand";

interface StickStepProps {
  flavor: Flavor;
  onComplete: () => void;
}

const DROP_ZONE_RADIUS = 70;

/** Step 2 — drag the KYUFI stick into the glass. A physical, satisfying gesture before the precision steps begin. */
export function StickStep({ flavor, onComplete }: StickStepProps) {
  const [dropped, setDropped] = useState(false);
  const controls = useAnimationControls();
  const stickRef = useRef<HTMLDivElement>(null);

  // Compare two live getBoundingClientRect() centers directly (both viewport-relative)
  // instead of Framer Motion's drag `info.point` (page-relative, includes scroll offset) —
  // mixing the two coordinate systems made every drop miss on a scrolled page.
  function handleDragEnd() {
    const stickRect = stickRef.current?.getBoundingClientRect();
    const glassRect = document.getElementById("glass-target")?.getBoundingClientRect();
    if (!stickRect || !glassRect) return;

    const dx = stickRect.left + stickRect.width / 2 - (glassRect.left + glassRect.width / 2);
    const dy = stickRect.top + stickRect.height / 2 - (glassRect.top + glassRect.height / 2);
    const distance = Math.hypot(dx, dy);

    if (distance <= DROP_ZONE_RADIUS) {
      setDropped(true);
      controls.start({ opacity: 0, y: 20, transition: { duration: 0.3 } });
      window.setTimeout(onComplete, 900);
    } else {
      controls.start({ x: 0, y: 0, transition: { type: "spring", stiffness: 300, damping: 22 } });
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-6 rounded-3xl bg-gradient-to-b from-kyufi-pine to-[#043d26] p-6 text-center text-white"
    >
      <div>
        <h2 className="font-display text-2xl font-semibold">Ajoutez le stick KYUFI</h2>
        <p className="mx-auto mt-2 max-w-xs text-sm text-white/80">
          Glissez le stick {flavor.short} dans le verre.
        </p>
      </div>

      <div className="relative flex h-64 w-56 items-end justify-center">
        {/* Glass */}
        <GlassTarget id="glass-target" color={flavor.color} filling={dropped} />

        {/* Draggable stick — styled after the real KYUFI stick packaging: a torn foil top, a printed color band, and the black KYUFI label. */}
        {!dropped && (
          <motion.div
            ref={stickRef}
            drag
            dragElastic={0.5}
            dragMomentum={false}
            animate={controls}
            onDragEnd={handleDragEnd}
            className="absolute top-0 z-10 flex h-28 w-7 cursor-grab flex-col overflow-hidden rounded-[3px] shadow-premium active:cursor-grabbing"
            style={{
              backgroundImage: `linear-gradient(165deg, ${flavor.color}, color-mix(in srgb, ${flavor.color} 65%, black) 70%)`,
            }}
            whileTap={{ scale: 1.05 }}
          >
            {/* torn foil edge */}
            <div
              className="h-2 w-full bg-white/30"
              style={{
                clipPath:
                  "polygon(0% 40%, 12% 0%, 25% 55%, 38% 10%, 50% 60%, 63% 5%, 75% 55%, 88% 15%, 100% 45%, 100% 100%, 0% 100%)",
              }}
            />
            {/* printed texture */}
            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage: "radial-gradient(circle, white 1px, transparent 1.4px)",
                backgroundSize: "5px 5px",
              }}
            />
            {/* black KYUFI label band, like the real stick */}
            <div className="relative mt-3 flex h-11 w-full flex-1 items-center justify-center bg-kyufi-black">
              <span className="rotate-90 whitespace-nowrap text-[6px] font-bold tracking-widest text-white">
                KYUFI
              </span>
            </div>
          </motion.div>
        )}
      </div>

      <p className="text-xs text-white/60">Maintenez et déposez dans le verre</p>
    </motion.div>
  );
}

function GlassTarget({ id, color, filling }: { id: string; color: string; filling: boolean }) {
  return (
    <div id={id} className="relative flex h-40 w-32 items-end justify-center">
      <svg viewBox="0 0 100 90" className="h-full w-full">
        <path
          d="M15 10 H85 L78 80 Q78 88 70 88 H30 Q22 88 22 80 Z"
          fill="rgba(255,255,255,0.08)"
          stroke="rgba(255,255,255,0.5)"
          strokeWidth="3"
        />
        <clipPath id={`${id}-clip`}>
          <path d="M17 12 H83 L77 79 Q77 85 70 85 H30 Q23 85 23 79 Z" />
        </clipPath>
        {filling && (
          <motion.g clipPath={`url(#${id}-clip)`}>
            {Array.from({ length: 10 }).map((_, i) => (
              <motion.circle
                key={i}
                cx={30 + (i % 5) * 10}
                cy={20}
                r={2}
                fill={color}
                initial={{ cy: 15, opacity: 1 }}
                animate={{ cy: 82, opacity: 0 }}
                transition={{ duration: 0.9, delay: i * 0.04, ease: "easeIn" }}
              />
            ))}
          </motion.g>
        )}
      </svg>
    </div>
  );
}
