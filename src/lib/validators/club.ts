import { z } from "zod";
import {
  optionalContactSchema,
  optionalSafeHttpUrl,
  optionalTrimmedString,
} from "./common";

export const clubCreateSchema = z.object({
  name: z.string().trim().min(2, "Nama club wajib diisi.").max(60),
  tag: z.string().trim().min(2, "Tag club wajib 2–8 karakter.").max(8),
  manager: z.string().trim().min(2, "Nama manajer wajib diisi.").max(60),
  contact: optionalContactSchema,
  city: optionalTrimmedString(60),
  description: optionalTrimmedString(500),
  logoUrl: optionalSafeHttpUrl,
  logoPublicId: optionalTrimmedString(200),
});

export const clubUpdateSchema = clubCreateSchema.partial();

export type ClubCreateInput = z.infer<typeof clubCreateSchema>;
export type ClubUpdateInput = z.infer<typeof clubUpdateSchema>;
