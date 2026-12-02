import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getReadyDb } from "@/db/ensure";
import { isAdminAuthenticated } from "@/lib/auth/cookies";
import { getTournamentDetail } from "@/lib/services/tournaments-core";
import { Badge, SectionHeader } from "@/components/ui/primitives";
import { TournamentDetailClient } from "@/components/tournaments/TournamentDetailClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Detail Turnamen",
};

export default async function TournamentDetailPage({
  params,
}: {
  readonly params: Promise<{ readonly id: string }>;
}) {
  const { id } = await params;
  const db = await getReadyDb();
  const [isAdmin, tournament] = await Promise.all([
    isAdminAuthenticated(),
    getTournamentDetail(db, id),
  ]);
  if (!tournament) notFound();

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-8">
      <Link
        href="/turnamen"
        className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[var(--color-accent)] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Kembali ke Daftar Turnamen</span>
      </Link>

      <SectionHeader
        eyebrow={`Turnamen ${tournament.format.toUpperCase()}`}
        title={tournament.name}
        description={
          tournament.description ??
          `Slot peserta ${tournament.teamCount}/${tournament.maxTeams} tim.`
        }
        action={<Badge tone="solid">{tournament.status}</Badge>}
      />

      <TournamentDetailClient tournament={tournament} isAdmin={isAdmin} />
    </main>
  );
}
