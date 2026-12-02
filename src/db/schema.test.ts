import { describe, expect, it } from "vitest";
import { createTestDb } from "./test-utils";
import { players, tournaments, tournamentVotes } from "./schema";

describe("Turso/Drizzle schema & SQL migrations", () => {
  it("applies migrations cleanly and enforces uniqueness on player uid/nickLower and tournament voterHash", async () => {
    const { db, close } = await createTestDb();
    try {
      const now = new Date();
      await db.insert(players).values({
        id: "p-1",
        uid: "FP-1001",
        nick: "LEOZEO GAMING",
        nickLower: "leozeo gaming",
        position: "GK / CB",
        isFreeAgent: false,
        characterKey: "maxim",
        rating: 8.0,
        starsWc: 150,
        mvpCount: 100,
        matchRanked: 250,
        createdAt: now,
        updatedAt: now,
      });

      // Duplicate case-insensitive nick must fail at DB level
      await expect(
        db.insert(players).values({
          id: "p-2",
          uid: "FP-1002",
          nick: "leozeo gaming",
          nickLower: "leozeo gaming",
          position: "ST",
          isFreeAgent: true,
          characterKey: "rafael",
          rating: 7.5,
          starsWc: 30,
          createdAt: now,
          updatedAt: now,
        })
      ).rejects.toThrow();

      // Tournament vote uniqueness: 1 voter per tournament
      await db.insert(tournaments).values({
        id: "t-1",
        name: "FP Cup",
        format: "cup",
        status: "Berlangsung",
        maxTeams: 8,
        committeeCodeHash: "scrypt$aa$bb",
        createdAt: now,
        updatedAt: now,
      });

      await db.insert(tournamentVotes).values({
        id: "v-1",
        tournamentId: "t-1",
        playerNick: "LEOZEO GAMING",
        teamName: "Tim A",
        voterHash: "voter-hash-1",
        createdAt: now,
      });

      await expect(
        db.insert(tournamentVotes).values({
          id: "v-2",
          tournamentId: "t-1",
          playerNick: "Other",
          teamName: "Tim B",
          voterHash: "voter-hash-1",
          createdAt: now,
        })
      ).rejects.toThrow();
    } finally {
      close();
    }
  });
});
