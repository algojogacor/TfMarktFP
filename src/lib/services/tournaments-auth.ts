import { eq } from "drizzle-orm";
import type { AppDb } from "@/db/client";
import { appSettings, tournaments } from "@/db/schema";
import { hashSecret, verifySecret } from "@/lib/auth/crypto";
import { recordAuditLog } from "./analytics";
import { ServiceError } from "./http";

const MASTER_CODE_SETTING_KEY = "master_committee_code_hash";

export async function setMasterCommitteeCode(
  db: AppDb,
  plainCode: string
): Promise<void> {
  if (plainCode.trim().length < 4) {
    throw new ServiceError(
      400,
      "INVALID_CODE",
      "Kode Panitia Master minimal 4 karakter."
    );
  }
  const now = new Date();
  const payload = JSON.stringify({ hash: hashSecret(plainCode.trim()) });
  await db
    .insert(appSettings)
    .values({
      key: MASTER_CODE_SETTING_KEY,
      valueJson: payload,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: appSettings.key,
      set: { valueJson: payload, updatedAt: now },
    });
  await recordAuditLog(db, {
    category: "Admin",
    actor: "Admin",
    summary: "Admin memperbarui Kode Panitia Master turnamen.",
  });
}

export async function verifyMasterCommitteeCode(
  db: AppDb,
  plainCode: string | null | undefined
): Promise<boolean> {
  if (!plainCode) return false;
  const rows = await db
    .select()
    .from(appSettings)
    .where(eq(appSettings.key, MASTER_CODE_SETTING_KEY))
    .limit(1);
  if (!rows[0]) return false;
  try {
    const parsed = JSON.parse(rows[0].valueJson) as { hash?: string };
    return Boolean(parsed.hash && verifySecret(plainCode.trim(), parsed.hash));
  } catch {
    return false;
  }
}

export async function assertCanManageTournament(
  db: AppDb,
  tournamentId: string,
  isAdmin: boolean,
  committeeCode: string | null | undefined
) {
  const rows = await db
    .select()
    .from(tournaments)
    .where(eq(tournaments.id, tournamentId))
    .limit(1);
  const trn = rows[0];
  if (!trn) {
    throw new ServiceError(404, "NOT_FOUND", "Turnamen tidak ditemukan.");
  }
  if (isAdmin) return trn;
  if (
    committeeCode &&
    verifySecret(committeeCode.trim(), trn.committeeCodeHash)
  ) {
    return trn;
  }
  throw new ServiceError(
    403,
    "FORBIDDEN",
    "Diperlukan sesi Admin atau Kode Panitia turnamen yang valid."
  );
}
