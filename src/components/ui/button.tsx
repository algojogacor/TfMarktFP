import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-bold transition-[background-color,border-color,color,transform,box-shadow] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)] active:translate-y-[1px] disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--color-accent)] text-[var(--color-ink-inverse)] shadow-xs hover:bg-[var(--color-accent-strong)]",
        pitch:
          "bg-[var(--color-surface-strong)] text-[var(--color-ink-inverse)] hover:bg-[var(--color-pitch-mid)]",
        outline:
          "border border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-ink)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent-strong)]",
        subtle:
          "bg-[var(--color-surface-subtle)] text-[var(--color-ink)] hover:bg-[var(--color-accent-soft)] hover:text-[var(--color-accent-strong)]",
        ghost:
          "text-[var(--color-ink-muted)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-ink)]",
        destructive: "bg-[var(--color-danger)] text-white hover:bg-[#991b1b]",
        gold: "bg-[var(--color-gold)] text-white hover:bg-[#8c5c09]",
      },
      size: {
        default: "min-h-[42px] px-4 py-2",
        sm: "min-h-[36px] rounded-md px-3 text-xs",
        lg: "min-h-[48px] px-5 text-sm",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  readonly asChild?: boolean;
}

export function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { buttonVariants };
