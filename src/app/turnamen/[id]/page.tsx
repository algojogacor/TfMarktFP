import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MessageCircle, ShieldCheck, Trophy } from "lucide-react";
import { getReadyDb } from "@/db/ensure";
import { isAdminAuthenticated } from "@/lib/auth/cookies";
import { toWhatsAppUrl } from "@/lib/domain/characters";
import { getTournamentDetail } from "@/lib/services/tournaments-core";
import { Badge, Card, SectionHeader } from "@/components/ui/primitives";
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

  const formatLabel =
    tournament.format === "cup"
      ? "CUP Sistem Grup"
      : tournament.format === "rrko"
        ? "RR-KO (Grup A/B)"
        : "Liga Round-Robin";

  const waEoHref = tournament.contactWhatsapp
    ? toWhatsAppUrl(
        tournament.contactWhatsapp,
        `Halo Panitia ${tournament.name}, saya ingin menanyakan info pendaftaran turnamen Flash Peak.`
      )
    : null;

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
        eyebrow={formatLabel}
        title={tournament.name}
        description={
          tournament.description ??
          `Slot peserta ${tournament.teamCount}/${tournament.maxTeams} tim.`
        }
        action={<Badge tone="solid">{tournament.status}</Badge>}
      />

      {tournament.bannerUrl ||
      tournament.organizerName ||
      tournament.prizePool ||
      tournament.entryFee ||
      waEoHref ? (
        <Card className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            {tournament.bannerUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={tournament.bannerUrl}
                alt={`Poster ${tournament.name}`}
                className="h-28 w-full rounded-xl border border-[var(--color-border)] object-cover sm:w-44"
              />
            ) : null}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                {tournament.organizerName ? (
                  <Badge tone="green">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>EO: {tournament.organizerName}</span>
                  </Badge>
                ) : null}
                {tournament.prizePool ? (
                  <Badge tone="gold">
                    <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Hadiah: {tournament.prizePool}</span>
                  </Badge>
                ) : null}
                {tournament.entryFee ? (
                  <Badge tone="neutral">Biaya: {tournament.entryFee}</Badge>
                ) : null}
                {tournament.doubleLeg ? (
                  <Badge tone="neutral">2 Leg (Home–Away)</Badge>
                ) : null}
                {tournament.format !== "liga" && tournament.thirdPlaceMatch ? (
                  <Badge tone="neutral">Perebutan Juara 3</Badge>
                ) : null}
              </div>
              <p className="text-xs text-[var(--color-ink-muted)]">
                Format: <strong>{formatLabel}</strong> • Slot:{" "}
                <strong className="font-mono-num">
                  {tournament.teamCount}/{tournament.maxTeams} tim
                </strong>
                {tournament.format === "cup"
                  ? ` • ${tournament.groupSize} tim per grup`
                  : ""}
              </p>
            </div>
          </div>

          {waEoHref ? (
            <a
              href={waEoHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[var(--color-accent)] px-4 text-xs font-bold text-white transition hover:bg-[var(--color-accent-strong)]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Hubungi Panitia EO</span>
            </a>
          ) : null}
        </Card>
      ) : null}

      <TournamentDetailClient tournament={tournament} isAdmin={isAdmin} />
    </main>
  );
}
