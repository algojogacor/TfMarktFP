import type { Metadata } from "next";
import { MapPin, Users } from "lucide-react";
import { getReadyDb } from "@/db/ensure";
import { isAdminAuthenticated } from "@/lib/auth/cookies";
import { getCachedPublicClubs, trackPageViewAsync } from "@/lib/cache";
import { formatRupiah } from "@/lib/domain/pricing";
import { listClubsWithStats } from "@/lib/services/clubs";
import {
  Badge,
  Card,
  EmptyState,
  SectionHeader,
} from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Direktori Club",
  description:
    "Daftar club komunitas Flash Peak beserta jumlah roster dan total nilai skuad.",
};

const CLUB_BADGE_PALETTES = [
  "bg-[#0f5132] text-white",
  "bg-[#14532d] text-[#d7f3e2]",
  "bg-[#1e3a5f] text-white",
  "bg-[#7c2d12] text-[#ffedd5]",
  "bg-[#4c1d95] text-[#ede9fe]",
  "bg-[#0f766e] text-white",
] as const;

function clubPaletteClass(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return CLUB_BADGE_PALETTES[hash % CLUB_BADGE_PALETTES.length]!;
}

export default async function ClubPage() {
  trackPageViewAsync("club");
  const isAdmin = await isAdminAuthenticated();
  const clubs = isAdmin
    ? await listClubsWithStats(await getReadyDb(), true)
    : await getCachedPublicClubs();

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-8">
      <SectionHeader
        eyebrow="Klub Komunitas"
        title="Direktori Club Flash Peak"
        description="Valuasi skuad dihitung otomatis dari seluruh pemain aktif yang terikat pada masing-masing club."
      />

      {clubs.length === 0 ? (
        <EmptyState
          title="Belum ada club terdaftar"
          description="Admin dapat menambahkan club resmi melalui Panel Admin."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {clubs.map((club) => (
            <Card key={club.id} className="flex flex-col justify-between gap-4">
              <div className="flex items-start gap-3">
                {club.logoUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={club.logoUrl}
                    alt={club.name}
                    className="h-14 w-14 rounded-xl border border-[var(--color-border)] object-cover"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-black/10 font-[var(--font-display)] text-base font-extrabold tracking-tight ${clubPaletteClass(club.id)}`}
                  >
                    {club.tag.slice(0, 3).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Badge tone="solid">{club.tag}</Badge>
                    {club.city ? (
                      <span className="inline-flex items-center gap-1 text-xs text-[var(--color-ink-muted)]">
                        <MapPin className="h-3 w-3" /> {club.city}
                      </span>
                    ) : null}
                  </div>
                  <h2 className="mt-1.5 truncate text-lg font-bold text-[var(--color-ink)]">
                    {club.name}
                  </h2>
                  <p className="text-xs text-[var(--color-ink-muted)]">
                    Manajer: {club.manager} • Kontak: {club.contact}
                  </p>
                </div>
              </div>

              {club.description ? (
                <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">
                  {club.description}
                </p>
              ) : null}

              <div className="grid grid-cols-2 gap-2 rounded-xl bg-[var(--color-surface-subtle)] p-3">
                <div>
                  <p className="text-[11px] font-semibold text-[var(--color-ink-muted)]">
                    Pemain Aktif
                  </p>
                  <p className="font-mono-num inline-flex items-center gap-1 text-base font-bold">
                    <Users className="h-4 w-4 text-[var(--color-accent)]" />
                    {club.playerCount}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-[var(--color-ink-muted)]">
                    Valuasi Skuad
                  </p>
                  <p className="font-mono-num text-base font-bold text-[var(--color-accent-strong)]">
                    {formatRupiah(club.totalSquadTransferRp)}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
