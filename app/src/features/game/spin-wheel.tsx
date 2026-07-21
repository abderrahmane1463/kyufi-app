import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { Reward } from "@/types";
import { cn } from "@/lib/utils";

interface SpinWheelProps {
  rewards: Reward[];
  isSpinning: boolean;
  targetRewardId?: string;
  /** Unique per-spin identifier (e.g. the spin result's id) — distinguishes "a new spin landed on the same reward as before" from "this component just re-rendered." Required for correctness, not just the reward id, since the wheel can legitimately land on the same segment twice in a row. */
  spinId?: string;
  onSpinComplete: () => void;
}

const WHEEL_SIZE = 320;
const RADIUS = WHEEL_SIZE / 2;

/**
 * Equal-sized visual segments by design — real backend odds (Reward.probability)
 * stay server-side and are intentionally NOT reflected in segment size, so the
 * wheel doesn't visually telegraph which slice is rare. See lib/mock/mock-api.ts
 * `spin()` / lib/firebase-api.ts `spin()` for where odds actually get resolved.
 */
export function SpinWheel({ rewards, isSpinning, targetRewardId, spinId, onSpinComplete }: SpinWheelProps) {
  const [targetRotation, setTargetRotation] = useState(0);
  const settledRotationRef = useRef(0);
  const lastSpinIdRef = useRef<string | undefined>(undefined);
  const completedSpinIdRef = useRef<string | undefined>(undefined);
  const segmentAngle = 360 / rewards.length;

  // Recompute the target ONLY when a genuinely new spin comes in (keyed on
  // spinId, not just targetRewardId — the wheel can legitimately land on the
  // same reward twice in a row). Deriving this reactively from `rotation`
  // state that the completion handler itself writes back created a feedback
  // loop: every completion produced a *new* target 6 spins further out,
  // which fired another animation, which called onSpinComplete again,
  // reopening the reveal dialog moments after the player closed it — forever.
  useEffect(() => {
    if (!targetRewardId || !spinId || spinId === lastSpinIdRef.current) return;
    lastSpinIdRef.current = spinId;

    const index = rewards.findIndex((r) => r.id === targetRewardId);
    if (index === -1) return;

    // Land the *middle* of the target segment under the top pointer (0deg),
    // plus multiple full spins for a satisfying deceleration.
    const segmentMiddle = index * segmentAngle + segmentAngle / 2;
    const fullSpins = 6 * 360;
    const currentMod = settledRotationRef.current % 360;
    const delta = (360 - segmentMiddle - currentMod + 360) % 360;
    setTargetRotation(settledRotationRef.current + fullSpins + delta);
  }, [targetRewardId, spinId, rewards, segmentAngle]);

  return (
    <div className="relative mx-auto" style={{ width: WHEEL_SIZE, height: WHEEL_SIZE }}>
      <div className="absolute left-1/2 top-0 z-20 -translate-x-1/2 -translate-y-1/3">
        <div className="h-8 w-8 rotate-180 [clip-path:polygon(50%_0%,0%_100%,100%_100%)] bg-kyufi-red shadow-md" />
      </div>

      {/*
        The rotating element is a motion.div wrapping a plain <svg>, not a
        motion.svg directly — animating `rotate` on a motion-wrapped SVG
        ROOT element does not reliably apply a CSS transform (confirmed:
        the `animate` prop resolved a correct target angle but the browser
        never received any `transform` at all). A motion.div is a
        well-supported, standard rotation target regardless of what it
        contains, so the SVG itself stays a plain, unanimated child.
      */}
      <motion.div
        className="h-full w-full"
        style={{ transformOrigin: "50% 50%" }}
        animate={{ rotate: targetRotation }}
        transition={{ duration: 3.6, ease: [0.12, 0.72, 0.15, 1] }}
        onAnimationComplete={() => {
          settledRotationRef.current = targetRotation;
          // Guard against Framer Motion re-firing onAnimationComplete for a target
          // that hasn't changed — without this, onSpinComplete (which reopens the
          // reveal dialog) could fire more than once for the same spin.
          if (targetRewardId && spinId && completedSpinIdRef.current !== spinId) {
            completedSpinIdRef.current = spinId;
            onSpinComplete();
          }
        }}
      >
        <svg
          width={WHEEL_SIZE}
          height={WHEEL_SIZE}
          viewBox={`0 0 ${WHEEL_SIZE} ${WHEEL_SIZE}`}
          className="drop-shadow-premium-lg"
        >
          {rewards.map((reward, i) => {
            const startAngle = i * segmentAngle;
            const path = describeArc(RADIUS, RADIUS, RADIUS - 4, startAngle, startAngle + segmentAngle);
            const midAngle = startAngle + segmentAngle / 2;
            const labelPos = polarToCartesian(RADIUS, RADIUS, RADIUS * 0.62, midAngle);

            return (
              <g key={reward.id}>
                <path d={path} fill={reward.color} stroke="white" strokeWidth={2} />
                <text
                  x={labelPos.x}
                  y={labelPos.y}
                  fill="white"
                  fontSize={11}
                  fontWeight={700}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  transform={`rotate(${midAngle}, ${labelPos.x}, ${labelPos.y})`}
                  style={{ paintOrder: "stroke", stroke: "rgba(0,0,0,0.25)", strokeWidth: 2 }}
                >
                  {reward.label.length > 16 ? `${reward.label.slice(0, 14)}…` : reward.label}
                </text>
              </g>
            );
          })}
          <circle cx={RADIUS} cy={RADIUS} r={RADIUS * 0.16} fill="white" stroke="#076640" strokeWidth={3} />
        </svg>
      </motion.div>

      <div
        className={cn(
          "absolute left-1/2 top-1/2 z-10 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-center shadow",
          isSpinning && "animate-pulse"
        )}
      >
        <span className="font-display text-[10px] font-bold text-kyufi-pine">KYUFI</span>
      </div>
    </div>
  );
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const angleRad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(angleRad), y: cy + r * Math.sin(angleRad) };
}

function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y} Z`;
}
