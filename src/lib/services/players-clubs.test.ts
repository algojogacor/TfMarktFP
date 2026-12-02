import { describe, expect, it } from "vitest";
import { createTestDb } from "@/db/test-utils";
import { mediaPosts } from "@/db/schema";
import { buildSignedUploadParams } from "@/lib/integrations/cloudinary";
import { createClub, listClubsWithStats } from "./clubs";
import {
  adminUpdatePlayer,
  getPlayerById,
  listPlayers,
  registerPlayer,
} from "./players";

describe("players, clubs & cloudinary services", () => {
  it("registers player unverified, masks contacts for public, creates auto news, and lets Admin verify", async () => {
    const { db, close } = await createTestDb();
    try {
      const club = await createClub(db, {
        name: "TIM A GARUDA",
        tag: "TAG",
        manager: "Coach Leo",
        contact: "6281266298760",
        city: "Jakarta",
        description: null,
        logoUrl: null,
        logoPublicId: null,
      });

      const created = await registerPlayer(db, {
        uid: "FP-9001",
        nick: "LEOZEO GAMING",
        position: "GK / CB",
        clubId: club.id,
        isFreeAgent: false,
        characterKey: "maxim",
        rating: 8.0,
        starsWc: 150,
        mvpCount: 100,
        matchRanked: 250,
        totalMatch: 350,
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
        playerContact: "081266298760",
        managerContact: "081299998888",
        avatarUrl: null,
        avatarPublicId: null,
      });

      expect(created.verified).toBe(false);
      expect(created.playerContact).toBe("081****60");
      expect(created.managerContact).toBe("081****88");
      expect(created.valuation.transferRp).toBe(27_450);
      expect(created.valuation.split.totalPaid).toBe(27_675);

      // Admin view exposes real contact
      const adminView = await getPlayerById(db, created.id, true);
      expect(adminView?.playerContact).toBe("081266298760");

      // Duplicate nick case-insensitive rejected
      await expect(
        registerPlayer(db, {
          uid: "FP-9002",
          nick: "leozeo gaming",
          position: "ST",
          clubId: null,
          isFreeAgent: true,
          characterKey: "rafael",
          rating: 7.0,
          starsWc: 30,
          mvpCount: 0,
          matchRanked: 0,
          totalMatch: 0,
          trophyCount: 0,
          rankRating: null,
          juara: 0,
          runnerUp: 0,
          peringkat3: 0,
          besar4: 0,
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
        })
      ).rejects.toThrow();

      // Verify player triggers second auto media post
      const verified = await adminUpdatePlayer(db, created.id, {
        verified: true,
        transferStatus: "Negosiasi",
      });
      expect(verified.verified).toBe(true);
      expect(verified.transferStatus).toBe("Negosiasi");

      const posts = await db.select().from(mediaPosts);
      expect(posts.length).toBe(3); // register + verified + negotiation

      const clubsPublic = await listClubsWithStats(db, false);
      expect(clubsPublic[0]?.contact).toBe("628****60");
      expect(clubsPublic[0]?.totalSquadTransferRp).toBe(27_450);

      const ranking = await listPlayers(db, { isAdmin: false });
      expect(ranking).toHaveLength(1);
    } finally {
      close();
    }
  });

  it("enforces Admin-only restriction on Cloudinary media and video uploads", () => {
    const fakeEnv = {
      cloudName: "demo",
      apiKey: "key123",
      apiSecret: "secret456",
    };

    expect(() =>
      buildSignedUploadParams({
        folder: "media",
        resourceType: "image",
        isAdmin: false,
        env: fakeEnv,
      })
    ).toThrow();

    expect(() =>
      buildSignedUploadParams({
        folder: "avatars",
        resourceType: "video",
        isAdmin: false,
        env: fakeEnv,
      })
    ).toThrow();

    const avatarSigned = buildSignedUploadParams({
      folder: "avatars",
      resourceType: "image",
      isAdmin: false,
      env: fakeEnv,
      nowSec: 1700000000,
    });
    expect(avatarSigned.folder).toBe("transfermarkt-fpeak/avatars");
    expect(avatarSigned.signature).toMatch(/^[0-9a-f]{40}$/);

    const adminVideo = buildSignedUploadParams({
      folder: "media",
      resourceType: "video",
      isAdmin: true,
      env: fakeEnv,
      nowSec: 1700000000,
    });
    expect(adminVideo.resourceType).toBe("video");
  });
});
