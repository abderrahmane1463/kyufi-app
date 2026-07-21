import { SimulatedRecognizer } from "@/features/scanner/engine/simulated-recognizer";
import { TensorFlowRecognizer } from "@/features/scanner/engine/tensorflow-recognizer";
import type { PackagingRecognizer, RecognizeOptions, RecognitionResult } from "@/features/scanner/engine/types";

export type {
  BoundingBox,
  PackagingRecognizer,
  RecognitionProgress,
  RecognitionResult,
  RecognitionStage,
  RecognizeOptions,
} from "@/features/scanner/engine/types";

const MODEL_URL = "/models/kyufi-packaging/model.json";

let recognizerPromise: Promise<PackagingRecognizer> | null = null;

/**
 * The one place that decides which recognizer runs. Everything above this
 * layer (hook, UI) only ever talks to the `PackagingRecognizer` interface —
 * so deploying `public/models/kyufi-packaging/model.json` is the entire
 * migration from simulated to real AI recognition. No UI or hook change
 * required.
 */
export async function getRecognizer(): Promise<PackagingRecognizer> {
  if (!recognizerPromise) {
    recognizerPromise = (async () => {
      try {
        const probe = await fetch(MODEL_URL, { method: "HEAD" });
        if (probe.ok) return new TensorFlowRecognizer(MODEL_URL);
      } catch {
        // Offline, or no model deployed yet — fall through to simulation.
      }
      return new SimulatedRecognizer();
    })();
  }
  return recognizerPromise;
}

export async function recognizePackaging(
  source: HTMLVideoElement,
  options?: RecognizeOptions
): Promise<RecognitionResult> {
  const recognizer = await getRecognizer();
  return recognizer.recognize(source, options);
}
