import { and, asc, eq } from "drizzle-orm";
import type { AppDb } from "@/db/client";
import {
  tournamentMatches,
  tournamentPlayerStats,
  tournamentPlayers,
  tournamentTeams,
  tournamentVotes,
  tournaments,
} from "@/db/schema";
import {
  assignBalancedGroups,
  computeTournamentPodium,
  type MatchResultInput,
  type MatchStage,
  type TournamentFormat,
} from "@/lib/domain/tournament";
import { recordAuditLog } from "./analytics";
import { ServiceError } from "./http";
import { assertCanManageTournament } from "./tournaments-auth";

const BATCH_INSERT_SIZE = 50;

export async function insertMatchesInChunks(
  db: AppDb,
  rows: ReadonlyArray<typeof tournamentMatches.$inferInsert>
): Promise<void> {
  for (let i = 0; i < rows.length; i += BATCH_INSERT_SIZE) {
    const chunk = rows.slice(i, i + BATCH_INSERT_SIZE);
    if (chunk.length > 0) {
      await db.insert(tournamentMatches).values([...chunk]);
    }
  }
}

export async function assignTournamentGroups(
  db: AppDb,
  tournamentId: string,
  isAdmin: boolean,
  committeeCode?: string | null,
  options: { readonly shuffle?: boolean } = {}
): Promise<void> {
  const trn = await assertCanManageTournament(
    db,
    tournamentId,
    isAdmin,
    committeeCode
  );
  if (trn.format === "liga") {
    throw new ServiceError(
      400,
      "INVALID_FORMAT",
      "Mode Liga tidak menggunakan pembagian grup."
    );
  }
  const teams = await db
    .select()
    .from(tournamentTeams)
    .where(eq(tournamentTeams.tournamentId, tournamentId))
    .orderBy(asc(tournamentTeams.createdAt));

  const groups = assignBalancedGroups(
    teams.map((t) => t.name),
    trn.groupSize,
    {
      fixedGroupCount: trn.format === "rrko" ? 2 : undefined,
      shuffle: options.shuffle ?? true,
    }
  );

  const groupByName = new Map<string, string>();
  for (const g of groups) {
    for (const teamName of g.teams) {
      groupByName.set(teamName, g.groupName);
    }
  }

  await db.transaction(async (tx) => {
    for (const team of teams) {
      const assigned = groupByName.get(team.name) ?? null;
      await tx
        .update(tournamentTeams)
        .set({ groupName: assigned })
        .where(eq(tournamentTeams.id, team.id));
    }
    await recordAuditLog(tx as unknown as AppDb, {
      category: "Tournament",
      actor: isAdmin ? "Admin" : "Panitia",
      summary: `Membagi ${teams.length} tim turnamen "${trn.name}" ke ${groups.length} grup${options.shuffle ? " (acak)" : ""}.`,
    });
  });
}

export async function setTournamentTeamGroup(
  db: AppDb,
  tournamentId: string,
  teamId: string,
  groupName: string | null,
  isAdmin: boolean,
  committeeCode?: string | null
): Promise<void> {
  await assertCanManageTournament(db, tournamentId, isAdmin, committeeCode);
  const existing = await db
    .select({ id: tournamentTeams.id })
    .from(tournamentTeams)
    .where(
      and(
        eq(tournamentTeams.id, teamId),
        eq(tournamentTeams.tournamentId, tournamentId)
      )
    )
    .limit(1);
  if (!existing[0]) {
    throw new ServiceError(404, "TEAM_NOT_FOUND", "Tim tidak ditemukan.");
  }
  await db
    .update(tournamentTeams)
    .set({ groupName: groupName && groupName.trim() ? groupName.trim() : null })
    .where(eq(tournamentTeams.id, teamId));
}

export async function setTournamentTeamVerified(
  db: AppDb,
  tournamentId: string,
  teamId: string,
  verified: boolean,
  isAdmin: boolean,
  committeeCode?: string | null
): Promise<void> {
  await assertCanManageTournament(db, tournamentId, isAdmin, committeeCode);
  const existing = await db
    .select({ id: tournamentTeams.id })
    .from(tournamentTeams)
    .where(
      and(
        eq(tournamentTeams.id, teamId),
        eq(tournamentTeams.tournamentId, tournamentId)
      )
    )
    .limit(1);
  if (!existing[0]) {
    throw new ServiceError(404, "TEAM_NOT_FOUND", "Tim tidak ditemukan.");
  }
  await db
    .update(tournamentTeams)
    .set({ verified })
    .where(eq(tournamentTeams.id, teamId));
}

export async function removeTournamentTeam(
  db: AppDb,
  tournamentId: string,
  teamId: string,
  isAdmin: boolean,
  committeeCode?: string | null
): Promise<void> {
  const trn = await assertCanManageTournament(
    db,
    tournamentId,
    isAdmin,
    committeeCode
  );
  if (trn.status === "Berlangsung" || trn.status === "Selesai") {
    throw new ServiceError(
      400,
      "TOURNAMENT_LOCKED",
      "Tim tidak bisa dihapus saat turnamen sudah berlangsung atau selesai."
    );
  }
  await db
    .delete(tournamentTeams)
    .where(
      and(
        eq(tournamentTeams.id, teamId),
        eq(tournamentTeams.tournamentId, tournamentId)
      )
    );
}

export async function maybeFinalizeTournament(
  db: AppDb,
  tournamentId: string
): Promise<void> {
  const [trnRows, teams, matches] = await Promise.all([
    db
      .select()
      .from(tournaments)
      .where(eq(tournaments.id, tournamentId))
      .limit(1),
    db
      .select({ name: tournamentTeams.name })
      .from(tournamentTeams)
      .where(eq(tournamentTeams.tournamentId, tournamentId)),
    db
      .select()
      .from(tournamentMatches)
      .where(eq(tournamentMatches.tournamentId, tournamentId)),
  ]);
  const trn = trnRows[0];
  if (!trn || trn.status === "Selesai") return;

  const matchInputs: MatchResultInput[] = matches.map((m) => ({
    roundName: m.roundName,
    stage: m.stage as MatchStage,
    matchday: m.matchday,
    homeTeam: m.homeTeam,
    awayTeam: m.awayTeam,
    homeGoals: m.homeGoals,
    awayGoals: m.awayGoals,
    status: m.status === "Selesai" ? "Selesai" : "Jadwal",
    isBye: m.isBye,
    penaltiesWinner: m.penaltiesWinner,
  }));

  const podium = computeTournamentPodium(
    trn.format as TournamentFormat,
    teams.map((t) => t.name),
    matchInputs
  );
  if (!podium) return;

  await db
    .update(tournaments)
    .set({ status: "Selesai", updatedAt: new Date() })
    .where(eq(tournaments.id, tournamentId));
}

export async function deleteTournament(
  db: AppDb,
  tournamentId: string
): Promise<{ readonly id: string; readonly name: string }> {
  const existing = await db
    .select({ id: tournaments.id, name: tournaments.name })
    .from(tournaments)
    .where(eq(tournaments.id, tournamentId))
    .limit(1);

  const trn = existing[0];
  if (!trn) {
    throw new ServiceError(404, "NOT_FOUND", "Turnamen tidak ditemukan.");
  }

  await db.transaction(async (tx) => {
    await tx
      .delete(tournamentVotes)
      .where(eq(tournamentVotes.tournamentId, tournamentId));
    await tx
      .delete(tournamentPlayerStats)
      .where(eq(tournamentPlayerStats.tournamentId, tournamentId));
    await tx
      .delete(tournamentMatches)
      .where(eq(tournamentMatches.tournamentId, tournamentId));
    await tx
      .delete(tournamentPlayers)
      .where(eq(tournamentPlayers.tournamentId, tournamentId));
    await tx
      .delete(tournamentTeams)
      .where(eq(tournamentTeams.tournamentId, tournamentId));
    await tx.delete(tournaments).where(eq(tournaments.id, tournamentId));

    await recordAuditLog(tx as unknown as AppDb, {
      category: "Tournament",
      actor: "Admin",
      summary: `Admin menghapus turnamen "${trn.name}" beserta seluruh data tim dan pertandingannya.`,
    });
  });

  return trn;
}
