/**
 * Firebase config only — deliberately has ZERO imports from the `firebase`
 * package. lib/data-mode.ts imports `isFirebaseConfigured` from here (not
 * from lib/firebase.ts) specifically so checking "are we in mock mode" never
 * pulls the ~500KB firebase SDK into the bundle. lib/firebase.ts imports
 * `firebaseConfig` from here too, so there's exactly one source of truth.
 */
export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

export const isFirebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
