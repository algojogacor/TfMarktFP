import { describe, expect, it } from "vitest";
import { createTestDb } from "@/db/test-utils";
import {
  getPageViewCount,
  getViewAnalytics,
  incrementPageView,
  listRecentAuditLogs,
  recordAuditLog,
} from "./analytics";

describe("analytics & audit_logs service", () => {
  it("increments page views atomically and aggregates totals", async () => {
    const { db, close } = await createTestDb();
    try {
      expect(await getPageViewCount(db, "home")).toBe(0);
      expect(await incrementPageView(db, "home")).toBe(1);
      expect(await incrementPageView(db, "home")).toBe(2);
      expect(await getPageViewCount(db, "home")).toBe(2);
      expect(await incrementPageView(db, "aturan")).toBe(1);

      const stats = await getViewAnalytics(db);
      expect(stats.totalViews).toBe(3);
      expect(stats.byPage[0]).toEqual({ pageKey: "home", views: 2 });
    } finally {
      close();
    }
  });

  it("records and lists recent audit logs in reverse chronological order", async () => {
    const { db, close } = await createTestDb();
    try {
      await recordAuditLog(db, {
        category: "Admin",
        actor: "Admin",
        summary: "Test audit log entry",
        meta: { ok: true },
      });

      const logs = await listRecentAuditLogs(db, 10);
      expect(logs).toHaveLength(1);
      expect(logs[0]?.category).toBe("Admin");
      expect(logs[0]?.summary).toBe("Test audit log entry");
    } finally {
      close();
    }
  });
});
