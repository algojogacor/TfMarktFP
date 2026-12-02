"use client";

import { useMemo, useState } from "react";
import {
  ADMIN_FIXED_FEE,
  MAX_RATING,
  MIN_RATING,
  calculatePlayerValuation,
  formatRupiah,
} from "@/lib/domain/pricing";
import { Badge, Card } from "@/components/ui/primitives";

export function ValuationCalculator() {
  const [isFreeAgent, setIsFreeAgent] = useState(false);
  const [rating, setRating] = useState(8.0);
  const [starsWc, setStarsWc] = useState(150);
  const [mvpCount, setMvpCount] = useState(100);
  const [matchRanked, setMatchRanked] = useState(250);
  const [juara, setJuara] = useState(0);
  const [runnerUp, setRunnerUp] = useState(1);
  const [peringkat3, setPeringkat3] = useState(0);
  const [besar4, setBesar4] = useState(2);

  const valuation = useMemo(() => {
    const safeRating = Math.min(
      MAX_RATING,
      Math.max(MIN_RATING, Math.round(rating * 10) / 10)
    );
    return calculatePlayerValuation({
      isFreeAgent,
      rating: safeRating,
      starsWc: Math.max(0, Math.floor(starsWc || 0)),
      mvpCount: Math.max(0, Math.floor(mvpCount || 0)),
      matchRanked: Math.max(0, Math.floor(matchRanked || 0)),
      juara: Math.max(0, Math.floor(juara || 0)),
      runnerUp: Math.max(0, Math.floor(runnerUp || 0)),
      peringkat3: Math.max(0, Math.floor(peringkat3 || 0)),
      besar4: Math.max(0, Math.floor(besar4 || 0)),
    });
  }, [
    isFreeAgent,
    rating,
    starsWc,
    mvpCount,
    matchRanked,
    juara,
    runnerUp,
    peringkat3,
    besar4,
  ]);

  return (
    <Card className="border-[var(--color-border-strong)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold tracking-wider text-[var(--color-accent)] uppercase">
            Simulasi Live Aturan A–E
          </p>
          <h2 className="mt-0.5 text-xl font-bold text-[var(--color-ink)]">
            Kalkulator Market &amp; Nilai Transfer
          </h2>
        </div>
        <div className="inline-flex rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-1">
          <button
            type="button"
            onClick={() => setIsFreeAgent(false)}
            className={`min-h-[38px] rounded-md px-3 text-xs font-bold transition ${
              !isFreeAgent
                ? "bg-[var(--color-accent)] text-white"
                : "text-[var(--color-ink-muted)]"
            }`}
          >
            Player Club (72/22/6)
          </button>
          <button
            type="button"
            onClick={() => setIsFreeAgent(true)}
            className={`min-h-[38px] rounded-md px-3 text-xs font-bold transition ${
              isFreeAgent
                ? "bg-[var(--color-accent)] text-white"
                : "text-[var(--color-ink-muted)]"
            }`}
          >
            Free Agent (77/23)
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {!isFreeAgent ? (
            <>
              <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
                Rating (5.9–9.9)
                <input
                  type="number"
                  step="0.1"
                  min={MIN_RATING}
                  max={MAX_RATING}
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="font-mono-num mt-1 min-h-[42px] w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm font-semibold text-[var(--color-ink)]"
                />
              </label>
              <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
                Bintang WC
                <input
                  type="number"
                  min={0}
                  value={starsWc}
                  onChange={(e) => setStarsWc(Number(e.target.value))}
                  className="font-mono-num mt-1 min-h-[42px] w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm font-semibold text-[var(--color-ink)]"
                />
              </label>
              <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
                Total MVP Rank
                <input
                  type="number"
                  min={0}
                  value={mvpCount}
                  onChange={(e) => setMvpCount(Number(e.target.value))}
                  className="font-mono-num mt-1 min-h-[42px] w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm font-semibold text-[var(--color-ink)]"
                />
              </label>
              <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
                Total Match Rank
                <input
                  type="number"
                  min={0}
                  value={matchRanked}
                  onChange={(e) => setMatchRanked(Number(e.target.value))}
                  className="font-mono-num mt-1 min-h-[42px] w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm font-semibold text-[var(--color-ink)]"
                />
              </label>
            </>
          ) : null}
          <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
            Champion (Juara 1)
            <input
              type="number"
              min={0}
              value={juara}
              onChange={(e) => setJuara(Number(e.target.value))}
              className="font-mono-num mt-1 min-h-[42px] w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm font-semibold text-[var(--color-ink)]"
            />
          </label>
          <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
            Runner Up
            <input
              type="number"
              min={0}
              value={runnerUp}
              onChange={(e) => setRunnerUp(Number(e.target.value))}
              className="font-mono-num mt-1 min-h-[42px] w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm font-semibold text-[var(--color-ink)]"
            />
          </label>
          <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
            Juara 3
            <input
              type="number"
              min={0}
              value={peringkat3}
              onChange={(e) => setPeringkat3(Number(e.target.value))}
              className="font-mono-num mt-1 min-h-[42px] w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm font-semibold text-[var(--color-ink)]"
            />
          </label>
          <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
            4 Besar
            <input
              type="number"
              min={0}
              value={besar4}
              onChange={(e) => setBesar4(Number(e.target.value))}
              className="font-mono-num mt-1 min-h-[42px] w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm font-semibold text-[var(--color-ink)]"
            />
          </label>
        </div>

        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-4">
          <div className="flex items-center justify-between gap-2">
            <Badge tone="solid">{valuation.tierLabel}</Badge>
            <span className="text-xs font-semibold text-[var(--color-ink-muted)]">
              Biaya Tetap Admin: +{formatRupiah(ADMIN_FIXED_FEE)}
            </span>
          </div>

          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-[var(--color-ink-muted)]">Market Value</dt>
              <dd className="font-mono-num font-bold text-[var(--color-ink)]">
                {formatRupiah(valuation.marketRp)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--color-ink-muted)]">Nilai Prestasi</dt>
              <dd className="font-mono-num font-bold text-[var(--color-ink)]">
                {formatRupiah(valuation.prestasiRp)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--color-ink-muted)]">Nilai Transfer</dt>
              <dd className="font-mono-num font-bold text-[var(--color-accent-strong)]">
                {formatRupiah(valuation.transferRp)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-[var(--color-border)] pt-2">
              <dt className="font-bold text-[var(--color-ink)]">
                Total Bayar Club Perekrut (100%)
              </dt>
              <dd className="font-mono-num text-base font-bold text-[var(--color-accent)]">
                {formatRupiah(valuation.split.totalPaid)}
              </dd>
            </div>
          </dl>

          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg bg-white p-2.5">
              <p className="text-[11px] font-semibold text-[var(--color-ink-muted)]">
                Player ({isFreeAgent ? "77%" : "72%"})
              </p>
              <p className="font-mono-num mt-0.5 text-sm font-bold text-[var(--color-ink)]">
                {formatRupiah(valuation.split.player)}
              </p>
            </div>
            <div className="rounded-lg bg-white p-2.5">
              <p className="text-[11px] font-semibold text-[var(--color-ink-muted)]">
                Manajemen ({isFreeAgent ? "0%" : "22%"})
              </p>
              <p className="font-mono-num mt-0.5 text-sm font-bold text-[var(--color-ink)]">
                {formatRupiah(valuation.split.management)}
              </p>
            </div>
            <div className="rounded-lg bg-white p-2.5">
              <p className="text-[11px] font-semibold text-[var(--color-ink-muted)]">
                Admin ({isFreeAgent ? "23%" : "6%"})
              </p>
              <p className="font-mono-num mt-0.5 text-sm font-bold text-[var(--color-ink)]">
                {formatRupiah(valuation.split.admin)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
