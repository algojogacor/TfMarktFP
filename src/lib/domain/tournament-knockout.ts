import { calculateStandings } from "./tournament-league";
import {
  BYE_TEAM,
  MIN_TOURNAMENT_TEAMS,
  assertNonNegativeGoals,
  validateTeamList,
  type CupMatchDraft,
  type MatchResultInput,
  type PodiumSummary,
  type TournamentFormat,
} from "./tournament-types";

export function nextPowerOfTwo(n: number): number {
  let size = 2;
  while (size < n) size *= 2;
  return size;
}

export function getKnockoutRoundName(bracketSize: number): string {
  if (bracketSize <= 2) return "Final";
  if (bracketSize <= 4) return "Semifinal";
  if (bracketSize <= 8) return "Perempat Final";
  return `${bracketSize} Besar`;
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

export function resolveKnockoutLoser(match: MatchResultInput): string | null {
  if (match.isBye || match.awayTeam === BYE_TEAM) return null;
  const winner = resolveKnockoutWinner(match);
  return winner === match.homeTeam ? match.awayTeam : match.homeTeam;
}

/**
 * Generates Knockout Round 1 with ALL BYEs resolved upfront to a clean power-of-2 bracket.
 * Example: 50 qualifiers -> bracket 64 -> 14 BYEs + 18 played matches -> 32 exact winners.
 */
export function generateCupRoundOne(teams: readonly string[]): CupMatchDraft[] {
  const validTeams = validateTeamList(teams, MIN_TOURNAMENT_TEAMS);
  const bracketSize = nextPowerOfTwo(validTeams.length);
  const byeCount = bracketSize - validTeams.length;
  const roundName = getKnockoutRoundName(bracketSize);
  const stage = bracketSize === 2 ? "final" : "knockout";
  const matches: CupMatchDraft[] = [];

  for (let i = 0; i < byeCount; i += 1) {
    const team = validTeams[i]!;
    matches.push({
      roundName,
      stage,
      matchday: 1,
      homeTeam: team,
      awayTeam: BYE_TEAM,
      status: "Selesai",
      isBye: true,
      winner: team,
    });
  }

  for (let i = byeCount; i < validTeams.length; i += 2) {
    const homeTeam = validTeams[i]!;
    const awayTeam = validTeams[i + 1]!;
    matches.push({
      roundName,
      stage,
      matchday: 1,
      homeTeam,
      awayTeam,
      status: "Jadwal",
      isBye: false,
      winner: null,
    });
  }

  return matches;
}

export function generateNextCupRound(
  previousRoundMatches: readonly MatchResultInput[],
  nextRoundIndex = 2,
  options: { readonly thirdPlaceMatch?: boolean } = {}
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

  // Semifinal (2 matches) -> Final (+ optional 3rd place match)
  if (previousRoundMatches.length === 2 && winners.length === 2) {
    const out: CupMatchDraft[] = [];
    if (options.thirdPlaceMatch) {
      const loser1 = resolveKnockoutLoser(previousRoundMatches[0]!);
      const loser2 = resolveKnockoutLoser(previousRoundMatches[1]!);
      if (loser1 && loser2) {
        out.push({
          roundName: "Perebutan Juara 3",
          stage: "third_place",
          matchday: nextRoundIndex,
          homeTeam: loser1,
          awayTeam: loser2,
          status: "Jadwal",
          isBye: false,
          winner: null,
        });
      }
    }
    out.push({
      roundName: "Final",
      stage: "final",
      matchday: nextRoundIndex,
      homeTeam: winners[0]!,
      awayTeam: winners[1]!,
      status: "Jadwal",
      isBye: false,
      winner: null,
    });
    return out;
  }

  const bracketSize = nextPowerOfTwo(winners.length);
  const roundName = getKnockoutRoundName(bracketSize);
  const stage = bracketSize === 2 ? "final" : "knockout";
  const matches: CupMatchDraft[] = [];

  for (let i = 0; i < winners.length; i += 2) {
    const homeTeam = winners[i]!;
    const awayTeam = winners[i + 1];
    if (!awayTeam) {
      matches.push({
        roundName,
        stage,
        matchday: nextRoundIndex,
        homeTeam,
        awayTeam: BYE_TEAM,
        status: "Selesai",
        isBye: true,
        winner: homeTeam,
      });
    } else {
      matches.push({
        roundName,
        stage,
        matchday: nextRoundIndex,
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

export function computeTournamentPodium(
  format: TournamentFormat,
  teams: readonly string[],
  matches: readonly MatchResultInput[]
): PodiumSummary | null {
  if (matches.length === 0) return null;

  if (format === "liga") {
    if (matches.some((m) => m.status !== "Selesai")) return null;
    if (teams.length < 2) return null;
    const standings = calculateStandings(teams, matches);
    const champion = standings[0]?.team;
    const runnerUp = standings[1]?.team;
    if (!champion || !runnerUp) return null;
    return {
      champion,
      runnerUp,
      thirdPlace: standings[2]?.team ?? null,
    };
  }

  const finalMatch = matches.find(
    (m) => m.stage === "final" || m.roundName === "Final"
  );
  if (!finalMatch || finalMatch.status !== "Selesai") return null;

  const thirdMatch = matches.find(
    (m) => m.stage === "third_place" || m.roundName === "Perebutan Juara 3"
  );
  if (thirdMatch && thirdMatch.status !== "Selesai") return null;

  try {
    const champion = resolveKnockoutWinner(finalMatch);
    const runnerUp = resolveKnockoutLoser(finalMatch) ?? "";
    const thirdPlace = thirdMatch ? resolveKnockoutWinner(thirdMatch) : null;
    if (!runnerUp) return null;
    return { champion, runnerUp, thirdPlace };
  } catch {
    return null;
  }
}
