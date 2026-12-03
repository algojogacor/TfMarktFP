import type { Metadata } from "next";
import { getReadyDb } from "@/db/ensure";
import { isAdminAuthenticated } from "@/lib/auth/cookies";
import {
  getViewAnalytics,
  listRecentAuditLogs,
} from "@/lib/services/analytics";
import { listClubsWithStats } from "@/lib/services/clubs";
import { listMediaPosts } from "@/lib/services/media";
import { listPlayers } from "@/lib/services/players";
import { getScheduleConfig } from "@/lib/services/schedules";
import { listSparringListings } from "@/lib/services/sparring";
import { listTournaments } from "@/lib/services/tournaments-core";
import { SectionHeader } from "@/components/ui/primitives";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Panel Admin",
};

export default async function AdminPage() {
  const isAdmin = await isAdminAuthenticated();

  if (!isAdmin) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-12">
        <AdminLoginForm />
      </main>
    );
  }

  const db = await getReadyDb();
  const [
    players,
    clubs,
    mediaPosts,
    sparrings,
    tournaments,
    sparringSchedule,
    transferSchedule,
    logs,
    analytics,
  ] = await Promise.all([
    listPlayers(db, { isAdmin: true, includeInactive: true }),
    listClubsWithStats(db, true),
    listMediaPosts(db),
    listSparringListings(db),
    listTournaments(db),
    getScheduleConfig(db, "sparring"),
    getScheduleConfig(db, "transfer"),
    listRecentAuditLogs(db, 60),
    getViewAnalytics(db),
  ]);

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-8">
      <SectionHeader
        eyebrow="Sesi Admin Aktif"
        title="Panel Manajemen Admin"
        description="Verifikasi player, kelola club, eksekusi transfer, moderasi turnamen, publikasi media, jadwal buka–tutup WIB, dan riwayat aktivitas."
      />
      <AdminDashboardClient
        players={players}
        clubs={clubs}
        mediaPosts={mediaPosts}
        sparrings={sparrings}
        tournaments={tournaments}
        sparringSchedule={sparringSchedule}
        transferSchedule={transferSchedule}
        auditLogs={logs.map((l) => ({
          id: l.id,
          category: l.category,
          actor: l.actor,
          summary: l.summary,
          createdAt: l.createdAt.getTime(),
        }))}
        totalViews={analytics.totalViews}
      />
    </main>
  );
}
