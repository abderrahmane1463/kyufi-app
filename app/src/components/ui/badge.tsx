import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default: "bg-kyufi-pine text-white",
        secondary: "bg-muted text-muted-foreground",
        outline: "border border-border text-foreground",
        success: "bg-kyufi-lime/20 text-kyufi-pine",
        warning: "bg-kyufi-yellow/30 text-amber-800",
        accent: "bg-kyufi-raspberry text-white",
        destructive: "bg-kyufi-red/10 text-kyufi-red",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
