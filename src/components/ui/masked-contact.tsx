"use client";

import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";

export function MaskedContactValue({
  maskedValue,
  adminValue,
  compact = false,
}: {
  readonly maskedValue: string;
  readonly adminValue?: string | null;
  readonly compact?: boolean;
}) {
  const [revealed, setRevealed] = useState(false);
  const canReveal =
    Boolean(adminValue) &&
    adminValue !== maskedValue &&
    adminValue !== "-" &&
    maskedValue !== "-";

  const shown = revealed && adminValue ? adminValue : maskedValue;

  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      <span className="font-mono-num inline-flex items-center gap-1 font-bold text-[var(--color-ink)]">
        {!revealed ? (
          <Lock
            className="h-3 w-3 shrink-0 text-[var(--color-ink-muted)]"
            aria-hidden="true"
          />
        ) : null}
        <span>{shown}</span>
      </span>
      {canReveal ? (
        <button
          type="button"
          onClick={() => setRevealed((prev) => !prev)}
          aria-pressed={revealed}
          className={`inline-flex cursor-pointer items-center gap-1 rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface)] font-bold text-[var(--color-accent-strong)] transition-colors hover:border-[var(--color-accent)] hover:bg-[var(--color-accent-soft)] ${
            compact ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-0.5 text-[11px]"
          }`}
        >
          {revealed ? (
            <>
              <EyeOff className="h-3 w-3" aria-hidden="true" />
              <span>Sembunyikan</span>
            </>
          ) : (
            <>
              <Eye className="h-3 w-3" aria-hidden="true" />
              <span>Lihat WA</span>
            </>
          )}
        </button>
      ) : null}
    </span>
  );
}
