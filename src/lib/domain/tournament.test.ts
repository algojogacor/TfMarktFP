import { describe, expect, it } from "vitest";
import {
  calculateStandings,
  computeLeaderboards,
  generateCupRoundOne,
  generateNextCupRound,
  generateRoundRobinFixtures,
  generateRrkoGroupFixtures,
  seedRrkoFinal,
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

      expect(round1).toHaveLength(3);
      expect(round1[2]).toMatchObject({
        homeTeam: "Tim 5",
        awayTeam: "BYE",
        status: "Selesai",
        isBye: true,
        winner: "Tim 5",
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
      expect(semifinals).toEqual([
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
});
