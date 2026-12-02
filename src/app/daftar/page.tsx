import type { Metadata } from "next";
import { getCachedClubOptions } from "@/lib/cache";
import { SectionHeader } from "@/components/ui/primitives";
import { RegisterPlayerForm } from "@/components/players/RegisterPlayerForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Daftar Player Baru",
  description:
    "Daftarkan profil pemain Flash Peak untuk masuk bursa Transfermarkt resmi (min. World Class Bintang 25).",
};

export default async function DaftarPage() {
  const clubs = await getCachedClubOptions();

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <SectionHeader
        eyebrow="Pendaftaran Terbuka"
        title="Daftar Player ke Transfermarkt Flash Peak"
        description="Formulir pendaftaran selalu terbuka. Profil yang masuk akan ditinjau dan diverifikasi Admin berdasarkan data season terbaru."
      />
      <RegisterPlayerForm clubs={clubs} />
    </main>
  );
}
