"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { SINGLE_POSITIONS } from "@/lib/domain/characters";
import type { PlayerDto } from "@/lib/services/players";
import { EmptyState } from "@/components/ui/primitives";
import { PlayerCard } from "./PlayerCard";

export function PlayerCatalogClient({
  initialPlayers,
}: {
  readonly initialPlayers: readonly PlayerDto[];
}) {
  const [query, setQuery] = useState("");
  const [pos, setPos] = useState<string>("ALL");
  const [segment, setSegment] = useState<"all" | "club" | "fa">("all");
  const [sort, setSort] = useState<"transfer" | "market" | "rating" | "stars">(
    "transfer"
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...initialPlayers]
      .filter((p) => {
        if (pos !== "ALL" && !p.position.includes(pos)) return false;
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
  }, [initialPlayers, query, pos, segment, sort]);

  return (
    <div className="space-y-5">
      <div className="surface-card space-y-3 p-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--color-ink-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nickname, ID akun, club, atau karakter..."
              className="min-h-[44px] w-full rounded-xl border border-[var(--color-border)] bg-white pr-3 pl-10 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-accent)] focus:outline-none"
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
            className="min-h-[44px] rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm font-semibold text-[var(--color-ink)]"
          >
            <option value="transfer">Urut: Nilai Transfer Tertinggi</option>
            <option value="market">Urut: Market Value Tertinggi</option>
            <option value="rating">Urut: Rating Ranked Tertinggi</option>
            <option value="stars">Urut: Bintang WC Terbanyak</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {["ALL", ...SINGLE_POSITIONS].map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPos(p)}
              className={`min-h-[36px] rounded-lg px-3 text-xs font-bold transition ${
                pos === p
                  ? "bg-[var(--color-accent)] text-white"
                  : "bg-[var(--color-surface-subtle)] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
              }`}
            >
              {p === "ALL" ? "Semua Posisi" : p}
            </button>
          ))}
          <span className="mx-1 h-4 w-px bg-[var(--color-border)]" />
          {(
            [
              ["all", "Semua"],
              ["club", "Player Club"],
              ["fa", "Free Agent"],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setSegment(val)}
              className={`min-h-[36px] rounded-lg px-3 text-xs font-bold transition ${
                segment === val
                  ? "bg-[var(--color-surface-strong)] text-white"
                  : "bg-[var(--color-surface-subtle)] text-[var(--color-ink-muted)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Belum ada pemain cocok"
          description="Coba ubah kata kunci atau filter posisi, atau daftarkan pemain baru ke bursa Transfermarkt Flash Peak."
          action={
            <Link
              href="/daftar"
              className="inline-flex min-h-[44px] items-center rounded-xl bg-[var(--color-accent)] px-5 text-sm font-bold text-white"
            >
              Daftar Player Sekarang
            </Link>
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
