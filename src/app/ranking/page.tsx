import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, UserPlus } from "lucide-react";
import { getReadyDb } from "@/db/ensure";
import { isAdminAuthenticated } from "@/lib/auth/cookies";
import { getCachedPublicPlayers, trackPageViewAsync } from "@/lib/cache";
import { formatRupiah } from "@/lib/domain/pricing";
import { listPlayers } from "@/lib/services/players";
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

export default async function RankingPage() {
  trackPageViewAsync("ranking");
  const isAdmin = await isAdminAuthenticated();
  const players = isAdmin
    ? await listPlayers(await getReadyDb(), { isAdmin: true, sort: "transfer" })
    : await getCachedPublicPlayers();

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-8">
      <SectionHeader
        eyebrow="Leaderboard Bursa"
        title="Ranking Market Value & Nilai Transfer"
        description="Diurutkan otomatis berdasarkan Nilai Transfer Aturan A–E tertinggi sesuai performa dan aturan resmi."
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

      {players.length === 0 ? (
        <EmptyState
          title="Belum ada pemain di Ranking"
          description="Jadilah pemain pertama yang masuk daftar valuasi resmi Transfermarkt Flash Peak."
        />
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-xs font-bold tracking-wide text-[var(--color-ink-muted)] uppercase">
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Pemain</th>
                <th className="px-4 py-3">Posisi</th>
                <th className="px-4 py-3">Tier</th>
                <th className="px-4 py-3">Rating</th>
                <th className="px-4 py-3">Market Value</th>
                <th className="px-4 py-3">Nilai Transfer</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {players.map((p, index) => (
                <tr key={p.id} className="hover:bg-[var(--color-bg)]">
                  <td className="font-mono-num px-4 py-3 font-bold text-[var(--color-ink-muted)]">
                    {index + 1}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/pemain/${p.id}`}
                      className="flex items-center gap-2.5 hover:text-[var(--color-accent)]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={
                          p.avatarUrl ??
                          p.character?.faceImagePath ??
                          "/assets/brand/logo.jpg"
                        }
                        alt={p.nick}
                        className="h-9 w-9 rounded-lg border border-[var(--color-border)] object-cover"
                      />
                      <div>
                        <p className="inline-flex items-center gap-1 font-bold text-[var(--color-ink)]">
                          {p.nick}
                          {p.verified ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                          ) : null}
                        </p>
                        <p className="text-xs text-[var(--color-ink-muted)]">
                          {p.clubName} • {p.character?.name ?? p.characterKey}
                        </p>
                      </div>
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone="neutral">{p.position}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={p.isFreeAgent ? "gold" : "green"}>
                      {p.valuation.tierLabel}
                    </Badge>
                  </td>
                  <td className="font-mono-num px-4 py-3 font-bold">
                    {p.rating.toFixed(1)}
                  </td>
                  <td className="font-mono-num px-4 py-3">
                    {formatRupiah(p.valuation.marketRp)}
                  </td>
                  <td className="font-mono-num px-4 py-3 font-bold text-[var(--color-accent-strong)]">
                    {formatRupiah(p.valuation.transferRp)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      tone={
                        p.transferStatus === "Siap Ditransfer"
                          ? "green"
                          : p.transferStatus === "Negosiasi"
                            ? "warning"
                            : "neutral"
                      }
                    >
                      {p.transferStatus}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </main>
  );
}
