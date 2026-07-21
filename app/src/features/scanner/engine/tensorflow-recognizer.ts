import { FLAVORS } from "@/lib/constants/brand";
import type { PackagingRecognizer, RecognizeOptions, RecognitionResult } from "@/features/scanner/engine/types";

const INPUT_SIZE = 224;

/** No object-detection head yet — classification-only model, so the "box" is just the full frame. */
const FULL_FRAME_BOX = { x: 0, y: 0, width: 1, height: 1 };

/**
 * Real inference path. Dormant until a trained model.json is deployed at
 * `modelUrl` (see engine/index.ts, which only ever constructs this class
 * after confirming the file exists) — nothing here is a stub, it's the
 * actual preprocess → predict → decode pipeline for a MobileNetV3
 * transfer-learning classifier with one output class per FlavorId in
 * lib/constants/brand.ts, exported via tfjs-converter.
 */
export class TensorFlowRecognizer implements PackagingRecognizer {
  readonly kind = "tensorflow";
  private modelPromise: ReturnType<typeof this.loadModel> | null = null;

  constructor(private readonly modelUrl: string) {}

  private async loadModel() {
    const tf = await import("@tensorflow/tfjs");
    return tf.loadGraphModel(this.modelUrl);
  }

  private getModel() {
    if (!this.modelPromise) this.modelPromise = this.loadModel();
    return this.modelPromise;
  }

  async recognize(source: HTMLVideoElement, options?: RecognizeOptions): Promise<RecognitionResult> {
    const { onProgress, signal } = options ?? {};
    const throwIfAborted = () => {
      if (signal?.aborted) throw new DOMException("Recognition aborted", "AbortError");
    };

    const tf = await import("@tensorflow/tfjs");

    onProgress?.({ stage: "capturing" });
    const model = await this.getModel();
    throwIfAborted();

    onProgress?.({ stage: "analyzing" });
    const input = tf.tidy(() =>
      tf.browser
        .fromPixels(source)
        .resizeBilinear([INPUT_SIZE, INPUT_SIZE])
        .toFloat()
        .div(255)
        .expandDims(0)
    );
    throwIfAborted();

    onProgress?.({ stage: "detecting", boundingBox: FULL_FRAME_BOX });
    const prediction = model.predict(input) as import("@tensorflow/tfjs").Tensor;
    const probabilities = await prediction.data();
    input.dispose();
    prediction.dispose();
    throwIfAborted();

    let bestIndex = 0;
    for (let i = 1; i < probabilities.length; i++) {
      if (probabilities[i] > probabilities[bestIndex]) bestIndex = i;
    }
    const flavor = FLAVORS[bestIndex];
    if (!flavor) {
      throw new Error(
        `Model produced ${probabilities.length} class scores but FLAVORS has ${FLAVORS.length} entries — retrain or update the catalog so they match 1:1.`
      );
    }
    const confidence = probabilities[bestIndex];

    onProgress?.({ stage: "classifying", boundingBox: FULL_FRAME_BOX, confidence });
    onProgress?.({ stage: "done", boundingBox: FULL_FRAME_BOX, confidence });

    return { flavorId: flavor.id, confidence, boundingBox: FULL_FRAME_BOX };
  }
}
