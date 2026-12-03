"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import type { ScheduleConfig } from "@/lib/domain/schedule";
import type { ClubDto } from "@/lib/services/clubs";
import type { MediaPostDto } from "@/lib/services/media";
import type { PlayerDto } from "@/lib/services/players";
import type { SparringDto } from "@/lib/services/sparring";
import type { TournamentSummaryDto } from "@/lib/services/tournaments-core";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge, Card, StatTile } from "@/components/ui/primitives";
import { AdminClubsTab } from "./AdminClubsTab";
import { AdminPlayersTab } from "./AdminPlayersTab";
import { AdminSchedulesTab } from "./AdminSchedulesTab";
import { AdminTournamentsTab } from "./AdminTournamentsTab";
import { AdminTransferMediaTab } from "./AdminTransferMediaTab";

interface AuditItem {
  readonly id: string;
  readonly category: string;
  readonly actor: string;
  readonly summary: string;
  readonly createdAt: number;
}

type AdminTabKey =
  "players" | "clubs" | "transfer" | "tournaments" | "schedules" | "audit";

export function AdminDashboardClient({
  players,
  clubs,
  mediaPosts,
  sparrings,
  tournaments,
  sparringSchedule,
  transferSchedule,
  auditLogs,
  totalViews,
}: {
  readonly players: readonly PlayerDto[];
  readonly clubs: readonly ClubDto[];
  readonly mediaPosts: readonly MediaPostDto[];
  readonly sparrings: readonly SparringDto[];
  readonly tournaments: readonly TournamentSummaryDto[];
  readonly sparringSchedule: ScheduleConfig;
  readonly transferSchedule: ScheduleConfig;
  readonly auditLogs: readonly AuditItem[];
  readonly totalViews: number;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTabKey>("players");
  const pendingCount = players.filter((p) => !p.verified).length;

  async function handleLogout() {
    await fetch("/api/admin/auth", { method: "DELETE" });
    window.dispatchEvent(new Event("tfp-admin-auth-change"));
    router.refresh();
  }

  return (
    <Tabs
      value={tab}
      onValueChange={(v) => setTab(v as AdminTabKey)}
      className="space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <TabsList>
          <TabsTrigger value="players">Pemain ({players.length})</TabsTrigger>
          <TabsTrigger value="clubs">Club ({clubs.length})</TabsTrigger>
          <TabsTrigger value="transfer">Transfer &amp; Media</TabsTrigger>
          <TabsTrigger value="tournaments">
            Turnamen ({tournaments.length})
          </TabsTrigger>
          <TabsTrigger value="schedules">Jadwal WIB &amp; Sparring</TabsTrigger>
          <TabsTrigger value="audit">
            Riwayat Aktivitas ({auditLogs.length})
          </TabsTrigger>
        </TabsList>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleLogout}
          className="text-[var(--color-danger)] hover:border-[var(--color-danger)] hover:text-[var(--color-danger)]"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>Keluar Admin</span>
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile label="Total Pemain" value={String(players.length)} />
        <StatTile label="Menunggu Verifikasi" value={String(pendingCount)} />
        <StatTile label="Total Club" value={String(clubs.length)} />
        <StatTile
          label="Total Tayangan"
          value={totalViews.toLocaleString("id-ID")}
        />
      </div>

      <TabsContent value="players">
        <AdminPlayersTab players={players} />
      </TabsContent>
      <TabsContent value="clubs">
        <AdminClubsTab clubs={clubs} />
      </TabsContent>
      <TabsContent value="transfer">
        <AdminTransferMediaTab
          players={players}
          clubs={clubs}
          mediaPosts={mediaPosts}
        />
      </TabsContent>
      <TabsContent value="tournaments">
        <AdminTournamentsTab tournaments={tournaments} />
      </TabsContent>
      <TabsContent value="schedules">
        <AdminSchedulesTab
          sparringSchedule={sparringSchedule}
          transferSchedule={transferSchedule}
          sparrings={sparrings}
        />
      </TabsContent>
      <TabsContent value="audit">
        <Card className="space-y-2.5">
          <h2 className="text-xl font-extrabold text-[var(--color-ink)] uppercase">
            Riwayat Aktivitas Terbaru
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
                    {log.actor} •{" "}
                    {new Date(log.createdAt).toLocaleString("id-ID", {
                      timeZone: "Asia/Jakarta",
                    })}{" "}
                    WIB
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </TabsContent>
    </Tabs>
  );
}
