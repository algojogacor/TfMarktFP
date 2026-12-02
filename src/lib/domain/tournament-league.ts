import {
  MIN_TOURNAMENT_TEAMS,
  assertNonNegativeGoals,
  validateTeamList,
  type MatchDraft,
  type MatchResultInput,
  type MatchStage,
  type PlayerStatEntry,
  type StandingRow,
  type TournamentLeaderboards,
  type VoteEntry,
} from "./tournament-types";

export interface RoundRobinOptions {
  readonly doubleLeg?: boolean;
  readonly stage?: MatchStage;
}

export function generateRoundRobinFixtures(
  teams: readonly string[],
  roundName = "Liga",
  options: RoundRobinOptions = {}
): MatchDraft[] {
  const validTeams = validateTeamList(teams, MIN_TOURNAMENT_TEAMS);
  const stage: MatchStage =
    options.stage ?? (roundName === "Liga" ? "league" : "group");
  const rotation: Array<string | null> = [...validTeams];
  if (rotation.length % 2 === 1) {
    rotation.push(null);
  }

  const totalRounds = rotation.length - 1;
  const half = rotation.length / 2;
  const firstLeg: MatchDraft[] = [];

  for (let round = 0; round < totalRounds; round++) {
    for (let i = 0; i < half; i++) {
      const home = rotation[i];
      const away = rotation[rotation.length - 1 - i];
      if (home && away) {
        firstLeg.push({
          roundName,
          stage,
          matchday: round + 1,
          homeTeam: round % 2 === 0 ? home : away,
          awayTeam: round % 2 === 0 ? away : home,
          status: "Jadwal",
        });
      }
    }
    const last = rotation.pop();
    if (last !== undefined) {
      rotation.splice(1, 0, last);
    }
  }

  if (!options.doubleLeg) {
    return firstLeg;
  }

  const secondLeg: MatchDraft[] = firstLeg.map((m) => ({
    roundName,
    stage,
    matchday: (m.matchday ?? 1) + totalRounds,
    homeTeam: m.awayTeam,
    awayTeam: m.homeTeam,
    status: "Jadwal",
  }));

  return [...firstLeg, ...secondLeg];
}

interface RawStanding {
  team: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  points: number;
}

function accumulateRawTable(
  teams: readonly string[],
  matches: readonly MatchResultInput[]
): Map<string, RawStanding> {
  const table = new Map<string, RawStanding>(
    teams.map((team) => [
      team,
      {
        team,
        played: 0,
        won: 0,
        drawn: 0,
        lost: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        points: 0,
      },
    ])
  );

  for (const match of matches) {
    if (match.status !== "Selesai") continue;
    const homeRow = table.get(match.homeTeam);
    const awayRow = table.get(match.awayTeam);
    if (!homeRow || !awayRow) continue;

    const homeGoals = assertNonNegativeGoals(match.homeGoals, "homeGoals");
    const awayGoals = assertNonNegativeGoals(match.awayGoals, "awayGoals");

    homeRow.played += 1;
    awayRow.played += 1;
    homeRow.goalsFor += homeGoals;
    homeRow.goalsAgainst += awayGoals;
    awayRow.goalsFor += awayGoals;
    awayRow.goalsAgainst += homeGoals;

    if (homeGoals > awayGoals) {
      homeRow.won += 1;
      homeRow.points += 3;
      awayRow.lost += 1;
    } else if (awayGoals > homeGoals) {
      awayRow.won += 1;
      awayRow.points += 3;
      homeRow.lost += 1;
    } else {
      homeRow.drawn += 1;
      awayRow.drawn += 1;
      homeRow.points += 1;
      awayRow.points += 1;
    }
  }

  return table;
}

function toStandingRow(row: RawStanding): StandingRow {
  return {
    ...row,
    goalDiff: row.goalsFor - row.goalsAgainst,
    avgGoals:
      row.played === 0 ? 0 : Math.round((row.goalsFor / row.played) * 10) / 10,
  };
}

export function calculateStandings(
  teams: readonly string[],
  matches: readonly MatchResultInput[]
): StandingRow[] {
  const validTeams = validateTeamList(teams, MIN_TOURNAMENT_TEAMS);
  const table = accumulateRawTable(validTeams, matches);
  const rows = Array.from(table.values()).map(toStandingRow);

  // Group teams tied on (points, goalDiff, goalsFor) to apply Head-to-Head tie-breaker.
  const primaryCompare = (a: StandingRow, b: StandingRow) =>
    b.points - a.points || b.goalDiff - a.goalDiff || b.goalsFor - a.goalsFor;

  rows.sort(primaryCompare);

  const resolved: StandingRow[] = [];
  let idx = 0;
  while (idx < rows.length) {
    const start = idx;
    const anchor = rows[start]!;
    while (idx < rows.length && primaryCompare(anchor, rows[idx]!) === 0) {
      idx += 1;
    }
    const bucket = rows.slice(start, idx);
    if (bucket.length === 1) {
      resolved.push(bucket[0]!);
      continue;
    }
    const tiedNames = bucket.map((r) => r.team);
    const tiedSet = new Set(tiedNames);
    const h2hMatches = matches.filter(
      (m) =>
        m.status === "Selesai" &&
        tiedSet.has(m.homeTeam) &&
        tiedSet.has(m.awayTeam)
    );
    const h2hTable = accumulateRawTable(tiedNames, h2hMatches);
    bucket.sort((a, b) => {
      const ha = h2hTable.get(a.team)!;
      const hb = h2hTable.get(b.team)!;
      const h2hDiff =
        hb.points - ha.points ||
        hb.goalsFor - hb.goalsAgainst - (ha.goalsFor - ha.goalsAgainst) ||
        hb.goalsFor - ha.goalsFor;
      if (h2hDiff !== 0) return h2hDiff;
      return a.team.localeCompare(b.team);
    });
    resolved.push(...bucket);
  }

  return resolved;
}

export function computeLeaderboards(
  stats: readonly PlayerStatEntry[],
  votes: readonly VoteEntry[]
): TournamentLeaderboards {
  const aggregated = new Map<
    string,
    {
      playerNick: string;
      teamName: string;
      goals: number;
      assists: number;
      saves: number;
    }
  >();

  for (const entry of stats) {
    const goals = assertNonNegativeGoals(entry.goals, "goals");
    const assists = assertNonNegativeGoals(entry.assists, "assists");
    const saves = assertNonNegativeGoals(entry.saves, "saves");
    const key = `${entry.playerNick.trim().toLowerCase()}::${entry.teamName.trim().toLowerCase()}`;
    const existing = aggregated.get(key);
    if (existing) {
      existing.goals += goals;
      existing.assists += assists;
      existing.saves += saves;
    } else {
      aggregated.set(key, {
        playerNick: entry.playerNick.trim(),
        teamName: entry.teamName.trim(),
        goals,
        assists,
        saves,
      });
    }
  }

  const rows: PlayerStatEntry[] = Array.from(aggregated.values());
  const byNick = (
    a: { readonly playerNick: string },
    b: { readonly playerNick: string }
  ) => a.playerNick.localeCompare(b.playerNick);

  return {
    topScorers: [...rows].sort(
      (a, b) => b.goals - a.goals || b.assists - a.assists || byNick(a, b)
    ),
    topAssists: [...rows].sort(
      (a, b) => b.assists - a.assists || b.goals - a.goals || byNick(a, b)
    ),
    bestGoalkeepers: [...rows].sort(
      (a, b) => b.saves - a.saves || byNick(a, b)
    ),
    bestPlayerVotes: [...votes].sort(
      (a, b) => b.votes - a.votes || byNick(a, b)
    ),
  };
}
