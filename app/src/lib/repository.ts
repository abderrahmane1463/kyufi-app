import { IS_MOCK } from "@/lib/data-mode";
import { mockApi } from "@/lib/mock/mock-api";
import type { firebaseApi as FirebaseApiShape } from "@/lib/firebase-api";

type Api = typeof mockApi;

/**
 * The ONLY data entry point feature code should import.
 *
 * Performance note: `firebase-api.ts` (and the ~500KB firebase SDK chunk
 * it pulls in) is loaded via dynamic import, not a static one, and only
 * ever fetched when VITE_DATA_MODE=firebase. In mock mode — the default,
 * and what a low-bandwidth Algeria mobile connection hits on first
 * load — the firebase chunk is never requested at all. See vite.config.ts
 * manualChunks for how it's isolated.
 */
let firebaseApiPromise: Promise<typeof FirebaseApiShape> | null = null;
function loadFirebaseApi() {
  firebaseApiPromise ??= import("@/lib/firebase-api").then((m) => m.firebaseApi);
  return firebaseApiPromise;
}

function createRepository(): Api {
  return new Proxy({} as Api, {
    get(_target, prop: string) {
      return async (...args: unknown[]) => {
        const api = IS_MOCK ? mockApi : await loadFirebaseApi();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return (api as any)[prop](...args);
      };
    },
  });
}

export const repository = createRepository();
