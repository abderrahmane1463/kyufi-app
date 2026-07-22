import { createBrowserRouter } from "react-router-dom";
import { AppShell } from "@/components/layout/app-shell";
import { AdminShell } from "@/components/layout/admin-shell";
import { RequireAuth, RequireOnboarded, RequireAdmin } from "@/components/layout/protected-route";
import { LoginPage } from "@/features/auth/login-page";
import { OnboardingPage } from "@/features/auth/onboarding-page";
import { HomePage } from "@/features/home/home-page";
import { ProfilePage } from "@/features/home/profile-page";
import { GamePage } from "@/features/game/game-page";
import { CatchGamePage } from "@/features/catch-game/catch-game-page";
import { ScannerPage } from "@/features/scanner/scanner-page";
import { LeaderboardPage } from "@/features/leaderboard/leaderboard-page";
import { RewardsPage } from "@/features/rewards/rewards-page";
import { StoresPage } from "@/features/stores/stores-page";
import { DashboardPage } from "@/features/dashboard/dashboard-page";
import { NotFoundPage } from "@/features/misc/not-found-page";

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  {
    // Sign-in required for everything below, including onboarding itself.
    element: <RequireAuth />,
    children: [
      { path: "/onboarding", element: <OnboardingPage /> },
      {
        // Onboarding-complete required for everything below this point —
        // deliberately NOT wrapping /onboarding, or it would redirect to
        // itself forever. See protected-route.tsx.
        element: <RequireOnboarded />,
        children: [
          {
            element: <AppShell />,
            children: [
              { path: "/", element: <HomePage /> },
              { path: "/scan", element: <ScannerPage /> },
              { path: "/game", element: <GamePage /> },
              { path: "/play", element: <CatchGamePage /> },
              { path: "/leaderboard", element: <LeaderboardPage /> },
              { path: "/rewards", element: <RewardsPage /> },
              { path: "/points-de-vente", element: <StoresPage /> },
              { path: "/profile", element: <ProfilePage /> },
            ],
          },
          {
            element: <RequireAdmin />,
            children: [
              {
                element: <AdminShell />,
                children: [{ path: "/admin", element: <DashboardPage /> }],
              },
            ],
          },
        ],
      },
    ],
  },
  { path: "*", element: <NotFoundPage /> },
]);
