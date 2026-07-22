import { Outlet } from "react-router-dom";
import { TopBar } from "@/components/layout/top-bar";
import { MobileNav } from "@/components/layout/mobile-nav";
import { RewardRevealDialog } from "@/features/game/reward-reveal-dialog";

export function AppShell() {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <TopBar />
      <main className="flex-1 pb-24 md:pb-10">
        <Outlet />
      </main>
      <MobileNav />
      {/* Global — a spin can now be triggered from Home's viral prompt as well as /game, so the reveal dialog can't live inside just one page. */}
      <RewardRevealDialog />
    </div>
  );
}
