import type { Metadata } from "next";
import { MapPin, Users } from "lucide-react";
import { getReadyDb } from "@/db/ensure";
import { isAdminAuthenticated } from "@/lib/auth/cookies";
import { getCachedPublicClubs, trackPageViewAsync } from "@/lib/cache";
import { maskContact } from "@/lib/domain/characters";
import { formatRupiah } from "@/lib/domain/pricing";
import { listClubsWithStats } from "@/lib/services/clubs";
import { MaskedContactValue } from "@/components/ui/masked-contact";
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
  "bg-[#102418] text-[#7be35c]",
  "bg-[#1b6e2f] text-white",
  "bg-[#1e3a5f] text-white",
  "bg-[#7c2d12] text-[#ffedd5]",
  "bg-[#2d3a32] text-[#e4efe3]",
  "bg-[#0f5b52] text-white",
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
          description="Admin dapat menambahkan club resmi melalui Panel Pengelola."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {clubs.map((club) => (
            <Card
              key={club.id}
              className="flex flex-col justify-between gap-4 overflow-hidden p-0"
            >
              <div className="space-y-3 p-5 pb-0">
                <div className="flex items-start gap-3.5">
                  {club.logoUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={club.logoUrl}
                      alt={club.name}
                      className="h-14 w-14 shrink-0 rounded-xl border border-[var(--color-border-strong)] object-cover"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className={`font-display-score flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-black/10 text-xl font-extrabold tracking-wide ${clubPaletteClass(club.id)}`}
                    >
                      {club.tag.slice(0, 3).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge tone="solid">{club.tag}</Badge>
                      {club.city ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-ink-muted)]">
                          <MapPin className="h-3 w-3" /> {club.city}
                        </span>
                      ) : null}
                    </div>
                    <h2 className="mt-1.5 truncate text-2xl leading-tight font-extrabold text-[var(--color-ink)] uppercase">
                      {club.name}
                    </h2>
                    <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[var(--color-ink-muted)]">
                      <span>
                        Manajer: <strong>{club.manager}</strong> •
                      </span>
                      <MaskedContactValue
                        compact
                        maskedValue={maskContact(club.contact)}
                        adminValue={isAdmin ? club.contact : null}
                      />
                    </div>
                  </div>
                </div>

                {club.description ? (
                  <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">
                    {club.description}
                  </p>
                ) : null}
              </div>

              <div className="grid grid-cols-2 divide-x divide-[var(--color-border)] border-t border-[var(--color-border)] bg-[var(--color-surface-subtle)]/80 px-5 py-3">
                <div className="pr-3">
                  <p className="text-[10px] font-bold tracking-[0.08em] text-[var(--color-ink-muted)] uppercase">
                    Pemain Aktif
                  </p>
                  <p className="font-display-score mt-0.5 inline-flex items-center gap-1.5 text-2xl leading-none font-extrabold text-[var(--color-ink)]">
                    <Users className="h-4 w-4 text-[var(--color-accent)]" />
                    {club.playerCount}
                  </p>
                </div>
                <div className="pl-4">
                  <p className="text-[10px] font-bold tracking-[0.08em] text-[var(--color-ink-muted)] uppercase">
                    Valuasi Skuad
                  </p>
                  <p className="font-mono-num mt-1 text-sm font-extrabold text-[var(--color-accent-strong)]">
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
