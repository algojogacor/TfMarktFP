import Link from "next/link";
import { CheckCircle2, Crown, Star } from "lucide-react";
import { formatRupiah } from "@/lib/domain/pricing";
import type { PlayerDto } from "@/lib/services/players";
import { getTierBadgeTone } from "@/lib/ui/tier-badge";
import { ShineBorder } from "@/components/magicui/shine-border";
import { Badge } from "@/components/ui/primitives";

interface PodiumSlot {
  readonly rank: 1 | 2 | 3;
  readonly player: PlayerDto;
  readonly desktopOrder: string;
  readonly topAccent: string;
  readonly label: string;
  readonly badgeTone: "gold" | "silver" | "bronze";
}

export function RankingPodium({
  topPlayers,
}: {
  readonly topPlayers: readonly PlayerDto[];
}) {
  if (topPlayers.length < 3) return null;
  const [first, second, third] = topPlayers;
  if (!first || !second || !third) return null;

  const slots: PodiumSlot[] = [
    {
      rank: 1,
      player: first,
      desktopOrder: "md:order-2 md:-mt-3",
      topAccent: "from-[#a66f0c] via-[#e6b447] to-[#a66f0c]",
      label: "Peringkat #1",
      badgeTone: "gold",
    },
    {
      rank: 2,
      player: second,
      desktopOrder: "md:order-1 md:mt-3",
      topAccent: "from-[#64748b] via-[#cbd5e1] to-[#64748b]",
      label: "Peringkat #2",
      badgeTone: "silver",
    },
    {
      rank: 3,
      player: third,
      desktopOrder: "md:order-3 md:mt-5",
      topAccent: "from-[#7c3d18] via-[#d99b6c] to-[#7c3d18]",
      label: "Peringkat #3",
      badgeTone: "bronze",
    },
  ];

  return (
    <section aria-label="Podium Top 3 Market Value" className="space-y-3">
      <div className="grid gap-4 md:grid-cols-3 md:items-end">
        {slots.map((slot) => {
          const isChampion = slot.rank === 1;
          const thumb =
            slot.player.avatarUrl ??
            slot.player.character?.faceImagePath ??
            "/assets/brand/logo.jpg";

          return (
            <Link
              key={slot.player.id}
              href={`/pemain/${slot.player.id}`}
              className={`interactive-card relative flex flex-col justify-between overflow-hidden rounded-[var(--radius-card)] border transition-shadow ${slot.desktopOrder} ${
                isChampion
                  ? "pitch-scoreboard border-[#e6b447]/60 text-white shadow-[var(--shadow-gold)]"
                  : "border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-ink)] shadow-[var(--shadow-card)]"
              }`}
            >
              {isChampion ? (
                <ShineBorder
                  borderWidth={1.5}
                  duration={9}
                  shineColor={["#e6b447", "#7be35c", "#f6d57a"]}
                />
              ) : null}

              <div
                aria-hidden="true"
                className={`h-1.5 w-full bg-gradient-to-r ${slot.topAccent}`}
              />

              <div className="space-y-4 p-5">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={slot.badgeTone}>
                    {isChampion ? (
                      <Crown className="h-3 w-3" aria-hidden="true" />
                    ) : null}
                    <span>{slot.label}</span>
                  </Badge>
                  <span
                    className={`font-display-score rounded-[4px] px-2 py-0.5 text-lg leading-none font-extrabold ${
                      isChampion
                        ? "bg-white/15 text-[var(--color-gold-bright)]"
                        : "bg-[var(--color-surface-strong)] text-white"
                    }`}
                  >
                    RTG {slot.player.rating.toFixed(1)}
                  </span>
                </div>

                <div className="flex items-center gap-3.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={thumb}
                    alt={slot.player.nick}
                    className={`h-16 w-16 shrink-0 rounded-xl border object-cover ${
                      isChampion
                        ? "border-[#e6b447]/60 bg-white/10"
                        : "border-[var(--color-border)] bg-[var(--color-surface-subtle)]"
                    }`}
                  />
                  <div className="min-w-0">
                    <h2
                      className={`font-display-score flex items-center gap-1.5 truncate text-2xl leading-tight font-extrabold uppercase ${
                        isChampion ? "text-white" : "text-[var(--color-ink)]"
                      }`}
                    >
                      <span className="truncate">{slot.player.nick}</span>
                      {slot.player.verified ? (
                        <CheckCircle2
                          className={`h-4 w-4 shrink-0 ${
                            isChampion
                              ? "text-[var(--color-pitch-signal)]"
                              : "text-[var(--color-accent)]"
                          }`}
                          aria-label="Terverifikasi"
                        />
                      ) : null}
                    </h2>
                    <p
                      className={`truncate text-xs font-medium ${
                        isChampion
                          ? "text-[var(--color-ink-inverse-muted)]"
                          : "text-[var(--color-ink-muted)]"
                      }`}
                    >
                      {slot.player.clubName} •{" "}
                      {slot.player.character?.name ?? slot.player.characterKey}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      <Badge tone={isChampion ? "solid" : "neutral"}>
                        {slot.player.position}
                      </Badge>
                      <Badge
                        tone={getTierBadgeTone(
                          slot.player.valuation.tier?.tier,
                          slot.player.isFreeAgent
                        )}
                      >
                        {slot.player.valuation.tierLabel}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div
                  className={`flex items-end justify-between border-t pt-3 ${
                    isChampion
                      ? "border-white/15"
                      : "border-[var(--color-border)]"
                  }`}
                >
                  <div>
                    <p
                      className={`text-[10px] font-bold tracking-[0.08em] uppercase ${
                        isChampion
                          ? "text-[var(--color-ink-inverse-muted)]"
                          : "text-[var(--color-ink-muted)]"
                      }`}
                    >
                      Nilai Transfer
                    </p>
                    <p
                      className={`font-display-score mt-0.5 text-2xl leading-none font-extrabold ${
                        isChampion
                          ? "text-[var(--color-gold-bright)]"
                          : "text-[var(--color-accent-strong)]"
                      }`}
                    >
                      {formatRupiah(slot.player.valuation.transferRp)}
                    </p>
                  </div>
                  <span
                    className={`font-mono-num inline-flex items-center gap-1 text-xs font-bold ${
                      isChampion
                        ? "text-white/90"
                        : "text-[var(--color-ink-muted)]"
                    }`}
                  >
                    <Star
                      className={`h-3.5 w-3.5 ${
                        isChampion
                          ? "text-[var(--color-gold-bright)]"
                          : "text-[var(--color-gold)]"
                      }`}
                      aria-hidden="true"
                    />
                    {slot.player.starsWc} WC
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
