import { Navigate, Outlet } from "react-router-dom";
import { useUserStore } from "@/store/useUserStore";

/** Only checks sign-in. Used to wrap /onboarding too, so it must NOT also require hasOnboarded — see RequireOnboarded for that. */
export function RequireAuth() {
  const isAuthenticated = useUserStore((s) => s.isAuthenticated);

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Outlet />;
}

/**
 * Wraps everything EXCEPT /onboarding itself. Keeping this separate from
 * RequireAuth avoids a self-redirect loop: if /onboarding were nested under
 * a guard that redirects to /onboarding whenever hasOnboarded is false, the
 * onboarding route could never render (it would redirect to itself forever).
 */
export function RequireOnboarded() {
  const hasOnboarded = useUserStore((s) => s.hasOnboarded);

  if (!hasOnboarded) return <Navigate to="/onboarding" replace />;
  return <Outlet />;
}

export function RequireAdmin() {
  const isAuthenticated = useUserStore((s) => s.isAuthenticated);
  const isAdmin = useUserStore((s) => s.isAdmin);

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/" replace />;
  return <Outlet />;
}
