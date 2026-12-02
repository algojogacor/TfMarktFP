export type MarketTierCode = "E" | "D" | "C" | "B" | "A" | "S" | "SS";

export interface MarketTier {
  readonly tier: MarketTierCode;
  readonly plus: number;
  readonly min: number;
  readonly max: number;
  readonly minTenths: number;
  readonly maxTenths: number;
  readonly base: number;
  readonly step: number;
}

export const MIN_RATING = 5.9;
export const MAX_RATING = 9.9;
export const MIN_WORLD_CLASS_STARS = 25;
export const FREE_AGENT_MARKET_VALUE = 2_500;
export const ADMIN_FIXED_FEE = 225;
export const FREE_AGENT_ACHIEVEMENT_BONUS = 225;

export const CLUB_ACHIEVEMENT_RATES = {
  juara: 7_200,
  runnerUp: 3_600,
  peringkat3: 2_400,
  besar4: 1_200,
} as const;

export const MARKET_TIERS: readonly MarketTier[] = [
  {
    tier: "E",
    plus: 0,
    min: 5.9,
    max: 6.3,
    minTenths: 59,
    maxTenths: 63,
    base: 2_250,
    step: 225,
  },
  {
    tier: "D",
    plus: 1,
    min: 6.4,
    max: 6.8,
    minTenths: 64,
    maxTenths: 68,
    base: 3_650,
    step: 500,
  },
  {
    tier: "C",
    plus: 2,
    min: 6.9,
    max: 7.3,
    minTenths: 69,
    maxTenths: 73,
    base: 6_350,
    step: 700,
  },
  {
    tier: "B",
    plus: 3,
    min: 7.4,
    max: 7.8,
    minTenths: 74,
    maxTenths: 78,
    base: 10_350,
    step: 1_200,
  },
  {
    tier: "A",
    plus: 4,
    min: 7.9,
    max: 8.3,
    minTenths: 79,
    maxTenths: 83,
    base: 17_750,
    step: 2_400,
  },
  {
    tier: "S",
    plus: 5,
    min: 8.4,
    max: 8.9,
    minTenths: 84,
    maxTenths: 89,
    base: 30_750,
    step: 3_600,
  },
  {
    tier: "SS",
    plus: 6,
    min: 9.0,
    max: 9.9,
    minTenths: 90,
    maxTenths: 99,
    base: 55_950,
    step: 7_200,
  },
] as const;

export interface AchievementCounts {
  readonly juara: number;
  readonly runnerUp: number;
  readonly peringkat3: number;
  readonly besar4: number;
}

export interface PlayerPricingInput extends AchievementCounts {
  readonly isFreeAgent: boolean;
  readonly rating: number;
  readonly starsWc: number;
  readonly mvpCount: number;
  readonly matchRanked: number;
}

export interface TransferSplit {
  readonly transferRp: number;
  readonly adminFixedFee: number;
  readonly totalPaid: number;
  readonly player: number;
  readonly management: number;
  readonly admin: number;
}

export interface PlayerValuation {
  readonly tier: MarketTier | null;
  readonly tierLabel: string;
  readonly ratingPoints: number;
  readonly marketRp: number;
  readonly prestasiRp: number;
  readonly transferRp: number;
  readonly split: TransferSplit;
}

function assertNonNegativeInt(value: number, fieldName: string): number {
  if (!Number.isInteger(value) || value < 0) {
    throw new RangeError(
      `${fieldName} harus bilangan bulat >= 0 (diterima: ${String(value)})`
    );
  }
  return value;
}

function toValidRatingTenths(rating: number): number | null {
  if (!Number.isFinite(rating)) return null;
  const scaled = rating * 10;
  const tenths = Math.round(scaled);
  if (Math.abs(scaled - tenths) > 1e-6 || tenths < 59 || tenths > 99) {
    return null;
  }
  return tenths;
}

export function tierOf(rating: number): MarketTier | null {
  const tenths = toValidRatingTenths(rating);
  if (tenths === null) return null;
  return (
    MARKET_TIERS.find(
      (tier) => tenths >= tier.minTenths && tenths <= tier.maxTenths
    ) ?? null
  );
}

export function formatTierLabel(rating: number): string {
  const tier = tierOf(rating);
  return tier
    ? `Tier ${tier.tier} [+${tier.plus}]`
    : "Belum masuk Tier (min Rating 5.9)";
}

export function marketValue(input: {
  readonly rating: number;
  readonly isFreeAgent: boolean;
}): number {
  if (input.isFreeAgent) return FREE_AGENT_MARKET_VALUE;
  const tenths = toValidRatingTenths(input.rating);
  const tier = tenths === null ? null : tierOf(input.rating);
  if (tenths === null || !tier) {
    throw new RangeError(
      `Rating tidak valid: ${String(input.rating)}. Wajib 5.9–9.9 dengan kelipatan 0.1.`
    );
  }
  return tier.base + (tenths - tier.minTenths) * tier.step;
}

export function achievementBonus(
  input: AchievementCounts & { readonly isFreeAgent: boolean }
): number {
  const juara = assertNonNegativeInt(input.juara, "juara");
  const runnerUp = assertNonNegativeInt(input.runnerUp, "runnerUp");
  const peringkat3 = assertNonNegativeInt(input.peringkat3, "peringkat3");
  const besar4 = assertNonNegativeInt(input.besar4, "besar4");

  if (input.isFreeAgent) {
    return (
      (juara + runnerUp + peringkat3 + besar4) * FREE_AGENT_ACHIEVEMENT_BONUS
    );
  }
  return (
    juara * CLUB_ACHIEVEMENT_RATES.juara +
    runnerUp * CLUB_ACHIEVEMENT_RATES.runnerUp +
    peringkat3 * CLUB_ACHIEVEMENT_RATES.peringkat3 +
    besar4 * CLUB_ACHIEVEMENT_RATES.besar4
  );
}

export function transferValue(input: PlayerPricingInput): number {
  const marketRp = marketValue({
    rating: input.rating,
    isFreeAgent: input.isFreeAgent,
  });
  const prestasiRp = achievementBonus(input);
  if (input.isFreeAgent) return marketRp + prestasiRp;

  const starsWc = assertNonNegativeInt(input.starsWc, "starsWc");
  const mvpCount = assertNonNegativeInt(input.mvpCount, "mvpCount");
  const matchRanked = assertNonNegativeInt(input.matchRanked, "matchRanked");
  return (
    Math.round(input.rating * 100) +
    marketRp +
    starsWc +
    mvpCount +
    matchRanked +
    prestasiRp
  );
}

export function transferSplit(
  transferRp: number,
  isFreeAgent: boolean
): TransferSplit {
  const validatedTransfer = assertNonNegativeInt(transferRp, "transferRp");
  const totalPaid = validatedTransfer + ADMIN_FIXED_FEE;

  if (isFreeAgent) {
    const player = Math.round(totalPaid * 0.77);
    return {
      transferRp: validatedTransfer,
      adminFixedFee: ADMIN_FIXED_FEE,
      totalPaid,
      player,
      management: 0,
      admin: totalPaid - player,
    };
  }

  const player = Math.round(totalPaid * 0.72);
  const management = Math.round(totalPaid * 0.22);
  return {
    transferRp: validatedTransfer,
    adminFixedFee: ADMIN_FIXED_FEE,
    totalPaid,
    player,
    management,
    admin: totalPaid - player - management,
  };
}

export function calculatePlayerValuation(
  input: PlayerPricingInput
): PlayerValuation {
  const marketRp = marketValue({
    rating: input.rating,
    isFreeAgent: input.isFreeAgent,
  });
  const prestasiRp = achievementBonus(input);
  const transferRp = transferValue(input);
  const split = transferSplit(transferRp, input.isFreeAgent);

  return {
    tier: tierOf(input.rating),
    tierLabel: input.isFreeAgent ? "Free Agent" : formatTierLabel(input.rating),
    ratingPoints: input.isFreeAgent ? 0 : Math.round(input.rating * 100),
    marketRp,
    prestasiRp,
    transferRp,
    split,
  };
}

export function formatRupiah(amount: number): string {
  if (!Number.isFinite(amount)) {
    throw new RangeError(`Nominal Rupiah tidak valid: ${String(amount)}`);
  }
  const rounded = Math.round(amount);
  const sign = rounded < 0 ? "-" : "";
  const formatted = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${sign}Rp ${formatted}`;
}
