import { randomUUID } from "node:crypto";
import { and, asc, eq, inArray } from "drizzle-orm";
import type { AppDb } from "@/db/client";
import { tournamentMatches, tournamentTeams } from "@/db/schema";
import {
  generateNextCupRound,
  seedCupKnockoutFromGroups,
  seedRrkoFinals,
  seedRrkoSemifinals,
  type GroupAssignment,
  type MatchResultInput,
  type MatchStage,
} from "@/lib/domain/tournament";
import { ServiceError } from "./http";
import { assertCanManageTournament } from "./tournaments-auth";
import { insertMatchesInChunks } from "./tournaments-manage";

export type AdvanceStageAction =
  "cup_ko" | "cup_next" | "rrko_sf" | "rrko_final";

export async function advanceTournamentStage(
  db: AppDb,
  tournamentId: string,
  action: AdvanceStageAction,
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
    stage: m.stage as MatchStage,
    matchday: m.matchday,
    homeTeam: m.homeTeam,
    awayTeam: m.awayTeam,
    homeGoals: m.homeGoals,
    awayGoals: m.awayGoals,
    status: m.status === "Selesai" ? "Selesai" : "Jadwal",
    isBye: m.isBye,
    penaltiesWinner: m.penaltiesWinner,
  });

  if (action === "cup_ko") {
    if (trn.format !== "cup") {
      throw new ServiceError(
        400,
        "INVALID_FORMAT",
        "Aksi ini khusus CUP Sistem Grup."
      );
    }
    const groupMap = new Map<string, string[]>();
    for (const t of teams) {
      if (!t.groupName) continue;
      const arr = groupMap.get(t.groupName) ?? [];
      arr.push(t.name);
      groupMap.set(t.groupName, arr);
    }
    const groups: GroupAssignment[] = Array.from(groupMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([groupName, list]) => ({ groupName, teams: list }));

    const koMatches = seedCupKnockoutFromGroups(
      groups,
      matches.filter((m) => m.stage === "group").map(toResult)
    );

    await db
      .delete(tournamentMatches)
      .where(
        and(
          eq(tournamentMatches.tournamentId, tournamentId),
          inArray(tournamentMatches.stage, ["knockout", "third_place", "final"])
        )
      );

    await insertMatchesInChunks(
      db,
      koMatches.map((m) => ({
        id: randomUUID(),
        tournamentId,
        roundOrder: 2,
        roundName: m.roundName,
        stage: m.stage ?? "knockout",
        matchday: 1,
        homeTeam: m.homeTeam,
        awayTeam: m.awayTeam,
        homeGoals: m.isBye ? 1 : 0,
        awayGoals: 0,
        isBye: m.isBye,
        status: m.status,
        createdAt: now,
      }))
    );
    return;
  }

  if (action === "cup_next") {
    if (trn.format !== "cup") {
      throw new ServiceError(400, "INVALID_FORMAT", "Aksi ini khusus Cup.");
    }
    const koOnly = matches.filter((m) => m.stage === "knockout");
    if (koOnly.length === 0) {
      throw new ServiceError(
        400,
        "NO_KNOCKOUT_ROUND",
        "Babak gugur belum dibuat. Klik 'Buat Babak Gugur' terlebih dahulu setelah fase grup selesai."
      );
    }
    const maxOrder = Math.max(...koOnly.map((m) => m.roundOrder));
    const latestRound = koOnly.filter((m) => m.roundOrder === maxOrder);
    const nextMatches = generateNextCupRound(
      latestRound.map(toResult),
      maxOrder + 1,
      { thirdPlaceMatch: trn.thirdPlaceMatch }
    );
    await insertMatchesInChunks(
      db,
      nextMatches.map((m) => ({
        id: randomUUID(),
        tournamentId,
        roundOrder: maxOrder + 1,
        roundName: m.roundName,
        stage: m.stage ?? "knockout",
        matchday: 1,
        homeTeam: m.homeTeam,
        awayTeam: m.awayTeam,
        homeGoals: m.isBye ? 1 : 0,
        awayGoals: 0,
        isBye: m.isBye,
        status: m.status,
        createdAt: now,
      }))
    );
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
    const semis = seedRrkoSemifinals(groupA, groupB, matches.map(toResult), {
      doubleLeg: trn.doubleLeg,
    });
    await db
      .delete(tournamentMatches)
      .where(
        and(
          eq(tournamentMatches.tournamentId, tournamentId),
          eq(tournamentMatches.roundName, "Semifinal")
        )
      );
    await insertMatchesInChunks(
      db,
      semis.map((m) => ({
        id: randomUUID(),
        tournamentId,
        roundOrder: 2,
        roundName: "Semifinal",
        stage: "knockout",
        matchday: 1,
        homeTeam: m.homeTeam,
        awayTeam: m.awayTeam,
        isBye: false,
        status: "Jadwal",
        createdAt: now,
      }))
    );
    return;
  }

  if (action === "rrko_final") {
    if (trn.format !== "rrko") {
      throw new ServiceError(400, "INVALID_FORMAT", "Aksi ini khusus RR-KO.");
    }
    const semis = matches.filter((m) => m.roundName === "Semifinal");
    const finals = seedRrkoFinals(semis.map(toResult), {
      thirdPlaceMatch: trn.thirdPlaceMatch,
    });
    await db
      .delete(tournamentMatches)
      .where(
        and(
          eq(tournamentMatches.tournamentId, tournamentId),
          inArray(tournamentMatches.roundName, ["Final", "Perebutan Juara 3"])
        )
      );
    await insertMatchesInChunks(
      db,
      finals.map((m) => ({
        id: randomUUID(),
        tournamentId,
        roundOrder: 3,
        roundName: m.roundName,
        stage: m.stage ?? "final",
        matchday: 1,
        homeTeam: m.homeTeam,
        awayTeam: m.awayTeam,
        isBye: false,
        status: "Jadwal",
        createdAt: now,
      }))
    );
  }
}
