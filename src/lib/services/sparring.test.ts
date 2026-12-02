import { describe, expect, it } from "vitest";
import { createTestDb } from "@/db/test-utils";
import { saveScheduleConfig } from "./schedules";
import {
  createSparringListing,
  listSparringListings,
  updateSparringStatus,
} from "./sparring";

describe("sparring board & WIB schedule guard service", () => {
  it("creates public sparring listing with direct wa.me link and updates status", async () => {
    const { db, close } = await createTestDb();
    try {
      const created = await createSparringListing(db, {
        clubName: "GARUDA FP",
        coach: "Coach A",
        captainName: "Arya",
        contact1: "081266298760",
        contact2: null,
        preferredDate: "2026-12-05",
        preferredTime: "20:00 WIB",
        format: "5v5",
        mode: "Online / Room FP",
        lineupText: "Maxim, Andrew, Homer, Kelly, Rafael",
        staffText: null,
        notes: "Room kita siapin",
        logoUrl: null,
        logoPublicId: null,
      });

      expect(created.waUrl1).toContain("https://wa.me/6281266298760");
      expect(created.status).toBe("Buka");

      const updated = await updateSparringStatus(db, created.id, "Penuh");
      expect(updated.status).toBe("Penuh");

      const all = await listSparringListings(db);
      expect(all).toHaveLength(1);
    } finally {
      close();
    }
  });

  it("blocks sparring registration when WIB schedule is closed", async () => {
    const { db, close } = await createTestDb();
    try {
      await saveScheduleConfig(db, "sparring", {
        mode: "jadwal",
        days: [1], // Monday only
        startDate: null,
        endDate: null,
        startTime: "18:00",
        endTime: "22:00",
      });

      // Wednesday 2026-12-02 20:00 WIB
      const wednesday = new Date("2026-12-02T13:00:00Z");
      await expect(
        createSparringListing(
          db,
          {
            clubName: "CLOSED TEST",
            coach: null,
            captainName: "Budi",
            contact1: "081234567890",
            contact2: null,
            preferredDate: null,
            preferredTime: "Fleksibel",
            format: "5v5",
            mode: "Online / Room FP",
            lineupText: null,
            staffText: null,
            notes: null,
            logoUrl: null,
            logoPublicId: null,
          },
          wednesday
        )
      ).rejects.toThrow(/ditutup/i);
    } finally {
      close();
    }
  });
});
