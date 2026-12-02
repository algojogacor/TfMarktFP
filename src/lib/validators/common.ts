import { z } from "zod";
import { normalizeContactDigits } from "@/lib/domain/characters";

export const optionalTrimmedString = (maxLength: number) =>
  z
    .string()
    .trim()
    .max(maxLength)
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null));

export const optionalContactSchema = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((v) => (v && v.length > 0 ? v : null))
  .refine(
    (v) => {
      if (v === null) return true;
      try {
        normalizeContactDigits(v);
        return true;
      } catch {
        return false;
      }
    },
    {
      message: "Nomor WhatsApp harus 10–15 digit angka (contoh: 081234567890).",
    }
  )
  .transform((v) => (v === null ? null : normalizeContactDigits(v)));

export const requiredContactSchema = z
  .string()
  .trim()
  .min(
    10,
    "Nomor WhatsApp wajib diisi minimal 10 digit (contoh: 081234567890)."
  )
  .refine(
    (v) => {
      try {
        normalizeContactDigits(v);
        return true;
      } catch {
        return false;
      }
    },
    {
      message: "Nomor WhatsApp harus 10–15 digit angka (contoh: 081234567890).",
    }
  )
  .transform((v) => normalizeContactDigits(v));

export const optionalSafeHttpUrl = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((v) => (v && v.length > 0 ? v : null))
  .refine(
    (v) => {
      if (v === null) return true;
      try {
        const parsed = new URL(v);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "Tautan harus berupa URL http:// atau https:// yang valid." }
  );

export const nonNegativeInt = (max = 100_000) =>
  z.coerce.number().int().min(0).max(max).default(0);
