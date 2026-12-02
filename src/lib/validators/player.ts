import { z } from "zod";
import {
  CHARACTER_KEYS,
  PLAYER_POSITIONS,
  TRANSFER_STATUSES,
} from "@/lib/domain/characters";
import {
  MAX_RATING,
  MIN_RATING,
  MIN_WORLD_CLASS_STARS,
} from "@/lib/domain/pricing";
import {
  nonNegativeInt,
  optionalContactSchema,
  optionalSafeHttpUrl,
  optionalTrimmedString,
} from "./common";

const ratingSchema = z.coerce
  .number()
  .min(MIN_RATING, `Rating minimal ${MIN_RATING}`)
  .max(MAX_RATING, `Rating maksimal ${MAX_RATING}`)
  .refine((r) => Math.abs(r * 10 - Math.round(r * 10)) < 1e-6, {
    message: "Rating harus kelipatan 0.1 (contoh: 7.9, 8.0).",
  });

export const playerRegistrationSchema = z.object({
  uid: z.string().trim().min(2, "UID wajib diisi.").max(40),
  nick: z.string().trim().min(2, "Nick wajib diisi.").max(50),
  position: z.enum(PLAYER_POSITIONS),
  clubId: optionalTrimmedString(64),
  isFreeAgent: z.boolean().default(false),
  characterKey: z.enum(CHARACTER_KEYS),
  rating: ratingSchema,
  starsWc: z.coerce
    .number()
    .int()
    .min(
      MIN_WORLD_CLASS_STARS,
      `Minimal Rank World Class Bintang ${MIN_WORLD_CLASS_STARS}.`
    )
    .max(99_999),
  mvpCount: nonNegativeInt(),
  matchRanked: nonNegativeInt(),
  totalMatch: nonNegativeInt(),
  trophyCount: nonNegativeInt(10_000),
  rankRating: optionalTrimmedString(40),
  juara: nonNegativeInt(500),
  runnerUp: nonNegativeInt(500),
  peringkat3: nonNegativeInt(500),
  besar4: nonNegativeInt(500),
  besar8: nonNegativeInt(500),
  besar16: nonNegativeInt(500),
  achievementText: optionalTrimmedString(600),
  tournamentStats: optionalTrimmedString(600),
  transferStatus: z.enum(TRANSFER_STATUSES).default("Siap Ditransfer"),
  tiktok: optionalTrimmedString(80),
  instagram: optionalTrimmedString(80),
  playerContact: optionalContactSchema,
  managerContact: optionalContactSchema,
  avatarUrl: optionalSafeHttpUrl,
  avatarPublicId: optionalTrimmedString(200),
});

export const playerAdminUpdateSchema = playerRegistrationSchema
  .partial()
  .extend({
    verified: z.boolean().optional(),
    active: z.boolean().optional(),
  });

export type PlayerRegistrationInput = z.infer<typeof playerRegistrationSchema>;
export type PlayerAdminUpdateInput = z.infer<typeof playerAdminUpdateSchema>;
