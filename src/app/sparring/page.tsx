import type { Metadata } from "next";
import { getReadyDb } from "@/db/ensure";
import { incrementPageView } from "@/lib/services/analytics";
import { checkFeatureAvailability } from "@/lib/services/schedules";
import { listSparringListings } from "@/lib/services/sparring";
import { SectionHeader } from "@/components/ui/primitives";
import { SparringBoardClient } from "@/components/sparring/SparringBoardClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sparring Board",
  description:
    "Papan pencarian lawan sparring Flash Peak 5v5, 6v6, 11v11 dengan kontak WhatsApp langsung.",
};

export default async function SparringPage() {
  const db = await getReadyDb();
  await incrementPageView(db, "sparring");
  const [listings, schedule] = await Promise.all([
    listSparringListings(db),
    checkFeatureAvailability(db, "sparring"),
  ]);

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-8">
      <SectionHeader
        eyebrow="Matchmaking Komunitas"
        title="Sparring Board Flash Peak"
        description="Temukan lawan tanding dan hubungi manajemen tim langsung lewat WhatsApp. Jadwal buka–tutup dikendalikan Admin berdasarkan waktu WIB."
      />
      <SparringBoardClient
        listings={listings}
        availability={schedule.evaluation}
      />
    </main>
  );
}
