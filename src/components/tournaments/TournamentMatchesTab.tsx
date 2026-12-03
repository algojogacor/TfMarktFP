"use client";

import { useMemo, useState } from "react";
import type { TournamentDetailDto } from "@/lib/services/tournaments-core";
import { Badge, Card } from "@/components/ui/primitives";

const MATCHES_PER_PAGE = 24;

export function TournamentMatchesTab({
  tournament,
  canManage,
  onAdvance,
  onScoreSubmit,
}: {
  readonly tournament: TournamentDetailDto;
  readonly canManage: boolean;
  readonly onAdvance: (
    stage: "cup_ko" | "cup_next" | "rrko_sf" | "rrko_final",
    okMsg: string
  ) => Promise<void>;
  readonly onScoreSubmit: (
    matchId: string,
    form: HTMLFormElement
  ) => Promise<void>;
}) {
  const [roundFilter, setRoundFilter] = useState("ALL");
  const [matchdayFilter, setMatchdayFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);

  const roundNames = useMemo(() => {
    const seen = new Set<string>();
    for (const m of tournament.matches) seen.add(m.roundName);
    return Array.from(seen);
  }, [tournament.matches]);

  const matchdays = useMemo(() => {
    const seen = new Set<number>();
    for (const m of tournament.matches) seen.add(m.matchday);
    return Array.from(seen).sort((a, b) => a - b);
  }, [tournament.matches]);

  const filtered = useMemo(() => {
    return tournament.matches.filter((m) => {
      if (roundFilter !== "ALL" && m.roundName !== roundFilter) return false;
      if (matchdayFilter !== "ALL" && String(m.matchday) !== matchdayFilter)
        return false;
      if (statusFilter !== "ALL" && m.status !== statusFilter) return false;
      return true;
    });
  }, [tournament.matches, roundFilter, matchdayFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / MATCHES_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const pageMatches = filtered.slice(
    (safePage - 1) * MATCHES_PER_PAGE,
    safePage * MATCHES_PER_PAGE
  );

  const hasCupKnockout = tournament.matches.some(
    (m) => m.stage === "knockout" || m.stage === "final"
  );
  const hasFinal = tournament.matches.some((m) => m.stage === "final");

  return (
    <div className="space-y-4">
      {canManage ? (
        <div className="flex flex-wrap gap-2">
          {tournament.format === "cup" && !hasCupKnockout ? (
            <button
              type="button"
              onClick={() =>
                void onAdvance(
                  "cup_ko",
                  "Babak gugur CUP berhasil dibentuk dari klasemen grup!"
                )
              }
              className="min-h-[40px] rounded-xl bg-[var(--color-accent)] px-4 text-xs font-bold text-white"
            >
              Buat Babak Gugur (Dari Klasemen Grup)
            </button>
          ) : null}
          {tournament.format === "cup" && hasCupKnockout && !hasFinal ? (
            <button
              type="button"
              onClick={() =>
                void onAdvance(
                  "cup_next",
                  "Babak gugur berikutnya berhasil dibuat!"
                )
              }
              className="min-h-[40px] rounded-xl bg-[var(--color-surface-strong)] px-4 text-xs font-bold text-white"
            >
              Buat Babak Gugur Berikutnya
            </button>
          ) : null}
          {tournament.format === "rrko" ? (
            <>
              <button
                type="button"
                onClick={() =>
                  void onAdvance(
                    "rrko_sf",
                    "Semifinal RR-KO (A1 vs B2, B1 vs A2) dibuat!"
                  )
                }
                className="min-h-[40px] rounded-xl bg-[var(--color-surface-strong)] px-4 text-xs font-bold text-white"
              >
                Isi Semifinal RR-KO
              </button>
              <button
                type="button"
                onClick={() =>
                  void onAdvance(
                    "rrko_final",
                    tournament.thirdPlaceMatch
                      ? "Laga Perebutan Juara 3 & Final RR-KO dibuat!"
                      : "Laga Final RR-KO berhasil dibuat!"
                  )
                }
                className="min-h-[40px] rounded-xl bg-[var(--color-accent)] px-4 text-xs font-bold text-white"
              >
                {tournament.thirdPlaceMatch
                  ? "Isi Final & Juara 3 RR-KO"
                  : "Isi Final RR-KO"}
              </button>
            </>
          ) : null}
        </div>
      ) : null}

      {tournament.matches.length === 0 ? (
        <Card>
          <p className="text-sm text-[var(--color-ink-muted)]">
            Jadwal pertandingan belum diterbitkan oleh panitia.
          </p>
        </Card>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
            <select
              aria-label="Filter babak atau grup"
              value={roundFilter}
              onChange={(e) => {
                setRoundFilter(e.target.value);
                setPage(1);
              }}
              className="min-h-[38px] rounded-lg border border-[var(--color-border)] bg-white px-2.5 text-xs font-semibold"
            >
              <option value="ALL">
                Semua Babak / Grup ({roundNames.length})
              </option>
              {roundNames.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>

            {matchdays.length >= 1 ? (
              <select
                aria-label="Filter pekan"
                value={matchdayFilter}
                onChange={(e) => {
                  setMatchdayFilter(e.target.value);
                  setPage(1);
                }}
                className="min-h-[38px] rounded-lg border border-[var(--color-border)] bg-white px-2.5 text-xs font-semibold"
              >
                <option value="ALL">Semua Pekan ({matchdays.length})</option>
                {matchdays.map((d) => (
                  <option key={d} value={String(d)}>
                    Pekan {d}
                  </option>
                ))}
              </select>
            ) : null}

            <select
              aria-label="Filter status laga"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="min-h-[38px] rounded-lg border border-[var(--color-border)] bg-white px-2.5 text-xs font-semibold"
            >
              <option value="ALL">Semua Status</option>
              <option value="Jadwal">Belum Main</option>
              <option value="Selesai">Selesai</option>
            </select>

            <span className="ml-auto text-xs font-semibold text-[var(--color-ink-muted)]">
              Menampilkan {pageMatches.length} dari {filtered.length} laga
            </span>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {pageMatches.map((m) => (
              <Card key={m.id} className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge tone="neutral">{m.roundName}</Badge>
                    {m.stage === "league" || m.stage === "group" ? (
                      <Badge tone="neutral">Pekan {m.matchday}</Badge>
                    ) : null}
                  </div>
                  <Badge tone={m.status === "Selesai" ? "green" : "warning"}>
                    {m.isBye ? "BYE Otomatis" : m.status}
                  </Badge>
                </div>
                <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 rounded-lg bg-[var(--color-surface-subtle)]/75 px-3 py-2.5">
                  <span className="font-display-score truncate text-right text-lg font-extrabold text-[var(--color-ink)] uppercase">
                    {m.homeTeam}
                  </span>
                  <span className="font-display-score rounded-[4px] bg-[var(--color-surface-strong)] px-2.5 py-0.5 text-lg font-extrabold text-[var(--color-pitch-signal)]">
                    {m.isBye ? "BYE" : `${m.homeGoals} - ${m.awayGoals}`}
                  </span>
                  <span className="font-display-score truncate text-left text-lg font-extrabold text-[var(--color-ink)] uppercase">
                    {m.awayTeam}
                  </span>
                </div>
                {m.penaltiesWinner ? (
                  <p className="text-center text-xs font-semibold text-[var(--color-ink-muted)]">
                    Menang adu penalti: {m.penaltiesWinner}
                  </p>
                ) : null}
                {canManage && !m.isBye ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void onScoreSubmit(m.id, e.currentTarget);
                    }}
                    className="flex flex-wrap items-center gap-2 border-t border-[var(--color-border)] pt-2.5"
                  >
                    <input
                      name="homeGoals"
                      type="number"
                      min={0}
                      defaultValue={m.homeGoals}
                      aria-label={`Gol ${m.homeTeam}`}
                      className="font-mono-num min-h-[36px] w-16 rounded-lg border border-[var(--color-border)] px-2 text-center text-xs font-bold"
                    />
                    <span className="text-xs font-bold">:</span>
                    <input
                      name="awayGoals"
                      type="number"
                      min={0}
                      defaultValue={m.awayGoals}
                      aria-label={`Gol ${m.awayTeam}`}
                      className="font-mono-num min-h-[36px] w-16 rounded-lg border border-[var(--color-border)] px-2 text-center text-xs font-bold"
                    />
                    {m.stage === "knockout" ||
                    m.stage === "final" ||
                    m.stage === "third_place" ? (
                      <select
                        name="penaltiesWinner"
                        defaultValue={m.penaltiesWinner ?? ""}
                        className="min-h-[36px] flex-1 rounded-lg border border-[var(--color-border)] bg-white px-2 text-xs"
                      >
                        <option value="">Tanpa Penalti</option>
                        <option value={m.homeTeam}>
                          Penalti: {m.homeTeam}
                        </option>
                        <option value={m.awayTeam}>
                          Penalti: {m.awayTeam}
                        </option>
                      </select>
                    ) : null}
                    <button
                      type="submit"
                      className="min-h-[36px] rounded-lg bg-[var(--color-accent)] px-3 text-xs font-bold text-white"
                    >
                      Simpan
                    </button>
                  </form>
                ) : null}
              </Card>
            ))}
          </div>

          {totalPages > 1 ? (
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="min-h-[38px] rounded-lg border border-[var(--color-border)] bg-white px-3 text-xs font-bold disabled:opacity-40"
              >
                Sebelumnya
              </button>
              <span className="font-mono-num text-xs font-semibold text-[var(--color-ink-muted)]">
                Halaman {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="min-h-[38px] rounded-lg border border-[var(--color-border)] bg-white px-3 text-xs font-bold disabled:opacity-40"
              >
                Berikutnya
              </button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
