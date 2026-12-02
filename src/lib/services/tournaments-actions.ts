import { createHash, randomUUID } from "node:crypto";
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
  generateCupRoundOne,
  generateNextCupRound,
  generateRoundRobinFixtures,
  generateRrkoGroupFixtures,
  seedRrkoFinal,
  seedRrkoSemifinals,
  type MatchResultInput,
} from "@/lib/domain/tournament";
import type { z } from "zod";
import type {
  tournamentMatchScoreSchema,
  tournamentPlayerRegisterSchema,
  tournamentStatSchema,
  tournamentTeamRegisterSchema,
  tournamentVoteSchema,
} from "@/lib/validators/tournament";
import { recordAuditLog } from "./analytics";
import { ServiceError } from "./http";
import { assertCanManageTournament } from "./tournaments-core";

export async function registerTournamentTeam(
  db: AppDb,
  tournamentId: string,
  input: z.infer<typeof tournamentTeamRegisterSchema>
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
  await db.insert(tournamentTeams).values({
    id,
    tournamentId,
    name: input.name,
    nameLower,
    managerName: input.managerName,
    contact: input.contact,
    logoUrl: input.logoUrl,
    createdAt: new Date(),
  });
  return { id, name: input.name };
}

export async function registerTournamentPlayer(
  db: AppDb,
  tournamentId: string,
  input: z.infer<typeof tournamentPlayerRegisterSchema>
) {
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
    nick: input.nick,
    position: input.position,
    photoUrl: input.photoUrl,
    createdAt: new Date(),
  });
  return { id, nick: input.nick };
}

export async function generateTournamentSchedule(
  db: AppDb,
  tournamentId: string,
  isAdmin: boolean,
  committeeCode?: string | null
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
    await tx
      .delete(tournamentMatches)
      .where(eq(tournamentMatches.tournamentId, tournamentId));

    if (trn.format === "liga") {
      const fixtures = generateRoundRobinFixtures(teamNames, "Liga");
      for (const m of fixtures) {
        await tx.insert(tournamentMatches).values({
          id: randomUUID(),
          tournamentId,
          roundOrder: 1,
          roundName: m.roundName,
          homeTeam: m.homeTeam,
          awayTeam: m.awayTeam,
          status: m.status,
          isBye: false,
          createdAt: now,
        });
      }
    } else if (trn.format === "cup") {
      const round1 = generateCupRoundOne(teamNames);
      for (const m of round1) {
        await tx.insert(tournamentMatches).values({
          id: randomUUID(),
          tournamentId,
          roundOrder: 1,
          roundName: m.roundName,
          homeTeam: m.homeTeam,
          awayTeam: m.awayTeam,
          homeGoals: m.isBye ? 1 : 0,
          awayGoals: 0,
          isBye: m.isBye,
          status: m.status,
          createdAt: now,
        });
      }
    } else {
      const rrko = generateRrkoGroupFixtures(teamNames);
      for (const team of teams) {
        const grp = rrko.groupA.includes(team.name) ? "Grup A" : "Grup B";
        await tx
          .update(tournamentTeams)
          .set({ groupName: grp })
          .where(eq(tournamentTeams.id, team.id));
      }
      for (const m of rrko.matches) {
        await tx.insert(tournamentMatches).values({
          id: randomUUID(),
          tournamentId,
          roundOrder: 1,
          roundName: m.roundName,
          homeTeam: m.homeTeam,
          awayTeam: m.awayTeam,
          isBye: false,
          status: m.status,
          createdAt: now,
        });
      }
    }

    await tx
      .update(tournaments)
      .set({ status: "Berlangsung", updatedAt: now })
      .where(eq(tournaments.id, tournamentId));

    await recordAuditLog(tx as unknown as AppDb, {
      category: "Tournament",
      actor: isAdmin ? "Admin" : "Panitia",
      summary: `Menyusun jadwal awal turnamen ${trn.name} (${trn.format.toUpperCase()}).`,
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
}

export async function advanceTournamentStage(
  db: AppDb,
  tournamentId: string,
  action: "cup_next" | "rrko_sf" | "rrko_final",
  isAdmin: boolean,
  committeeCode?: string | null
) {
  const trn = await assertCanManageTournament(
    db,
    tournamentId,
    isAdmin,
    committeeCode
  );
  const [teams, matches] = await Promise.all([
    db
      .select()
      .from(tournamentTeams)
      .where(eq(tournamentTeams.tournamentId, tournamentId)),
    db
      .select()
      .from(tournamentMatches)
      .where(eq(tournamentMatches.tournamentId, tournamentId))
      .orderBy(
        asc(tournamentMatches.roundOrder),
        asc(tournamentMatches.createdAt)
      ),
  ]);

  const now = new Date();
  const toResult = (m: (typeof matches)[number]): MatchResultInput => ({
    roundName: m.roundName,
    homeTeam: m.homeTeam,
    awayTeam: m.awayTeam,
    homeGoals: m.homeGoals,
    awayGoals: m.awayGoals,
    status: m.status === "Selesai" ? "Selesai" : "Jadwal",
    isBye: m.isBye,
    penaltiesWinner: m.penaltiesWinner,
  });

  if (action === "cup_next") {
    if (trn.format !== "cup") {
      throw new ServiceError(400, "INVALID_FORMAT", "Aksi ini khusus Cup.");
    }
    const maxOrder = Math.max(0, ...matches.map((m) => m.roundOrder));
    const latestRound = matches.filter((m) => m.roundOrder === maxOrder);
    const nextMatches = generateNextCupRound(
      latestRound.map(toResult),
      maxOrder + 1
    );
    for (const m of nextMatches) {
      await db.insert(tournamentMatches).values({
        id: randomUUID(),
        tournamentId,
        roundOrder: maxOrder + 1,
        roundName: m.roundName,
        homeTeam: m.homeTeam,
        awayTeam: m.awayTeam,
        homeGoals: m.isBye ? 1 : 0,
        awayGoals: 0,
        isBye: m.isBye,
        status: m.status,
        createdAt: now,
      });
    }
    return;
  }

  if (action === "rrko_sf") {
    if (trn.format !== "rrko") {
      throw new ServiceError(400, "INVALID_FORMAT", "Aksi ini khusus RR-KO.");
    }
    const groupA = teams
      .filter((t) => t.groupName === "Grup A")
      .map((t) => t.name);
    const groupB = teams
      .filter((t) => t.groupName === "Grup B")
      .map((t) => t.name);
    const semis = seedRrkoSemifinals(groupA, groupB, matches.map(toResult));
    await db
      .delete(tournamentMatches)
      .where(
        and(
          eq(tournamentMatches.tournamentId, tournamentId),
          eq(tournamentMatches.roundName, "Semifinal")
        )
      );
    for (const m of semis) {
      await db.insert(tournamentMatches).values({
        id: randomUUID(),
        tournamentId,
        roundOrder: 2,
        roundName: "Semifinal",
        homeTeam: m.homeTeam,
        awayTeam: m.awayTeam,
        isBye: false,
        status: "Jadwal",
        createdAt: now,
      });
    }
    return;
  }

  if (action === "rrko_final") {
    if (trn.format !== "rrko") {
      throw new ServiceError(400, "INVALID_FORMAT", "Aksi ini khusus RR-KO.");
    }
    const semis = matches.filter((m) => m.roundName === "Semifinal");
    const finalMatch = seedRrkoFinal(semis.map(toResult));
    await db
      .delete(tournamentMatches)
      .where(
        and(
          eq(tournamentMatches.tournamentId, tournamentId),
          eq(tournamentMatches.roundName, "Final")
        )
      );
    await db.insert(tournamentMatches).values({
      id: randomUUID(),
      tournamentId,
      roundOrder: 3,
      roundName: "Final",
      homeTeam: finalMatch.homeTeam,
      awayTeam: finalMatch.awayTeam,
      isBye: false,
      status: "Jadwal",
      createdAt: now,
    });
  }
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
  await db.insert(tournamentPlayerStats).values({
    id: randomUUID(),
    tournamentId,
    matchId: input.matchId,
    playerNick: input.playerNick,
    teamName: input.teamName,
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

  await db.insert(tournamentVotes).values({
    id: randomUUID(),
    tournamentId,
    playerNick: input.playerNick,
    teamName: input.teamName,
    voterHash,
    createdAt: new Date(),
  });
}
