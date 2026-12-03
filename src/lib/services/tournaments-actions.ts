import { createHash, randomUUID } from "node:crypto";
import { and, asc, eq } from "drizzle-orm";
import type { z } from "zod";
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
  generateCupGroupFixtures,
  generateRoundRobinFixtures,
  generateRrkoGroupFixtures,
  type GroupAssignment,
} from "@/lib/domain/tournament";
import type {
  tournamentMatchScoreSchema,
  tournamentPlayerRegisterSchema,
  tournamentStatSchema,
  tournamentTeamRegisterSchema,
  tournamentVoteSchema,
} from "@/lib/validators/tournament";
import { recordAuditLog } from "./analytics";
import { ServiceError } from "./http";
import { assertCanManageTournament } from "./tournaments-auth";
import {
  insertMatchesInChunks,
  maybeFinalizeTournament,
} from "./tournaments-manage";

export { advanceTournamentStage } from "./tournaments-advance";
export {
  assignTournamentGroups,
  deleteTournament,
  removeTournamentTeam,
  setTournamentTeamGroup,
  setTournamentTeamVerified,
} from "./tournaments-manage";

export async function registerTournamentTeam(
  db: AppDb,
  tournamentId: string,
  input: z.infer<typeof tournamentTeamRegisterSchema>,
  options: { readonly isVerifiedByPanitia?: boolean } = {}
) {
  const trnRows = await db
    .select()
    .from(tournaments)
    .where(eq(tournaments.id, tournamentId))
    .limit(1);
  const trn = trnRows[0];
  if (!trn) {
    throw new ServiceError(404, "NOT_FOUND", "Turnamen tidak ditemukan.");
  }
  if (trn.status !== "Persiapan" && trn.status !== "Pendaftaran") {
    throw new ServiceError(
      400,
      "REGISTRATION_CLOSED",
      "Pendaftaran tim sudah ditutup karena turnamen sedang berlangsung/selesai."
    );
  }

  const existingTeams = await db
    .select()
    .from(tournamentTeams)
    .where(eq(tournamentTeams.tournamentId, tournamentId));
  if (existingTeams.length >= trn.maxTeams) {
    throw new ServiceError(
      400,
      "MAX_TEAMS_REACHED",
      `Slot maksimal ${trn.maxTeams} tim sudah penuh.`
    );
  }

  const nameLower = input.name.trim().toLowerCase();
  if (existingTeams.some((t) => t.nameLower === nameLower)) {
    throw new ServiceError(
      409,
      "DUPLICATE_TEAM",
      `Tim "${input.name}" sudah terdaftar di turnamen ini.`
    );
  }

  const id = randomUUID();
  const now = new Date();
  await db.transaction(async (tx) => {
    await tx.insert(tournamentTeams).values({
      id,
      tournamentId,
      name: input.name,
      nameLower,
      managerName: input.managerName ?? null,
      contact: input.contact ?? null,
      logoUrl: input.logoUrl ?? null,
      verified: options.isVerifiedByPanitia ?? false,
      createdAt: now,
    });

    if (input.roster && input.roster.length > 0) {
      await tx.insert(tournamentPlayers).values(
        input.roster.map((p) => ({
          id: randomUUID(),
          tournamentId,
          teamId: id,
          nick: p.nick.trim(),
          position: p.position,
          photoUrl: null,
          createdAt: now,
        }))
      );
    }
  });

  return { id, name: input.name };
}

export async function registerTournamentPlayer(
  db: AppDb,
  tournamentId: string,
  input: z.infer<typeof tournamentPlayerRegisterSchema>,
  options: { readonly isManager?: boolean } = {}
) {
  const trnRows = await db
    .select({ id: tournaments.id, status: tournaments.status })
    .from(tournaments)
    .where(eq(tournaments.id, tournamentId))
    .limit(1);
  const trn = trnRows[0];
  if (!trn) {
    throw new ServiceError(404, "NOT_FOUND", "Turnamen tidak ditemukan.");
  }
  if (trn.status === "Selesai") {
    throw new ServiceError(
      400,
      "TOURNAMENT_FINISHED",
      "Turnamen sudah selesai. Roster pemain tidak dapat ditambahkan lagi."
    );
  }
  const registrationOpen =
    trn.status === "Persiapan" || trn.status === "Pendaftaran";
  if (!registrationOpen && !options.isManager) {
    throw new ServiceError(
      403,
      "REGISTRATION_CLOSED",
      "Penambahan pemain publik ditutup saat turnamen sedang berlangsung. Hubungi panitia."
    );
  }

  const teamRows = await db
    .select()
    .from(tournamentTeams)
    .where(
      and(
        eq(tournamentTeams.id, input.teamId),
        eq(tournamentTeams.tournamentId, tournamentId)
      )
    )
    .limit(1);
  if (!teamRows[0]) {
    throw new ServiceError(404, "TEAM_NOT_FOUND", "Tim tidak ditemukan.");
  }

  const id = randomUUID();
  await db.insert(tournamentPlayers).values({
    id,
    tournamentId,
    teamId: input.teamId,
    nick: input.nick.trim(),
    position: input.position,
    photoUrl: input.photoUrl ?? null,
    createdAt: new Date(),
  });
  return { id, nick: input.nick.trim() };
}

function buildExistingGroups(
  teams: ReadonlyArray<{
    readonly name: string;
    readonly groupName: string | null;
  }>,
  requireExactTwo: boolean
): GroupAssignment[] | null {
  if (teams.some((t) => !t.groupName)) return null;
  const map = new Map<string, string[]>();
  for (const t of teams) {
    const g = t.groupName!;
    const arr = map.get(g) ?? [];
    arr.push(t.name);
    map.set(g, arr);
  }
  const groups = Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([groupName, list]) => ({ groupName, teams: list }));

  if (requireExactTwo) {
    const names = groups.map((g) => g.groupName);
    if (
      groups.length !== 2 ||
      !names.includes("Grup A") ||
      !names.includes("Grup B")
    ) {
      return null;
    }
  } else if (groups.length < 2) {
    return null;
  }

  if (groups.some((g) => g.teams.length < 2)) return null;
  return groups;
}

export async function generateTournamentSchedule(
  db: AppDb,
  tournamentId: string,
  isAdmin: boolean,
  committeeCode?: string | null,
  options: { readonly shuffle?: boolean } = {}
) {
  const trn = await assertCanManageTournament(
    db,
    tournamentId,
    isAdmin,
    committeeCode
  );
  const teams = await db
    .select()
    .from(tournamentTeams)
    .where(eq(tournamentTeams.tournamentId, tournamentId))
    .orderBy(asc(tournamentTeams.createdAt));

  const teamNames = teams.map((t) => t.name);
  const now = new Date();

  await db.transaction(async (tx) => {
    const txDb = tx as unknown as AppDb;
    await tx
      .delete(tournamentMatches)
      .where(eq(tournamentMatches.tournamentId, tournamentId));

    const matchRows: Array<typeof tournamentMatches.$inferInsert> = [];

    if (trn.format === "liga") {
      const fixtures = generateRoundRobinFixtures(teamNames, "Liga", {
        doubleLeg: trn.doubleLeg,
        stage: "league",
      });
      for (const m of fixtures) {
        matchRows.push({
          id: randomUUID(),
          tournamentId,
          roundOrder: 1,
          roundName: m.roundName,
          stage: m.stage ?? "league",
          matchday: m.matchday ?? 1,
          homeTeam: m.homeTeam,
          awayTeam: m.awayTeam,
          status: m.status,
          isBye: false,
          createdAt: now,
        });
      }
    } else if (trn.format === "cup") {
      const manual = !options.shuffle
        ? buildExistingGroups(teams, false)
        : null;
      const groups =
        manual ??
        assignBalancedGroups(teamNames, trn.groupSize, {
          shuffle: options.shuffle ?? false,
        });

      const groupByTeam = new Map<string, string>();
      for (const g of groups) {
        for (const name of g.teams) groupByTeam.set(name, g.groupName);
      }
      for (const team of teams) {
        await tx
          .update(tournamentTeams)
          .set({ groupName: groupByTeam.get(team.name) ?? null })
          .where(eq(tournamentTeams.id, team.id));
      }

      const fixtures = generateCupGroupFixtures(groups, {
        doubleLeg: trn.doubleLeg,
      });
      for (const m of fixtures) {
        matchRows.push({
          id: randomUUID(),
          tournamentId,
          roundOrder: 1,
          roundName: m.roundName,
          stage: "group",
          matchday: m.matchday ?? 1,
          homeTeam: m.homeTeam,
          awayTeam: m.awayTeam,
          status: m.status,
          isBye: false,
          createdAt: now,
        });
      }
    } else {
      const manual = !options.shuffle ? buildExistingGroups(teams, true) : null;
      let groupA: string[];
      let groupB: string[];
      let fixtures;
      if (manual) {
        groupA = [
          ...(manual.find((g) => g.groupName === "Grup A")?.teams ?? []),
        ];
        groupB = [
          ...(manual.find((g) => g.groupName === "Grup B")?.teams ?? []),
        ];
        fixtures = [
          ...generateRoundRobinFixtures(groupA, "Grup A", {
            doubleLeg: trn.doubleLeg,
            stage: "group",
          }),
          ...generateRoundRobinFixtures(groupB, "Grup B", {
            doubleLeg: trn.doubleLeg,
            stage: "group",
          }),
        ];
      } else {
        const rrko = generateRrkoGroupFixtures(teamNames, {
          doubleLeg: trn.doubleLeg,
          shuffle: options.shuffle ?? false,
        });
        groupA = rrko.groupA;
        groupB = rrko.groupB;
        fixtures = rrko.matches;
      }

      for (const team of teams) {
        const grp = groupA.includes(team.name) ? "Grup A" : "Grup B";
        await tx
          .update(tournamentTeams)
          .set({ groupName: grp })
          .where(eq(tournamentTeams.id, team.id));
      }
      for (const m of fixtures) {
        matchRows.push({
          id: randomUUID(),
          tournamentId,
          roundOrder: 1,
          roundName: m.roundName,
          stage: "group",
          matchday: m.matchday ?? 1,
          homeTeam: m.homeTeam,
          awayTeam: m.awayTeam,
          isBye: false,
          status: m.status,
          createdAt: now,
        });
      }
    }

    await insertMatchesInChunks(txDb, matchRows);

    await tx
      .update(tournaments)
      .set({ status: "Berlangsung", updatedAt: now })
      .where(eq(tournaments.id, tournamentId));

    await recordAuditLog(txDb, {
      category: "Tournament",
      actor: isAdmin ? "Admin" : "Panitia",
      summary: `Menyusun jadwal awal turnamen ${trn.name} (${matchRows.length} laga).`,
    });
  });
}

export async function recordMatchScore(
  db: AppDb,
  tournamentId: string,
  input: z.infer<typeof tournamentMatchScoreSchema>,
  isAdmin: boolean
) {
  await assertCanManageTournament(
    db,
    tournamentId,
    isAdmin,
    input.committeeCode
  );
  const existing = await db
    .select()
    .from(tournamentMatches)
    .where(
      and(
        eq(tournamentMatches.id, input.matchId),
        eq(tournamentMatches.tournamentId, tournamentId)
      )
    )
    .limit(1);
  if (!existing[0]) {
    throw new ServiceError(404, "MATCH_NOT_FOUND", "Laga tidak ditemukan.");
  }

  await db
    .update(tournamentMatches)
    .set({
      homeGoals: input.homeGoals,
      awayGoals: input.awayGoals,
      penaltiesWinner: input.penaltiesWinner,
      status: "Selesai",
    })
    .where(eq(tournamentMatches.id, input.matchId));

  await maybeFinalizeTournament(db, tournamentId);
}

export async function recordPlayerStat(
  db: AppDb,
  tournamentId: string,
  input: z.infer<typeof tournamentStatSchema>,
  isAdmin: boolean
) {
  await assertCanManageTournament(
    db,
    tournamentId,
    isAdmin,
    input.committeeCode
  );

  const targetNick = input.playerNick.trim().toLowerCase();
  const targetTeam = input.teamName.trim().toLowerCase();

  const [registeredPlayers, registeredTeams] = await Promise.all([
    db
      .select({
        nick: tournamentPlayers.nick,
        teamId: tournamentPlayers.teamId,
      })
      .from(tournamentPlayers)
      .where(eq(tournamentPlayers.tournamentId, tournamentId)),
    db
      .select({ id: tournamentTeams.id, name: tournamentTeams.name })
      .from(tournamentTeams)
      .where(eq(tournamentTeams.tournamentId, tournamentId)),
  ]);

  const teamNameById = new Map(registeredTeams.map((t) => [t.id, t.name]));
  const matched = registeredPlayers.find((p) => {
    const tName = teamNameById.get(p.teamId) ?? "";
    return (
      p.nick.trim().toLowerCase() === targetNick &&
      tName.trim().toLowerCase() === targetTeam
    );
  });

  if (!matched) {
    throw new ServiceError(
      400,
      "INVALID_STAT_PLAYER",
      "Pemain tidak terdaftar pada roster tim turnamen ini. Pilih pemain dari roster yang terdaftar."
    );
  }

  const canonicalTeamName =
    teamNameById.get(matched.teamId) ?? input.teamName.trim();

  await db.insert(tournamentPlayerStats).values({
    id: randomUUID(),
    tournamentId,
    matchId: input.matchId,
    playerNick: matched.nick,
    teamName: canonicalTeamName,
    goals: input.goals,
    assists: input.assists,
    saves: input.saves,
    createdAt: new Date(),
  });
}

export async function castBestPlayerVote(
  db: AppDb,
  tournamentId: string,
  input: z.infer<typeof tournamentVoteSchema>
) {
  const voterHash = createHash("sha256")
    .update(`${tournamentId}::${input.voterToken}`)
    .digest("hex");

  const existing = await db
    .select({ id: tournamentVotes.id })
    .from(tournamentVotes)
    .where(
      and(
        eq(tournamentVotes.tournamentId, tournamentId),
        eq(tournamentVotes.voterHash, voterHash)
      )
    )
    .limit(1);

  if (existing.length > 0) {
    throw new ServiceError(
      409,
      "ALREADY_VOTED",
      "Anda sudah memberikan suara Best Player di turnamen ini (1 pemilih = 1 suara)."
    );
  }

  const targetNick = input.playerNick.trim().toLowerCase();
  const targetTeam = input.teamName.trim().toLowerCase();

  const [registeredPlayers, registeredTeams, recordedStats] = await Promise.all(
    [
      db
        .select({
          nick: tournamentPlayers.nick,
          teamId: tournamentPlayers.teamId,
        })
        .from(tournamentPlayers)
        .where(eq(tournamentPlayers.tournamentId, tournamentId)),
      db
        .select({ id: tournamentTeams.id, name: tournamentTeams.name })
        .from(tournamentTeams)
        .where(eq(tournamentTeams.tournamentId, tournamentId)),
      db
        .select({
          playerNick: tournamentPlayerStats.playerNick,
          teamName: tournamentPlayerStats.teamName,
        })
        .from(tournamentPlayerStats)
        .where(eq(tournamentPlayerStats.tournamentId, tournamentId)),
    ]
  );

  const teamNameById = new Map(registeredTeams.map((t) => [t.id, t.name]));
  const isRegisteredCandidate =
    registeredPlayers.some((p) => {
      const tName = teamNameById.get(p.teamId) ?? "";
      return (
        p.nick.trim().toLowerCase() === targetNick &&
        tName.trim().toLowerCase() === targetTeam
      );
    }) ||
    recordedStats.some(
      (s) =>
        s.playerNick.trim().toLowerCase() === targetNick &&
        s.teamName.trim().toLowerCase() === targetTeam
    );

  if (!isRegisteredCandidate) {
    throw new ServiceError(
      400,
      "INVALID_VOTE_CANDIDATE",
      "Pemain yang dipilih tidak terdaftar sebagai peserta turnamen ini."
    );
  }

  await db.insert(tournamentVotes).values({
    id: randomUUID(),
    tournamentId,
    playerNick: input.playerNick.trim(),
    teamName: input.teamName.trim(),
    voterHash,
    createdAt: new Date(),
  });
}
