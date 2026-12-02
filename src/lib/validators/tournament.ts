import { z } from "zod";
import { PLAYER_POSITIONS } from "@/lib/domain/characters";
import {
  MAX_TOURNAMENT_TEAMS,
  MIN_TOURNAMENT_TEAMS,
  TOURNAMENT_FORMATS,
  TOURNAMENT_STATUSES,
} from "@/lib/domain/tournament";
import {
  nonNegativeInt,
  optionalContactSchema,
  optionalSafeHttpUrl,
  optionalTrimmedString,
} from "./common";

export const tournamentCreateSchema = z.object({
  name: z.string().trim().min(3, "Nama turnamen minimal 3 karakter.").max(80),
  format: z.enum(TOURNAMENT_FORMATS),
  maxTeams: z.coerce
    .number()
    .int()
    .min(MIN_TOURNAMENT_TEAMS)
    .max(MAX_TOURNAMENT_TEAMS)
    .default(16),
  description: optionalTrimmedString(600),
  committeeCode: z
    .string()
    .trim()
    .min(4, "Kode panitia minimal 4 karakter.")
    .max(40),
  masterCode: optionalTrimmedString(40),
});

export const tournamentStatusSchema = z.object({
  status: z.enum(TOURNAMENT_STATUSES),
  committeeCode: optionalTrimmedString(40),
});

export const tournamentTeamRegisterSchema = z.object({
  name: z.string().trim().min(2, "Nama tim wajib diisi.").max(60),
  managerName: optionalTrimmedString(60),
  contact: optionalContactSchema,
  logoUrl: optionalSafeHttpUrl,
});

export const tournamentPlayerRegisterSchema = z.object({
  teamId: z.string().trim().min(1, "Tim wajib dipilih."),
  nick: z.string().trim().min(2, "Nick pemain wajib diisi.").max(50),
  position: z.enum(PLAYER_POSITIONS).default("ST"),
  photoUrl: optionalSafeHttpUrl,
});

export const tournamentMatchScoreSchema = z.object({
  matchId: z.string().trim().min(1),
  homeGoals: z.coerce.number().int().min(0).max(99),
  awayGoals: z.coerce.number().int().min(0).max(99),
  penaltiesWinner: optionalTrimmedString(60),
  committeeCode: optionalTrimmedString(40),
});

export const tournamentStatSchema = z.object({
  matchId: optionalTrimmedString(64),
  playerNick: z.string().trim().min(2).max(50),
  teamName: z.string().trim().min(2).max(60),
  goals: nonNegativeInt(50),
  assists: nonNegativeInt(50),
  saves: nonNegativeInt(100),
  committeeCode: optionalTrimmedString(40),
});

export const tournamentVoteSchema = z.object({
  playerNick: z.string().trim().min(2).max(50),
  teamName: z.string().trim().min(2).max(60),
  voterToken: z.string().trim().min(8).max(120),
});
