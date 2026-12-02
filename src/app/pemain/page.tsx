import type { Metadata } from "next";
import Link from "next/link";
import { UserPlus } from "lucide-react";
import { getReadyDb } from "@/db/ensure";
import { isAdminAuthenticated } from "@/lib/auth/cookies";
import { getCachedPublicPlayers, trackPageViewAsync } from "@/lib/cache";
import { listPlayers } from "@/lib/services/players";
import { SectionHeader } from "@/components/ui/primitives";
import { PlayerCatalogClient } from "@/components/players/PlayerCatalogClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Direktori Pemain",
  description:
    "Cari dan filter seluruh pemain Flash Peak berdasarkan posisi, club, status Free Agent, dan valuasi.",
};

export default async function PemainPage() {
  trackPageViewAsync("pemain");
  const isAdmin = await isAdminAuthenticated();
  const players = isAdmin
    ? await listPlayers(await getReadyDb(), { isAdmin: true, sort: "transfer" })
    : await getCachedPublicPlayers();

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-8">
      <SectionHeader
        eyebrow="Direktori Pemain"
        title="Direktori Pemain Flash Peak"
        description="Klik kartu pemain untuk membuka rincian valuasi Aturan A–E, pembagian transfer, dan inspeksi karakter 360°."
        action={
          <Link
            href="/daftar"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--color-accent)] px-4 text-sm font-bold text-white"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            <span>Daftar Player</span>
          </Link>
        }
      />
      <PlayerCatalogClient initialPlayers={players} />
    </main>
  );
}
