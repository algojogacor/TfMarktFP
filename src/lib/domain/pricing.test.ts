import { describe, expect, it } from "vitest";
import {
  ADMIN_FIXED_FEE,
  FREE_AGENT_MARKET_VALUE,
  MARKET_TIERS,
  achievementBonus,
  calculatePlayerValuation,
  formatRupiah,
  marketValue,
  tierOf,
  transferSplit,
  transferValue,
} from "./pricing";

describe("pricing domain — Aturan A-E", () => {
  it("defines all 7 canonical tiers from E (+0) to SS (+6)", () => {
    expect(MARKET_TIERS.map((t) => t.tier)).toEqual([
      "E",
      "D",
      "C",
      "B",
      "A",
      "S",
      "SS",
    ]);
    expect(MARKET_TIERS.map((t) => t.plus)).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });

  it("maps boundary ratings to exact market tiers without floating-point drift", () => {
    expect(tierOf(5.8)).toBeNull();
    expect(tierOf(5.9)?.tier).toBe("E");
    expect(tierOf(6.3)?.tier).toBe("E");
    expect(tierOf(6.4)?.tier).toBe("D");
    expect(tierOf(6.8)?.tier).toBe("D");
    expect(tierOf(6.9)?.tier).toBe("C");
    expect(tierOf(7.3)?.tier).toBe("C");
    expect(tierOf(7.4)?.tier).toBe("B");
    expect(tierOf(7.8)?.tier).toBe("B");
    expect(tierOf(7.9)?.tier).toBe("A");
    expect(tierOf(8.0)?.tier).toBe("A");
    expect(tierOf(8.3)?.tier).toBe("A");
    expect(tierOf(8.4)?.tier).toBe("S");
    expect(tierOf(8.9)?.tier).toBe("S");
    expect(tierOf(9.0)?.tier).toBe("SS");
    expect(tierOf(9.9)?.tier).toBe("SS");
    expect(tierOf(10.0)).toBeNull();
    expect(tierOf(Number.NaN)).toBeNull();
  });

  it("computes min and max market value across every tier accurately", () => {
    // Tier E: 2,250 -> 3,150
    expect(marketValue({ rating: 5.9, isFreeAgent: false })).toBe(2_250);
    expect(marketValue({ rating: 6.3, isFreeAgent: false })).toBe(3_150);
    // Tier D: 3,650 -> 5,650
    expect(marketValue({ rating: 6.4, isFreeAgent: false })).toBe(3_650);
    expect(marketValue({ rating: 6.8, isFreeAgent: false })).toBe(5_650);
    // Tier C: 6,350 -> 9,150
    expect(marketValue({ rating: 6.9, isFreeAgent: false })).toBe(6_350);
    expect(marketValue({ rating: 7.3, isFreeAgent: false })).toBe(9_150);
    // Tier B: 10,350 -> 15,150
    expect(marketValue({ rating: 7.4, isFreeAgent: false })).toBe(10_350);
    expect(marketValue({ rating: 7.8, isFreeAgent: false })).toBe(15_150);
    // Tier A: 17,750 -> 27,350 (reconciled exact formula: 17,750 + 4*2,400)
    expect(marketValue({ rating: 7.9, isFreeAgent: false })).toBe(17_750);
    expect(marketValue({ rating: 8.0, isFreeAgent: false })).toBe(20_150);
    expect(marketValue({ rating: 8.3, isFreeAgent: false })).toBe(27_350);
    // Tier S: 30,750 -> 48,750
    expect(marketValue({ rating: 8.4, isFreeAgent: false })).toBe(30_750);
    expect(marketValue({ rating: 8.9, isFreeAgent: false })).toBe(48_750);
    // Tier SS: 55,950 -> 120,750
    expect(marketValue({ rating: 9.0, isFreeAgent: false })).toBe(55_950);
    expect(marketValue({ rating: 9.9, isFreeAgent: false })).toBe(120_750);
  });

  it("returns flat Rp 2,500 market value for Free Agent", () => {
    expect(marketValue({ rating: 8.0, isFreeAgent: true })).toBe(
      FREE_AGENT_MARKET_VALUE
    );
    expect(marketValue({ rating: 5.9, isFreeAgent: true })).toBe(2_500);
    expect(
      calculatePlayerValuation({
        isFreeAgent: true,
        rating: 0,
        starsWc: 0,
        mvpCount: 0,
        matchRanked: 0,
        juara: 0,
        runnerUp: 0,
        peringkat3: 0,
        besar4: 0,
      })
    ).toMatchObject({
      tier: null,
      tierLabel: "Free Agent",
      marketRp: 2_500,
      transferRp: 2_500,
    });
  });

  it("rejects out-of-range or invalid-step ratings explicitly (no silent 0)", () => {
    expect(() => marketValue({ rating: 5.8, isFreeAgent: false })).toThrow(
      RangeError
    );
    expect(() => marketValue({ rating: 10.0, isFreeAgent: false })).toThrow(
      RangeError
    );
    expect(() => marketValue({ rating: 8.05, isFreeAgent: false })).toThrow(
      RangeError
    );
    expect(() =>
      marketValue({ rating: Number.NaN, isFreeAgent: false })
    ).toThrow(RangeError);
  });

  it("calculates achievement bonus for Club players and Free Agents", () => {
    expect(
      achievementBonus({
        isFreeAgent: false,
        juara: 1,
        runnerUp: 1,
        peringkat3: 1,
        besar4: 1,
      })
    ).toBe(7_200 + 3_600 + 2_400 + 1_200);

    expect(
      achievementBonus({
        isFreeAgent: true,
        juara: 1,
        runnerUp: 1,
        peringkat3: 1,
        besar4: 0,
      })
    ).toBe(675);
  });

  it("rejects negative or fractional achievement counts", () => {
    expect(() =>
      achievementBonus({
        isFreeAgent: false,
        juara: -1,
        runnerUp: 0,
        peringkat3: 0,
        besar4: 0,
      })
    ).toThrow(RangeError);

    expect(() =>
      achievementBonus({
        isFreeAgent: true,
        juara: 0.5,
        runnerUp: 0,
        peringkat3: 0,
        besar4: 0,
      })
    ).toThrow(RangeError);
  });

  it("matches official test vector 1: LEOZEO GAMING (Club Player)", () => {
    const valuation = calculatePlayerValuation({
      isFreeAgent: false,
      rating: 8.0,
      starsWc: 150,
      mvpCount: 100,
      matchRanked: 250,
      juara: 0,
      runnerUp: 1,
      peringkat3: 0,
      besar4: 2,
    });

    expect(valuation.tier?.tier).toBe("A");
    expect(valuation.tier?.plus).toBe(4);
    expect(valuation.ratingPoints).toBe(800);
    expect(valuation.marketRp).toBe(20_150);
    expect(valuation.prestasiRp).toBe(6_000);
    expect(valuation.transferRp).toBe(27_450);
    expect(valuation.split.adminFixedFee).toBe(ADMIN_FIXED_FEE);
    expect(valuation.split.totalPaid).toBe(27_675);
    expect(valuation.split.player).toBe(19_926);
    expect(valuation.split.management).toBe(6_089);
    expect(valuation.split.admin).toBe(1_660);
    expect(
      valuation.split.player +
        valuation.split.management +
        valuation.split.admin
    ).toBe(valuation.split.totalPaid);
  });

  it("matches official test vector 2: LEOZEO GAMING (Free Agent)", () => {
    const valuation = calculatePlayerValuation({
      isFreeAgent: true,
      rating: 8.0,
      starsWc: 150,
      mvpCount: 100,
      matchRanked: 250,
      juara: 1,
      runnerUp: 1,
      peringkat3: 1,
      besar4: 0,
    });

    expect(valuation.marketRp).toBe(2_500);
    expect(valuation.prestasiRp).toBe(675);
    expect(valuation.transferRp).toBe(3_175);
    expect(valuation.split.totalPaid).toBe(3_400);
    expect(valuation.split.player).toBe(2_618);
    expect(valuation.split.management).toBe(0);
    expect(valuation.split.admin).toBe(782);
    expect(
      valuation.split.player +
        valuation.split.management +
        valuation.split.admin
    ).toBe(valuation.split.totalPaid);
  });

  it("always guarantees integer split sum equals totalPaid across arbitrary transfer values", () => {
    for (const amount of [0, 1, 2_500, 3_175, 19_999, 27_450, 123_456]) {
      for (const isFreeAgent of [false, true]) {
        const split = transferSplit(amount, isFreeAgent);
        expect(split.totalPaid).toBe(amount + ADMIN_FIXED_FEE);
        expect(split.player + split.management + split.admin).toBe(
          split.totalPaid
        );
        expect(Number.isInteger(split.player)).toBe(true);
        expect(Number.isInteger(split.management)).toBe(true);
        expect(Number.isInteger(split.admin)).toBe(true);
      }
    }
  });

  it("rejects negative stats on transferValue and negative amount on transferSplit", () => {
    expect(() =>
      transferValue({
        isFreeAgent: false,
        rating: 8.0,
        starsWc: -5,
        mvpCount: 0,
        matchRanked: 0,
        juara: 0,
        runnerUp: 0,
        peringkat3: 0,
        besar4: 0,
      })
    ).toThrow(RangeError);

    expect(() => transferSplit(-1, false)).toThrow(RangeError);
  });

  it("formats Indonesian Rupiah cleanly", () => {
    expect(formatRupiah(27_675)).toBe("Rp 27.675");
    expect(formatRupiah(0)).toBe("Rp 0");
  });
});
