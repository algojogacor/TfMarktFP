import { randomUUID } from "node:crypto";
import type { PlayerRow } from "@/db/schema";
import {
  getCharacterByKey,
  maskContact,
  type GameCharacter,
} from "@/lib/domain/characters";
import {
  calculatePlayerValuation,
  type PlayerValuation,
} from "@/lib/domain/pricing";

export interface PlayerDto {
  readonly id: string;
  readonly uid: string;
  readonly nick: string;
  readonly position: string;
  readonly clubId: string | null;
  readonly clubName: string;
  readonly clubTag: string | null;
  readonly isFreeAgent: boolean;
  readonly characterKey: string;
  readonly character: GameCharacter | null;
  readonly rating: number;
  readonly starsWc: number;
  readonly mvpCount: number;
  readonly matchRanked: number;
  readonly totalMatch: number;
  readonly trophyCount: number;
  readonly rankRating: string | null;
  readonly juara: number;
  readonly runnerUp: number;
  readonly peringkat3: number;
  readonly besar4: number;
  readonly besar8: number;
  readonly besar16: number;
  readonly achievementText: string | null;
  readonly tournamentStats: string | null;
  readonly transferStatus: string;
  readonly tiktok: string | null;
  readonly instagram: string | null;
  readonly playerContact: string;
  readonly managerContact: string;
  readonly avatarUrl: string | null;
  readonly verified: boolean;
  readonly active: boolean;
  readonly valuation: PlayerValuation;
  readonly createdAt: number;
  readonly updatedAt: number;
}

export function slugify(text: string): string {
  const base = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  const suffix = randomUUID().slice(0, 6);
  return `${base || "post"}-${suffix}`;
}

export function toPlayerDto(
  row: PlayerRow,
  clubMap: Map<string, { readonly name: string; readonly tag: string }>,
  isAdmin: boolean
): PlayerDto {
  const club = row.clubId ? clubMap.get(row.clubId) : undefined;
  const valuation = calculatePlayerValuation({
    isFreeAgent: row.isFreeAgent,
    rating: row.rating,
    starsWc: row.starsWc,
    mvpCount: row.mvpCount,
    matchRanked: row.matchRanked,
    juara: row.juara,
    runnerUp: row.runnerUp,
    peringkat3: row.peringkat3,
    besar4: row.besar4,
  });

  return {
    id: row.id,
    uid: row.uid,
    nick: row.nick,
    position: row.position,
    clubId: row.clubId,
    clubName: row.isFreeAgent ? "Free Agent" : (club?.name ?? "Tanpa Club"),
    clubTag: row.isFreeAgent ? "FA" : (club?.tag ?? null),
    isFreeAgent: row.isFreeAgent,
    characterKey: row.characterKey,
    character: getCharacterByKey(row.characterKey),
    rating: row.rating,
    starsWc: row.starsWc,
    mvpCount: row.mvpCount,
    matchRanked: row.matchRanked,
    totalMatch: row.totalMatch,
    trophyCount: row.trophyCount,
    rankRating: row.rankRating,
    juara: row.juara,
    runnerUp: row.runnerUp,
    peringkat3: row.peringkat3,
    besar4: row.besar4,
    besar8: row.besar8,
    besar16: row.besar16,
    achievementText: row.achievementText,
    tournamentStats: row.tournamentStats,
    transferStatus: row.transferStatus,
    tiktok: row.tiktok,
    instagram: row.instagram,
    playerContact: isAdmin
      ? (row.playerContact ?? "-")
      : maskContact(row.playerContact),
    managerContact: isAdmin
      ? (row.managerContact ?? "-")
      : maskContact(row.managerContact),
    avatarUrl: row.avatarUrl,
    verified: row.verified,
    active: row.active,
    valuation,
    createdAt: row.createdAt.getTime(),
    updatedAt: row.updatedAt.getTime(),
  };
}
