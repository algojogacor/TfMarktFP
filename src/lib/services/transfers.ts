import { randomUUID } from "node:crypto";
import { desc, eq } from "drizzle-orm";
import type { AppDb } from "@/db/client";
import { clubs, mediaPosts, players, transfers } from "@/db/schema";
import { calculatePlayerValuation, formatRupiah } from "@/lib/domain/pricing";
import type { TransferExecuteInput } from "@/lib/validators/transfer-media";
import { recordAuditLog } from "./analytics";
import { ServiceError } from "./http";
import { slugify } from "./players";
import { assertFeatureOpen } from "./schedules";

export interface ExecutedTransferResult {
  readonly transferId: string;
  readonly playerNick: string;
  readonly fromClubName: string;
  readonly toClubName: string;
  readonly transferValue: number;
  readonly totalPaid: number;
  readonly playerShare: number;
  readonly managementShare: number;
  readonly adminShare: number;
  readonly mediaSlug: string;
  readonly mediaTitle: string;
}

export async function listTransfers(db: AppDb, limit = 50) {
  return db
    .select()
    .from(transfers)
    .orderBy(desc(transfers.createdAt))
    .limit(Math.min(Math.max(1, limit), 200));
}

export async function executePlayerTransfer(
  db: AppDb,
  input: TransferExecuteInput,
  now = new Date()
): Promise<ExecutedTransferResult> {
  await assertFeatureOpen(db, "transfer", now);

  const playerRows = await db
    .select()
    .from(players)
    .where(eq(players.id, input.playerId))
    .limit(1);
  const player = playerRows[0];
  if (!player) {
    throw new ServiceError(404, "NOT_FOUND", "Player tidak ditemukan.");
  }

  let fromClubName = player.isFreeAgent ? "Free Agent" : "Tanpa Club";
  if (player.clubId) {
    const fromClub = await db
      .select({ name: clubs.name })
      .from(clubs)
      .where(eq(clubs.id, player.clubId))
      .limit(1);
    if (fromClub[0]) fromClubName = fromClub[0].name;
  }

  let toClubId: string | null = null;
  let toClubName = "Free Agent";
  let nextIsFreeAgent = true;

  if (!input.toFreeAgent) {
    if (!input.toClubId) {
      throw new ServiceError(
        400,
        "TARGET_CLUB_REQUIRED",
        "Pilih club tujuan atau aktifkan opsi menjadi Free Agent."
      );
    }
    const targetClub = await db
      .select({ id: clubs.id, name: clubs.name })
      .from(clubs)
      .where(eq(clubs.id, input.toClubId))
      .limit(1);
    if (!targetClub[0]) {
      throw new ServiceError(
        404,
        "CLUB_NOT_FOUND",
        "Club tujuan tidak ditemukan."
      );
    }
    if (player.clubId === targetClub[0].id && !player.isFreeAgent) {
      throw new ServiceError(
        400,
        "SAME_CLUB",
        "Player sudah berada di club tujuan tersebut."
      );
    }
    toClubId = targetClub[0].id;
    toClubName = targetClub[0].name;
    nextIsFreeAgent = false;
  }

  // Server-authoritative Aturan A-E valuation based on player's CURRENT status
  const valuation = calculatePlayerValuation({
    isFreeAgent: player.isFreeAgent,
    rating: player.rating,
    starsWc: player.starsWc,
    mvpCount: player.mvpCount,
    matchRanked: player.matchRanked,
    juara: player.juara,
    runnerUp: player.runnerUp,
    peringkat3: player.peringkat3,
    besar4: player.besar4,
  });

  const transferId = randomUUID();
  const mediaSlug = slugify(`here-we-go-${player.nick}-ke-${toClubName}`);
  const mediaTitle = `HERE WE GO: ${player.nick} Resmi ke ${toClubName}!`;
  const splitDetail = player.isFreeAgent
    ? `Player (77%): ${formatRupiah(valuation.split.player)} • Admin (23%): ${formatRupiah(valuation.split.admin)}`
    : `Player (72%): ${formatRupiah(valuation.split.player)} • Manajemen ${fromClubName} (22%): ${formatRupiah(valuation.split.management)} • Admin (6%): ${formatRupiah(valuation.split.admin)}`;

  const mediaDesc = `Transfer resmi disahkan Admin! ${player.nick} (${player.position}, Rating ${player.rating.toFixed(1)}) berpindah dari ${fromClubName} menuju ${toClubName} dengan total biaya ${formatRupiah(valuation.split.totalPaid)}. Rincian pembagian: ${splitDetail}.${input.note ? ` Catatan: ${input.note}` : ""}`;

  await db.transaction(async (tx) => {
    await tx
      .update(players)
      .set({
        clubId: toClubId,
        isFreeAgent: nextIsFreeAgent,
        transferStatus: "Tidak Dijual",
        updatedAt: now,
      })
      .where(eq(players.id, player.id));

    await tx.insert(transfers).values({
      id: transferId,
      playerId: player.id,
      playerNick: player.nick,
      fromClubName,
      toClubName,
      isFreeAgent: player.isFreeAgent,
      transferValue: valuation.transferRp,
      totalPaid: valuation.split.totalPaid,
      playerShare: valuation.split.player,
      managementShare: valuation.split.management,
      adminShare: valuation.split.admin,
      note: input.note,
      createdAt: now,
    });

    await tx.insert(mediaPosts).values({
      id: randomUUID(),
      slug: mediaSlug,
      title: mediaTitle,
      category: "TRANSFER PLAYER",
      characterKey: player.characterKey,
      description: mediaDesc,
      isAuto: true,
      assetsJson: "[]",
      views: 0,
      createdAt: now,
    });

    await recordAuditLog(tx as unknown as AppDb, {
      category: "Transfer",
      actor: "Admin",
      summary: `Transfer resmi ${player.nick}: ${fromClubName} → ${toClubName} (${formatRupiah(valuation.split.totalPaid)}).`,
      meta: {
        transferId,
        playerId: player.id,
        totalPaid: valuation.split.totalPaid,
      },
    });
  });

  return {
    transferId,
    playerNick: player.nick,
    fromClubName,
    toClubName,
    transferValue: valuation.transferRp,
    totalPaid: valuation.split.totalPaid,
    playerShare: valuation.split.player,
    managementShare: valuation.split.management,
    adminShare: valuation.split.admin,
    mediaSlug,
    mediaTitle,
  };
}
