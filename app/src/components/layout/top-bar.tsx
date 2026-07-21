import { NavLink } from "react-router-dom";
import { Flame } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useCurrentUser } from "@/hooks/use-current-user";
import { cn } from "@/lib/utils";

const DESKTOP_LINKS: { to: string; label: string; end?: boolean }[] = [
  { to: "/", label: "Accueil", end: true },
  { to: "/scan", label: "Scanner" },
  { to: "/game", label: "Jouer" },
  { to: "/leaderboard", label: "Classement" },
  { to: "/rewards", label: "Récompenses" },
];

export function TopBar() {
  const { data: user } = useCurrentUser();
  const initials = (user?.displayName ?? "?")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2);

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/90 safe-top backdrop-blur">
      <div className="container flex h-16 items-center justify-between">
        <NavLink to="/" className="flex items-center gap-2">
          <Logo variant="full" className="h-9" />
        </NavLink>

        <nav className="hidden items-center gap-1 md:flex">
          {DESKTOP_LINKS.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  "rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                  isActive ? "bg-kyufi-pine text-white" : "text-foreground hover:bg-muted"
                )
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {user && (
            <div className="hidden items-center gap-1.5 rounded-full bg-kyufi-yellow/25 px-3 py-1 text-sm font-semibold text-amber-800 sm:flex">
              <Flame className="h-4 w-4" />
              {user.streakDays}j
            </div>
          )}
          <NavLink to="/profile" aria-label="Profil">
            <Avatar className="h-9 w-9 ring-2 ring-kyufi-pine/20">
              <AvatarFallback>{initials || "KY"}</AvatarFallback>
            </Avatar>
          </NavLink>
        </div>
      </div>
    </header>
  );
}
