export const TOURNAMENT_FORMATS = ["liga", "cup", "rrko"] as const;
export type TournamentFormat = (typeof TOURNAMENT_FORMATS)[number];

export const TOURNAMENT_STATUSES = [
  "Persiapan",
  "Pendaftaran",
  "Berlangsung",
  "Selesai",
] as const;
export type TournamentStatus = (typeof TOURNAMENT_STATUSES)[number];

export type MatchStatus = "Jadwal" | "Selesai";
export type MatchStage =
  "league" | "group" | "knockout" | "third_place" | "final";

export const MIN_TOURNAMENT_TEAMS = 2;
export const MAX_TOURNAMENT_TEAMS = 100;
export const MIN_GROUP_SIZE = 3;
export const MAX_GROUP_SIZE = 8;
export const BYE_TEAM = "BYE";

export interface MatchDraft {
  readonly roundName: string;
  readonly homeTeam: string;
  readonly awayTeam: string;
  readonly status: MatchStatus;
  readonly stage?: MatchStage;
  readonly matchday?: number;
}

export interface CupMatchDraft extends MatchDraft {
  readonly isBye: boolean;
  readonly winner: string | null;
}

export interface GroupAssignment {
  readonly groupName: string;
  readonly teams: readonly string[];
}

export interface MatchResultInput {
  readonly roundName?: string;
  readonly stage?: MatchStage;
  readonly matchday?: number;
  readonly homeTeam: string;
  readonly awayTeam: string;
  readonly homeGoals: number;
  readonly awayGoals: number;
  readonly status: MatchStatus;
  readonly isBye?: boolean;
  readonly penaltiesWinner?: string | null;
}

export interface StandingRow {
  readonly team: string;
  readonly played: number;
  readonly won: number;
  readonly drawn: number;
  readonly lost: number;
  readonly goalsFor: number;
  readonly goalsAgainst: number;
  readonly goalDiff: number;
  readonly points: number;
  readonly avgGoals: number;
}

export interface PodiumSummary {
  readonly champion: string;
  readonly runnerUp: string;
  readonly thirdPlace: string | null;
}

export interface PlayerStatEntry {
  readonly playerNick: string;
  readonly teamName: string;
  readonly goals: number;
  readonly assists: number;
  readonly saves: number;
}

export interface VoteEntry {
  readonly playerNick: string;
  readonly teamName: string;
  readonly votes: number;
}

export interface TournamentLeaderboards {
  readonly topScorers: readonly PlayerStatEntry[];
  readonly topAssists: readonly PlayerStatEntry[];
  readonly bestGoalkeepers: readonly PlayerStatEntry[];
  readonly bestPlayerVotes: readonly VoteEntry[];
}

export function validateTeamList(
  teams: readonly string[],
  minTeams: number
): string[] {
  if (teams.length < minTeams || teams.length > MAX_TOURNAMENT_TEAMS) {
    throw new RangeError(
      `Jumlah tim harus antara ${minTeams} dan ${MAX_TOURNAMENT_TEAMS} (diterima: ${teams.length}).`
    );
  }
  const seen = new Set<string>();
  const cleaned: string[] = [];
  for (const raw of teams) {
    const trimmed = raw.trim();
    if (!trimmed) {
      throw new RangeError("Nama tim tidak boleh kosong.");
    }
    const key = trimmed.toLowerCase();
    if (seen.has(key)) {
      throw new RangeError(`Nama tim duplikat terdeteksi: "${trimmed}".`);
    }
    seen.add(key);
    cleaned.push(trimmed);
  }
  return cleaned;
}

export function assertNonNegativeGoals(goals: number, label: string): number {
  if (!Number.isInteger(goals) || goals < 0) {
    throw new RangeError(
      `Skor ${label} harus bilangan bulat >= 0 (diterima: ${String(goals)}).`
    );
  }
  return goals;
}
