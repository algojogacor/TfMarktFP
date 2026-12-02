import type { Metadata } from "next";
import { getReadyDb } from "@/db/ensure";
import { listClubsWithStats } from "@/lib/services/clubs";
import { SectionHeader } from "@/components/ui/primitives";
import { RegisterPlayerForm } from "@/components/players/RegisterPlayerForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Daftar Player Baru",
  description:
    "Daftarkan profil pemain Flash Peak untuk masuk bursa Transfermarkt resmi (min. World Class Bintang 25).",
};

export default async function DaftarPage() {
  const db = await getReadyDb();
  const clubs = await listClubsWithStats(db, false);

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <SectionHeader
        eyebrow="Pendaftaran Terbuka"
        title="Daftar Player ke Transfermarkt Flash Peak"
        description="Formulir pendaftaran selalu terbuka. Profil yang masuk akan ditinjau dan diverifikasi Admin berdasarkan data season terbaru."
      />
      <RegisterPlayerForm
        clubs={clubs.map((c) => ({ id: c.id, name: c.name, tag: c.tag }))}
      />
    </main>
  );
}
