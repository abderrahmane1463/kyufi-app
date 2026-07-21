import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";
import { getAnalytics, isSupported, type Analytics } from "firebase/analytics";
import { firebaseConfig, isFirebaseConfigured } from "@/lib/firebase-config";

export { isFirebaseConfigured };

let app: FirebaseApp | undefined;
let authInstance: Auth | undefined;
let dbInstance: Firestore | undefined;
let analyticsInstance: Analytics | undefined;

/**
 * Lazily initialized so the app can boot in VITE_DATA_MODE=mock without a
 * Firebase project configured at all (see src/lib/data-mode.ts). Real
 * screens should go through lib/repository.ts, not this file directly.
 * This module itself is only ever reached via dynamic import — see
 * lib/repository.ts and lib/analytics.ts — never import it statically.
 */
export function getFirebaseApp(): FirebaseApp {
  if (!isFirebaseConfigured) {
    throw new Error(
      "Firebase is not configured. Set VITE_FIREBASE_* env vars, or run with VITE_DATA_MODE=mock."
    );
  }
  if (!app) {
    app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  }
  return app;
}

export function getFirebaseAuth(): Auth {
  authInstance ??= getAuth(getFirebaseApp());
  return authInstance;
}

export function getFirebaseDb(): Firestore {
  dbInstance ??= getFirestore(getFirebaseApp());
  return dbInstance;
}

export async function getFirebaseAnalytics(): Promise<Analytics | undefined> {
  if (analyticsInstance) return analyticsInstance;
  if (!isFirebaseConfigured) return undefined;
  if (await isSupported()) {
    analyticsInstance = getAnalytics(getFirebaseApp());
    return analyticsInstance;
  }
  return undefined;
}
