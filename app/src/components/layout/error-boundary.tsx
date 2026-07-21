import { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Unhandled UI error:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
          <AlertTriangle className="h-10 w-10 text-kyufi-red" />
          <div>
            <h1 className="font-display text-xl font-semibold">Un imprévu s'est produit</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Réessayez, ou revenez à l'accueil. Rien n'a été perdu de votre progression.
            </p>
          </div>
          <Button onClick={() => window.location.assign("/")}>Retour à l'accueil</Button>
        </div>
      );
    }
    return this.props.children;
  }
}
