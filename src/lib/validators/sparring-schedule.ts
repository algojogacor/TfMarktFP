import { z } from "zod";
import {
  optionalContactSchema,
  optionalSafeHttpUrl,
  optionalTrimmedString,
  requiredContactSchema,
} from "./common";

export const SPARRING_FORMATS = ["5v5", "6v6", "11v11", "Bebas"] as const;
export const SPARRING_MODES = [
  "Online / Room FP",
  "Online + Live",
  "Offline",
] as const;
export const SPARRING_STATUSES = ["Buka", "Penuh", "Selesai"] as const;

export const sparringCreateSchema = z.object({
  clubName: z.string().trim().min(2, "Nama tim/club wajib diisi.").max(60),
  coach: optionalTrimmedString(60),
  captainName: z
    .string()
    .trim()
    .min(2, "Nama manajer/kapten wajib diisi.")
    .max(60),
  contact1: requiredContactSchema,
  contact2: optionalContactSchema,
  preferredDate: optionalTrimmedString(20),
  preferredTime: z.string().trim().min(2).max(40).default("Fleksibel"),
  format: z.enum(SPARRING_FORMATS).default("5v5"),
  mode: z.enum(SPARRING_MODES).default("Online / Room FP"),
  lineupText: optionalTrimmedString(800),
  staffText: optionalTrimmedString(400),
  notes: optionalTrimmedString(600),
  logoUrl: optionalSafeHttpUrl,
  logoPublicId: optionalTrimmedString(200),
});

export const sparringStatusUpdateSchema = z.object({
  status: z.enum(SPARRING_STATUSES),
});

const isoDateOptional = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD.")
  .nullable()
  .optional()
  .transform((v) => v ?? null);

const timeHhMm = z
  .string()
  .trim()
  .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Format jam harus HH:MM.");

export const scheduleConfigSchema = z.object({
  mode: z.enum(["buka", "tutup", "jadwal"]),
  days: z.array(z.number().int().min(0).max(6)).max(7),
  startDate: isoDateOptional,
  endDate: isoDateOptional,
  startTime: timeHhMm.default("00:00"),
  endTime: timeHhMm.default("23:59"),
});

export type SparringCreateInput = z.infer<typeof sparringCreateSchema>;
export type ScheduleConfigInput = z.infer<typeof scheduleConfigSchema>;
