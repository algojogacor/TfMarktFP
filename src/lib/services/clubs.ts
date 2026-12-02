import { randomUUID } from "node:crypto";
import { asc, eq } from "drizzle-orm";
import type { AppDb } from "@/db/client";
import { clubs, players } from "@/db/schema";
import { maskContact } from "@/lib/domain/characters";
import { calculatePlayerValuation } from "@/lib/domain/pricing";
import type { ClubCreateInput, ClubUpdateInput } from "@/lib/validators/club";
import { recordAuditLog } from "./analytics";
import { ServiceError } from "./http";

export interface ClubDto {
  readonly id: string;
  readonly name: string;
  readonly tag: string;
  readonly manager: string;
  readonly contact: string;
  readonly city: string | null;
  readonly description: string | null;
  readonly logoUrl: string | null;
  readonly playerCount: number;
  readonly totalSquadTransferRp: number;
  readonly totalSquadMarketRp: number;
  readonly createdAt: number;
}

export async function listClubsWithStats(
  db: AppDb,
  isAdmin: boolean
): Promise<ClubDto[]> {
  const [clubRows, playerRows] = await Promise.all([
    db.select().from(clubs).orderBy(asc(clubs.name)),
    db.select().from(players).where(eq(players.active, true)),
  ]);

  const statsMap = new Map<
    string,
    { count: number; transferRp: number; marketRp: number }
  >();

  for (const p of playerRows) {
    if (!p.clubId || p.isFreeAgent) continue;
    const val = calculatePlayerValuation({
      isFreeAgent: false,
      rating: p.rating,
      starsWc: p.starsWc,
      mvpCount: p.mvpCount,
      matchRanked: p.matchRanked,
      juara: p.juara,
      runnerUp: p.runnerUp,
      peringkat3: p.peringkat3,
      besar4: p.besar4,
    });
    const prev = statsMap.get(p.clubId) ?? {
      count: 0,
      transferRp: 0,
      marketRp: 0,
    };
    prev.count += 1;
    prev.transferRp += val.transferRp;
    prev.marketRp += val.marketRp;
    statsMap.set(p.clubId, prev);
  }

  return clubRows.map((c) => {
    const stat = statsMap.get(c.id) ?? { count: 0, transferRp: 0, marketRp: 0 };
    return {
      id: c.id,
      name: c.name,
      tag: c.tag,
      manager: c.manager,
      contact: isAdmin ? (c.contact ?? "-") : maskContact(c.contact),
      city: c.city,
      description: c.description,
      logoUrl: c.logoUrl,
      playerCount: stat.count,
      totalSquadTransferRp: stat.transferRp,
      totalSquadMarketRp: stat.marketRp,
      createdAt: c.createdAt.getTime(),
    };
  });
}

export async function createClub(
  db: AppDb,
  input: ClubCreateInput
): Promise<ClubDto> {
  const nameLower = input.name.trim().toLowerCase();
  const existing = await db
    .select({ id: clubs.id })
    .from(clubs)
    .where(eq(clubs.nameLower, nameLower))
    .limit(1);
  if (existing.length > 0) {
    throw new ServiceError(
      409,
      "DUPLICATE_CLUB",
      `Club "${input.name}" sudah terdaftar.`
    );
  }

  const now = new Date();
  const id = randomUUID();
  await db.insert(clubs).values({
    id,
    name: input.name,
    nameLower,
    tag: input.tag.toUpperCase(),
    manager: input.manager,
    contact: input.contact,
    city: input.city,
    description: input.description,
    logoUrl: input.logoUrl,
    logoPublicId: input.logoPublicId,
    createdAt: now,
    updatedAt: now,
  });

  await recordAuditLog(db, {
    category: "Club",
    actor: "Admin",
    summary: `Admin menambahkan club ${input.name} [${input.tag.toUpperCase()}].`,
  });

  const list = await listClubsWithStats(db, true);
  const created = list.find((c) => c.id === id);
  if (!created) {
    throw new ServiceError(500, "CLUB_CREATE_FAILED", "Gagal membuat club.");
  }
  return created;
}

export async function updateClub(
  db: AppDb,
  id: string,
  patch: ClubUpdateInput
): Promise<ClubDto> {
  const existing = await db
    .select()
    .from(clubs)
    .where(eq(clubs.id, id))
    .limit(1);
  if (!existing[0]) {
    throw new ServiceError(404, "NOT_FOUND", "Club tidak ditemukan.");
  }

  const nextName = patch.name ?? existing[0].name;
  await db
    .update(clubs)
    .set({
      ...patch,
      name: nextName,
      nameLower: nextName.trim().toLowerCase(),
      tag: patch.tag ? patch.tag.toUpperCase() : existing[0].tag,
      updatedAt: new Date(),
    })
    .where(eq(clubs.id, id));

  await recordAuditLog(db, {
    category: "Club",
    actor: "Admin",
    summary: `Admin memperbarui club ${nextName}.`,
  });

  const list = await listClubsWithStats(db, true);
  const updated = list.find((c) => c.id === id);
  if (!updated) {
    throw new ServiceError(500, "CLUB_UPDATE_FAILED", "Gagal memuat club.");
  }
  return updated;
}

export async function deleteClub(db: AppDb, id: string): Promise<void> {
  const existing = await db
    .select({ id: clubs.id, name: clubs.name })
    .from(clubs)
    .where(eq(clubs.id, id))
    .limit(1);
  if (!existing[0]) {
    throw new ServiceError(404, "NOT_FOUND", "Club tidak ditemukan.");
  }
  await db.delete(clubs).where(eq(clubs.id, id));
  await recordAuditLog(db, {
    category: "Club",
    actor: "Admin",
    summary: `Admin menghapus club ${existing[0].name}.`,
  });
}
