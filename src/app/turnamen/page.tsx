import type { Metadata } from "next";
import { getReadyDb } from "@/db/ensure";
import { isAdminAuthenticated } from "@/lib/auth/cookies";
import { incrementPageView } from "@/lib/services/analytics";
import { listTournaments } from "@/lib/services/tournaments-core";
import { SectionHeader } from "@/components/ui/primitives";
import { TournamentListClient } from "@/components/tournaments/TournamentListClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Turnamen 3 Mode",
  description:
    "Pusat turnamen komunitas Flash Peak — Liga Round-Robin, Cup Knockout (+BYE), dan RR-KO Grup A/B menuju Semifinal & Final.",
};

export default async function TurnamenPage() {
  const db = await getReadyDb();
  const [isAdmin, items] = await Promise.all([
    isAdminAuthenticated(),
    listTournaments(db),
  ]);
  await incrementPageView(db, "turnamen");

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-8">
      <SectionHeader
        eyebrow="Kompetisi Komunitas"
        title="Turnamen 3 Mode Flash Peak"
        description="Mendukung hingga 100 tim per turnamen dengan format Liga, Cup Knockout, dan Round Robin – Knock Out (RR-KO), lengkap dengan leaderboard dan voting Best Player."
      />
      <TournamentListClient tournaments={items} isAdmin={isAdmin} />
    </main>
  );
}
