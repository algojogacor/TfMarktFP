"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { useRenderMode } from "@/components/layout/ModeContext";

interface NumberTickerProps {
  readonly value: number;
  readonly locale?: string;
  readonly prefix?: string;
  readonly suffix?: string;
  readonly className?: string;
}

/**
 * Lightweight zero-dependency NumberTicker.
 * Renders immediately with 0 animation frames in Mode Hemat 2D or reduced motion.
 */
export function NumberTicker({
  value,
  locale = "id-ID",
  prefix = "",
  suffix = "",
  className,
}: NumberTickerProps) {
  const { isLiteMode } = useRenderMode();
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isLiteMode || reduced) {
      setDisplay(value);
      prevRef.current = value;
      return;
    }

    const from = prevRef.current;
    const to = value;
    prevRef.current = value;
    if (from === to) return;

    const start = performance.now();
    const duration = 520;
    let raf = 0;

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      // Exponential ease-out
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setDisplay(Math.round(from + (to - from) * eased));
      if (progress < 1) {
        raf = requestAnimationFrame(step);
      }
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, isLiteMode]);

  return (
    <span className={cn("font-mono-num inline-block", className)}>
      {prefix}
      {display.toLocaleString(locale)}
      {suffix}
    </span>
  );
}
