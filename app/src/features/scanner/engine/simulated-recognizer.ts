import { FLAVORS } from "@/lib/constants/brand";
import { sleep } from "@/lib/utils";
import type { BoundingBox, PackagingRecognizer, RecognizeOptions, RecognitionResult } from "@/features/scanner/engine/types";

/**
 * Stands in for real inference until a trained model is deployed (see
 * tensorflow-recognizer.ts). Mimics the timing profile a real on-device
 * model would have — a short capture, a longer analysis pass, a detection
 * step that locates the package, then classification confidence climbing
 * to its final value — so the UI and the eventual model behave identically
 * from the caller's perspective.
 */
export class SimulatedRecognizer implements PackagingRecognizer {
  readonly kind = "simulated";

  async recognize(_source: HTMLVideoElement, options?: RecognizeOptions): Promise<RecognitionResult> {
    const { onProgress, signal } = options ?? {};
    const throwIfAborted = () => {
      if (signal?.aborted) throw new DOMException("Recognition aborted", "AbortError");
    };

    onProgress?.({ stage: "capturing" });
    await sleep(280);
    throwIfAborted();

    onProgress?.({ stage: "analyzing" });
    await sleep(520);
    throwIfAborted();

    const boundingBox = randomBoundingBox();
    onProgress?.({ stage: "detecting", boundingBox });
    await sleep(420);
    throwIfAborted();

    const finalConfidence = 0.84 + Math.random() * 0.14;
    const rampSteps = 5;
    for (let i = 1; i <= rampSteps; i++) {
      throwIfAborted();
      const confidence = (finalConfidence * i) / rampSteps;
      onProgress?.({ stage: "classifying", boundingBox, confidence });
      await sleep(110);
    }

    const flavor = FLAVORS[Math.floor(Math.random() * FLAVORS.length)];
    const result: RecognitionResult = { flavorId: flavor.id, confidence: finalConfidence, boundingBox };

    onProgress?.({ stage: "done", boundingBox, confidence: finalConfidence });
    return result;
  }
}

/** A plausible package location — centered with slight jitter, roughly product-photo proportions. */
function randomBoundingBox(): BoundingBox {
  const width = 0.5 + Math.random() * 0.14;
  const height = 0.62 + Math.random() * 0.14;
  const x = 0.5 - width / 2 + (Math.random() - 0.5) * 0.08;
  const y = 0.46 - height / 2 + (Math.random() - 0.5) * 0.06;
  return { x, y, width, height };
}
