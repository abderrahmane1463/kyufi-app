import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { queryClient } from "@/lib/query-client";
import { router } from "@/routes/router";
import { ErrorBoundary } from "@/components/layout/error-boundary";
import { LoadingScreen } from "@/components/layout/loading-screen";
import { Toaster } from "@/components/ui/toaster";
import { useHasHydrated } from "@/store/useUserStore";

export default function App() {
  const hasHydrated = useHasHydrated();

  return (
    <ErrorBoundary>
      {/* reducedMotion="user" makes every Framer Motion animation in the app respect the OS-level prefers-reduced-motion setting, with zero changes needed in individual components. */}
      <MotionConfig reducedMotion="user">
        <QueryClientProvider client={queryClient}>
          {hasHydrated ? <RouterProvider router={router} /> : <LoadingScreen />}
          <Toaster />
        </QueryClientProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
