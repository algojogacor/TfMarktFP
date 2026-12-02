"use client";

import { useMemo, useState } from "react";
import { Award, Medal, Trophy } from "lucide-react";
import type { TournamentDetailDto } from "@/lib/services/tournaments-core";
import { Badge, Card } from "@/components/ui/primitives";
import { TournamentStandingsTable } from "./TournamentStandingsTable";

export function TournamentStandingsTab({
  tournament,
}: {
  readonly tournament: TournamentDetailDto;
}) {
  const [groupFilter, setGroupFilter] = useState("ALL");

  const visibleGroups = useMemo(() => {
    if (groupFilter === "ALL") return tournament.groupStandings;
    return tournament.groupStandings.filter((g) => g.groupName === groupFilter);
  }, [tournament.groupStandings, groupFilter]);

  const knockoutRounds = useMemo(() => {
    const ko = tournament.matches.filter(
      (m) =>
        m.stage === "knockout" ||
        m.stage === "third_place" ||
        m.stage === "final"
    );
    const byRound = new Map<string, typeof ko>();
    for (const m of ko) {
      const arr = byRound.get(m.roundName) ?? [];
      arr.push(m);
      byRound.set(m.roundName, arr);
    }
    return Array.from(byRound.entries());
  }, [tournament.matches]);

  return (
    <div className="space-y-6">
      {tournament.podium ? (
        <Card className="border-[var(--color-accent)] bg-gradient-to-r from-[var(--color-surface-strong)] to-[#14532d] text-white">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-wider text-[#9ee5ba] uppercase">
                Hasil Akhir Turnamen
              </p>
              <h2 className="mt-1 flex items-center gap-2 text-xl font-bold sm:text-2xl">
                <Trophy className="h-6 w-6 text-[#facc15]" aria-hidden="true" />
                <span>Juara 1: {tournament.podium.champion}</span>
              </h2>
            </div>
            <div className="flex flex-wrap gap-3 text-xs">
              <div className="rounded-xl bg-white/10 px-3.5 py-2">
                <p className="flex items-center gap-1 text-[#c7edd6]">
                  <Medal className="h-3.5 w-3.5" /> Runner-Up
                </p>
                <p className="mt-0.5 text-sm font-bold">
                  {tournament.podium.runnerUp}
                </p>
              </div>
              {tournament.podium.thirdPlace ? (
                <div className="rounded-xl bg-white/10 px-3.5 py-2">
                  <p className="flex items-center gap-1 text-[#c7edd6]">
                    <Award className="h-3.5 w-3.5" /> Juara 3
                  </p>
                  <p className="mt-0.5 text-sm font-bold">
                    {tournament.podium.thirdPlace}
                  </p>
                </div>
              ) : null}
            </div>
          </div>
        </Card>
      ) : null}

      {tournament.format === "liga" ? (
        <TournamentStandingsTable
          title="Klasemen Liga"
          rows={tournament.standings}
        />
      ) : tournament.groupStandings.length > 0 ? (
        <div className="space-y-4">
          {tournament.groupStandings.length > 4 ? (
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filter klasemen grup"
                value={groupFilter}
                onChange={(e) => setGroupFilter(e.target.value)}
                className="min-h-[40px] rounded-xl border border-[var(--color-border)] bg-white px-3 text-xs font-bold"
              >
                <option value="ALL">
                  Tampilkan Semua Grup ({tournament.groupStandings.length})
                </option>
                {tournament.groupStandings.map((g) => (
                  <option key={g.groupName} value={g.groupName}>
                    {g.groupName}
                  </option>
                ))}
              </select>
            </div>
          ) : null}

          <div className="grid gap-6 lg:grid-cols-2">
            {visibleGroups.map((g) => (
              <TournamentStandingsTable
                key={g.groupName}
                title={`Klasemen ${g.groupName}`}
                rows={g.rows}
              />
            ))}
          </div>
        </div>
      ) : (
        <Card>
          <p className="text-sm text-[var(--color-ink-muted)]">
            Klasemen grup akan tampil setelah pembagian grup dan jadwal disusun
            panitia.
          </p>
        </Card>
      )}

      {knockoutRounds.length > 0 ? (
        <div className="space-y-4">
          <h3 className="text-base font-bold text-[var(--color-ink)]">
            Bagan Babak Gugur
          </h3>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {knockoutRounds.map(([roundName, roundMatches]) => (
              <Card key={roundName} className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-[var(--color-accent)] uppercase">
                    {roundName}
                  </p>
                  <Badge tone="neutral">{roundMatches.length} laga</Badge>
                </div>
                <div className="space-y-2 text-xs">
                  {roundMatches.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-lg bg-[var(--color-surface-subtle)] px-3 py-2"
                    >
                      <div className="flex items-center justify-between gap-2 font-semibold">
                        <span className="truncate">{m.homeTeam}</span>
                        <span className="font-mono-num shrink-0 font-bold text-[var(--color-accent-strong)]">
                          {m.isBye ? "BYE" : `${m.homeGoals} - ${m.awayGoals}`}
                        </span>
                        <span className="truncate text-right">
                          {m.awayTeam}
                        </span>
                      </div>
                      {m.penaltiesWinner ? (
                        <p className="mt-0.5 text-center text-[11px] text-[var(--color-ink-muted)]">
                          Penalti: {m.penaltiesWinner}
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
