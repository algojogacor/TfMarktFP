import Link from "next/link";
import { CheckCircle2, Star } from "lucide-react";
import { formatRupiah } from "@/lib/domain/pricing";
import type { PlayerDto } from "@/lib/services/players";
import { Badge } from "@/components/ui/primitives";

export function PlayerCard({
  player,
  rank,
}: {
  readonly player: PlayerDto;
  readonly rank?: number;
}) {
  const thumb =
    player.avatarUrl ??
    player.character?.faceImagePath ??
    "/assets/brand/logo.jpg";

  const statusTone =
    player.transferStatus === "Siap Ditransfer"
      ? "green"
      : player.transferStatus === "Negosiasi"
        ? "warning"
        : "neutral";

  return (
    <Link
      href={`/pemain/${player.id}`}
      className="surface-card interactive-card flex flex-col justify-between gap-4 p-4"
    >
      <div className="flex items-start gap-3">
        <div className="relative shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={thumb}
            alt={player.nick}
            loading="lazy"
            className="h-14 w-14 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] object-cover"
          />
          {rank !== undefined ? (
            <span className="font-mono-num absolute -top-2 -left-2 flex h-6 min-w-[24px] items-center justify-center rounded-full bg-[var(--color-surface-strong)] px-1.5 text-[11px] font-bold text-white">
              #{rank}
            </span>
          ) : null}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="truncate text-base font-bold text-[var(--color-ink)]">
              {player.nick}
            </h3>
            {player.verified ? (
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-[var(--color-accent)]"
                aria-label="Terverifikasi"
              />
            ) : null}
          </div>
          <p className="mt-0.5 truncate text-xs text-[var(--color-ink-muted)]">
            {player.clubName} • {player.character?.name ?? player.characterKey}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <Badge tone="neutral">{player.position}</Badge>
            <span title="Tier dan angka [+0]–[+6] menunjukkan level rating Aturan A–E">
              <Badge tone={player.isFreeAgent ? "gold" : "green"}>
                {player.valuation.tierLabel}
              </Badge>
            </span>
            <Badge tone={statusTone}>{player.transferStatus}</Badge>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 rounded-xl bg-[var(--color-surface-subtle)] p-2.5 text-center">
        <div>
          <p className="text-[10px] font-semibold text-[var(--color-ink-muted)] uppercase">
            Rating
          </p>
          <p className="font-mono-num text-sm font-bold text-[var(--color-ink)]">
            {player.rating.toFixed(1)}
          </p>
        </div>
        <div>
          <p className="text-[10px] font-semibold text-[var(--color-ink-muted)] uppercase">
            Bintang WC
          </p>
          <p className="font-mono-num inline-flex items-center justify-center gap-0.5 text-sm font-bold text-[var(--color-ink)]">
            <Star
              className="h-3 w-3 text-[var(--color-gold)]"
              aria-hidden="true"
            />
            {player.starsWc}
          </p>
        </div>
        <div>
          <p className="text-[10px] font-semibold text-[var(--color-ink-muted)] uppercase">
            Transfer
          </p>
          <p className="font-mono-num text-sm font-bold text-[var(--color-accent-strong)]">
            {formatRupiah(player.valuation.transferRp)}
          </p>
        </div>
      </div>
    </Link>
  );
}
