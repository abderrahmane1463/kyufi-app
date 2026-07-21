import { useCallback, useRef, useState } from "react";
import { recognizePackaging } from "@/features/scanner/engine";
import type { BoundingBox, RecognitionResult, RecognitionStage } from "@/features/scanner/engine";

export type ScanPhase = "idle" | RecognitionStage;

interface ScanRecognitionState {
  phase: ScanPhase;
  confidence: number;
  boundingBox: BoundingBox | null;
}

const IDLE_STATE: ScanRecognitionState = { phase: "idle", confidence: 0, boundingBox: null };

/**
 * Bridges the recognizer engine (which knows nothing about React) to the
 * scan UI. The engine underneath can be simulated or TensorFlow.js — this
 * hook's surface never changes either way.
 */
export function useScanRecognition() {
  const [state, setState] = useState<ScanRecognitionState>(IDLE_STATE);
  const abortRef = useRef<AbortController | null>(null);

  const recognize = useCallback(async (video: HTMLVideoElement): Promise<RecognitionResult> => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setState({ phase: "capturing", confidence: 0, boundingBox: null });

    const result = await recognizePackaging(video, {
      signal: controller.signal,
      onProgress: (progress) => {
        setState((prev) => ({
          phase: progress.stage,
          confidence: progress.confidence ?? prev.confidence,
          boundingBox: progress.boundingBox ?? prev.boundingBox,
        }));
      },
    });

    return result;
  }, []);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setState(IDLE_STATE);
  }, []);

  return { ...state, isActive: state.phase !== "idle" && state.phase !== "done", recognize, reset };
}
