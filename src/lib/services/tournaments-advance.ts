import { randomUUID } from "node:crypto";
import { and, asc, eq } from "drizzle-orm";
import type { AppDb } from "@/db/client";
import { tournamentMatches, tournamentTeams } from "@/db/schema";
import {
  generateNextCupRound,
  seedRrkoFinal,
  seedRrkoSemifinals,
  type MatchResultInput,
} from "@/lib/domain/tournament";
import { ServiceError } from "./http";
import { assertCanManageTournament } from "./tournaments-auth";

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
