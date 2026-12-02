import { describe, expect, it } from "vitest";
import { createTestDb } from "@/db/test-utils";
import { createClub } from "./clubs";
import {
  buildTikTokCaption,
  createAdminMediaPost,
  getMediaBySlug,
} from "./media";
import { getPlayerById, registerPlayer } from "./players";
import { saveScheduleConfig } from "./schedules";
import { executePlayerTransfer, listTransfers } from "./transfers";

describe("atomic transfers, WIB transfer schedule & media services", () => {
  it("executes atomic transfer with exact LEOZEO GAMING split and auto-generates TRANSFER PLAYER news", async () => {
    const { db, close } = await createTestDb();
    try {
      const clubA = await createClub(db, {
        name: "TIM A",
        tag: "TMA",
        manager: "Coach A",
        contact: null,
        city: null,
        description: null,
        logoUrl: null,
        logoPublicId: null,
      });
      const clubZ = await createClub(db, {
        name: "TIM Z",
        tag: "TMZ",
        manager: "Coach Z",
        contact: null,
        city: null,
        description: null,
        logoUrl: null,
        logoPublicId: null,
      });

      const player = await registerPlayer(db, {
        uid: "FP-TR-1",
        nick: "LEOZEO GAMING",
        position: "GK / CB",
        clubId: clubA.id,
        isFreeAgent: false,
        characterKey: "maxim",
        rating: 8.0,
        starsWc: 150,
        mvpCount: 100,
        matchRanked: 250,
        totalMatch: 250,
        trophyCount: 3,
        rankRating: null,
        juara: 0,
        runnerUp: 1,
        peringkat3: 0,
        besar4: 2,
        besar8: 0,
        besar16: 0,
        achievementText: null,
        tournamentStats: null,
        transferStatus: "Siap Ditransfer",
        tiktok: null,
        instagram: null,
        playerContact: null,
        managerContact: null,
        avatarUrl: null,
        avatarPublicId: null,
      });

      const res = await executePlayerTransfer(db, {
        playerId: player.id,
        toClubId: clubZ.id,
        toFreeAgent: false,
        note: "Deal resmi musim ini",
      });

      expect(res.fromClubName).toBe("TIM A");
      expect(res.toClubName).toBe("TIM Z");
      expect(res.transferValue).toBe(27_450);
      expect(res.totalPaid).toBe(27_675);
      expect(res.playerShare).toBe(19_926);
      expect(res.managementShare).toBe(6_089);
      expect(res.adminShare).toBe(1_660);

      const updatedPlayer = await getPlayerById(db, player.id, true);
      expect(updatedPlayer?.clubId).toBe(clubZ.id);
      expect(updatedPlayer?.transferStatus).toBe("Tidak Dijual");

      const ledger = await listTransfers(db);
      expect(ledger).toHaveLength(1);

      const autoPost = await getMediaBySlug(db, res.mediaSlug, true);
      expect(autoPost?.category).toBe("TRANSFER PLAYER");
      expect(autoPost?.views).toBe(1);

      const caption = buildTikTokCaption(autoPost!, "https://tfp.my.id");
      expect(caption).toContain("#transfermarktflashpeak");
      expect(caption).toContain(`https://tfp.my.id/media/${res.mediaSlug}`);
    } finally {
      close();
    }
  });

  it("blocks transfer cleanly when Admin closes Transfer schedule", async () => {
    const { db, close } = await createTestDb();
    try {
      await saveScheduleConfig(db, "transfer", {
        mode: "tutup",
        days: [0, 1, 2, 3, 4, 5, 6],
        startDate: null,
        endDate: null,
        startTime: "00:00",
        endTime: "23:59",
      });

      await expect(
        executePlayerTransfer(db, {
          playerId: "any",
          toClubId: null,
          toFreeAgent: true,
          note: null,
        })
      ).rejects.toThrow(/ditutup/i);

      const post = await createAdminMediaPost(db, {
        title: "Update Bursa Musim 2",
        category: "BERITA",
        characterKey: "orion",
        description: "Bursa sementara ditutup untuk rekap.",
        externalLink: null,
        assets: [],
      });
      expect(post.isAuto).toBe(false);
    } finally {
      close();
    }
  });
});
