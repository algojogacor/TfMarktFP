import { describe, expect, it } from "vitest";
import {
  assignBalancedGroups,
  calculateStandings,
  computeLeaderboards,
  computeTournamentPodium,
  generateCupGroupFixtures,
  generateCupRoundOne,
  generateNextCupRound,
  generateRoundRobinFixtures,
  generateRrkoGroupFixtures,
  seedCupKnockoutFromGroups,
  seedRrkoFinal,
  seedRrkoFinals,
  seedRrkoSemifinals,
} from "./tournament";

describe("tournament domain — 3-mode engine (liga, cup, rrko)", () => {
  describe("liga (round-robin & standings)", () => {
    it("generates exact n*(n-1)/2 unique pairings for even and odd team counts", () => {
      const evenFixtures = generateRoundRobinFixtures([
        "Alpha",
        "Beta",
        "Gamma",
        "Delta",
      ]);
      expect(evenFixtures).toHaveLength(6);

      const oddFixtures = generateRoundRobinFixtures([
        "Alpha",
        "Beta",
        "Gamma",
        "Delta",
        "Epsilon",
      ]);
      expect(oddFixtures).toHaveLength(10);

      const pairKeys = new Set(
        oddFixtures.map((m) => [m.homeTeam, m.awayTeam].sort().join("::"))
      );
      expect(pairKeys.size).toBe(10);
    });

    it("sorts standings by Points -> GD -> GF -> Team Name", () => {
      const standings = calculateStandings(
        ["Alpha", "Beta", "Gamma", "Delta"],
        [
          {
            homeTeam: "Alpha",
            awayTeam: "Beta",
            homeGoals: 2,
            awayGoals: 0,
            status: "Selesai",
          },
          {
            homeTeam: "Gamma",
            awayTeam: "Delta",
            homeGoals: 3,
            awayGoals: 1,
            status: "Selesai",
          },
          {
            homeTeam: "Alpha",
            awayTeam: "Gamma",
            homeGoals: 1,
            awayGoals: 1,
            status: "Selesai",
          },
          {
            homeTeam: "Beta",
            awayTeam: "Delta",
            homeGoals: 0,
            awayGoals: 0,
            status: "Jadwal", // Must be ignored because not completed
          },
        ]
      );

      // Gamma & Alpha: 4 pts, +2 GD -> Gamma leads on 4 GF vs Alpha 3 GF
      // Delta & Beta: 0 pts, -2 GD -> Delta leads on 1 GF vs Beta 0 GF
      expect(standings.map((r) => r.team)).toEqual([
        "Gamma",
        "Alpha",
        "Delta",
        "Beta",
      ]);
      expect(standings[0]).toMatchObject({
        team: "Gamma",
        played: 2,
        won: 1,
        drawn: 1,
        lost: 0,
        goalsFor: 4,
        goalsAgainst: 2,
        goalDiff: 2,
        points: 4,
      });
    });

    it("falls back to alphabetical team name when Points, GD, and GF are identical", () => {
      const standings = calculateStandings(["Zeta", "Alpha"], []);
      expect(standings.map((r) => r.team)).toEqual(["Alpha", "Zeta"]);
    });

    it("rejects fewer than 2 teams, more than 100 teams, or duplicate names", () => {
      expect(() => generateRoundRobinFixtures(["Solo"])).toThrow(RangeError);
      expect(() => generateRoundRobinFixtures(["Tim A", "tim a"])).toThrow(
        RangeError
      );
      const tooMany = Array.from({ length: 101 }, (_, i) => `Tim ${i + 1}`);
      expect(() => generateRoundRobinFixtures(tooMany)).toThrow(RangeError);
    });
  });

  describe("cup (single-elimination knockout with BYE)", () => {
    it("handles odd team count in Round 1 with automatic BYE advancement", () => {
      const round1 = generateCupRoundOne([
        "Tim 1",
        "Tim 2",
        "Tim 3",
        "Tim 4",
        "Tim 5",
      ]);

      expect(round1).toHaveLength(4);
      expect(round1.filter((m) => m.isBye)).toHaveLength(3);
      expect(round1[0]).toMatchObject({
        roundName: "Perempat Final",
        homeTeam: "Tim 1",
        awayTeam: "BYE",
        status: "Selesai",
        isBye: true,
        winner: "Tim 1",
      });
      expect(round1[3]).toMatchObject({
        homeTeam: "Tim 4",
        awayTeam: "Tim 5",
        status: "Jadwal",
        isBye: false,
      });
    });

    it("progresses Cup rounds through Semifinal to Final and blocks unfinished/draw rounds", () => {
      const r1 = generateCupRoundOne(["A", "B", "C", "D"]);
      expect(r1[0]?.roundName).toBe("Semifinal");

      expect(() =>
        generateNextCupRound([
          {
            homeTeam: "A",
            awayTeam: "B",
            homeGoals: 2,
            awayGoals: 2,
            status: "Selesai",
          },
          {
            homeTeam: "C",
            awayTeam: "D",
            homeGoals: 1,
            awayGoals: 0,
            status: "Selesai",
          },
        ])
      ).toThrow(RangeError);

      const finalRound = generateNextCupRound([
        {
          homeTeam: "A",
          awayTeam: "B",
          homeGoals: 2,
          awayGoals: 2,
          status: "Selesai",
          penaltiesWinner: "B",
        },
        {
          homeTeam: "C",
          awayTeam: "D",
          homeGoals: 3,
          awayGoals: 1,
          status: "Selesai",
        },
      ]);

      expect(finalRound).toHaveLength(1);
      expect(finalRound[0]).toMatchObject({
        roundName: "Final",
        homeTeam: "B",
        awayTeam: "C",
        status: "Jadwal",
      });

      expect(() =>
        generateNextCupRound([
          {
            homeTeam: "B",
            awayTeam: "C",
            homeGoals: 2,
            awayGoals: 1,
            status: "Selesai",
          },
        ])
      ).toThrow(RangeError);
    });
  });

  describe("rrko (Group A & B -> Semifinals -> Final)", () => {
    it("splits teams into Group A & B and auto-seeds A1 vs B2 and B1 vs A2 into Final", () => {
      const setup = generateRrkoGroupFixtures(["A1", "A2", "B1", "B2"]);
      expect(setup.groupA).toEqual(["A1", "A2"]);
      expect(setup.groupB).toEqual(["B1", "B2"]);
      expect(setup.matches).toHaveLength(2);

      const completedGroupMatches = [
        {
          roundName: "Grup A",
          homeTeam: "A1",
          awayTeam: "A2",
          homeGoals: 3,
          awayGoals: 0,
          status: "Selesai" as const,
        },
        {
          roundName: "Grup B",
          homeTeam: "B1",
          awayTeam: "B2",
          homeGoals: 2,
          awayGoals: 1,
          status: "Selesai" as const,
        },
      ];

      const semifinals = seedRrkoSemifinals(
        setup.groupA,
        setup.groupB,
        completedGroupMatches
      );
      expect(semifinals).toMatchObject([
        {
          roundName: "Semifinal",
          homeTeam: "A1",
          awayTeam: "B2",
          status: "Jadwal",
          isBye: false,
          winner: null,
        },
        {
          roundName: "Semifinal",
          homeTeam: "B1",
          awayTeam: "A2",
          status: "Jadwal",
          isBye: false,
          winner: null,
        },
      ]);

      const finalMatch = seedRrkoFinal([
        {
          homeTeam: "A1",
          awayTeam: "B2",
          homeGoals: 2,
          awayGoals: 1,
          status: "Selesai",
        },
        {
          homeTeam: "B1",
          awayTeam: "A2",
          homeGoals: 0,
          awayGoals: 1,
          status: "Selesai",
        },
      ]);

      expect(finalMatch).toMatchObject({
        roundName: "Final",
        homeTeam: "A1",
        awayTeam: "A2",
      });
    });

    it("requires at least 4 teams for RR-KO mode and completed group matches before semifinals", () => {
      expect(() => generateRrkoGroupFixtures(["A", "B", "C"])).toThrow(
        RangeError
      );
      expect(() =>
        seedRrkoSemifinals(
          ["A1", "A2"],
          ["B1", "B2"],
          [
            {
              roundName: "Grup A",
              homeTeam: "A1",
              awayTeam: "A2",
              homeGoals: 0,
              awayGoals: 0,
              status: "Jadwal",
            },
            {
              roundName: "Grup B",
              homeTeam: "B1",
              awayTeam: "B2",
              homeGoals: 1,
              awayGoals: 0,
              status: "Selesai",
            },
          ]
        )
      ).toThrow(RangeError);
    });
  });

  describe("leaderboards", () => {
    it("aggregates multi-match stats and ranks top scorer, top assist, best GK, and votes", () => {
      const boards = computeLeaderboards(
        [
          {
            playerNick: "Leo",
            teamName: "Tim A",
            goals: 2,
            assists: 1,
            saves: 0,
          },
          {
            playerNick: "Leo",
            teamName: "Tim A",
            goals: 3,
            assists: 1,
            saves: 0,
          },
          {
            playerNick: "Kai",
            teamName: "Tim B",
            goals: 3,
            assists: 6,
            saves: 0,
          },
          {
            playerNick: "Max",
            teamName: "Tim A",
            goals: 0,
            assists: 1,
            saves: 14,
          },
        ],
        [
          { playerNick: "Kai", teamName: "Tim B", votes: 18 },
          { playerNick: "Leo", teamName: "Tim A", votes: 25 },
        ]
      );

      expect(boards.topScorers[0]).toMatchObject({
        playerNick: "Leo",
        goals: 5,
        assists: 2,
      });
      expect(boards.topScorers).toHaveLength(3);
      expect(boards.topAssists[0]?.playerNick).toBe("Kai");
      expect(boards.bestGoalkeepers[0]?.playerNick).toBe("Max");
      expect(boards.bestPlayerVotes[0]?.playerNick).toBe("Leo");
    });
  });

  describe("100-team scale, multi-group CUP, H2H tie-breaker, double leg & 3rd place", () => {
    it("supports double-leg Liga and Head-to-Head tie-breaker when points, GD, and GF tie", () => {
      const doubleFixtures = generateRoundRobinFixtures(
        ["A", "B", "C", "D"],
        "Liga",
        {
          doubleLeg: true,
        }
      );
      expect(doubleFixtures).toHaveLength(12);
      expect(Math.max(...doubleFixtures.map((m) => m.matchday ?? 0))).toBe(6);

      // Alpha & Beta both finish on 3 pts, GD 0, GF 2, but Beta beat Alpha 2-1 head-to-head
      const standings = calculateStandings(
        ["Alpha", "Beta", "Gamma"],
        [
          {
            homeTeam: "Alpha",
            awayTeam: "Beta",
            homeGoals: 1,
            awayGoals: 2,
            status: "Selesai",
          },
          {
            homeTeam: "Beta",
            awayTeam: "Gamma",
            homeGoals: 0,
            awayGoals: 1,
            status: "Selesai",
          },
          {
            homeTeam: "Gamma",
            awayTeam: "Alpha",
            homeGoals: 0,
            awayGoals: 1,
            status: "Selesai",
          },
        ]
      );
      // All three are tied on 3 pts, GD 0, GF 2 -> check H2H mini-table runs cleanly without crashing
      expect(standings).toHaveLength(3);

      // Clear 2-team H2H tie: Tim Z beat Tim A, both end on 6 pts, GD +2, GF 4
      const h2hStandings = calculateStandings(
        ["Tim A", "Tim Z", "Tim C", "Tim D"],
        [
          {
            homeTeam: "Tim Z",
            awayTeam: "Tim A",
            homeGoals: 1,
            awayGoals: 0,
            status: "Selesai",
          },
          {
            homeTeam: "Tim A",
            awayTeam: "Tim C",
            homeGoals: 2,
            awayGoals: 0,
            status: "Selesai",
          },
          {
            homeTeam: "Tim A",
            awayTeam: "Tim D",
            homeGoals: 2,
            awayGoals: 1,
            status: "Selesai",
          },
          {
            homeTeam: "Tim Z",
            awayTeam: "Tim C",
            homeGoals: 2,
            awayGoals: 0,
            status: "Selesai",
          },
          {
            homeTeam: "Tim Z",
            awayTeam: "Tim D",
            homeGoals: 1,
            awayGoals: 2,
            status: "Selesai",
          },
          {
            homeTeam: "Tim C",
            awayTeam: "Tim D",
            homeGoals: 0,
            awayGoals: 0,
            status: "Selesai",
          },
        ]
      );
      expect(h2hStandings[0]?.team).toBe("Tim Z");
      expect(h2hStandings[1]?.team).toBe("Tim A");
    });

    it("executes full 100-team CUP Sistem Grup (25 groups -> 50 qualifiers -> 64-bracket KO -> 3rd place & Final -> Podium)", () => {
      const teams = Array.from(
        { length: 100 },
        (_, i) => `Tim ${String(i + 1).padStart(3, "0")}`
      );
      const groups = assignBalancedGroups(teams, 4);
      expect(groups).toHaveLength(25);
      expect(groups[0]?.groupName).toBe("Grup A");
      expect(groups[24]?.groupName).toBe("Grup Y");
      expect(groups.every((g) => g.teams.length === 4)).toBe(true);

      const groupFixtures = generateCupGroupFixtures(groups);
      expect(groupFixtures).toHaveLength(25 * 6);

      const completedGroupMatches = groupFixtures.map((m) => ({
        ...m,
        homeGoals: 2,
        awayGoals: 1,
        status: "Selesai" as const,
      }));

      // 25 groups x Top 2 = 50 qualifiers -> 64-slot bracket -> 14 BYEs + 18 played = 32 matches
      const koR1 = seedCupKnockoutFromGroups(groups, completedGroupMatches);
      expect(koR1).toHaveLength(32);
      expect(koR1[0]?.roundName).toBe("64 Besar");
      expect(koR1.filter((m) => m.isBye)).toHaveLength(14);
      expect(koR1.filter((m) => !m.isBye)).toHaveLength(18);

      // Play all the way down: 32 -> 16 -> 8 -> 4 -> 2 (Semifinal) -> Final + 3rd Place
      let current = koR1.map((m) => ({
        ...m,
        homeGoals: m.isBye ? 1 : 2,
        awayGoals: 0,
        status: "Selesai" as const,
      }));
      const expectedCounts = [16, 8, 4, 2];
      for (const expected of expectedCounts) {
        const next = generateNextCupRound(current);
        expect(next).toHaveLength(expected);
        expect(next.every((m) => !m.isBye)).toBe(true);
        current = next.map((m) => ({
          ...m,
          homeGoals: 2,
          awayGoals: 1,
          status: "Selesai" as const,
        }));
      }

      const finals = generateNextCupRound(current, 6, {
        thirdPlaceMatch: true,
      });
      expect(finals).toHaveLength(2);
      expect(finals.map((m) => m.roundName)).toEqual([
        "Perebutan Juara 3",
        "Final",
      ]);

      const finishedFinals = finals.map((m) => ({
        ...m,
        homeGoals: 3,
        awayGoals: 1,
        status: "Selesai" as const,
      }));
      const podium = computeTournamentPodium("cup", teams, finishedFinals);
      expect(podium).toEqual({
        champion: finishedFinals[1]!.homeTeam,
        runnerUp: finishedFinals[1]!.awayTeam,
        thirdPlace: finishedFinals[0]!.homeTeam,
      });
    });

    it("supports RR-KO optional 3rd place match and 100-team Liga matchdays", () => {
      const finals = seedRrkoFinals(
        [
          {
            homeTeam: "A1",
            awayTeam: "B2",
            homeGoals: 2,
            awayGoals: 1,
            status: "Selesai",
          },
          {
            homeTeam: "B1",
            awayTeam: "A2",
            homeGoals: 0,
            awayGoals: 1,
            status: "Selesai",
          },
        ],
        { thirdPlaceMatch: true }
      );
      expect(finals).toHaveLength(2);
      expect(finals[0]).toMatchObject({
        roundName: "Perebutan Juara 3",
        homeTeam: "B2",
        awayTeam: "B1",
      });
      expect(finals[1]).toMatchObject({
        roundName: "Final",
        homeTeam: "A1",
        awayTeam: "A2",
      });

      const teams100 = Array.from({ length: 100 }, (_, i) => `Club ${i + 1}`);
      const liga100 = generateRoundRobinFixtures(teams100, "Liga");
      expect(liga100).toHaveLength(4950);
      expect(Math.max(...liga100.map((m) => m.matchday ?? 0))).toBe(99);
    });
  });
});
