import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Star } from "lucide-react";
import { formatRupiah } from "@/lib/domain/pricing";
import type { PlayerDto } from "@/lib/services/players";
import { ShineBorder } from "@/components/magicui/shine-border";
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

  const isTierSS = player.valuation.tier?.tier === "SS";
  const isTierS = player.valuation.tier?.tier === "S";

  const statusTone =
    player.transferStatus === "Siap Ditransfer"
      ? "green"
      : player.transferStatus === "Negosiasi"
        ? "warning"
        : "neutral";

  const tierTone = isTierSS
    ? "gold"
    : player.isFreeAgent
      ? "gold"
      : isTierS
        ? "solid"
        : "green";

  return (
    <Link
      href={`/pemain/${player.id}`}
      className={`group interactive-card relative flex flex-col justify-between overflow-hidden rounded-[var(--radius-card)] border bg-[var(--color-surface)] shadow-[var(--shadow-card)] ${
        isTierSS
          ? "border-[#d8ab43]/80 shadow-[var(--shadow-gold)]"
          : "border-[var(--color-border)]"
      }`}
    >
      {/* Prestige ShineBorder reserved strictly for Tier SS players */}
      {isTierSS ? (
        <ShineBorder
          borderWidth={1.5}
          duration={9}
          shineColor={["#e6b447", "#1b6e2f", "#f6d57a"]}
        />
      ) : null}

      {/* Top Tier Accent Strip */}
      <div
        aria-hidden="true"
        className={`h-1 w-full ${
          isTierSS
            ? "bg-gradient-to-r from-[#a66f0c] via-[#e6b447] to-[#a66f0c]"
            : isTierS
              ? "bg-[var(--color-surface-strong)]"
              : "bg-[var(--color-accent)]/70"
        }`}
      />

      <div className="flex flex-1 flex-col justify-between gap-4 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <div className="relative shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={thumb}
                alt={player.nick}
                loading="lazy"
                className={`h-14 w-14 rounded-lg border object-cover ${
                  isTierSS
                    ? "border-[#e3c478] bg-[var(--color-gold-soft)]"
                    : "border-[var(--color-border)] bg-[var(--color-surface-subtle)]"
                }`}
              />
              {rank !== undefined ? (
                <span
                  className={`font-mono-num absolute -top-2 -left-2 flex h-5 min-w-[24px] items-center justify-center rounded-[4px] px-1 text-[10px] font-bold ${
                    rank === 1
                      ? "bg-[#b88214] text-white"
                      : rank === 2
                        ? "bg-[#52606d] text-white"
                        : rank === 3
                          ? "bg-[#9a4f23] text-white"
                          : "bg-[var(--color-surface-strong)] text-white"
                  }`}
                >
                  #{rank}
                </span>
              ) : null}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <h3 className="font-display-score truncate text-xl leading-tight font-extrabold tracking-wide text-[var(--color-ink)] uppercase">
                  {player.nick}
                </h3>
                {player.verified ? (
                  <CheckCircle2
                    className="h-4 w-4 shrink-0 text-[var(--color-accent)]"
                    aria-label="Terverifikasi"
                  />
                ) : null}
              </div>
              <p className="mt-0.5 truncate text-xs font-medium text-[var(--color-ink-muted)]">
                {player.clubName} •{" "}
                {player.character?.name ?? player.characterKey}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-1">
                <Badge tone="neutral">{player.position}</Badge>
                <span title="Tier dan angka [+0]-[+6] menunjukkan level rating Aturan A-E">
                  <Badge tone={tierTone}>{player.valuation.tierLabel}</Badge>
                </span>
                <Badge tone={statusTone}>{player.transferStatus}</Badge>
              </div>
            </div>
          </div>

          {/* Scoreboard Rating Crest */}
          <div
            className={`flex shrink-0 flex-col items-center justify-center rounded-md px-2 py-1 text-center ${
              isTierSS
                ? "bg-[var(--color-gold-soft)] text-[var(--color-gold)]"
                : "bg-[var(--color-surface-strong)] text-[var(--color-ink-inverse)]"
            }`}
          >
            <span className="text-[9px] leading-none font-bold tracking-[0.12em] uppercase opacity-75">
              RTG
            </span>
            <span className="font-display-score mt-0.5 text-xl leading-none font-extrabold">
              {player.rating.toFixed(1)}
            </span>
          </div>
        </div>

        {/* Bottom 3-Column Tabular Stat Strip */}
        <div className="grid grid-cols-3 divide-x divide-[var(--color-border)] rounded-md border border-[var(--color-border)] bg-[var(--color-surface-subtle)]/80 py-2 text-center">
          <div className="px-1.5">
            <p className="text-[10px] font-bold tracking-[0.06em] text-[var(--color-ink-muted)] uppercase">
              Bintang WC
            </p>
            <p className="font-mono-num mt-0.5 inline-flex items-center justify-center gap-0.5 text-xs font-bold text-[var(--color-ink)]">
              <Star
                className="h-3 w-3 text-[var(--color-gold)]"
                aria-hidden="true"
              />
              {player.starsWc}
            </p>
          </div>
          <div className="px-1.5">
            <p className="text-[10px] font-bold tracking-[0.06em] text-[var(--color-ink-muted)] uppercase">
              Market
            </p>
            <p className="font-mono-num mt-0.5 truncate text-xs font-bold text-[var(--color-ink)]">
              {formatRupiah(player.valuation.marketRp)}
            </p>
          </div>
          <div className="px-1.5">
            <p className="text-[10px] font-bold tracking-[0.06em] text-[var(--color-ink-muted)] uppercase">
              Transfer
            </p>
            <p className="font-mono-num mt-0.5 truncate text-xs font-extrabold text-[var(--color-accent-strong)]">
              {formatRupiah(player.valuation.transferRp)}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] font-bold text-[var(--color-ink-muted)] transition-colors group-hover:text-[var(--color-accent-strong)]">
          <span>ID: {player.uid}</span>
          <span className="inline-flex items-center gap-0.5">
            Buka Profil
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
}
