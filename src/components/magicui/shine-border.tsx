"use client";

import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { useRenderMode } from "@/components/layout/ModeContext";

interface ShineBorderProps {
  readonly borderWidth?: number;
  readonly duration?: number;
  readonly shineColor?: string | readonly string[];
  readonly className?: string;
  readonly style?: CSSProperties;
}

/**
 * MagicUI-inspired CSS ShineBorder.
 * Strictly respects Mode Hemat 2D (renders a zero-CPU static border hairline)
 * and only animates when the user opts into full visual mode.
 */
export function ShineBorder({
  borderWidth = 1.5,
  duration = 10,
  shineColor = ["#e6b447", "#1b6e2f", "#e6b447"],
  className,
  style,
}: ShineBorderProps) {
  const { isLiteMode } = useRenderMode();
  const colors = Array.isArray(shineColor) ? shineColor.join(",") : shineColor;

  if (isLiteMode) {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 rounded-[inherit] border border-[#d8ab43]/70",
          className
        )}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      style={
        {
          "--border-width": `${borderWidth}px`,
          "--shine-duration": `${duration}s`,
          backgroundImage: `radial-gradient(transparent, transparent, ${colors}, transparent, transparent)`,
          padding: `${borderWidth}px`,
          mask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
          WebkitMask:
            "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
          maskComposite: "exclude",
          WebkitMaskComposite: "xor",
          ...style,
        } as CSSProperties
      }
      className={cn(
        "animate-magic-shine pointer-events-none absolute inset-0 size-full rounded-[inherit] will-change-[background-position]",
        className
      )}
    />
  );
}
