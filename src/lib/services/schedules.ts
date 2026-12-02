import { eq } from "drizzle-orm";
import type { AppDb } from "@/db/client";
import { appSettings } from "@/db/schema";
import {
  DEFAULT_OPEN_SCHEDULE,
  evaluateSchedule,
  type ScheduleConfig,
  type ScheduleEvaluation,
} from "@/lib/domain/schedule";
import { scheduleConfigSchema } from "@/lib/validators/sparring-schedule";
import { recordAuditLog } from "./analytics";
import { ServiceError } from "./http";

export type ScheduleFeatureKey = "sparring" | "transfer";

function settingKeyFor(feature: ScheduleFeatureKey): string {
  return `schedule_${feature}`;
}

export async function getScheduleConfig(
  db: AppDb,
  feature: ScheduleFeatureKey
): Promise<ScheduleConfig> {
  const rows = await db
    .select()
    .from(appSettings)
    .where(eq(appSettings.key, settingKeyFor(feature)))
    .limit(1);
  const raw = rows[0]?.valueJson;
  if (!raw) return DEFAULT_OPEN_SCHEDULE;

  const parsed = scheduleConfigSchema.safeParse(JSON.parse(raw));
  return parsed.success ? parsed.data : DEFAULT_OPEN_SCHEDULE;
}

export async function saveScheduleConfig(
  db: AppDb,
  feature: ScheduleFeatureKey,
  config: ScheduleConfig
): Promise<ScheduleConfig> {
  // Validate range/time consistency before persisting
  evaluateSchedule(config, new Date());
  const now = new Date();
  await db
    .insert(appSettings)
    .values({
      key: settingKeyFor(feature),
      valueJson: JSON.stringify(config),
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: appSettings.key,
      set: { valueJson: JSON.stringify(config), updatedAt: now },
    });

  await recordAuditLog(db, {
    category: "Admin",
    actor: "Admin",
    summary: `Admin memperbarui jadwal ${feature} ke mode "${config.mode}".`,
  });

  return config;
}

export async function checkFeatureAvailability(
  db: AppDb,
  feature: ScheduleFeatureKey,
  now = new Date()
): Promise<{
  readonly config: ScheduleConfig;
  readonly evaluation: ScheduleEvaluation;
}> {
  const config = await getScheduleConfig(db, feature);
  const evaluation = evaluateSchedule(config, now);
  return { config, evaluation };
}

export async function assertFeatureOpen(
  db: AppDb,
  feature: ScheduleFeatureKey,
  now = new Date()
): Promise<void> {
  const { evaluation } = await checkFeatureAvailability(db, feature, now);
  if (!evaluation.isOpen) {
    const label =
      feature === "sparring" ? "Pendaftaran Sparring" : "Transfer Pemain";
    throw new ServiceError(
      403,
      "SCHEDULE_CLOSED",
      `${label} sedang ditutup. ${evaluation.reason} (${evaluation.summary})`
    );
  }
}
