"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import type { ScheduleConfig } from "@/lib/domain/schedule";
import type { ClubDto } from "@/lib/services/clubs";
import type { PlayerDto } from "@/lib/services/players";
import type { SparringDto } from "@/lib/services/sparring";
import { Badge, Card, StatTile } from "@/components/ui/primitives";
import { AdminClubsTab } from "./AdminClubsTab";
import { AdminPlayersTab } from "./AdminPlayersTab";
import { AdminSchedulesTab } from "./AdminSchedulesTab";
import { AdminTransferMediaTab } from "./AdminTransferMediaTab";

interface AuditItem {
  readonly id: string;
  readonly category: string;
  readonly actor: string;
  readonly summary: string;
  readonly createdAt: number;
}

export function AdminDashboardClient({
  players,
  clubs,
  sparrings,
  sparringSchedule,
  transferSchedule,
  auditLogs,
  totalViews,
}: {
  readonly players: readonly PlayerDto[];
  readonly clubs: readonly ClubDto[];
  readonly sparrings: readonly SparringDto[];
  readonly sparringSchedule: ScheduleConfig;
  readonly transferSchedule: ScheduleConfig;
  readonly auditLogs: readonly AuditItem[];
  readonly totalViews: number;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<
    "players" | "clubs" | "transfer" | "schedules" | "audit"
  >("players");
  const pendingCount = players.filter((p) => !p.verified).length;

  async function handleLogout() {
    await fetch("/api/admin/auth", { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["players", `Pemain (${players.length})`],
              ["clubs", `Club (${clubs.length})`],
              ["transfer", "Transfer & Media"],
              ["schedules", "Jadwal WIB & Sparring"],
              ["audit", `Riwayat Aktivitas (${auditLogs.length})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`min-h-[42px] rounded-xl px-4 text-sm font-bold transition ${
                tab === key
                  ? "bg-[var(--color-accent)] text-white"
                  : "border border-[var(--color-border)] bg-white text-[var(--color-ink-muted)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-white px-4 text-xs font-bold text-[var(--color-danger)]"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>Keluar Admin</span>
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatTile label="Total Pemain" value={String(players.length)} />
        <StatTile label="Menunggu Verifikasi" value={String(pendingCount)} />
        <StatTile label="Total Club" value={String(clubs.length)} />
        <StatTile
          label="Total Tayangan"
          value={totalViews.toLocaleString("id-ID")}
        />
      </div>

      {tab === "players" ? <AdminPlayersTab players={players} /> : null}
      {tab === "clubs" ? <AdminClubsTab clubs={clubs} /> : null}
      {tab === "transfer" ? (
        <AdminTransferMediaTab players={players} clubs={clubs} />
      ) : null}
      {tab === "schedules" ? (
        <AdminSchedulesTab
          sparringSchedule={sparringSchedule}
          transferSchedule={transferSchedule}
          sparrings={sparrings}
        />
      ) : null}
      {tab === "audit" ? (
        <Card className="space-y-2.5">
          <h2 className="text-base font-bold text-[var(--color-ink)]">
            Riwayat Aktivitas Terbaru (audit_logs)
          </h2>
          {auditLogs.length === 0 ? (
            <p className="text-sm text-[var(--color-ink-muted)]">
              Belum ada log aktivitas tercatat.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--color-border)]">
              {auditLogs.map((log) => (
                <li
                  key={log.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
                >
                  <div className="flex items-center gap-2">
                    <Badge tone="neutral">{log.category}</Badge>
                    <span>{log.summary}</span>
                  </div>
                  <span className="font-mono-num text-xs text-[var(--color-ink-muted)]">
                    {new Date(log.createdAt).toLocaleString("id-ID")}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      ) : null}
    </div>
  );
}
