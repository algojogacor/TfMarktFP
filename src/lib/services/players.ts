import { randomUUID } from "node:crypto";
import { desc, eq, or } from "drizzle-orm";
import type { AppDb } from "@/db/client";
import { clubs, mediaPosts, players, type PlayerRow } from "@/db/schema";
import {
  getCharacterByKey,
  maskContact,
  type GameCharacter,
} from "@/lib/domain/characters";
import {
  calculatePlayerValuation,
  formatRupiah,
  type PlayerValuation,
} from "@/lib/domain/pricing";
import type {
  PlayerAdminUpdateInput,
  PlayerRegistrationInput,
} from "@/lib/validators/player";
import { recordAuditLog } from "./analytics";
import { ServiceError } from "./http";

export interface PlayerDto {
  readonly id: string;
  readonly uid: string;
  readonly nick: string;
  readonly position: string;
  readonly clubId: string | null;
  readonly clubName: string;
  readonly clubTag: string | null;
  readonly isFreeAgent: boolean;
  readonly characterKey: string;
  readonly character: GameCharacter | null;
  readonly rating: number;
  readonly starsWc: number;
  readonly mvpCount: number;
  readonly matchRanked: number;
  readonly totalMatch: number;
  readonly trophyCount: number;
  readonly rankRating: string | null;
  readonly juara: number;
  readonly runnerUp: number;
  readonly peringkat3: number;
  readonly besar4: number;
  readonly besar8: number;
  readonly besar16: number;
  readonly achievementText: string | null;
  readonly tournamentStats: string | null;
  readonly transferStatus: string;
  readonly tiktok: string | null;
  readonly instagram: string | null;
  readonly playerContact: string;
  readonly managerContact: string;
  readonly avatarUrl: string | null;
  readonly verified: boolean;
  readonly active: boolean;
  readonly valuation: PlayerValuation;
  readonly createdAt: number;
  readonly updatedAt: number;
}

export function slugify(text: string): string {
  const base = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  const suffix = randomUUID().slice(0, 6);
  return `${base || "post"}-${suffix}`;
}

export function toPlayerDto(
  row: PlayerRow,
  clubMap: Map<string, { readonly name: string; readonly tag: string }>,
  isAdmin: boolean
): PlayerDto {
  const club = row.clubId ? clubMap.get(row.clubId) : undefined;
  const valuation = calculatePlayerValuation({
    isFreeAgent: row.isFreeAgent,
    rating: row.rating,
    starsWc: row.starsWc,
    mvpCount: row.mvpCount,
    matchRanked: row.matchRanked,
    juara: row.juara,
    runnerUp: row.runnerUp,
    peringkat3: row.peringkat3,
    besar4: row.besar4,
  });

  return {
    id: row.id,
    uid: row.uid,
    nick: row.nick,
    position: row.position,
    clubId: row.clubId,
    clubName: row.isFreeAgent ? "Free Agent" : (club?.name ?? "Tanpa Club"),
    clubTag: row.isFreeAgent ? "FA" : (club?.tag ?? null),
    isFreeAgent: row.isFreeAgent,
    characterKey: row.characterKey,
    character: getCharacterByKey(row.characterKey),
    rating: row.rating,
    starsWc: row.starsWc,
    mvpCount: row.mvpCount,
    matchRanked: row.matchRanked,
    totalMatch: row.totalMatch,
    trophyCount: row.trophyCount,
    rankRating: row.rankRating,
    juara: row.juara,
    runnerUp: row.runnerUp,
    peringkat3: row.peringkat3,
    besar4: row.besar4,
    besar8: row.besar8,
    besar16: row.besar16,
    achievementText: row.achievementText,
    tournamentStats: row.tournamentStats,
    transferStatus: row.transferStatus,
    tiktok: row.tiktok,
    instagram: row.instagram,
    playerContact: isAdmin
      ? (row.playerContact ?? "-")
      : maskContact(row.playerContact),
    managerContact: isAdmin
      ? (row.managerContact ?? "-")
      : maskContact(row.managerContact),
    avatarUrl: row.avatarUrl,
    verified: row.verified,
    active: row.active,
    valuation,
    createdAt: row.createdAt.getTime(),
    updatedAt: row.updatedAt.getTime(),
  };
}

export async function listPlayers(
  db: AppDb,
  options: {
    readonly isAdmin: boolean;
    readonly includeInactive?: boolean;
    readonly search?: string;
    readonly position?: string;
    readonly clubId?: string;
    readonly freeAgentOnly?: boolean;
    readonly sort?: "transfer" | "market" | "rating" | "stars";
  }
): Promise<PlayerDto[]> {
  const [playerRows, clubRows] = await Promise.all([
    db.select().from(players).orderBy(desc(players.updatedAt)),
    db.select({ id: clubs.id, name: clubs.name, tag: clubs.tag }).from(clubs),
  ]);

  const clubMap = new Map(clubRows.map((c) => [c.id, c]));
  let dtos = playerRows
    .filter((row) => options.includeInactive || row.active)
    .map((row) => toPlayerDto(row, clubMap, options.isAdmin));

  if (options.search?.trim()) {
    const q = options.search.trim().toLowerCase();
    dtos = dtos.filter(
      (p) =>
        p.nick.toLowerCase().includes(q) ||
        p.uid.toLowerCase().includes(q) ||
        p.clubName.toLowerCase().includes(q) ||
        p.characterKey.toLowerCase().includes(q)
    );
  }
  if (options.position && options.position !== "ALL") {
    dtos = dtos.filter((p) => p.position.includes(options.position!));
  }
  if (options.clubId) {
    dtos = dtos.filter((p) => p.clubId === options.clubId);
  }
  if (options.freeAgentOnly) {
    dtos = dtos.filter((p) => p.isFreeAgent);
  }

  const sort = options.sort ?? "transfer";
  dtos.sort((a, b) => {
    if (sort === "market") return b.valuation.marketRp - a.valuation.marketRp;
    if (sort === "rating") return b.rating - a.rating;
    if (sort === "stars") return b.starsWc - a.starsWc;
    return b.valuation.transferRp - a.valuation.transferRp;
  });

  return dtos;
}

export async function getPlayerById(
  db: AppDb,
  id: string,
  isAdmin: boolean
): Promise<PlayerDto | null> {
  const rows = await db
    .select()
    .from(players)
    .where(eq(players.id, id))
    .limit(1);
  const row = rows[0];
  if (!row) return null;

  const clubRows = row.clubId
    ? await db
        .select({ id: clubs.id, name: clubs.name, tag: clubs.tag })
        .from(clubs)
        .where(eq(clubs.id, row.clubId))
        .limit(1)
    : [];
  const clubMap = new Map(clubRows.map((c) => [c.id, c]));
  return toPlayerDto(row, clubMap, isAdmin);
}

export async function registerPlayer(
  db: AppDb,
  input: PlayerRegistrationInput
): Promise<PlayerDto> {
  const nickLower = input.nick.trim().toLowerCase();
  const duplicate = await db
    .select({ id: players.id, uid: players.uid, nickLower: players.nickLower })
    .from(players)
    .where(or(eq(players.uid, input.uid), eq(players.nickLower, nickLower)))
    .limit(1);

  if (duplicate.length > 0) {
    throw new ServiceError(
      409,
      "DUPLICATE_PLAYER",
      duplicate[0]?.uid === input.uid
        ? `UID "${input.uid}" sudah terdaftar.`
        : `Nick "${input.nick}" sudah digunakan.`
    );
  }

  const resolvedClubId = input.isFreeAgent ? null : (input.clubId ?? null);
  const now = new Date();
  const id = randomUUID();
  const valuation = calculatePlayerValuation({
    isFreeAgent: input.isFreeAgent,
    rating: input.rating,
    starsWc: input.starsWc,
    mvpCount: input.mvpCount,
    matchRanked: input.matchRanked,
    juara: input.juara,
    runnerUp: input.runnerUp,
    peringkat3: input.peringkat3,
    besar4: input.besar4,
  });

  await db.transaction(async (tx) => {
    await tx.insert(players).values({
      id,
      uid: input.uid,
      nick: input.nick,
      nickLower,
      position: input.position,
      clubId: resolvedClubId,
      isFreeAgent: input.isFreeAgent,
      characterKey: input.characterKey,
      rating: input.rating,
      starsWc: input.starsWc,
      mvpCount: input.mvpCount,
      matchRanked: input.matchRanked,
      totalMatch: input.totalMatch,
      trophyCount: input.trophyCount,
      rankRating: input.rankRating,
      juara: input.juara,
      runnerUp: input.runnerUp,
      peringkat3: input.peringkat3,
      besar4: input.besar4,
      besar8: input.besar8,
      besar16: input.besar16,
      achievementText: input.achievementText,
      tournamentStats: input.tournamentStats,
      transferStatus: input.transferStatus,
      tiktok: input.tiktok,
      instagram: input.instagram,
      playerContact: input.playerContact,
      managerContact: input.managerContact,
      avatarUrl: input.avatarUrl,
      avatarPublicId: input.avatarPublicId,
      verified: false,
      active: true,
      createdAt: now,
      updatedAt: now,
    });

    await tx.insert(mediaPosts).values({
      id: randomUUID(),
      slug: slugify(`daftar-${input.nick}`),
      title: `Pendaftaran Baru: ${input.nick} (${input.position})`,
      category: "REKRUT PLAYER",
      characterKey: input.characterKey,
      description: `${input.nick} resmi mendaftar ke bursa Transfermarkt Flash Peak dengan estimasi Nilai Transfer ${formatRupiah(valuation.transferRp)} (${valuation.tierLabel}). Menunggu verifikasi Admin.`,
      isAuto: true,
      assetsJson: "[]",
      views: 0,
      createdAt: now,
    });

    await recordAuditLog(tx as unknown as AppDb, {
      category: "Player",
      actor: input.nick,
      summary: `Pendaftaran player baru ${input.nick} (UID ${input.uid}).`,
    });
  });

  const created = await getPlayerById(db, id, false);
  if (!created) {
    throw new ServiceError(500, "PLAYER_CREATE_FAILED", "Gagal memuat player.");
  }
  return created;
}

export async function adminUpdatePlayer(
  db: AppDb,
  id: string,
  patch: PlayerAdminUpdateInput
): Promise<PlayerDto> {
  const existingRows = await db
    .select()
    .from(players)
    .where(eq(players.id, id))
    .limit(1);
  const existing = existingRows[0];
  if (!existing) {
    throw new ServiceError(404, "NOT_FOUND", "Player tidak ditemukan.");
  }

  const now = new Date();
  const nextNick = patch.nick ?? existing.nick;
  const nextIsFa = patch.isFreeAgent ?? existing.isFreeAgent;
  const nextClubId = nextIsFa
    ? null
    : patch.clubId !== undefined
      ? patch.clubId
      : existing.clubId;

  const becomingVerified = !existing.verified && patch.verified === true;
  const becomingNegotiating =
    existing.transferStatus !== "Negosiasi" &&
    patch.transferStatus === "Negosiasi";

  await db.transaction(async (tx) => {
    await tx
      .update(players)
      .set({
        ...patch,
        nick: nextNick,
        nickLower: nextNick.trim().toLowerCase(),
        clubId: nextClubId,
        isFreeAgent: nextIsFa,
        updatedAt: now,
      })
      .where(eq(players.id, id));

    if (becomingVerified) {
      await tx.insert(mediaPosts).values({
        id: randomUUID(),
        slug: slugify(`verified-${nextNick}`),
        title: `RESMI TERVERIFIKASI: ${nextNick} Masuk Bursa Transfer`,
        category: "REKRUT PLAYER",
        characterKey: patch.characterKey ?? existing.characterKey,
        description: `Admin telah memverifikasi profil ${nextNick} (${patch.position ?? existing.position}). Data market value dan nilai transfer kini resmi tercatat.`,
        isAuto: true,
        assetsJson: "[]",
        views: 0,
        createdAt: now,
      });
    }

    if (becomingNegotiating) {
      await tx.insert(mediaPosts).values({
        id: randomUUID(),
        slug: slugify(`negosiasi-${nextNick}`),
        title: `NEGOSIASI DIBUKA: ${nextNick} Dalam Pembicaraan Transfer`,
        category: "NEGOSIASI PLAYER",
        characterKey: patch.characterKey ?? existing.characterKey,
        description: `Status ${nextNick} resmi berubah menjadi Negosiasi antara Manajemen Tim dan Pihak Administrasi Transfermarkt Flash Peak.`,
        isAuto: true,
        assetsJson: "[]",
        views: 0,
        createdAt: now,
      });
    }

    await recordAuditLog(tx as unknown as AppDb, {
      category: "Player",
      actor: "Admin",
      summary: `Admin memperbarui data player ${nextNick}${becomingVerified ? " (Verified)" : ""}.`,
    });
  });

  const updated = await getPlayerById(db, id, true);
  if (!updated) {
    throw new ServiceError(500, "UPDATE_FAILED", "Gagal memuat pembaruan.");
  }
  return updated;
}

export async function adminDeletePlayer(db: AppDb, id: string): Promise<void> {
  const rows = await db
    .select({ id: players.id, nick: players.nick })
    .from(players)
    .where(eq(players.id, id))
    .limit(1);
  if (!rows[0]) {
    throw new ServiceError(404, "NOT_FOUND", "Player tidak ditemukan.");
  }
  await db.delete(players).where(eq(players.id, id));
  await recordAuditLog(db, {
    category: "Player",
    actor: "Admin",
    summary: `Admin menghapus player ${rows[0].nick}.`,
  });
}
