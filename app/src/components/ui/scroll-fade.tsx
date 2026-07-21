import { useRef, useState, type ReactNode, type UIEvent } from "react";
import { cn } from "@/lib/utils";

interface ScrollFadeProps {
  children: ReactNode;
  className?: string;
}

/**
 * Wraps a horizontally-scrollable region (data tables, dense charts) with
 * edge gradients that reveal exactly when there's more content to scroll —
 * the only affordance a user gets once the native scrollbar is hidden via
 * `no-scrollbar`, which matters most on mobile where there's no scrollbar
 * to notice in the first place.
 */
export function ScrollFade({ children, className }: ScrollFadeProps) {
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  function updateFades(el: HTMLDivElement) {
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }

  function handleScroll(e: UIEvent<HTMLDivElement>) {
    updateFades(e.currentTarget);
  }

  function handleRef(el: HTMLDivElement | null) {
    ref.current = el;
    if (el) updateFades(el);
  }

  return (
    <div className="relative">
      <div
        className={cn(
          "pointer-events-none absolute inset-y-0 left-0 z-10 w-6 bg-gradient-to-r from-card to-transparent opacity-0 transition-opacity",
          canScrollLeft && "opacity-100"
        )}
      />
      <div
        className={cn(
          "pointer-events-none absolute inset-y-0 right-0 z-10 w-6 bg-gradient-to-l from-card to-transparent opacity-0 transition-opacity",
          canScrollRight && "opacity-100"
        )}
      />
      <div ref={handleRef} onScroll={handleScroll} className={cn("overflow-x-auto no-scrollbar", className)}>
        {children}
      </div>
    </div>
  );
}
