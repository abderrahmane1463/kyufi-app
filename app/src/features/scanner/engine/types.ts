import type { FlavorId } from "@/lib/constants/brand";

/** Normalized (0–1) box relative to the video frame, so the UI can position an
 * overlay at any render size without knowing pixel dimensions. */
export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface RecognitionResult {
  flavorId: FlavorId;
  confidence: number;
  boundingBox: BoundingBox;
}

/**
 * Every recognizer — simulated today, TensorFlow.js tomorrow — reports
 * progress through the same four stages so the UI never has to know which
 * implementation is running underneath it.
 */
export type RecognitionStage = "capturing" | "analyzing" | "detecting" | "classifying" | "done";

export interface RecognitionProgress {
  stage: RecognitionStage;
  /** Present once a candidate region has been located (stage >= "detecting"). */
  boundingBox?: BoundingBox;
  /** Running confidence estimate, ramps toward the final value during "classifying". */
  confidence?: number;
}

export interface RecognizeOptions {
  onProgress?: (progress: RecognitionProgress) => void;
  signal?: AbortSignal;
}

/**
 * The swap point: implement this interface and `getRecognizer()`
 * (engine/index.ts) will pick it up automatically once a real model is
 * deployed. No caller — the hook, the camera view, the scanner page — needs
 * to change.
 */
export interface PackagingRecognizer {
  readonly kind: "simulated" | "tensorflow";
  recognize(source: HTMLVideoElement, options?: RecognizeOptions): Promise<RecognitionResult>;
}
