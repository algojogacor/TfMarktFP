import Link from "next/link";
import {
  ArrowRight,
  Award,
  Newspaper,
  Swords,
  Trophy,
  UserPlus,
  Users,
} from "lucide-react";
import { getCachedHomeSummary, trackPageViewAsync } from "@/lib/cache";
import { formatRupiah } from "@/lib/domain/pricing";
import { Button } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/primitives";
import { HomeSpotlight } from "@/components/three/HomeSpotlight";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  trackPageViewAsync("home");
  const {
    views,
    totalPlayers,
    totalClubs,
    openSparring,
    totalTournaments,
    recentMedia,
    recentTransfers,
  } = await getCachedHomeSummary();

  return (
    <main className="mx-auto max-w-7xl space-y-12 px-4 py-7 sm:py-9">
      {/* Matchday Transfer Desk Hero — zero heavy animations above the fold */}
      <section className="overflow-hidden rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] shadow-[var(--shadow-card)]">
        <div className="grid lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.95fr)]">
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:p-10">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="pitch">Bursa Transfer Resmi</Badge>
                <Badge tone="neutral">Aturan A-E</Badge>
              </div>

              <h1 className="mt-4 text-4xl leading-[0.98] font-extrabold tracking-tight text-[var(--color-ink)] uppercase sm:text-5xl lg:text-[54px]">
                Data Market Value, Transfer &amp; Turnamen Flash Peak
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--color-ink-muted)] sm:text-base">
                Cek harga pasar pemain dari Rating Ranked, Bintang WC, dan gelar
                turnamen. Cari lawan sparring, ikuti kabar transfer terbaru, dan
                kelola kompetisi hingga 100 tim dalam satu papan data cepat.
              </p>

              <div className="mt-6 flex flex-wrap gap-2.5">
                <Button asChild size="lg">
                  <Link href="/ranking">
                    <span>Lihat Ranking Market</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/daftar">
                    <UserPlus
                      className="h-4 w-4 text-[var(--color-accent)]"
                      aria-hidden="true"
                    />
                    <span>Daftar Player</span>
                  </Link>
                </Button>
                <Button asChild size="lg" variant="subtle">
                  <Link href="/aturan">Kalkulator Aturan A-E</Link>
                </Button>
              </div>
            </div>

            {/* Compact Stadium KPI Ticker Strip (replaces 4 generic SaaS boxes) */}
            <dl className="mt-8 grid grid-cols-2 gap-y-4 border-t border-[var(--color-border)] pt-5 sm:grid-cols-4 sm:gap-y-0 sm:divide-x sm:divide-[var(--color-border)]">
              {[
                { label: "Pemain Aktif", value: totalPlayers },
                { label: "Club Terdaftar", value: totalClubs },
                { label: "Sparring Buka", value: openSparring },
                { label: "Turnamen", value: totalTournaments },
              ].map((stat, idx) => (
                <div
                  key={stat.label}
                  className={idx === 0 ? "sm:pr-4" : "sm:px-4"}
                >
                  <dt className="text-[11px] font-bold tracking-[0.08em] text-[var(--color-ink-muted)] uppercase">
                    {stat.label}
                  </dt>
                  <dd className="font-display-score mt-1 text-3xl leading-none font-extrabold text-[var(--color-ink)]">
                    {stat.value.toLocaleString("id-ID")}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Right Stage: Deep Turf Broadcast Transfer Wire */}
          <div className="pitch-scoreboard flex flex-col justify-between border-t border-white/10 p-6 sm:p-7 lg:border-t-0 lg:border-l">
            <div>
              <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3.5">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2 w-2 rounded-full bg-[var(--color-pitch-signal)]"
                    aria-hidden="true"
                  />
                  <span className="font-display-score text-sm font-bold tracking-[0.14em] text-[var(--color-pitch-signal)] uppercase">
                    Transfer Wire Live
                  </span>
                </div>
                <span className="font-mono-num text-xs text-[var(--color-ink-inverse-muted)]">
                  {views.toLocaleString("id-ID")} tayangan
                </span>
              </div>

              {recentTransfers.length > 0 ? (
                <ul className="mt-4 divide-y divide-white/10">
                  {recentTransfers.map((tr) => (
                    <li key={tr.id} className="py-3 first:pt-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-display-score text-lg leading-tight font-bold tracking-wide text-white uppercase">
                          {tr.playerNick}
                        </span>
                        <span className="font-mono-num shrink-0 rounded-[4px] bg-white/10 px-2 py-0.5 text-xs font-bold text-[var(--color-pitch-signal)]">
                          {formatRupiah(tr.totalPaid)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[var(--color-ink-inverse-muted)]">
                        {tr.fromClubName}{" "}
                        <span className="text-[var(--color-pitch-signal)]">
                          →
                        </span>{" "}
                        <strong className="font-semibold text-white">
                          {tr.toClubName}
                        </strong>
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="my-6 rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-[var(--color-ink-inverse-muted)]">
                  Belum ada transfer resmi tercatat. Begitu Admin mengonfirmasi
                  perpindahan pemain, laporannya langsung tampil di papan ini.
                </div>
              )}
            </div>

            <Link
              href="/media"
              className="mt-5 inline-flex min-h-[42px] items-center justify-between rounded-lg border border-white/15 bg-white/8 px-3.5 text-xs font-bold text-white transition-colors hover:border-[var(--color-pitch-signal)]/60 hover:bg-white/12"
            >
              <span>Buka Ruang Berita &amp; Poster Transfer</span>
              <ArrowRight
                className="h-4 w-4 text-[var(--color-pitch-signal)]"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </section>

      {/* Asymmetric Feature Lanes (avoids monotonous 4-identical-box grid) */}
      <section className="grid gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            href="/ranking"
            className="surface-card interactive-card flex flex-col justify-between p-5"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--color-surface-strong)] text-[var(--color-pitch-signal)]">
                  <Award className="h-5 w-5" aria-hidden="true" />
                </span>
                <Badge tone="gold">Aturan A-E</Badge>
              </div>
              <h2 className="mt-4 text-2xl font-extrabold text-[var(--color-ink)] uppercase">
                Ranking &amp; Valuasi
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                Papan peringkat lengkap berdasarkan Nilai Transfer, Market
                Value, Rating Ranked, dan Bintang WC.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-accent-strong)]">
              Buka Ranking{" "}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </Link>

          <Link
            href="/turnamen"
            className="surface-card interactive-card flex flex-col justify-between p-5"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--color-accent)] text-white">
                  <Trophy className="h-5 w-5" aria-hidden="true" />
                </span>
                <Badge tone="green">Maks 100 Tim</Badge>
              </div>
              <h2 className="mt-4 text-2xl font-extrabold text-[var(--color-ink)] uppercase">
                Turnamen 3 Mode
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                Liga, CUP Sistem Grup, dan RR-KO lengkap dengan bagan gugur,
                podium juara, dan voting Best Player.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-accent-strong)]">
              Buka Turnamen{" "}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </Link>
        </div>

        <div className="flex flex-col gap-4">
          <Link
            href="/club"
            className="surface-card interactive-card flex flex-1 items-center justify-between gap-4 p-5"
          >
            <div className="flex items-start gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)]">
                <Users className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-xl font-extrabold text-[var(--color-ink)] uppercase">
                  Direktori Club
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                  Daftar skuad komunitas, jumlah pemain aktif, dan total valuasi
                  tiap club.
                </p>
              </div>
            </div>
            <ArrowRight
              className="h-4 w-4 shrink-0 text-[var(--color-accent)]"
              aria-hidden="true"
            />
          </Link>

          <Link
            href="/sparring"
            className="surface-card interactive-card flex flex-1 items-center justify-between gap-4 p-5"
          >
            <div className="flex items-start gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)]">
                <Swords className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-xl font-extrabold text-[var(--color-ink)] uppercase">
                  Sparring Board
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                  Jadwal tanding 5v5, 6v6, hingga 11v11 dengan kontak WhatsApp
                  manajer tim.
                </p>
              </div>
            </div>
            <ArrowRight
              className="h-4 w-4 shrink-0 text-[var(--color-accent)]"
              aria-hidden="true"
            />
          </Link>
        </div>
      </section>

      <HomeSpotlight />

      {/* Editorial Transfer News Desk */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2 border-b border-[var(--color-border)] pb-3">
          <h2 className="flex items-center gap-2 text-2xl font-extrabold text-[var(--color-ink)] uppercase sm:text-3xl">
            <Newspaper
              className="h-5 w-5 text-[var(--color-accent)]"
              aria-hidden="true"
            />
            <span>Kabar Terbaru Media Flash Peak</span>
          </h2>
          <Link
            href="/media"
            className="inline-flex items-center gap-1 text-xs font-bold text-[var(--color-accent-strong)] hover:underline"
          >
            <span>Semua Berita</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {recentMedia.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {recentMedia.map((post) => (
              <Link
                key={post.id}
                href={`/media/${post.slug}`}
                className="surface-card interactive-card flex flex-col justify-between p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone="green">{post.category}</Badge>
                    <span className="font-mono-num text-[11px] font-semibold text-[var(--color-ink-muted)]">
                      {post.views} tayangan
                    </span>
                  </div>
                  <h3 className="mt-3 text-xl leading-snug font-bold text-[var(--color-ink)] uppercase">
                    {post.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[var(--color-ink-muted)]">
                    {post.description}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[var(--color-accent)]">
                  Baca &amp; Unduh Poster{" "}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <Card>
            <p className="text-sm text-[var(--color-ink-muted)]">
              Belum ada berita media diterbitkan. Kabar resmi pendaftaran dan
              transfer pemain akan langsung muncul di sini.
            </p>
          </Card>
        )}
      </section>
    </main>
  );
}
