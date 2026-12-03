import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 whitespace-nowrap font-bold transition-colors",
  {
    variants: {
      tone: {
        green:
          "border border-[var(--color-border-strong)] bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)]",
        neutral:
          "border border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-[var(--color-ink-muted)]",
        gold: "border border-[#d4a94e] bg-[var(--color-gold-soft)] text-[var(--color-gold)]",
        silver:
          "border border-[#b8c4d0] bg-[var(--color-silver-soft)] text-[var(--color-silver)]",
        bronze:
          "border border-[#d8ab88] bg-[var(--color-bronze-soft)] text-[var(--color-bronze)]",
        warning:
          "border border-[#e0b262] bg-[var(--color-warning-soft)] text-[var(--color-warning)]",
        danger:
          "border border-[#f1b4b4] bg-[var(--color-danger-soft)] text-[var(--color-danger)]",
        solid:
          "border border-transparent bg-[var(--color-surface-strong)] text-[var(--color-ink-inverse)]",
        pitch:
          "border border-transparent bg-[var(--color-accent)] text-[var(--color-ink-inverse)]",
        outline:
          "border border-[var(--color-surface-strong)]/40 bg-[var(--color-surface)] text-[var(--color-surface-strong)]",
      },
      shape: {
        chip: "rounded-[4px] px-2 py-0.5 text-[11px] tracking-[0.04em] uppercase",
        pill: "rounded-full px-2.5 py-0.5 text-xs",
      },
    },
    defaultVariants: {
      tone: "green",
      shape: "chip",
    },
  }
);

export type BadgeTone = NonNullable<VariantProps<typeof badgeVariants>["tone"]>;

export interface BadgeProps
  extends
    React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, tone, shape, ...props }: BadgeProps) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ tone, shape }), className)}
      {...props}
    />
  );
}

export { badgeVariants };
