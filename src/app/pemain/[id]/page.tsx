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

  const waAdminNegotiate = toWhatsAppUrl(
    COMMUNITY_CONTACT.adminWhatsappDigits,
    `Halo Admin Transfermarkt Flash Peak, manajemen tim kami ingin menanyakan negosiasi transfer untuk player ${player.nick} (UID: ${player.uid}).`
  );

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <Link
        href="/pemain"
        className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[var(--color-accent)] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Kembali ke Direktori Pemain</span>
      </Link>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        <Card className="space-y-4">
          <CharacterShowcase
            characterKey={player.characterKey}
            customAvatarUrl={player.avatarUrl}
            heightClass="h-80"
          />

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-[var(--color-ink-muted)]">ID Akun</span>
              <span className="font-mono-num font-semibold">{player.uid}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--color-ink-muted)]">
                Kontak Player
              </span>
              <span className="font-mono-num inline-flex items-center gap-1 font-semibold">
                {!isAdmin ? (
                  <Lock className="h-3 w-3 text-[var(--color-ink-muted)]" />
                ) : null}
                {player.playerContact}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--color-ink-muted)]">
                Kontak Manajemen
              </span>
              <span className="font-mono-num inline-flex items-center gap-1 font-semibold">
                {!isAdmin ? (
                  <Lock className="h-3 w-3 text-[var(--color-ink-muted)]" />
                ) : null}
                {player.managerContact}
              </span>
            </div>
          </div>

          {player.transferStatus === "Tidak Dijual" ? (
            <button
              type="button"
              disabled
              className="inline-flex min-h-[44px] w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-4 text-sm font-bold text-[var(--color-ink-muted)]"
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
              <span>Tidak Tersedia untuk Transfer</span>
            </button>
          ) : (
            <a
              href={waAdminNegotiate}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-accent)] px-4 text-sm font-bold text-white transition hover:bg-[var(--color-accent-strong)]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Ajukan Negosiasi via Admin</span>
            </a>
          )}
        </Card>

        <div className="space-y-6">
          <Card>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="neutral">{player.position}</Badge>
              <Badge tone={player.isFreeAgent ? "gold" : "solid"}>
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
                  <CheckCircle2 className="h-3.5 w-3.5" /> Terverifikasi
                </Badge>
              ) : (
                <Badge tone="warning">Menunggu Verifikasi</Badge>
              )}
            </div>

            <h1 className="mt-3 text-3xl font-bold text-[var(--color-ink)]">
              {player.nick}
            </h1>
            <p className="mt-1 text-sm font-semibold text-[var(--color-accent-strong)]">
              {player.clubName}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl bg-[var(--color-surface-subtle)] p-3">
                <p className="text-[11px] font-semibold text-[var(--color-ink-muted)]">
                  Rating
                </p>
                <p className="font-mono-num text-xl font-bold">
                  {player.rating.toFixed(1)}
                </p>
              </div>
              <div className="rounded-xl bg-[var(--color-surface-subtle)] p-3">
                <p className="text-[11px] font-semibold text-[var(--color-ink-muted)]">
                  Bintang WC
                </p>
                <p className="font-mono-num text-xl font-bold">
                  {player.starsWc}
                </p>
              </div>
              <div className="rounded-xl bg-[var(--color-surface-subtle)] p-3">
                <p className="text-[11px] font-semibold text-[var(--color-ink-muted)]">
                  Total MVP
                </p>
                <p className="font-mono-num text-xl font-bold">
                  {player.mvpCount}
                </p>
              </div>
              <div className="rounded-xl bg-[var(--color-surface-subtle)] p-3">
                <p className="text-[11px] font-semibold text-[var(--color-ink-muted)]">
                  Match Rank
                </p>
                <p className="font-mono-num text-xl font-bold">
                  {player.matchRanked}
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4">
              <p className="text-xs font-bold tracking-wider text-[var(--color-accent)] uppercase">
                Rincian Valuasi Resmi Aturan A–E
              </p>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-[var(--color-ink-muted)]">
                    Market Value
                  </dt>
                  <dd className="font-mono-num font-bold">
                    {formatRupiah(player.valuation.marketRp)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[var(--color-ink-muted)]">
                    Bonus Prestasi (Juara 1: {player.juara} • Runner Up:{" "}
                    {player.runnerUp} • Juara 3: {player.peringkat3} • 4 Besar:{" "}
                    {player.besar4})
                  </dt>
                  <dd className="font-mono-num font-bold">
                    {formatRupiah(player.valuation.prestasiRp)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-[var(--color-border)] pt-2">
                  <dt className="font-bold">Nilai Transfer</dt>
                  <dd className="font-mono-num text-lg font-bold text-[var(--color-accent-strong)]">
                    {formatRupiah(player.valuation.transferRp)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-semibold">
                    Total Bayar Perekrut (+Rp 225)
                  </dt>
                  <dd className="font-mono-num font-bold">
                    {formatRupiah(player.valuation.split.totalPaid)}
                  </dd>
                </div>
              </dl>

              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-lg bg-white p-2">
                  <p className="text-[var(--color-ink-muted)]">
                    Player ({player.isFreeAgent ? "77%" : "72%"})
                  </p>
                  <p className="font-mono-num font-bold">
                    {formatRupiah(player.valuation.split.player)}
                  </p>
                </div>
                <div className="rounded-lg bg-white p-2">
                  <p className="text-[var(--color-ink-muted)]">
                    Manajemen ({player.isFreeAgent ? "0%" : "22%"})
                  </p>
                  <p className="font-mono-num font-bold">
                    {formatRupiah(player.valuation.split.management)}
                  </p>
                </div>
                <div className="rounded-lg bg-white p-2">
                  <p className="text-[var(--color-ink-muted)]">
                    Admin ({player.isFreeAgent ? "23%" : "6%"})
                  </p>
                  <p className="font-mono-num font-bold">
                    {formatRupiah(player.valuation.split.admin)}
                  </p>
                </div>
              </div>
            </div>

            {player.achievementText ? (
              <div className="mt-4">
                <p className="text-xs font-bold tracking-wide text-[var(--color-ink-muted)] uppercase">
                  Catatan Prestasi
                </p>
                <p className="mt-1 text-sm text-[var(--color-ink)]">
                  {player.achievementText}
                </p>
              </div>
            ) : null}
          </Card>

          <Card>
            <h2 className="text-lg font-bold text-[var(--color-ink)]">
              Riwayat Transfer
            </h2>
            {history.length === 0 ? (
              <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
                Belum ada perpindahan club tercatat untuk pemain ini.
              </p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {history.map((tr) => (
                  <li
                    key={tr.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[var(--color-surface-subtle)] px-3.5 py-2.5 text-sm"
                  >
                    <div>
                      <p className="font-bold">
                        {tr.fromClubName} → {tr.toClubName}
                      </p>
                      {tr.note ? (
                        <p className="text-xs text-[var(--color-ink-muted)]">
                          {tr.note}
                        </p>
                      ) : null}
                    </div>
                    <span className="font-mono-num font-bold text-[var(--color-accent-strong)]">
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
