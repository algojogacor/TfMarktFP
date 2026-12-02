import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth/cookies";
import { getReadyDb } from "@/db/ensure";
import {
  getViewAnalytics,
  listRecentAuditLogs,
} from "@/lib/services/analytics";
import { jsonError, ServiceError } from "@/lib/services/http";

export async function GET() {
  try {
    const isAdmin = await isAdminAuthenticated();
    if (!isAdmin) {
      throw new ServiceError(401, "UNAUTHORIZED", "Akses khusus Admin.");
    }
    const db = await getReadyDb();
    const [logs, analytics] = await Promise.all([
      listRecentAuditLogs(db, 60),
      getViewAnalytics(db),
    ]);
    return NextResponse.json({
      logs: logs.map((l) => ({
        id: l.id,
        category: l.category,
        actor: l.actor,
        summary: l.summary,
        createdAt: l.createdAt.getTime(),
      })),
      analytics,
    });
  } catch (err) {
    return jsonError(err);
  }
}
