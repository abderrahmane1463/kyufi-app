import { useCallback, useRef, useState } from "react";
import Webcam from "react-webcam";
import { AnimatePresence, motion } from "framer-motion";
import { CameraOff, ScanLine } from "lucide-react";
import { cn } from "@/lib/utils";
import type { BoundingBox } from "@/features/scanner/engine";
import type { ScanPhase } from "@/features/scanner/use-scan-recognition";

interface CameraViewProps {
  phase: ScanPhase;
  boundingBox: BoundingBox | null;
  onCapture: (video: HTMLVideoElement) => void;
  disabled?: boolean;
}

const videoConstraints: MediaTrackConstraints = {
  facingMode: "environment",
  width: { ideal: 720 },
  height: { ideal: 960 },
};

export function CameraView({ phase, boundingBox, onCapture, disabled = false }: CameraViewProps) {
  const webcamRef = useRef<Webcam>(null);
  const [hasError, setHasError] = useState(false);
  const [isReady, setIsReady] = useState(false);

  const isScanning = phase !== "idle" && phase !== "done";
  const hasLocatedBox = boundingBox !== null && (phase === "detecting" || phase === "classifying" || phase === "done");

  const handleCapture = useCallback(() => {
    const video = webcamRef.current?.video;
    if (video) onCapture(video);
  }, [onCapture]);

  if (hasError) {
    return (
      <div className="flex aspect-[3/4] w-full flex-col items-center justify-center gap-3 rounded-3xl bg-muted text-center">
        <CameraOff className="h-10 w-10 text-muted-foreground" />
        <div>
          <p className="font-semibold">Caméra indisponible</p>
          <p className="mt-1 max-w-[220px] text-sm text-muted-foreground">
            Autorisez l'accès à la caméra dans les réglages de votre navigateur, ou saisissez le code manuellement.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative aspect-[3/4] w-full overflow-hidden rounded-3xl bg-black shadow-premium-lg">
      <Webcam
        ref={webcamRef}
        audio={false}
        videoConstraints={videoConstraints}
        onUserMedia={() => setIsReady(true)}
        onUserMediaError={() => setHasError(true)}
        className="h-full w-full object-cover"
        screenshotFormat="image/jpeg"
      />

      {/* Faint always-on tech grid — reads as "AI camera", not just a video feed. */}
      <div
        className={cn(
          "pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500",
          isScanning && "opacity-100"
        )}
        style={{
          backgroundImage:
            "linear-gradient(rgba(183,202,57,0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(183,202,57,0.14) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* Viewfinder frame */}
      <div className="pointer-events-none absolute inset-8 rounded-2xl border-2 border-white/70">
        <Corner className="left-0 top-0 -translate-x-1 -translate-y-1 rounded-tl-2xl border-l-4 border-t-4" />
        <Corner className="right-0 top-0 translate-x-1 -translate-y-1 rounded-tr-2xl border-r-4 border-t-4" />
        <Corner className="bottom-0 left-0 -translate-x-1 translate-y-1 rounded-bl-2xl border-b-4 border-l-4" />
        <Corner className="bottom-0 right-0 translate-x-1 translate-y-1 rounded-br-2xl border-b-4 border-r-4" />

        {(phase === "capturing" || phase === "analyzing") && (
          <motion.div
            className="absolute inset-x-0 h-0.5 bg-kyufi-lime shadow-[0_0_12px_2px_rgba(183,202,57,0.9)]"
            animate={{ top: ["4%", "94%", "4%"] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          />
        )}
      </div>

      {/* Bounding box the recognizer reports once it has located the package — identical whether the source is the simulation or a real model. */}
      <AnimatePresence>
        {hasLocatedBox && boundingBox && (
          <motion.div
            key="bounding-box"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 320, damping: 24 }}
            className={cn(
              "pointer-events-none absolute rounded-xl border-2",
              phase === "done" ? "border-kyufi-lime" : "border-kyufi-yellow"
            )}
            style={{
              left: `${boundingBox.x * 100}%`,
              top: `${boundingBox.y * 100}%`,
              width: `${boundingBox.width * 100}%`,
              height: `${boundingBox.height * 100}%`,
            }}
          >
            <motion.div
              className="absolute inset-0 rounded-xl"
              animate={phase !== "done" ? { boxShadow: ["0 0 0 0 rgba(255,215,53,0.4)", "0 0 0 6px rgba(255,215,53,0)"] } : undefined}
              transition={{ duration: 1.2, repeat: Infinity, ease: "easeOut" }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="absolute inset-x-0 bottom-5 flex justify-center">
        <button
          type="button"
          onClick={handleCapture}
          disabled={!isReady || isScanning || disabled}
          className={cn(
            "flex h-16 w-16 items-center justify-center rounded-full border-4 border-white bg-white/20 backdrop-blur transition-transform active:scale-95",
            (isScanning || disabled) && "opacity-70"
          )}
          aria-label="Scanner"
        >
          <ScanLine className="h-6 w-6 text-white" />
        </button>
      </div>
    </div>
  );
}

function Corner({ className }: { className: string }) {
  return <div className={cn("absolute h-6 w-6 border-kyufi-lime", className)} />;
}
