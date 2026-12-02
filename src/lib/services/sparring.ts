import { randomUUID } from "node:crypto";
import { desc, eq } from "drizzle-orm";
import type { AppDb } from "@/db/client";
import { mediaPosts, sparringListings, type SparringRow } from "@/db/schema";
import { toWhatsAppUrl } from "@/lib/domain/characters";
import type { SparringCreateInput } from "@/lib/validators/sparring-schedule";
import { recordAuditLog } from "./analytics";
import { ServiceError } from "./http";
import { slugify } from "./players";
import { assertFeatureOpen } from "./schedules";

export interface SparringDto {
  readonly id: string;
  readonly clubName: string;
  readonly coach: string | null;
  readonly captainName: string;
  readonly contact1: string;
  readonly contact2: string | null;
  readonly waUrl1: string;
  readonly waUrl2: string | null;
  readonly preferredDate: string | null;
  readonly preferredTime: string;
  readonly format: string;
  readonly mode: string;
  readonly lineupText: string | null;
  readonly staffText: string | null;
  readonly notes: string | null;
  readonly status: string;
  readonly logoUrl: string | null;
  readonly createdAt: number;
}

function toSparringDto(row: SparringRow): SparringDto {
  const waMsg = `Halo ${row.captainName} (Manajemen ${row.clubName}), tim kami ingin mengajak sparring Flash Peak (${row.format}, ${row.mode}).`;
  return {
    id: row.id,
    clubName: row.clubName,
    coach: row.coach,
    captainName: row.captainName,
    contact1: row.contact1,
    contact2: row.contact2,
    waUrl1: toWhatsAppUrl(row.contact1, waMsg),
    waUrl2: row.contact2 ? toWhatsAppUrl(row.contact2, waMsg) : null,
    preferredDate: row.preferredDate,
    preferredTime: row.preferredTime,
    format: row.format,
    mode: row.mode,
    lineupText: row.lineupText,
    staffText: row.staffText,
    notes: row.notes,
    status: row.status,
    logoUrl: row.logoUrl,
    createdAt: row.createdAt.getTime(),
  };
}

export async function listSparringListings(db: AppDb): Promise<SparringDto[]> {
  const rows = await db
    .select()
    .from(sparringListings)
    .orderBy(desc(sparringListings.createdAt))
    .limit(100);
  return rows.map(toSparringDto);
}

export async function createSparringListing(
  db: AppDb,
  input: SparringCreateInput,
  now = new Date()
): Promise<SparringDto> {
  await assertFeatureOpen(db, "sparring", now);
  const id = randomUUID();

  await db.transaction(async (tx) => {
    await tx.insert(sparringListings).values({
      id,
      clubName: input.clubName,
      coach: input.coach,
      captainName: input.captainName,
      contact1: input.contact1,
      contact2: input.contact2,
      preferredDate: input.preferredDate,
      preferredTime: input.preferredTime,
      format: input.format,
      mode: input.mode,
      lineupText: input.lineupText,
      staffText: input.staffText,
      notes: input.notes,
      status: "Buka",
      logoUrl: input.logoUrl,
      logoPublicId: input.logoPublicId,
      createdAt: now,
    });

    await tx.insert(mediaPosts).values({
      id: randomUUID(),
      slug: slugify(`sparring-${input.clubName}`),
      title: `Sparring Dibuka: ${input.clubName} Cari Lawan (${input.format})`,
      category: "SPARRING",
      characterKey: null,
      description: `Tim ${input.clubName} membuka jadwal sparring (${input.format}, ${input.mode}, jam ${input.preferredTime}). Manajer/Kapten: ${input.captainName}. Hubungi langsung di papan Sparring.`,
      isAuto: true,
      assetsJson: "[]",
      views: 0,
      createdAt: now,
    });

    await recordAuditLog(tx as unknown as AppDb, {
      category: "Sparring",
      actor: input.captainName,
      summary: `Tim ${input.clubName} membuka jadwal sparring (${input.format}, ${input.mode}).`,
    });
  });

  const rows = await db
    .select()
    .from(sparringListings)
    .where(eq(sparringListings.id, id))
    .limit(1);
  if (!rows[0]) {
    throw new ServiceError(
      500,
      "SPARRING_CREATE_FAILED",
      "Gagal memuat jadwal sparring."
    );
  }
  return toSparringDto(rows[0]);
}

export async function updateSparringStatus(
  db: AppDb,
  id: string,
  status: "Buka" | "Penuh" | "Selesai"
): Promise<SparringDto> {
  const existing = await db
    .select()
    .from(sparringListings)
    .where(eq(sparringListings.id, id))
    .limit(1);
  if (!existing[0]) {
    throw new ServiceError(404, "NOT_FOUND", "Data sparring tidak ditemukan.");
  }
  await db
    .update(sparringListings)
    .set({ status })
    .where(eq(sparringListings.id, id));
  await recordAuditLog(db, {
    category: "Sparring",
    actor: "Admin",
    summary: `Admin mengubah status sparring ${existing[0].clubName} menjadi ${status}.`,
  });
  return toSparringDto({ ...existing[0], status });
}

export async function deleteSparringListing(
  db: AppDb,
  id: string
): Promise<void> {
  const existing = await db
    .select({ id: sparringListings.id, clubName: sparringListings.clubName })
    .from(sparringListings)
    .where(eq(sparringListings.id, id))
    .limit(1);
  if (!existing[0]) {
    throw new ServiceError(404, "NOT_FOUND", "Data sparring tidak ditemukan.");
  }
  await db.delete(sparringListings).where(eq(sparringListings.id, id));
  await recordAuditLog(db, {
    category: "Sparring",
    actor: "Admin",
    summary: `Admin menghapus jadwal sparring ${existing[0].clubName}.`,
  });
}
