import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, UserPlus } from "lucide-react";
import { getReadyDb } from "@/db/ensure";
import { isAdminAuthenticated } from "@/lib/auth/cookies";
import { getCachedPublicPlayers, trackPageViewAsync } from "@/lib/cache";
import { formatRupiah } from "@/lib/domain/pricing";
import { listPlayers } from "@/lib/services/players";
import { getTierBadgeTone, getTransferStatusTone } from "@/lib/ui/tier-badge";
import { RankingPodium } from "@/components/players/RankingPodium";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Badge,
  Card,
  EmptyState,
  SectionHeader,
} from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ranking Market Value",
  description:
    "Peringkat pemain Flash Peak berdasarkan Nilai Transfer, Market Value, dan Rating Ranked.",
};

function rankBadgeTone(index: number) {
  if (index === 0) return "gold" as const;
  if (index === 1) return "silver" as const;
  if (index === 2) return "bronze" as const;
  return "neutral" as const;
}

export default async function RankingPage() {
  trackPageViewAsync("ranking");
  const isAdmin = await isAdminAuthenticated();
  const players = isAdmin
    ? await listPlayers(await getReadyDb(), {
        isAdmin: false,
        sort: "transfer",
      })
    : await getCachedPublicPlayers();

  const hasPodium = players.length >= 3;
  const tableRows = hasPodium ? players.slice(3) : players;
  const rankOffset = hasPodium ? 4 : 1;

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-8">
      <SectionHeader
        eyebrow="Leaderboard Bursa"
        title="Ranking Market Value & Nilai Transfer"
        description="Diurutkan otomatis berdasarkan Nilai Transfer Aturan A-E tertinggi sesuai performa dan aturan resmi."
        action={
          <Button asChild>
            <Link href="/daftar">
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              <span>Daftar Player</span>
            </Link>
          </Button>
        }
      />

      {players.length === 0 ? (
        <EmptyState
          title="Belum ada pemain di Ranking"
          description="Jadilah pemain pertama yang masuk daftar valuasi resmi Transfermarkt Flash Peak."
        />
      ) : (
        <div className="space-y-6">
          {hasPodium ? (
            <RankingPodium topPlayers={players.slice(0, 3)} />
          ) : null}

          {tableRows.length > 0 ? (
            <Card className="overflow-hidden p-0">
              <Table className="min-w-[780px]">
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="w-16">#</TableHead>
                    <TableHead>Pemain</TableHead>
                    <TableHead>Posisi</TableHead>
                    <TableHead>Tier</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead>Market Value</TableHead>
                    <TableHead>Nilai Transfer</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tableRows.map((p, idx) => {
                    const rank = rankOffset + idx;
                    return (
                      <TableRow key={p.id}>
                        <TableCell>
                          {rank <= 3 ? (
                            <Badge tone={rankBadgeTone(rank - 1)}>
                              #{rank}
                            </Badge>
                          ) : (
                            <span className="font-mono-num text-xs font-bold text-[var(--color-ink-muted)]">
                              #{rank}
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Link
                            href={`/pemain/${p.id}`}
                            className="group flex items-center gap-3"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={
                                p.avatarUrl ??
                                p.character?.faceImagePath ??
                                "/assets/brand/logo.jpg"
                              }
                              alt={p.nick}
                              className="h-10 w-10 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-subtle)] object-cover"
                            />
                            <div>
                              <p className="font-display-score inline-flex items-center gap-1 text-lg leading-tight font-extrabold text-[var(--color-ink)] uppercase transition-colors group-hover:text-[var(--color-accent-strong)]">
                                {p.nick}
                                {p.verified ? (
                                  <CheckCircle2 className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                                ) : null}
                              </p>
                              <p className="text-xs text-[var(--color-ink-muted)]">
                                {p.clubName} •{" "}
                                {p.character?.name ?? p.characterKey}
                              </p>
                            </div>
                          </Link>
                        </TableCell>
                        <TableCell>
                          <Badge tone="neutral">{p.position}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            tone={getTierBadgeTone(
                              p.valuation.tier?.tier,
                              p.isFreeAgent
                            )}
                          >
                            {p.valuation.tierLabel}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className="font-display-score inline-flex rounded-[4px] bg-[var(--color-surface-strong)] px-2 py-0.5 text-base font-extrabold text-white">
                            {p.rating.toFixed(1)}
                          </span>
                        </TableCell>
                        <TableCell className="font-mono-num font-semibold text-[var(--color-ink)]">
                          {formatRupiah(p.valuation.marketRp)}
                        </TableCell>
                        <TableCell className="font-mono-num font-extrabold text-[var(--color-accent-strong)]">
                          {formatRupiah(p.valuation.transferRp)}
                        </TableCell>
                        <TableCell>
                          <Badge tone={getTransferStatusTone(p.transferStatus)}>
                            {p.transferStatus}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Card>
          ) : null}
        </div>
      )}
    </main>
  );
}
