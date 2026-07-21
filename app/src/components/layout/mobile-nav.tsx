import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import { Home, ScanLine, Sparkles, Trophy, Gift } from "lucide-react";
import { cn } from "@/lib/utils";

interface NavItem {
  to: string;
  label: string;
  icon: typeof Home;
  end?: boolean;
  primary?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { to: "/", label: "Accueil", icon: Home, end: true },
  { to: "/scan", label: "Scanner", icon: ScanLine },
  { to: "/game", label: "Jouer", icon: Sparkles, primary: true },
  { to: "/leaderboard", label: "Classement", icon: Trophy },
  { to: "/rewards", label: "Récompenses", icon: Gift },
];

/**
 * Mobile-first primary navigation. Fixed to the bottom on small screens
 * (the only pattern that keeps 5 destinations reachable one-handed on a
 * phone), and hidden in favor of the TopBar's inline nav at md+.
 */
export function MobileNav() {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur safe-bottom md:hidden"
      aria-label="Navigation principale"
    >
      <ul className="mx-auto flex max-w-lg items-center justify-between px-2 py-1.5">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end, primary }) => (
          <li key={to} className="flex-1">
            <NavLink to={to} end={end} className="group flex flex-col items-center gap-0.5 py-1.5">
              {({ isActive }) => (
                <>
                  {primary ? (
                    <motion.span
                      whileTap={{ scale: 0.9 }}
                      className={cn(
                        "-mt-6 flex h-14 w-14 items-center justify-center rounded-full shadow-premium-lg transition-colors",
                        isActive ? "bg-kyufi-raspberry" : "bg-kyufi-pine"
                      )}
                    >
                      <Icon className="h-6 w-6 text-white" strokeWidth={2.25} />
                    </motion.span>
                  ) : (
                    <span
                      className={cn(
                        "flex h-9 w-9 items-center justify-center rounded-full transition-colors",
                        isActive ? "text-kyufi-pine" : "text-muted-foreground"
                      )}
                    >
                      <Icon className="h-5 w-5" strokeWidth={isActive ? 2.5 : 2} />
                    </span>
                  )}
                  <span
                    className={cn(
                      "text-[10px] font-medium leading-none",
                      isActive ? "text-kyufi-pine" : "text-muted-foreground",
                      primary && "mt-0.5"
                    )}
                  >
                    {label}
                  </span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
