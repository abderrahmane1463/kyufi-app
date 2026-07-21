import { Link, Outlet } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Badge } from "@/components/ui/badge";

export function AdminShell() {
  return (
    <div className="min-h-dvh bg-muted/40">
      <header className="sticky top-0 z-30 border-b border-border bg-background safe-top">
        <div className="container flex h-16 items-center justify-between">
          <Link to="/admin" className="flex items-center gap-2">
            <Logo variant="full" className="h-8" />
            <Badge variant="outline" className="ml-1">
              <ShieldCheck className="h-3 w-3" /> Admin
            </Badge>
          </Link>
          <Link to="/" className="text-sm font-semibold text-kyufi-pine hover:underline">
            Retour à l'application
          </Link>
        </div>
      </header>
      <Outlet />
    </div>
  );
}
