import type { ReactNode } from "react";
import { AlertTriangle, Inbox } from "lucide-react";

export type BadgeTone =
  "green" | "neutral" | "gold" | "warning" | "danger" | "solid";

const BADGE_STYLES: Record<BadgeTone, string> = {
  green:
    "bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)] border border-[var(--color-border)]",
  neutral:
    "bg-[var(--color-surface-subtle)] text-[var(--color-ink-muted)] border border-[var(--color-border)]",
  gold: "bg-[var(--color-gold-soft)] text-[var(--color-gold)] border border-[#ebd5a7]",
  warning:
    "bg-[var(--color-warning-soft)] text-[var(--color-warning)] border border-[#f5d08a]",
  danger:
    "bg-[var(--color-danger-soft)] text-[var(--color-danger)] border border-[#f5b8b8]",
  solid: "bg-[var(--color-accent)] text-[var(--color-ink-inverse)]",
};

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
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${BADGE_STYLES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export function Card({
  children,
  className = "",
}: {
  readonly children: ReactNode;
  readonly className?: string;
}) {
  return <div className={`surface-card p-5 ${className}`}>{children}</div>;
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
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow ? (
          <p className="text-xs font-bold tracking-[0.14em] text-[var(--color-accent)] uppercase">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-[var(--color-ink)] sm:text-3xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-1.5 max-w-2xl text-sm text-[var(--color-ink-muted)]">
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
    <div className="surface-card p-4">
      <p className="text-xs font-semibold tracking-wide text-[var(--color-ink-muted)] uppercase">
        {label}
      </p>
      <p className="font-mono-num mt-1.5 text-2xl font-bold text-[var(--color-ink)]">
        {value}
      </p>
      {hint ? (
        <p className="mt-1 text-xs text-[var(--color-ink-muted)]">{hint}</p>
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
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-surface-subtle)] text-[var(--color-accent)]">
        <Inbox className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="mt-4 text-lg font-bold text-[var(--color-ink)]">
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
      className="rounded-xl border border-[#f5b8b8] bg-[var(--color-danger-soft)] p-5 text-[var(--color-danger)]"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-bold">{title}</h3>
          <p className="mt-1 text-sm">{message}</p>
          {onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="mt-3 inline-flex min-h-[40px] items-center rounded-lg bg-[var(--color-danger)] px-4 text-xs font-semibold text-white transition hover:opacity-90"
            >
              Coba Lagi
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function LoadingRows({ count = 4 }: { readonly count?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Memuat data">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="h-16 animate-pulse rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)]"
        />
      ))}
    </div>
  );
}
