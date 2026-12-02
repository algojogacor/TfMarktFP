import Link from "next/link";
import { count, desc, eq } from "drizzle-orm";
import {
  ArrowRight,
  Award,
  Newspaper,
  Swords,
  Trophy,
  UserPlus,
  Users,
} from "lucide-react";
import { getReadyDb } from "@/db/ensure";
import {
  clubs,
  mediaPosts,
  players,
  sparringListings,
  tournaments,
  transfers,
} from "@/db/schema";
import { formatRupiah } from "@/lib/domain/pricing";
import { incrementPageView } from "@/lib/services/analytics";
import { Badge, Card, StatTile } from "@/components/ui/primitives";
import { HomeSpotlight } from "@/components/three/HomeSpotlight";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const db = await getReadyDb();
  const [
    views,
    playerCountRows,
    clubCountRows,
    sparringCountRows,
    tournamentCountRows,
    recentMedia,
    recentTransfers,
  ] = await Promise.all([
    incrementPageView(db, "home"),
    db.select({ value: count() }).from(players).where(eq(players.active, true)),
    db.select({ value: count() }).from(clubs),
    db
      .select({ value: count() })
      .from(sparringListings)
      .where(eq(sparringListings.status, "Buka")),
    db.select({ value: count() }).from(tournaments),
    db.select().from(mediaPosts).orderBy(desc(mediaPosts.createdAt)).limit(4),
    db.select().from(transfers).orderBy(desc(transfers.createdAt)).limit(4),
  ]);

  const totalPlayers = playerCountRows[0]?.value ?? 0;
  const totalClubs = clubCountRows[0]?.value ?? 0;
  const openSparring = sparringCountRows[0]?.value ?? 0;
  const totalTournaments = tournamentCountRows[0]?.value ?? 0;

  return (
    <main className="mx-auto max-w-7xl space-y-10 px-4 py-8">
      <section className="overflow-hidden rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-surface)]">
        <div className="grid gap-6 p-6 md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] md:p-8">
          <div className="min-w-0">
            <Badge tone="green">
              Bursa Transfer Komunitas Flash Peak • Resmi Aturan A–E
            </Badge>
            <h1 className="mt-4 text-3xl leading-tight font-bold tracking-tight text-[var(--color-ink)] sm:text-4xl">
              Pusat Data Market Value, Nilai Transfer &amp; Turnamen Flash Peak
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--color-ink-muted)] sm:text-base">
              Cek valuasi resmi setiap pemain berdasarkan Rating Ranked, Bintang
              World Class, dan prestasi turnamen. Pantau berita transfer
              terbaru, cari lawan sparring, dan kelola turnamen 3 mode dalam
              satu platform ringan.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/ranking"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--color-accent)] px-5 text-sm font-bold text-white transition hover:bg-[var(--color-accent-strong)]"
              >
                <span>Lihat Ranking Market</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/daftar"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-5 text-sm font-bold text-[var(--color-ink)] transition hover:border-[var(--color-accent)]"
              >
                <UserPlus className="h-4 w-4 text-[var(--color-accent)]" />
                <span>Daftar Player</span>
              </Link>
              <Link
                href="/aturan"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--color-surface-subtle)] px-4 text-sm font-semibold text-[var(--color-accent-strong)] transition hover:bg-[var(--color-accent-soft)]"
              >
                <span>Kalkulator Aturan A–E</span>
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-strong)] p-5 text-[var(--color-ink-inverse)]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold tracking-[0.14em] text-[#9ee5ba] uppercase">
                Transfer Wire • Live
              </span>
              <span className="font-mono-num text-xs text-[#c7edd6]">
                {views.toLocaleString("id-ID")} tayangan
              </span>
            </div>

            {recentTransfers.length > 0 ? (
              <ul className="mt-4 space-y-2.5">
                {recentTransfers.map((tr) => (
                  <li
                    key={tr.id}
                    className="rounded-lg bg-white/10 px-3 py-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold">{tr.playerNick}</span>
                      <span className="font-mono-num font-bold text-[#9ee5ba]">
                        {formatRupiah(tr.totalPaid)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[#d7f3e2]">
                      {tr.fromClubName} → {tr.toClubName}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="my-6 rounded-lg bg-white/10 p-4 text-sm text-[#d7f3e2]">
                Belum ada transaksi transfer tercatat. Begitu Admin
                mengonfirmasi transfer, kabar resminya muncul otomatis di sini.
              </div>
            )}

            <Link
              href="/media"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#9ee5ba] hover:underline"
            >
              <span>Buka Ruang Berita &amp; Poster Transfer</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile
          label="Pemain Aktif"
          value={totalPlayers.toLocaleString("id-ID")}
          hint="Terdata di bursa"
        />
        <StatTile
          label="Club Terdaftar"
          value={totalClubs.toLocaleString("id-ID")}
          hint="Tim komunitas"
        />
        <StatTile
          label="Sparring Dibuka"
          value={openSparring.toLocaleString("id-ID")}
          hint="Siap dihubungi via WA"
        />
        <StatTile
          label="Turnamen"
          value={totalTournaments.toLocaleString("id-ID")}
          hint="Liga, Cup & RR-KO"
        />
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            href: "/ranking",
            icon: Award,
            title: "Ranking & Valuasi",
            desc: "Urutkan pemain berdasarkan Nilai Transfer, Market Value, atau Rating.",
          },
          {
            href: "/club",
            icon: Users,
            title: "Direktori Club",
            desc: "Lihat daftar club, roster aktif, dan total valuasi skuad.",
          },
          {
            href: "/sparring",
            icon: Swords,
            title: "Sparring Board",
            desc: "Buka jadwal tanding dan hubungi manajemen tim langsung via WhatsApp.",
          },
          {
            href: "/turnamen",
            icon: Trophy,
            title: "Turnamen 3 Mode",
            desc: "Klasemen Liga, bagan Cup Knockout, RR-KO, statistik, dan voting MVP.",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="surface-card interactive-card flex flex-col justify-between p-5"
            >
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="mt-4 text-base font-bold text-[var(--color-ink)]">
                  {item.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                  {item.desc}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[var(--color-accent)]">
                Buka <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>
          );
        })}
      </section>

      <HomeSpotlight />

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-xl font-bold text-[var(--color-ink)]">
            <Newspaper
              className="h-5 w-5 text-[var(--color-accent)]"
              aria-hidden="true"
            />
            <span>Kabar Terbaru Media Flash Peak</span>
          </h2>
          <Link
            href="/media"
            className="text-sm font-bold text-[var(--color-accent)] hover:underline"
          >
            Semua Berita
          </Link>
        </div>

        {recentMedia.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {recentMedia.map((post) => (
              <Link
                key={post.id}
                href={`/media/${post.slug}`}
                className="surface-card interactive-card block p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge tone="green">{post.category}</Badge>
                  <span className="font-mono-num text-xs text-[var(--color-ink-muted)]">
                    {post.views} views
                  </span>
                </div>
                <h3 className="mt-3 text-base font-bold text-[var(--color-ink)]">
                  {post.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-sm text-[var(--color-ink-muted)]">
                  {post.description}
                </p>
              </Link>
            ))}
          </div>
        ) : (
          <Card>
            <p className="text-sm text-[var(--color-ink-muted)]">
              Belum ada berita media dipublikasikan. Admin dapat menerbitkan
              berita atau memicu berita otomatis saat pendaftaran &amp; transfer
              pemain.
            </p>
          </Card>
        )}
      </section>
    </main>
  );
}
