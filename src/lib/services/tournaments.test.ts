import { describe, expect, it } from "vitest";
import { createTestDb } from "@/db/test-utils";
import {
  advanceTournamentStage,
  castBestPlayerVote,
  generateTournamentSchedule,
  recordMatchScore,
  recordPlayerStat,
  registerTournamentTeam,
} from "./tournaments-actions";
import {
  createTournament,
  getTournamentDetail,
  setMasterCommitteeCode,
} from "./tournaments-core";

describe("3-mode tournament services (Master Code, RR-KO, Cup, Voting)", () => {
  it("enforces Master Committee Code and executes full RR-KO Group -> Semifinal -> Final + 1-vote-per-voter", async () => {
    const { db, close } = await createTestDb();
    try {
      await setMasterCommitteeCode(db, "MASTER2026");

      // Wrong master code rejected
      await expect(
        createTournament(
          db,
          {
            name: "Unauthorized Cup",
            format: "rrko",
            maxTeams: 8,
            description: null,
            committeeCode: "PANITIA1",
            masterCode: "WRONG",
          },
          false
        )
      ).rejects.toThrow();

      // Valid master code succeeds
      const trn = await createTournament(
        db,
        {
          name: "Flash Peak RR-KO S1",
          format: "rrko",
          maxTeams: 8,
          description: "Turnamen resmi",
          committeeCode: "PANITIA1",
          masterCode: "MASTER2026",
        },
        false
      );

      for (const name of ["Tim A1", "Tim A2", "Tim B1", "Tim B2"]) {
        await registerTournamentTeam(db, trn.id, {
          name,
          managerName: "Mgr",
          contact: null,
          logoUrl: null,
        });
      }

      // Generate Group A & B fixtures using tournament committee code
      await generateTournamentSchedule(db, trn.id, false, "PANITIA1");
      const afterGroup = await getTournamentDetail(db, trn.id);
      expect(afterGroup?.matches).toHaveLength(2);

      // Score group matches
      for (const m of afterGroup!.matches) {
        await recordMatchScore(
          db,
          trn.id,
          {
            matchId: m.id,
            homeGoals: 3,
            awayGoals: 1,
            penaltiesWinner: null,
            committeeCode: "PANITIA1",
          },
          false
        );
      }

      // Auto-seed Semifinals A1 vs B2, B1 vs A2
      await advanceTournamentStage(db, trn.id, "rrko_sf", false, "PANITIA1");
      const afterSf = await getTournamentDetail(db, trn.id);
      const semis = afterSf!.matches.filter((m) => m.roundName === "Semifinal");
      expect(semis).toHaveLength(2);
      expect(semis[0]?.homeTeam).toBe("Tim A1");
      expect(semis[0]?.awayTeam).toBe("Tim B2");

      for (const sf of semis) {
        await recordMatchScore(
          db,
          trn.id,
          {
            matchId: sf.id,
            homeGoals: 2,
            awayGoals: 0,
            penaltiesWinner: null,
            committeeCode: "PANITIA1",
          },
          false
        );
      }

      // Auto-seed Final
      await advanceTournamentStage(db, trn.id, "rrko_final", false, "PANITIA1");
      const afterFinal = await getTournamentDetail(db, trn.id);
      const fin = afterFinal!.matches.find((m) => m.roundName === "Final");
      expect(fin?.homeTeam).toBe("Tim A1");
      expect(fin?.awayTeam).toBe("Tim B1");

      // Record player stat & Best Player Vote (1 per voter)
      await recordPlayerStat(
        db,
        trn.id,
        {
          matchId: null,
          playerNick: "LEOZEO GAMING",
          teamName: "Tim A1",
          goals: 4,
          assists: 2,
          saves: 5,
          committeeCode: "PANITIA1",
        },
        false
      );

      await castBestPlayerVote(db, trn.id, {
        playerNick: "LEOZEO GAMING",
        teamName: "Tim A1",
        voterToken: "device-token-12345",
      });

      // Unregistered candidate rejected (400)
      await expect(
        castBestPlayerVote(db, trn.id, {
          playerNick: "Pemain Acak Tidak Terdaftar",
          teamName: "Tim Palsu",
          voterToken: "device-token-unregistered",
        })
      ).rejects.toThrow(/tidak terdaftar/i);

      // Second vote from same voter rejected (409)
      await expect(
        castBestPlayerVote(db, trn.id, {
          playerNick: "LEOZEO GAMING",
          teamName: "Tim A1",
          voterToken: "device-token-12345",
        })
      ).rejects.toThrow(/sudah memberikan suara/i);

      const finalDetail = await getTournamentDetail(db, trn.id);
      expect(finalDetail?.leaderboards.topScorers[0]?.goals).toBe(4);
      expect(finalDetail?.leaderboards.bestPlayerVotes[0]?.votes).toBe(1);
    } finally {
      close();
    }
  });
});
