import {
  calculateStandings,
  generateRoundRobinFixtures,
} from "./tournament-league";
import {
  BYE_TEAM,
  MIN_TOURNAMENT_TEAMS,
  assertNonNegativeGoals,
  validateTeamList,
  type CupMatchDraft,
  type MatchDraft,
  type MatchResultInput,
} from "./tournament-types";

function getCupRoundName(teamCount: number, fallbackIndex: number): string {
  if (teamCount <= 2) return "Final";
  if (teamCount <= 4) return "Semifinal";
  if (teamCount <= 8) return "Perempat Final";
  return `Babak ${fallbackIndex}`;
}

export function resolveKnockoutWinner(match: MatchResultInput): string {
  if (match.status !== "Selesai") {
    throw new RangeError(
      `Laga ${match.homeTeam} vs ${match.awayTeam} belum selesai.`
    );
  }
  if (match.isBye || match.awayTeam === BYE_TEAM) {
    return match.homeTeam;
  }
  const home = assertNonNegativeGoals(match.homeGoals, "homeGoals");
  const away = assertNonNegativeGoals(match.awayGoals, "awayGoals");

  if (home > away) return match.homeTeam;
  if (away > home) return match.awayTeam;

  if (
    match.penaltiesWinner &&
    (match.penaltiesWinner === match.homeTeam ||
      match.penaltiesWinner === match.awayTeam)
  ) {
    return match.penaltiesWinner;
  }
  throw new RangeError(
    `Laga knockout ${match.homeTeam} vs ${match.awayTeam} seri tanpa pemenang adu penalti.`
  );
}

function pairKnockoutRound(
  teams: readonly string[],
  roundIndex: number
): CupMatchDraft[] {
  const roundName = getCupRoundName(teams.length, roundIndex);
  const matches: CupMatchDraft[] = [];

  for (let i = 0; i < teams.length; i += 2) {
    const homeTeam = teams[i];
    const awayTeam = teams[i + 1];
    if (!homeTeam) continue;

    if (!awayTeam) {
      matches.push({
        roundName,
        homeTeam,
        awayTeam: BYE_TEAM,
        status: "Selesai",
        isBye: true,
        winner: homeTeam,
      });
    } else {
      matches.push({
        roundName,
        homeTeam,
        awayTeam,
        status: "Jadwal",
        isBye: false,
        winner: null,
      });
    }
  }
  return matches;
}

export function generateCupRoundOne(teams: readonly string[]): CupMatchDraft[] {
  const validTeams = validateTeamList(teams, MIN_TOURNAMENT_TEAMS);
  return pairKnockoutRound(validTeams, 1);
}

export function generateNextCupRound(
  previousRoundMatches: readonly MatchResultInput[],
  nextRoundIndex = 2
): CupMatchDraft[] {
  if (previousRoundMatches.length === 0) {
    throw new RangeError("Tidak ada laga babak sebelumnya untuk dilanjutkan.");
  }
  const winners = previousRoundMatches.map((match) =>
    resolveKnockoutWinner(match)
  );
  if (winners.length < 2) {
    throw new RangeError(
      "Turnamen sudah mencapai juara akhir; tidak ada babak berikutnya."
    );
  }
  return pairKnockoutRound(winners, nextRoundIndex);
}

export function generateRrkoGroupFixtures(teams: readonly string[]): {
  readonly groupA: string[];
  readonly groupB: string[];
  readonly matches: MatchDraft[];
} {
  const validTeams = validateTeamList(teams, 4);
  const splitIndex = Math.ceil(validTeams.length / 2);
  const groupA = validTeams.slice(0, splitIndex);
  const groupB = validTeams.slice(splitIndex);

  return {
    groupA,
    groupB,
    matches: [
      ...generateRoundRobinFixtures(groupA, "Grup A"),
      ...generateRoundRobinFixtures(groupB, "Grup B"),
    ],
  };
}

export function seedRrkoSemifinals(
  groupATeams: readonly string[],
  groupBTeams: readonly string[],
  groupMatches: readonly MatchResultInput[]
): CupMatchDraft[] {
  const groupAMatches = groupMatches.filter((m) => m.roundName === "Grup A");
  const groupBMatches = groupMatches.filter((m) => m.roundName === "Grup B");
  const expectedA = (groupATeams.length * (groupATeams.length - 1)) / 2;
  const expectedB = (groupBTeams.length * (groupBTeams.length - 1)) / 2;

  if (groupAMatches.length < expectedA || groupBMatches.length < expectedB) {
    throw new RangeError(
      "Seluruh laga Grup A dan Grup B harus lengkap sebelum membuat Semifinal."
    );
  }
  if (
    groupAMatches.some((m) => m.status !== "Selesai") ||
    groupBMatches.some((m) => m.status !== "Selesai")
  ) {
    throw new RangeError(
      "Selesaikan seluruh laga Grup A dan Grup B sebelum membuat Semifinal."
    );
  }

  const standingsA = calculateStandings(groupATeams, groupAMatches);
  const standingsB = calculateStandings(groupBTeams, groupBMatches);
  const a1 = standingsA[0]?.team;
  const a2 = standingsA[1]?.team;
  const b1 = standingsB[0]?.team;
  const b2 = standingsB[1]?.team;

  if (!a1 || !a2 || !b1 || !b2) {
    throw new RangeError(
      "Masing-masing grup minimal harus memiliki 2 tim untuk Semifinal."
    );
  }

  return [
    {
      roundName: "Semifinal",
      homeTeam: a1,
      awayTeam: b2,
      status: "Jadwal",
      isBye: false,
      winner: null,
    },
    {
      roundName: "Semifinal",
      homeTeam: b1,
      awayTeam: a2,
      status: "Jadwal",
      isBye: false,
      winner: null,
    },
  ];
}

export function seedRrkoFinal(
  semifinalMatches: readonly MatchResultInput[]
): CupMatchDraft {
  if (semifinalMatches.length !== 2) {
    throw new RangeError(
      "RR-KO membutuhkan tepat 2 laga Semifinal untuk menentukan Final."
    );
  }
  const [sf1, sf2] = semifinalMatches;
  if (!sf1 || !sf2) {
    throw new RangeError("Laga Semifinal tidak lengkap.");
  }

  return {
    roundName: "Final",
    homeTeam: resolveKnockoutWinner(sf1),
    awayTeam: resolveKnockoutWinner(sf2),
    status: "Jadwal",
    isBye: false,
    winner: null,
  };
}
