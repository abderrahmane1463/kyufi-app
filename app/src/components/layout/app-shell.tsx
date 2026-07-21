import { Outlet } from "react-router-dom";
import { TopBar } from "@/components/layout/top-bar";
import { MobileNav } from "@/components/layout/mobile-nav";

export function AppShell() {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <TopBar />
      <main className="flex-1 pb-24 md:pb-10">
        <Outlet />
      </main>
      <MobileNav />
    </div>
  );
}
