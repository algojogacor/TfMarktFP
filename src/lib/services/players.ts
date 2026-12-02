import { randomUUID } from "node:crypto";
import { desc, eq, or } from "drizzle-orm";
import type { AppDb } from "@/db/client";
import { clubs, mediaPosts, players } from "@/db/schema";
import { calculatePlayerValuation, formatRupiah } from "@/lib/domain/pricing";
import type {
  PlayerAdminUpdateInput,
  PlayerRegistrationInput,
} from "@/lib/validators/player";
import { recordAuditLog } from "./analytics";
import { ServiceError } from "./http";
import { slugify, toPlayerDto, type PlayerDto } from "./players-dto";

export { slugify, toPlayerDto, type PlayerDto } from "./players-dto";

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
    .select({
      player: players,
      clubId: clubs.id,
      clubName: clubs.name,
      clubTag: clubs.tag,
    })
    .from(players)
    .leftJoin(clubs, eq(players.clubId, clubs.id))
    .where(eq(players.id, id))
    .limit(1);
  const hit = rows[0];
  if (!hit) return null;

  const clubMap = new Map<
    string,
    { readonly id: string; readonly name: string; readonly tag: string }
  >();
  if (hit.clubId && hit.clubName && hit.clubTag) {
    clubMap.set(hit.clubId, {
      id: hit.clubId,
      name: hit.clubName,
      tag: hit.clubTag,
    });
  }
  return toPlayerDto(hit.player, clubMap, isAdmin);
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
