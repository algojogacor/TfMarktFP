import { z } from "zod";
import { CHARACTER_KEYS } from "@/lib/domain/characters";
import { optionalSafeHttpUrl, optionalTrimmedString } from "./common";

export const MEDIA_CATEGORIES = [
  "TRANSFER PLAYER",
  "NEGOSIASI PLAYER",
  "REKRUT PLAYER",
  "BERITA",
  "HIGHLIGHT",
  "SPARRING",
  "TURNAMEN",
] as const;

export const transferExecuteSchema = z.object({
  playerId: z.string().trim().min(1, "Player wajib dipilih."),
  toClubId: optionalTrimmedString(64),
  toFreeAgent: z.boolean().default(false),
  note: optionalTrimmedString(300),
});

export const mediaAssetSchema = z.object({
  url: z
    .string()
    .trim()
    .refine(
      (v) => {
        try {
          const u = new URL(v);
          return u.protocol === "https:" || u.protocol === "http:";
        } catch {
          return false;
        }
      },
      { message: "URL aset harus http/https." }
    ),
  publicId: optionalTrimmedString(200),
  type: z.enum(["image", "video"]).default("image"),
});

export const mediaCreateSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Judul berita wajib minimal 3 karakter.")
    .max(140),
  category: z.enum(MEDIA_CATEGORIES).default("BERITA"),
  characterKey: z.enum(CHARACTER_KEYS).optional().nullable(),
  description: z.string().trim().min(3, "Deskripsi wajib diisi.").max(2000),
  externalLink: optionalSafeHttpUrl,
  assets: z.array(mediaAssetSchema).max(6).default([]),
});

export type TransferExecuteInput = z.infer<typeof transferExecuteSchema>;
export type MediaCreateInput = z.infer<typeof mediaCreateSchema>;
