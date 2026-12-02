"use client";

import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { useRenderMode } from "@/components/layout/ModeContext";

interface BorderBeamProps {
  readonly size?: number;
  readonly duration?: number;
  readonly colorFrom?: string;
  readonly colorTo?: string;
  readonly borderWidth?: number;
  readonly className?: string;
}

/**
 * MagicUI-inspired GPU-composited BorderBeam.
 * Returns null in Mode Hemat 2D (0 CPU/GPU cost for low-end devices)
 * and is reserved strictly for prestigious surfaces (Tier SS, Champion Podium).
 */
export function BorderBeam({
  size = 90,
  duration = 8,
  colorFrom = "#e6b447",
  colorTo = "#7be35c",
  borderWidth = 1.5,
  className,
}: BorderBeamProps) {
  const { isLiteMode } = useRenderMode();
  if (isLiteMode) return null;

  return (
    <div
      aria-hidden="true"
      style={
        {
          padding: `${borderWidth}px`,
          mask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
          WebkitMask:
            "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
          maskComposite: "exclude",
          WebkitMaskComposite: "xor",
        } as CSSProperties
      }
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]",
        className
      )}
    >
      <div
        style={
          {
            width: `${size}px`,
            height: `${size}px`,
            offsetPath: `rect(0 auto auto 0 round ${size}px)`,
            background: `linear-gradient(to left, ${colorFrom}, ${colorTo}, transparent)`,
            "--beam-duration": `${duration}s`,
          } as CSSProperties
        }
        className="animate-magic-beam absolute aspect-square"
      />
    </div>
  );
}
