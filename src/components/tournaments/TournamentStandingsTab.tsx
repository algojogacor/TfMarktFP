"use client";

import { useMemo, useState } from "react";
import { Award, Medal, Trophy } from "lucide-react";
import type { TournamentDetailDto } from "@/lib/services/tournaments-core";
import { BorderBeam } from "@/components/magicui/border-beam";
import { ShineBorder } from "@/components/magicui/shine-border";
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
      {/* Celebratory Podium Banner — MagicUI BorderBeam + ShineBorder reserved for champions */}
      {tournament.podium ? (
        <div className="pitch-scoreboard relative overflow-hidden rounded-2xl border border-[#e6b447]/60 p-6 shadow-[var(--shadow-gold)]">
          <ShineBorder
            borderWidth={1.5}
            duration={10}
            shineColor={["#e6b447", "#7be35c", "#f6d57a"]}
          />
          <BorderBeam
            size={140}
            duration={7}
            colorFrom="#e6b447"
            colorTo="#7be35c"
          />
          <div className="relative flex flex-wrap items-center justify-between gap-5">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#e6b447]/20 px-2 py-0.5 text-[11px] font-bold tracking-[0.14em] text-[#f6d57a] uppercase">
                <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Hasil Akhir Turnamen</span>
              </span>
              <h2 className="mt-2 text-3xl leading-none font-extrabold tracking-wide text-white uppercase sm:text-4xl">
                Juara 1: {tournament.podium.champion}
              </h2>
            </div>

            <div className="flex flex-wrap gap-3 text-xs">
              <div className="rounded-lg border border-white/15 bg-white/8 px-4 py-2.5">
                <p className="flex items-center gap-1 text-[10px] font-bold tracking-[0.1em] text-[#d1d9e0] uppercase">
                  <Medal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Runner-Up</span>
                </p>
                <p className="font-display-score mt-1 text-xl leading-none font-bold text-white uppercase">
                  {tournament.podium.runnerUp}
                </p>
              </div>
              {tournament.podium.thirdPlace ? (
                <div className="rounded-lg border border-white/15 bg-white/8 px-4 py-2.5">
                  <p className="flex items-center gap-1 text-[10px] font-bold tracking-[0.1em] text-[#f1c4a3] uppercase">
                    <Award className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Juara 3</span>
                  </p>
                  <p className="font-display-score mt-1 text-xl leading-none font-bold text-white uppercase">
                    {tournament.podium.thirdPlace}
                  </p>
                </div>
              ) : null}
            </div>
          </div>
        </div>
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
                className="min-h-[40px] rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 text-xs font-bold text-[var(--color-ink)]"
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

          <div className="grid gap-5 lg:grid-cols-2">
            {visibleGroups.map((g) => (
              <TournamentStandingsTable
                key={g.groupName}
                title={`Klasemen ${g.groupName}`}
                rows={g.rows}
                qualifyTop={2}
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
          <h3 className="text-2xl font-extrabold text-[var(--color-ink)] uppercase">
            Bagan Babak Gugur
          </h3>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {knockoutRounds.map(([roundName, roundMatches]) => (
              <Card key={roundName} className="space-y-3 p-4">
                <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-2">
                  <p className="font-display-score text-base font-extrabold tracking-wide text-[var(--color-accent-strong)] uppercase">
                    {roundName}
                  </p>
                  <Badge tone="neutral">{roundMatches.length} laga</Badge>
                </div>
                <div className="space-y-2 text-xs">
                  {roundMatches.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-subtle)]/75 px-3 py-2"
                    >
                      <div className="flex items-center justify-between gap-2 font-bold">
                        <span className="truncate text-[var(--color-ink)]">
                          {m.homeTeam}
                        </span>
                        <span className="font-mono-num shrink-0 rounded-[4px] bg-[var(--color-surface-strong)] px-2 py-0.5 text-[11px] font-bold text-white">
                          {m.isBye ? "BYE" : `${m.homeGoals} - ${m.awayGoals}`}
                        </span>
                        <span className="truncate text-right text-[var(--color-ink)]">
                          {m.awayTeam}
                        </span>
                      </div>
                      {m.penaltiesWinner ? (
                        <p className="mt-1 text-center text-[11px] font-semibold text-[var(--color-ink-muted)]">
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
