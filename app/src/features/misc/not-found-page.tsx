import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { MotionPage } from "@/components/layout/motion-page";
import { Logo } from "@/components/brand/logo";

export function NotFoundPage() {
  return (
    <MotionPage className="flex min-h-dvh max-w-md flex-col items-center justify-center gap-5 text-center">
      <Logo className="h-12 opacity-60" />
      <div>
        <h1 className="font-display text-3xl font-bold">404</h1>
        <p className="mt-1 text-muted-foreground">Cette page n'existe pas.</p>
      </div>
      <Button asChild>
        <Link to="/">Retour à l'accueil</Link>
      </Button>
    </MotionPage>
  );
}
