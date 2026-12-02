import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { ArrowLeft, CheckCircle2, Lock, MessageCircle } from "lucide-react";
import { getReadyDb } from "@/db/ensure";
import { transfers } from "@/db/schema";
import { isAdminAuthenticated } from "@/lib/auth/cookies";
import { COMMUNITY_CONTACT, toWhatsAppUrl } from "@/lib/domain/characters";
import { formatRupiah } from "@/lib/domain/pricing";
import { getPlayerById } from "@/lib/services/players";
import { BorderBeam } from "@/components/magicui/border-beam";
import { Button } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/primitives";
import { CharacterShowcase } from "@/components/three/CharacterShowcase";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Profil Pemain",
};

export default async function PlayerDetailPage({
  params,
}: {
  readonly params: Promise<{ readonly id: string }>;
}) {
  const { id } = await params;
  const db = await getReadyDb();
  const isAdmin = await isAdminAuthenticated();
  const [player, history] = await Promise.all([
    getPlayerById(db, id, isAdmin),
    db
      .select()
      .from(transfers)
      .where(eq(transfers.playerId, id))
      .orderBy(desc(transfers.createdAt))
      .limit(10),
  ]);
  if (!player) {
    notFound();
  }

  const isTierSS = player.valuation.tier?.tier === "SS";

  const waAdminNegotiate = toWhatsAppUrl(
    COMMUNITY_CONTACT.adminWhatsappDigits,
    `Halo Admin Transfermarkt Flash Peak, manajemen tim kami ingin menanyakan negosiasi transfer untuk player ${player.nick} (UID: ${player.uid}).`
  );

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <Link
        href="/pemain"
        className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-bold text-[var(--color-accent-strong)] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Kembali ke Direktori Pemain</span>
      </Link>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.3fr)]">
        {/* Left Scout Portrait & Contact Column */}
        <Card
          className={`relative space-y-4 overflow-hidden ${
            isTierSS ? "border-[#d8ab43]/80 shadow-[var(--shadow-gold)]" : ""
          }`}
        >
          {isTierSS ? (
            <BorderBeam
              size={120}
              duration={8}
              colorFrom="#e6b447"
              colorTo="#1b6e2f"
            />
          ) : null}

          <CharacterShowcase
            characterKey={player.characterKey}
            customAvatarUrl={player.avatarUrl}
            heightClass="h-80"
          />

          <div className="divide-y divide-[var(--color-border)] rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-subtle)]/70 px-3.5 text-sm">
            <div className="flex items-center justify-between py-2.5">
              <span className="text-xs font-bold tracking-wide text-[var(--color-ink-muted)] uppercase">
                ID Akun
              </span>
              <span className="font-mono-num font-bold text-[var(--color-ink)]">
                {player.uid}
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-xs font-bold tracking-wide text-[var(--color-ink-muted)] uppercase">
                Kontak Player
              </span>
              <span className="font-mono-num inline-flex items-center gap-1 font-bold text-[var(--color-ink)]">
                {!isAdmin ? (
                  <Lock className="h-3 w-3 text-[var(--color-ink-muted)]" />
                ) : null}
                {player.playerContact}
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-xs font-bold tracking-wide text-[var(--color-ink-muted)] uppercase">
                Kontak Manajemen
              </span>
              <span className="font-mono-num inline-flex items-center gap-1 font-bold text-[var(--color-ink)]">
                {!isAdmin ? (
                  <Lock className="h-3 w-3 text-[var(--color-ink-muted)]" />
                ) : null}
                {player.managerContact}
              </span>
            </div>
          </div>

          {player.transferStatus === "Tidak Dijual" ? (
            <Button
              type="button"
              variant="subtle"
              size="lg"
              disabled
              className="w-full"
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
              <span>Tidak Tersedia untuk Transfer</span>
            </Button>
          ) : (
            <Button asChild size="lg" className="w-full">
              <a href={waAdminNegotiate} target="_blank" rel="noreferrer">
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Ajukan Negosiasi via Admin</span>
              </a>
            </Button>
          )}
        </Card>

        {/* Right Scout Dossier & Valuation Ledger */}
        <div className="space-y-6">
          <Card className="p-6">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge tone="neutral">{player.position}</Badge>
              <Badge
                tone={isTierSS ? "gold" : player.isFreeAgent ? "gold" : "solid"}
              >
                {player.valuation.tierLabel}
              </Badge>
              <Badge
                tone={
                  player.transferStatus === "Siap Ditransfer"
                    ? "green"
                    : player.transferStatus === "Negosiasi"
                      ? "warning"
                      : "neutral"
                }
              >
                {player.transferStatus}
              </Badge>
              {player.verified ? (
                <Badge tone="green">
                  <CheckCircle2 className="h-3 w-3" /> Terverifikasi
                </Badge>
              ) : (
                <Badge tone="warning">Menunggu Verifikasi</Badge>
              )}
            </div>

            <h1 className="mt-3 text-4xl leading-none font-extrabold tracking-tight text-[var(--color-ink)] uppercase sm:text-5xl">
              {player.nick}
            </h1>
            <p className="mt-1.5 text-sm font-bold tracking-wide text-[var(--color-accent-strong)] uppercase">
              {player.clubName}
            </p>

            {/* 4-Column Scoreboard Stat Strip */}
            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-lg bg-[var(--color-surface-strong)] p-3 text-white">
                <p className="text-[10px] font-bold tracking-[0.1em] text-[var(--color-pitch-signal)] uppercase">
                  Rating
                </p>
                <p className="font-display-score mt-0.5 text-3xl leading-none font-extrabold">
                  {player.rating.toFixed(1)}
                </p>
              </div>
              <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-3">
                <p className="text-[10px] font-bold tracking-[0.1em] text-[var(--color-ink-muted)] uppercase">
                  Bintang WC
                </p>
                <p className="font-display-score mt-0.5 text-3xl leading-none font-extrabold text-[var(--color-ink)]">
                  {player.starsWc}
                </p>
              </div>
              <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-3">
                <p className="text-[10px] font-bold tracking-[0.1em] text-[var(--color-ink-muted)] uppercase">
                  Total MVP
                </p>
                <p className="font-display-score mt-0.5 text-3xl leading-none font-extrabold text-[var(--color-ink)]">
                  {player.mvpCount}
                </p>
              </div>
              <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-3">
                <p className="text-[10px] font-bold tracking-[0.1em] text-[var(--color-ink-muted)] uppercase">
                  Match Rank
                </p>
                <p className="font-display-score mt-0.5 text-3xl leading-none font-extrabold text-[var(--color-ink)]">
                  {player.matchRanked}
                </p>
              </div>
            </div>

            {/* Valuation Ledger */}
            <div className="mt-6 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg)] p-4">
              <p className="text-[11px] font-bold tracking-[0.12em] text-[var(--color-accent-strong)] uppercase">
                Rincian Valuasi Resmi Aturan A-E
              </p>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--color-ink-muted)]">
                    Market Value
                  </dt>
                  <dd className="font-mono-num font-bold">
                    {formatRupiah(player.valuation.marketRp)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--color-ink-muted)]">
                    Bonus Prestasi (Juara 1: {player.juara} • Runner Up:{" "}
                    {player.runnerUp} • Juara 3: {player.peringkat3} • 4 Besar:{" "}
                    {player.besar4})
                  </dt>
                  <dd className="font-mono-num shrink-0 font-bold">
                    {formatRupiah(player.valuation.prestasiRp)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between border-t border-[var(--color-border-strong)] pt-2.5">
                  <dt className="font-bold text-[var(--color-ink)]">
                    Nilai Transfer
                  </dt>
                  <dd className="font-display-score text-2xl font-extrabold text-[var(--color-accent-strong)]">
                    {formatRupiah(player.valuation.transferRp)}
                  </dd>
                </div>
                <div className="flex justify-between text-xs">
                  <dt className="font-semibold text-[var(--color-ink-muted)]">
                    Total Bayar Perekrut (+Rp 225)
                  </dt>
                  <dd className="font-mono-num font-bold text-[var(--color-ink)]">
                    {formatRupiah(player.valuation.split.totalPaid)}
                  </dd>
                </div>
              </dl>

              {/* Proportional Transfer Split Bar */}
              <div
                aria-hidden="true"
                className="mt-3 flex h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-border)]"
              >
                <span
                  className="bg-[var(--color-accent)]"
                  style={{ width: player.isFreeAgent ? "77%" : "72%" }}
                />
                {!player.isFreeAgent ? (
                  <span
                    className="bg-[var(--color-gold-bright)]"
                    style={{ width: "22%" }}
                  />
                ) : null}
                <span
                  className="bg-[var(--color-surface-strong)]"
                  style={{ width: player.isFreeAgent ? "23%" : "6%" }}
                />
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-md border border-[var(--color-border)] bg-white p-2">
                  <p className="text-[11px] font-semibold text-[var(--color-ink-muted)]">
                    Player ({player.isFreeAgent ? "77%" : "72%"})
                  </p>
                  <p className="font-mono-num mt-0.5 font-bold text-[var(--color-ink)]">
                    {formatRupiah(player.valuation.split.player)}
                  </p>
                </div>
                <div className="rounded-md border border-[var(--color-border)] bg-white p-2">
                  <p className="text-[11px] font-semibold text-[var(--color-ink-muted)]">
                    Manajemen ({player.isFreeAgent ? "0%" : "22%"})
                  </p>
                  <p className="font-mono-num mt-0.5 font-bold text-[var(--color-ink)]">
                    {formatRupiah(player.valuation.split.management)}
                  </p>
                </div>
                <div className="rounded-md border border-[var(--color-border)] bg-white p-2">
                  <p className="text-[11px] font-semibold text-[var(--color-ink-muted)]">
                    Admin ({player.isFreeAgent ? "23%" : "6%"})
                  </p>
                  <p className="font-mono-num mt-0.5 font-bold text-[var(--color-ink)]">
                    {formatRupiah(player.valuation.split.admin)}
                  </p>
                </div>
              </div>
            </div>

            {player.achievementText ? (
              <div className="mt-4 border-t border-[var(--color-border)] pt-4">
                <p className="text-[11px] font-bold tracking-[0.1em] text-[var(--color-ink-muted)] uppercase">
                  Catatan Prestasi
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[var(--color-ink)]">
                  {player.achievementText}
                </p>
              </div>
            ) : null}
          </Card>

          <Card>
            <h2 className="text-xl font-extrabold text-[var(--color-ink)] uppercase">
              Riwayat Transfer
            </h2>
            {history.length === 0 ? (
              <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
                Belum ada perpindahan club tercatat untuk pemain ini.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-[var(--color-border)]">
                {history.map((tr) => (
                  <li
                    key={tr.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm first:pt-1 last:pb-0"
                  >
                    <div>
                      <p className="font-bold text-[var(--color-ink)]">
                        {tr.fromClubName}{" "}
                        <span className="text-[var(--color-accent)]">→</span>{" "}
                        {tr.toClubName}
                      </p>
                      {tr.note ? (
                        <p className="text-xs text-[var(--color-ink-muted)]">
                          {tr.note}
                        </p>
                      ) : null}
                    </div>
                    <span className="font-mono-num rounded-[4px] bg-[var(--color-accent-soft)] px-2 py-0.5 text-xs font-extrabold text-[var(--color-accent-strong)]">
                      {formatRupiah(tr.totalPaid)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </main>
  );
}
