import { cn } from "@/lib/utils";

interface LogoProps {
  variant?: "full" | "wordmark";
  className?: string;
}

/**
 * Renders the real KYUFI logo assets extracted from docs/Brand-Guidelines.pdf
 * (see /assets/logo). Never redraw or approximate the logo with text.
 */
export function Logo({ variant = "full", className }: LogoProps) {
  const src =
    variant === "full"
      ? "/assets/logo/kyufi-logo-transparent.png"
      : "/assets/logo/kyufi-logo-white-only-transparent.png";

  return (
    <img
      src={src}
      alt="KYUFI — Thé Soluble Naturel"
      className={cn("h-auto w-auto select-none", className)}
      draggable={false}
    />
  );
}
