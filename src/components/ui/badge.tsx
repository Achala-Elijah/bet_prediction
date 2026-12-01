import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold tracking-wide uppercase",
  {
    variants: {
      variant: {
        default: "border-brand-line bg-brand-soft text-brand",
        vip: "border-amber-400/30 bg-amber-400/10 text-amber-300",
        vvip: "border-fuchsia-400/30 bg-fuchsia-400/10 text-fuchsia-300",
        free: "border-line-2 bg-panel-2 text-muted",
        won: "border-brand-line bg-brand-soft text-brand",
        lost: "border-red-500/30 bg-red-500/10 text-red-400",
        pending: "border-yellow-500/30 bg-yellow-500/10 text-yellow-300",
        outline: "border-line-2 text-muted",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export type BadgeProps = React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>;

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };