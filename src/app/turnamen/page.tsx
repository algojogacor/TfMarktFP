import type { Metadata } from "next";
import { isAdminAuthenticated } from "@/lib/auth/cookies";
import { getCachedTournaments, trackPageViewAsync } from "@/lib/cache";
import { SectionHeader } from "@/components/ui/primitives";
import { TournamentListClient } from "@/components/tournaments/TournamentListClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Turnamen 3 Mode",
  description:
    "Pusat turnamen komunitas Flash Peak — Liga Round-Robin, Cup Knockout (+BYE), dan RR-KO Grup A/B menuju Semifinal & Final.",
};

export default async function TurnamenPage() {
  trackPageViewAsync("turnamen");
  const [isAdmin, items] = await Promise.all([
    isAdminAuthenticated(),
    getCachedTournaments(),
  ]);

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-8">
      <SectionHeader
        eyebrow="Kompetisi Komunitas"
        title="Turnamen 3 Mode Flash Peak"
        description="Mendukung hingga 100 tim per turnamen dengan format Liga, CUP Sistem Grup (multi-grup ke babak gugur), dan RR-KO, lengkap dengan leaderboard, podium juara, serta voting Best Player."
      />
      <TournamentListClient tournaments={items} isAdmin={isAdmin} />
    </main>
  );
}
