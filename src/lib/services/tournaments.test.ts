import { describe, expect, it } from "vitest";
import { createTestDb } from "@/db/test-utils";
import {
  advanceTournamentStage,
  assignTournamentGroups,
  castBestPlayerVote,
  deleteTournament,
  generateTournamentSchedule,
  recordMatchScore,
  recordPlayerStat,
  registerTournamentPlayer,
  registerTournamentTeam,
  setTournamentTeamVerified,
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
            organizerName: null,
            bannerUrl: null,
            bannerPublicId: null,
            prizePool: null,
            entryFee: null,
            contactWhatsapp: null,
            groupSize: 4,
            doubleLeg: false,
            thirdPlaceMatch: true,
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
          organizerName: "LEOZEO EO",
          bannerUrl: null,
          bannerPublicId: null,
          prizePool: "Rp 500.000",
          entryFee: "Gratis",
          contactWhatsapp: "6281266298760",
          groupSize: 4,
          doubleLeg: false,
          thirdPlaceMatch: true,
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
          roster:
            name === "Tim A1"
              ? [{ nick: "LEOZEO GAMING", position: "ST" }]
              : [{ nick: `Pemain ${name}`, position: "CM" }],
          committeeCode: null,
        });
      }

      // Generate Group A & B fixtures using tournament committee code
      await generateTournamentSchedule(db, trn.id, false, "PANITIA1");
      const afterGroup = await getTournamentDetail(db, trn.id);
      expect(afterGroup?.matches).toHaveLength(2);

      // Public roster addition blocked while tournament is Berlangsung
      await expect(
        registerTournamentPlayer(
          db,
          trn.id,
          {
            teamId: afterGroup!.teams[0]!.id,
            nick: "Penyusup Publik",
            position: "ST",
            photoUrl: null,
            committeeCode: null,
          },
          { isManager: false }
        )
      ).rejects.toThrow(/ditutup/i);

      // Unregistered player stat rejected by server
      await expect(
        recordPlayerStat(
          db,
          trn.id,
          {
            matchId: null,
            playerNick: "Unregistered Ghost",
            teamName: "Tim A1",
            goals: 5,
            assists: 0,
            saves: 0,
            committeeCode: "PANITIA1",
          },
          false
        )
      ).rejects.toThrow(/tidak terdaftar/i);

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
      // thirdPlaceMatch = true generated both Perebutan Juara 3 and Final
      expect(
        finalDetail?.matches.some((m) => m.roundName === "Perebutan Juara 3")
      ).toBe(true);
    } finally {
      close();
    }
  });

  it("executes full CUP Sistem Grup (12 teams -> 3 groups -> KO bracket -> 3rd place & Final -> auto-finish podium)", async () => {
    const { db, close } = await createTestDb();
    try {
      const trn = await createTournament(
        db,
        {
          name: "Flash Peak CUP Sistem Grup",
          format: "cup",
          maxTeams: 100,
          description: "CUP multi-grup hingga 100 tim",
          organizerName: "EO Komunitas FP",
          bannerUrl: null,
          bannerPublicId: null,
          prizePool: "Rp 1.000.000",
          entryFee: "Rp 20.000",
          contactWhatsapp: "6281266298760",
          groupSize: 4,
          doubleLeg: false,
          thirdPlaceMatch: true,
          committeeCode: "CUP123",
          masterCode: null,
        },
        true
      );

      for (let i = 1; i <= 12; i += 1) {
        const reg = await registerTournamentTeam(db, trn.id, {
          name: `Squad ${String(i).padStart(2, "0")}`,
          managerName: `Mgr ${i}`,
          contact: null,
          logoUrl: null,
          roster: [{ nick: `Star${i}`, position: "ST" }],
          committeeCode: null,
        });
        await setTournamentTeamVerified(db, trn.id, reg.id, true, true);
      }

      await assignTournamentGroups(db, trn.id, true, null, { shuffle: false });
      await generateTournamentSchedule(db, trn.id, true);

      const afterGroups = await getTournamentDetail(db, trn.id);
      expect(afterGroups?.groupStandings).toHaveLength(3);
      expect(afterGroups?.matches).toHaveLength(18);
      expect(afterGroups?.teams[0]?.players[0]?.nick).toBe("Star1");

      for (const m of afterGroups!.matches) {
        await recordMatchScore(
          db,
          trn.id,
          {
            matchId: m.id,
            homeGoals: 2,
            awayGoals: 1,
            penaltiesWinner: null,
            committeeCode: "CUP123",
          },
          false
        );
      }

      // 3 groups x 2 qualifiers = 6 -> bracket 8 (2 BYE + 2 matches = 4 matches)
      await advanceTournamentStage(db, trn.id, "cup_ko", false, "CUP123");
      const afterKo1 = await getTournamentDetail(db, trn.id);
      const koR1 = afterKo1!.matches.filter((m) => m.roundOrder === 2);
      expect(koR1).toHaveLength(4);
      expect(koR1.filter((m) => m.isBye)).toHaveLength(2);

      for (const m of koR1.filter((x) => !x.isBye)) {
        await recordMatchScore(
          db,
          trn.id,
          {
            matchId: m.id,
            homeGoals: 3,
            awayGoals: 0,
            penaltiesWinner: null,
            committeeCode: "CUP123",
          },
          false
        );
      }

      // Advance to Semifinal (2 matches)
      await advanceTournamentStage(db, trn.id, "cup_next", false, "CUP123");
      const afterSf = await getTournamentDetail(db, trn.id);
      const semis = afterSf!.matches.filter((m) => m.roundName === "Semifinal");
      expect(semis).toHaveLength(2);

      for (const m of semis) {
        await recordMatchScore(
          db,
          trn.id,
          {
            matchId: m.id,
            homeGoals: 1,
            awayGoals: 0,
            penaltiesWinner: null,
            committeeCode: "CUP123",
          },
          false
        );
      }

      // Advance to Perebutan Juara 3 + Final
      await advanceTournamentStage(db, trn.id, "cup_next", false, "CUP123");
      const afterFinalSeed = await getTournamentDetail(db, trn.id);
      const finals = afterFinalSeed!.matches.filter(
        (m) => m.stage === "final" || m.stage === "third_place"
      );
      expect(finals).toHaveLength(2);

      for (const m of finals) {
        await recordMatchScore(
          db,
          trn.id,
          {
            matchId: m.id,
            homeGoals: 2,
            awayGoals: 1,
            penaltiesWinner: null,
            committeeCode: "CUP123",
          },
          false
        );
      }

      const done = await getTournamentDetail(db, trn.id);
      expect(done?.status).toBe("Selesai");
      expect(done?.podium?.champion).toBeTruthy();
      expect(done?.podium?.runnerUp).toBeTruthy();
      expect(done?.podium?.thirdPlace).toBeTruthy();

      // Roster addition strictly blocked even for managers once tournament is Selesai
      await expect(
        registerTournamentPlayer(
          db,
          trn.id,
          {
            teamId: done!.teams[0]!.id,
            nick: "Late Addition",
            position: "GK",
            photoUrl: null,
            committeeCode: "CUP123",
          },
          { isManager: true }
        )
      ).rejects.toThrow(/sudah selesai/i);

      // Admin deleteTournament removes tournament and all child rows cleanly
      const removed = await deleteTournament(db, trn.id);
      expect(removed.id).toBe(trn.id);
      expect(await getTournamentDetail(db, trn.id)).toBeNull();
    } finally {
      close();
    }
  });
});
