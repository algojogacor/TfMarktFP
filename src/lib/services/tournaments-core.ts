import { randomUUID } from "node:crypto";
import { asc, desc, eq } from "drizzle-orm";
import type { z } from "zod";
import type { AppDb } from "@/db/client";
import {
  mediaPosts,
  tournamentMatches,
  tournamentPlayerStats,
  tournamentPlayers,
  tournamentTeams,
  tournamentVotes,
  tournaments,
} from "@/db/schema";
import { hashSecret } from "@/lib/auth/crypto";
import {
  calculateStandings,
  computeLeaderboards,
  computeTournamentPodium,
  type MatchResultInput,
  type MatchStage,
  type PodiumSummary,
  type StandingRow,
  type TournamentFormat,
  type TournamentLeaderboards,
} from "@/lib/domain/tournament";
import type { tournamentCreateSchema } from "@/lib/validators/tournament";
import { recordAuditLog } from "./analytics";
import { ServiceError } from "./http";
import { slugify } from "./players-dto";
import { verifyMasterCommitteeCode } from "./tournaments-auth";

export {
  assertCanManageTournament,
  setMasterCommitteeCode,
  verifyMasterCommitteeCode,
} from "./tournaments-auth";

export interface TournamentSummaryDto {
  readonly id: string;
  readonly name: string;
  readonly format: TournamentFormat;
  readonly status: string;
  readonly maxTeams: number;
  readonly teamCount: number;
  readonly description: string | null;
  readonly organizerName: string | null;
  readonly bannerUrl: string | null;
  readonly prizePool: string | null;
  readonly entryFee: string | null;
  readonly contactWhatsapp: string | null;
  readonly groupSize: number;
  readonly doubleLeg: boolean;
  readonly thirdPlaceMatch: boolean;
  readonly createdAt: number;
}

export interface GroupStandingBlock {
  readonly groupName: string;
  readonly rows: readonly StandingRow[];
}

export interface TournamentDetailDto extends TournamentSummaryDto {
  readonly teams: ReadonlyArray<{
    readonly id: string;
    readonly name: string;
    readonly managerName: string | null;
    readonly logoUrl: string | null;
    readonly groupName: string | null;
    readonly verified: boolean;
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
    readonly stage: MatchStage;
    readonly matchday: number;
    readonly homeTeam: string;
    readonly awayTeam: string;
    readonly homeGoals: number;
    readonly awayGoals: number;
    readonly penaltiesWinner: string | null;
    readonly isBye: boolean;
    readonly status: "Jadwal" | "Selesai";
  }>;
  readonly standings: readonly StandingRow[];
  readonly groupStandings: readonly GroupStandingBlock[];
  readonly groupAStandings: readonly StandingRow[];
  readonly groupBStandings: readonly StandingRow[];
  readonly podium: PodiumSummary | null;
  readonly leaderboards: TournamentLeaderboards;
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
    organizerName: t.organizerName,
    bannerUrl: t.bannerUrl,
    prizePool: t.prizePool,
    entryFee: t.entryFee,
    contactWhatsapp: t.contactWhatsapp,
    groupSize: t.groupSize,
    doubleLeg: t.doubleLeg,
    thirdPlaceMatch: t.thirdPlaceMatch,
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
  const formatLabel =
    input.format === "cup"
      ? "CUP Sistem Grup"
      : input.format === "rrko"
        ? "RR-KO"
        : "Liga";

  await db.transaction(async (tx) => {
    await tx.insert(tournaments).values({
      id,
      name: input.name,
      format: input.format,
      status: "Pendaftaran",
      maxTeams: input.maxTeams,
      description: input.description ?? null,
      organizerName: input.organizerName ?? null,
      bannerUrl: input.bannerUrl ?? null,
      bannerPublicId: input.bannerPublicId ?? null,
      prizePool: input.prizePool ?? null,
      entryFee: input.entryFee ?? null,
      contactWhatsapp: input.contactWhatsapp ?? null,
      groupSize: input.groupSize ?? 4,
      doubleLeg: input.doubleLeg ?? false,
      thirdPlaceMatch: input.thirdPlaceMatch ?? true,
      committeeCodeHash: hashSecret(input.committeeCode),
      createdAt: now,
      updatedAt: now,
    });

    await tx.insert(mediaPosts).values({
      id: randomUUID(),
      slug: slugify(`turnamen-${input.name}`),
      title: `TURNAMEN BARU: ${input.name} (${formatLabel})`,
      category: "TURNAMEN",
      characterKey: null,
      description: `Pendaftaran turnamen ${input.name}${input.organizerName ? ` oleh ${input.organizerName}` : ""} resmi dibuka untuk maksimal ${input.maxTeams} tim (${formatLabel}).`,
      isAuto: true,
      assetsJson: input.bannerUrl
        ? JSON.stringify([
            {
              url: input.bannerUrl,
              publicId: input.bannerPublicId ?? null,
              type: "image",
            },
          ])
        : "[]",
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
    description: input.description ?? null,
    organizerName: input.organizerName ?? null,
    bannerUrl: input.bannerUrl ?? null,
    prizePool: input.prizePool ?? null,
    entryFee: input.entryFee ?? null,
    contactWhatsapp: input.contactWhatsapp ?? null,
    groupSize: input.groupSize ?? 4,
    doubleLeg: input.doubleLeg ?? false,
    thirdPlaceMatch: input.thirdPlaceMatch ?? true,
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
        asc(tournamentMatches.matchday),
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

  const teamNames = teams.map((t) => t.name);

  // Build dynamic group standings for every assigned group (Grup A .. Grup Y)
  const teamsByGroup = new Map<string, string[]>();
  for (const t of teams) {
    if (!t.groupName) continue;
    const list = teamsByGroup.get(t.groupName) ?? [];
    list.push(t.name);
    teamsByGroup.set(t.groupName, list);
  }
  const sortedGroupNames = Array.from(teamsByGroup.keys()).sort((a, b) =>
    a.localeCompare(b)
  );
  const groupStandings: GroupStandingBlock[] = sortedGroupNames
    .map((groupName) => {
      const members = teamsByGroup.get(groupName) ?? [];
      return {
        groupName,
        rows:
          members.length >= 2
            ? calculateStandings(
                members,
                matchInputs.filter((m) => m.roundName === groupName)
              )
            : [],
      };
    })
    .filter((g) => g.rows.length > 0);

  const groupAStandings =
    groupStandings.find((g) => g.groupName === "Grup A")?.rows ?? [];
  const groupBStandings =
    groupStandings.find((g) => g.groupName === "Grup B")?.rows ?? [];

  const voteMap = new Map<
    string,
    { playerNick: string; teamName: string; votes: number }
  >();
  for (const v of votes) {
    const key = `${v.playerNick.toLowerCase()}::${v.teamName.toLowerCase()}`;
    const existing = voteMap.get(key);
    if (existing) existing.votes += 1;
    else
      voteMap.set(key, {
        playerNick: v.playerNick,
        teamName: v.teamName,
        votes: 1,
      });
  }

  const format = trn.format as TournamentFormat;
  const podium = computeTournamentPodium(format, teamNames, matchInputs);

  return {
    id: trn.id,
    name: trn.name,
    format,
    status: trn.status,
    maxTeams: trn.maxTeams,
    teamCount: teams.length,
    description: trn.description,
    organizerName: trn.organizerName,
    bannerUrl: trn.bannerUrl,
    prizePool: trn.prizePool,
    entryFee: trn.entryFee,
    contactWhatsapp: trn.contactWhatsapp,
    groupSize: trn.groupSize,
    doubleLeg: trn.doubleLeg,
    thirdPlaceMatch: trn.thirdPlaceMatch,
    createdAt: trn.createdAt.getTime(),
    teams: teams.map((t) => ({
      id: t.id,
      name: t.name,
      managerName: t.managerName,
      logoUrl: t.logoUrl,
      groupName: t.groupName,
      verified: t.verified,
      players: playersByTeam.get(t.id) ?? [],
    })),
    matches: matches.map((m) => ({
      id: m.id,
      roundOrder: m.roundOrder,
      roundName: m.roundName,
      stage: m.stage as MatchStage,
      matchday: m.matchday,
      homeTeam: m.homeTeam,
      awayTeam: m.awayTeam,
      homeGoals: m.homeGoals,
      awayGoals: m.awayGoals,
      penaltiesWinner: m.penaltiesWinner,
      isBye: m.isBye,
      status: m.status === "Selesai" ? "Selesai" : "Jadwal",
    })),
    standings:
      teamNames.length >= 2
        ? calculateStandings(
            teamNames,
            format === "liga"
              ? matchInputs
              : matchInputs.filter((m) => m.stage !== "knockout")
          )
        : [],
    groupStandings,
    groupAStandings,
    groupBStandings,
    podium,
    leaderboards: computeLeaderboards(
      stats.map((s) => ({
        playerNick: s.playerNick,
        teamName: s.teamName,
        goals: s.goals,
        assists: s.assists,
        saves: s.saves,
      })),
      Array.from(voteMap.values())
    ),
  };
}
