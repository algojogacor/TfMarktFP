import { randomUUID } from "node:crypto";
import { asc, desc, eq } from "drizzle-orm";
import type { AppDb } from "@/db/client";
import {
  appSettings,
  mediaPosts,
  tournamentMatches,
  tournamentPlayerStats,
  tournamentPlayers,
  tournamentTeams,
  tournamentVotes,
  tournaments,
} from "@/db/schema";
import { hashSecret, verifySecret } from "@/lib/auth/crypto";
import {
  calculateStandings,
  computeLeaderboards,
  type MatchResultInput,
  type StandingRow,
  type TournamentFormat,
  type TournamentLeaderboards,
} from "@/lib/domain/tournament";
import type { z } from "zod";
import type { tournamentCreateSchema } from "@/lib/validators/tournament";
import { recordAuditLog } from "./analytics";
import { ServiceError } from "./http";
import { slugify } from "./players";

const MASTER_CODE_SETTING_KEY = "master_committee_code_hash";

export interface TournamentSummaryDto {
  readonly id: string;
  readonly name: string;
  readonly format: TournamentFormat;
  readonly status: string;
  readonly maxTeams: number;
  readonly teamCount: number;
  readonly description: string | null;
  readonly createdAt: number;
}

export interface TournamentDetailDto extends TournamentSummaryDto {
  readonly teams: ReadonlyArray<{
    readonly id: string;
    readonly name: string;
    readonly managerName: string | null;
    readonly logoUrl: string | null;
    readonly groupName: string | null;
    readonly players: ReadonlyArray<{
      readonly id: string;
      readonly nick: string;
      readonly position: string;
    }>;
  }>;
  readonly matches: ReadonlyArray<{
    readonly id: string;
    readonly roundOrder: number;
    readonly roundName: string;
    readonly homeTeam: string;
    readonly awayTeam: string;
    readonly homeGoals: number;
    readonly awayGoals: number;
    readonly penaltiesWinner: string | null;
    readonly isBye: boolean;
    readonly status: "Jadwal" | "Selesai";
  }>;
  readonly standings: readonly StandingRow[];
  readonly groupAStandings: readonly StandingRow[];
  readonly groupBStandings: readonly StandingRow[];
  readonly leaderboards: TournamentLeaderboards;
}

export async function setMasterCommitteeCode(
  db: AppDb,
  plainCode: string
): Promise<void> {
  if (plainCode.trim().length < 4) {
    throw new ServiceError(
      400,
      "INVALID_CODE",
      "Kode Panitia Master minimal 4 karakter."
    );
  }
  const now = new Date();
  const payload = JSON.stringify({ hash: hashSecret(plainCode.trim()) });
  await db
    .insert(appSettings)
    .values({
      key: MASTER_CODE_SETTING_KEY,
      valueJson: payload,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: appSettings.key,
      set: { valueJson: payload, updatedAt: now },
    });
  await recordAuditLog(db, {
    category: "Admin",
    actor: "Admin",
    summary: "Admin memperbarui Kode Panitia Master turnamen.",
  });
}

export async function verifyMasterCommitteeCode(
  db: AppDb,
  plainCode: string | null | undefined
): Promise<boolean> {
  if (!plainCode) return false;
  const rows = await db
    .select()
    .from(appSettings)
    .where(eq(appSettings.key, MASTER_CODE_SETTING_KEY))
    .limit(1);
  if (!rows[0]) return false;
  try {
    const parsed = JSON.parse(rows[0].valueJson) as { hash?: string };
    return Boolean(parsed.hash && verifySecret(plainCode.trim(), parsed.hash));
  } catch {
    return false;
  }
}

export async function assertCanManageTournament(
  db: AppDb,
  tournamentId: string,
  isAdmin: boolean,
  committeeCode: string | null | undefined
) {
  const rows = await db
    .select()
    .from(tournaments)
    .where(eq(tournaments.id, tournamentId))
    .limit(1);
  const trn = rows[0];
  if (!trn) {
    throw new ServiceError(404, "NOT_FOUND", "Turnamen tidak ditemukan.");
  }
  if (isAdmin) return trn;
  if (
    committeeCode &&
    verifySecret(committeeCode.trim(), trn.committeeCodeHash)
  ) {
    return trn;
  }
  throw new ServiceError(
    403,
    "FORBIDDEN",
    "Diperlukan sesi Admin atau Kode Panitia turnamen yang valid."
  );
}

export async function listTournaments(
  db: AppDb
): Promise<TournamentSummaryDto[]> {
  const [trnRows, teamRows] = await Promise.all([
    db.select().from(tournaments).orderBy(desc(tournaments.createdAt)),
    db
      .select({ tournamentId: tournamentTeams.tournamentId })
      .from(tournamentTeams),
  ]);

  const counts = new Map<string, number>();
  for (const t of teamRows) {
    counts.set(t.tournamentId, (counts.get(t.tournamentId) ?? 0) + 1);
  }

  return trnRows.map((t) => ({
    id: t.id,
    name: t.name,
    format: t.format as TournamentFormat,
    status: t.status,
    maxTeams: t.maxTeams,
    teamCount: counts.get(t.id) ?? 0,
    description: t.description,
    createdAt: t.createdAt.getTime(),
  }));
}

export async function createTournament(
  db: AppDb,
  input: z.infer<typeof tournamentCreateSchema>,
  isAdmin: boolean
): Promise<TournamentSummaryDto> {
  if (!isAdmin) {
    const ok = await verifyMasterCommitteeCode(db, input.masterCode);
    if (!ok) {
      throw new ServiceError(
        403,
        "FORBIDDEN",
        "Hanya Admin atau pemegang Kode Panitia Master yang dapat membuat turnamen."
      );
    }
  }

  const id = randomUUID();
  const now = new Date();
  await db.transaction(async (tx) => {
    await tx.insert(tournaments).values({
      id,
      name: input.name,
      format: input.format,
      status: "Pendaftaran",
      maxTeams: input.maxTeams,
      description: input.description,
      committeeCodeHash: hashSecret(input.committeeCode),
      createdAt: now,
      updatedAt: now,
    });

    await tx.insert(mediaPosts).values({
      id: randomUUID(),
      slug: slugify(`turnamen-${input.name}`),
      title: `TURNAMEN BARU: ${input.name} (${input.format.toUpperCase()})`,
      category: "TURNAMEN",
      characterKey: null,
      description: `Pendaftaran turnamen ${input.name} resmi dibuka untuk maksimal ${input.maxTeams} tim dengan format ${input.format.toUpperCase()}.`,
      isAuto: true,
      assetsJson: "[]",
      views: 0,
      createdAt: now,
    });

    await recordAuditLog(tx as unknown as AppDb, {
      category: "Tournament",
      actor: isAdmin ? "Admin" : "Panitia Master",
      summary: `Membuat turnamen "${input.name}" (${input.format}, maks ${input.maxTeams} tim).`,
    });
  });

  return {
    id,
    name: input.name,
    format: input.format,
    status: "Pendaftaran",
    maxTeams: input.maxTeams,
    teamCount: 0,
    description: input.description,
    createdAt: now.getTime(),
  };
}

export async function getTournamentDetail(
  db: AppDb,
  id: string
): Promise<TournamentDetailDto | null> {
  const trnRows = await db
    .select()
    .from(tournaments)
    .where(eq(tournaments.id, id))
    .limit(1);
  const trn = trnRows[0];
  if (!trn) return null;

  const [teams, players, matches, stats, votes] = await Promise.all([
    db
      .select()
      .from(tournamentTeams)
      .where(eq(tournamentTeams.tournamentId, id))
      .orderBy(asc(tournamentTeams.createdAt)),
    db
      .select()
      .from(tournamentPlayers)
      .where(eq(tournamentPlayers.tournamentId, id))
      .orderBy(asc(tournamentPlayers.createdAt)),
    db
      .select()
      .from(tournamentMatches)
      .where(eq(tournamentMatches.tournamentId, id))
      .orderBy(
        asc(tournamentMatches.roundOrder),
        asc(tournamentMatches.createdAt)
      ),
    db
      .select()
      .from(tournamentPlayerStats)
      .where(eq(tournamentPlayerStats.tournamentId, id)),
    db
      .select()
      .from(tournamentVotes)
      .where(eq(tournamentVotes.tournamentId, id)),
  ]);

  const playersByTeam = new Map<
    string,
    Array<{ id: string; nick: string; position: string }>
  >();
  for (const p of players) {
    const arr = playersByTeam.get(p.teamId) ?? [];
    arr.push({ id: p.id, nick: p.nick, position: p.position });
    playersByTeam.set(p.teamId, arr);
  }

  const matchInputs: MatchResultInput[] = matches.map((m) => ({
    roundName: m.roundName,
    homeTeam: m.homeTeam,
    awayTeam: m.awayTeam,
    homeGoals: m.homeGoals,
    awayGoals: m.awayGoals,
    status: m.status === "Selesai" ? "Selesai" : "Jadwal",
    isBye: m.isBye,
    penaltiesWinner: m.penaltiesWinner,
  }));

  const teamNames = teams.map((t) => t.name);
  const standings =
    teamNames.length >= 2 ? calculateStandings(teamNames, matchInputs) : [];
  const groupATeams = teams
    .filter((t) => t.groupName === "Grup A")
    .map((t) => t.name);
  const groupBTeams = teams
    .filter((t) => t.groupName === "Grup B")
    .map((t) => t.name);

  const groupAStandings =
    groupATeams.length >= 2
      ? calculateStandings(
          groupATeams,
          matchInputs.filter((m) => m.roundName === "Grup A")
        )
      : [];
  const groupBStandings =
    groupBTeams.length >= 2
      ? calculateStandings(
          groupBTeams,
          matchInputs.filter((m) => m.roundName === "Grup B")
        )
      : [];

  const voteMap = new Map<
    string,
    { playerNick: string; teamName: string; votes: number }
  >();
  for (const v of votes) {
    const key = `${v.playerNick.toLowerCase()}::${v.teamName.toLowerCase()}`;
    const existing = voteMap.get(key);
    if (existing) {
      existing.votes += 1;
    } else {
      voteMap.set(key, {
        playerNick: v.playerNick,
        teamName: v.teamName,
        votes: 1,
      });
    }
  }

  const leaderboards = computeLeaderboards(
    stats.map((s) => ({
      playerNick: s.playerNick,
      teamName: s.teamName,
      goals: s.goals,
      assists: s.assists,
      saves: s.saves,
    })),
    Array.from(voteMap.values())
  );

  return {
    id: trn.id,
    name: trn.name,
    format: trn.format as TournamentFormat,
    status: trn.status,
    maxTeams: trn.maxTeams,
    teamCount: teams.length,
    description: trn.description,
    createdAt: trn.createdAt.getTime(),
    teams: teams.map((t) => ({
      id: t.id,
      name: t.name,
      managerName: t.managerName,
      logoUrl: t.logoUrl,
      groupName: t.groupName,
      players: playersByTeam.get(t.id) ?? [],
    })),
    matches: matches.map((m) => ({
      id: m.id,
      roundOrder: m.roundOrder,
      roundName: m.roundName,
      homeTeam: m.homeTeam,
      awayTeam: m.awayTeam,
      homeGoals: m.homeGoals,
      awayGoals: m.awayGoals,
      penaltiesWinner: m.penaltiesWinner,
      isBye: m.isBye,
      status: m.status === "Selesai" ? "Selesai" : "Jadwal",
    })),
    standings,
    groupAStandings,
    groupBStandings,
    leaderboards,
  };
}
