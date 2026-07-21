import { useEffect, useState } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AuthState {
  uid: string | null;
  isAuthenticated: boolean;
  hasOnboarded: boolean;
  isAdmin: boolean;
  setSession: (uid: string, isAdmin?: boolean) => void;
  completeOnboarding: () => void;
  signOut: () => void;
}

/**
 * Session/auth state only — server data (points, scans, profile) lives in
 * React Query via lib/repository.ts, not here. Persisted so a reload
 * doesn't bounce the user back to onboarding.
 */
export const useUserStore = create<AuthState>()(
  persist(
    (set) => ({
      uid: null,
      isAuthenticated: false,
      hasOnboarded: false,
      isAdmin: false,
      setSession: (uid, isAdmin = false) => set({ uid, isAuthenticated: true, isAdmin }),
      completeOnboarding: () => set({ hasOnboarded: true }),
      signOut: () => set({ uid: null, isAuthenticated: false, isAdmin: false }),
    }),
    { name: "kyufi-session" }
  )
);

/**
 * True once the persisted session has been read back from localStorage.
 * Rehydration is asynchronous even though it's fast — without gating on
 * this, a reload briefly renders with the store's default
 * (isAuthenticated: false) state, which would flash the Login screen for
 * an already-authenticated returning user before the guard re-evaluates.
 * See App.tsx, which shows <LoadingScreen/> until this is true.
 */
export function useHasHydrated() {
  const [hasHydrated, setHasHydrated] = useState(useUserStore.persist.hasHydrated());

  useEffect(() => {
    setHasHydrated(useUserStore.persist.hasHydrated());
    const unsubscribe = useUserStore.persist.onFinishHydration(() => setHasHydrated(true));
    return unsubscribe;
  }, []);

  return hasHydrated;
}
