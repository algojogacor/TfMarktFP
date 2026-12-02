import type { ReactNode } from "react";
import { AlertTriangle, Inbox } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge as ShadBadge, type BadgeTone } from "./badge";

export type { BadgeTone };

export function Badge({
  children,
  tone = "green",
  className = "",
}: {
  readonly children: ReactNode;
  readonly tone?: BadgeTone;
  readonly className?: string;
}) {
  return (
    <ShadBadge tone={tone} shape="chip" className={className}>
      {children}
    </ShadBadge>
  );
}

export function Card({
  children,
  className = "",
}: {
  readonly children: ReactNode;
  readonly className?: string;
}) {
  return <div className={cn("surface-card p-5", className)}>{children}</div>;
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  readonly eyebrow?: string;
  readonly title: string;
  readonly description?: string;
  readonly action?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 border-b border-[var(--color-border)] pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow ? (
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.14em] text-[var(--color-accent)] uppercase">
            <span
              className="h-1.5 w-1.5 rounded-[2px] bg-[var(--color-accent)]"
              aria-hidden="true"
            />
            {eyebrow}
          </p>
        ) : null}
        <h1 className="mt-1 text-3xl leading-[1.06] font-extrabold tracking-tight text-[var(--color-ink)] uppercase sm:text-4xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--color-ink-muted)]">
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function StatTile({
  label,
  value,
  hint,
}: {
  readonly label: string;
  readonly value: string;
  readonly hint?: string;
}) {
  return (
    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3.5 shadow-xs">
      <p className="text-[11px] font-bold tracking-[0.08em] text-[var(--color-ink-muted)] uppercase">
        {label}
      </p>
      <p className="font-display-score mt-1 text-3xl leading-none font-extrabold text-[var(--color-ink)]">
        {value}
      </p>
      {hint ? (
        <p className="mt-1.5 text-xs text-[var(--color-ink-muted)]">{hint}</p>
      ) : null}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  readonly title: string;
  readonly description: string;
  readonly action?: ReactNode;
}) {
  return (
    <div className="surface-card flex flex-col items-center justify-center px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-surface-subtle)] text-[var(--color-accent)]">
        <Inbox className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="mt-4 text-xl font-bold text-[var(--color-ink)] uppercase">
        {title}
      </h2>
      <p className="mt-1.5 max-w-md text-sm text-[var(--color-ink-muted)]">
        {description}
      </p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function ErrorState({
  title = "Terjadi Kendala",
  message,
  onRetry,
}: {
  readonly title?: string;
  readonly message: string;
  readonly onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-xl border border-[#f1b4b4] bg-[var(--color-danger-soft)] p-4 text-sm text-[var(--color-danger)] sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <div>
          <p className="font-bold">{title}</p>
          <p className="text-xs opacity-90">{message}</p>
        </div>
      </div>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="min-h-[38px] shrink-0 rounded-lg bg-[var(--color-danger)] px-3.5 text-xs font-bold text-white"
        >
          Coba Lagi
        </button>
      ) : null}
    </div>
  );
}
