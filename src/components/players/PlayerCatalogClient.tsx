"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { RotateCcw, Search } from "lucide-react";
import { SINGLE_POSITIONS } from "@/lib/domain/characters";
import type { PlayerDto } from "@/lib/services/players";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/primitives";
import { PlayerCard } from "./PlayerCard";

export function PlayerCatalogClient({
  initialPlayers,
}: {
  readonly initialPlayers: readonly PlayerDto[];
}) {
  const [query, setQuery] = useState("");
  const [selectedPositions, setSelectedPositions] = useState<string[]>([]);
  const [segment, setSegment] = useState<"all" | "club" | "fa">("all");
  const [sort, setSort] = useState<"transfer" | "market" | "rating" | "stars">(
    "transfer"
  );

  const hasActiveFilter =
    query.trim().length > 0 ||
    selectedPositions.length > 0 ||
    segment !== "all" ||
    sort !== "transfer";

  function togglePosition(posCode: string) {
    setSelectedPositions((prev) =>
      prev.includes(posCode)
        ? prev.filter((item) => item !== posCode)
        : [...prev, posCode]
    );
  }

  function handleResetFilters() {
    setQuery("");
    setSelectedPositions([]);
    setSegment("all");
    setSort("transfer");
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...initialPlayers]
      .filter((p) => {
        if (selectedPositions.length > 0) {
          const tokens = p.position
            .toUpperCase()
            .split(/[\/,\s]+/)
            .filter(Boolean);
          const matchesAny = selectedPositions.some((code) =>
            tokens.includes(code)
          );
          if (!matchesAny) return false;
        }
        if (segment === "fa" && !p.isFreeAgent) return false;
        if (segment === "club" && p.isFreeAgent) return false;
        if (!q) return true;
        return (
          p.nick.toLowerCase().includes(q) ||
          p.uid.toLowerCase().includes(q) ||
          p.clubName.toLowerCase().includes(q) ||
          p.characterKey.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sort === "market")
          return b.valuation.marketRp - a.valuation.marketRp;
        if (sort === "rating") return b.rating - a.rating;
        if (sort === "stars") return b.starsWc - a.starsWc;
        return b.valuation.transferRp - a.valuation.transferRp;
      });
  }, [initialPlayers, query, selectedPositions, segment, sort]);

  return (
    <div className="space-y-5">
      <div className="surface-card space-y-3 p-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative flex-1">
            <span className="sr-only">Cari pemain</span>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--color-ink-muted)]"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nickname, ID akun, club, atau karakter..."
              className="pl-10"
            />
          </label>
          <select
            aria-label="Urutkan pemain"
            value={sort}
            onChange={(e) =>
              setSort(
                e.target.value as "transfer" | "market" | "rating" | "stars"
              )
            }
            className="min-h-[42px] rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm font-bold text-[var(--color-ink)] focus:border-[var(--color-accent)] focus:outline-none"
          >
            <option value="transfer">Urut: Nilai Transfer Tertinggi</option>
            <option value="market">Urut: Market Value Tertinggi</option>
            <option value="rating">Urut: Rating Ranked Tertinggi</option>
            <option value="stars">Urut: Bintang WC Terbanyak</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedPositions([])}
              aria-pressed={selectedPositions.length === 0}
              className={`min-h-[34px] cursor-pointer rounded-[4px] px-2.5 text-xs font-bold tracking-wide uppercase transition-colors ${
                selectedPositions.length === 0
                  ? "bg-[var(--color-accent)] text-white"
                  : "bg-[var(--color-surface-subtle)] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
              }`}
            >
              Semua Posisi
            </button>
            {SINGLE_POSITIONS.map((p) => {
              const active = selectedPositions.includes(p);
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => togglePosition(p)}
                  aria-pressed={active}
                  title="Bisa pilih lebih dari satu posisi sekaligus"
                  className={`min-h-[34px] cursor-pointer rounded-[4px] px-2.5 text-xs font-bold tracking-wide uppercase transition-colors ${
                    active
                      ? "bg-[var(--color-accent)] text-white"
                      : "bg-[var(--color-surface-subtle)] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
                  }`}
                >
                  {p}
                </button>
              );
            })}
            <span
              className="mx-1 hidden h-4 w-px bg-[var(--color-border-strong)] sm:inline-block"
              aria-hidden="true"
            />
            {(
              [
                ["all", "Semua Status"],
                ["club", "Player Club"],
                ["fa", "Free Agent"],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setSegment(val)}
                aria-pressed={segment === val}
                className={`min-h-[34px] cursor-pointer rounded-[4px] px-2.5 text-xs font-bold transition-colors ${
                  segment === val
                    ? "bg-[var(--color-surface-strong)] text-white"
                    : "bg-[var(--color-surface-subtle)] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            {hasActiveFilter ? (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-2.5 text-xs font-bold text-[var(--color-ink)] transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent-strong)]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Filter</span>
              </button>
            ) : null}
            <span className="font-mono-num text-xs font-bold text-[var(--color-ink-muted)]">
              {filtered.length} pemain
            </span>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Belum ada pemain cocok"
          description="Coba ubah kata kunci atau filter posisi, atau daftarkan pemain baru ke bursa Transfermarkt Flash Peak."
          action={
            <Button asChild>
              <Link href="/daftar">Daftar Player Sekarang</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((player, idx) => (
            <PlayerCard key={player.id} player={player} rank={idx + 1} />
          ))}
        </div>
      )}
    </div>
  );
}
