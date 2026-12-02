"use client";

import { useState, type FormEvent } from "react";
import { Award, ThumbsUp } from "lucide-react";
import type { TournamentDetailDto } from "@/lib/services/tournaments-core";
import { Card } from "@/components/ui/primitives";

export function TournamentStatsVoteTab({
  tournament,
  onSaveStat,
  onVote,
}: {
  readonly tournament: TournamentDetailDto;
  readonly onSaveStat: (
    payload: Record<string, unknown>,
    msg: string
  ) => Promise<void>;
  readonly onVote: (playerNick: string, teamName: string) => Promise<void>;
}) {
  const [statNick, setStatNick] = useState("");
  const [statTeam, setStatTeam] = useState(tournament.teams[0]?.name ?? "");
  const [goals, setGoals] = useState(1);
  const [assists, setAssists] = useState(0);
  const [saves, setSaves] = useState(0);
  const [voteNick, setVoteNick] = useState("");
  const [voteTeam, setVoteTeam] = useState(tournament.teams[0]?.name ?? "");

  async function handleVoteSubmit(e: FormEvent) {
    e.preventDefault();
    await onVote(voteNick, voteTeam);
    setVoteNick("");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="space-y-4">
        <h2 className="flex items-center gap-2 text-base font-bold">
          <Award className="h-4 w-4 text-[var(--color-accent)]" />
          <span>Input Statistik Pemain (Panitia)</span>
        </h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void onSaveStat(
              {
                action: "stat",
                matchId: null,
                playerNick: statNick,
                teamName: statTeam,
                goals,
                assists,
                saves,
              },
              "Statistik pemain tersimpan!"
            );
          }}
          className="space-y-3"
        >
          <div className="grid grid-cols-2 gap-2.5">
            <input
              required
              value={statNick}
              onChange={(e) => setStatNick(e.target.value)}
              placeholder="Nick Pemain *"
              className="min-h-[40px] rounded-xl border border-[var(--color-border)] bg-white px-3 text-xs"
            />
            <input
              required
              value={statTeam}
              onChange={(e) => setStatTeam(e.target.value)}
              placeholder="Nama Tim *"
              className="min-h-[40px] rounded-xl border border-[var(--color-border)] bg-white px-3 text-xs"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <label className="text-xs font-semibold">
              Gol
              <input
                type="number"
                min={0}
                value={goals}
                onChange={(e) => setGoals(Number(e.target.value))}
                className="font-mono-num mt-1 min-h-[38px] w-full rounded-lg border border-[var(--color-border)] px-2"
              />
            </label>
            <label className="text-xs font-semibold">
              Assist
              <input
                type="number"
                min={0}
                value={assists}
                onChange={(e) => setAssists(Number(e.target.value))}
                className="font-mono-num mt-1 min-h-[38px] w-full rounded-lg border border-[var(--color-border)] px-2"
              />
            </label>
            <label className="text-xs font-semibold">
              Save (GK)
              <input
                type="number"
                min={0}
                value={saves}
                onChange={(e) => setSaves(Number(e.target.value))}
                className="font-mono-num mt-1 min-h-[38px] w-full rounded-lg border border-[var(--color-border)] px-2"
              />
            </label>
          </div>
          <button
            type="submit"
            className="min-h-[40px] w-full rounded-xl bg-[var(--color-surface-strong)] text-xs font-bold text-white"
          >
            Simpan Statistik
          </button>
        </form>

        <div className="space-y-3 border-t border-[var(--color-border)] pt-4 text-xs">
          <p className="font-bold text-[var(--color-accent)] uppercase">
            Top Scorer / Assist / Best GK
          </p>
          {tournament.leaderboards.topScorers.slice(0, 5).map((s, idx) => (
            <div
              key={`${s.playerNick}-${s.teamName}`}
              className="flex justify-between rounded-lg bg-[var(--color-surface-subtle)] px-3 py-2"
            >
              <span>
                {idx + 1}. <strong>{s.playerNick}</strong> ({s.teamName})
              </span>
              <span className="font-mono-num font-bold">
                {s.goals}G • {s.assists}A • {s.saves}S
              </span>
            </div>
          ))}
        </div>
      </Card>

      <Card className="space-y-4">
        <h2 className="flex items-center gap-2 text-base font-bold">
          <ThumbsUp className="h-4 w-4 text-[var(--color-accent)]" />
          <span>Voting Best Player (1 Pemilih = 1 Suara)</span>
        </h2>
        <form onSubmit={handleVoteSubmit} className="space-y-3">
          <input
            required
            value={voteNick}
            onChange={(e) => setVoteNick(e.target.value)}
            placeholder="Nick Pemain Pilihan Anda *"
            className="min-h-[40px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm"
          />
          <input
            required
            value={voteTeam}
            onChange={(e) => setVoteTeam(e.target.value)}
            placeholder="Asal Tim *"
            className="min-h-[40px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm"
          />
          <button
            type="submit"
            className="min-h-[42px] w-full rounded-xl bg-[var(--color-accent)] text-sm font-bold text-white"
          >
            Kirim Suara Best Player
          </button>
        </form>

        <div className="space-y-2 border-t border-[var(--color-border)] pt-4 text-xs">
          {tournament.leaderboards.bestPlayerVotes.length === 0 ? (
            <p className="text-[var(--color-ink-muted)]">
              Belum ada suara masuk.
            </p>
          ) : (
            tournament.leaderboards.bestPlayerVotes.map((v, i) => (
              <div
                key={`${v.playerNick}-${v.teamName}`}
                className="flex justify-between rounded-lg bg-[var(--color-surface-subtle)] px-3 py-2"
              >
                <span>
                  {i + 1}. <strong>{v.playerNick}</strong> ({v.teamName})
                </span>
                <span className="font-mono-num font-bold text-[var(--color-accent-strong)]">
                  {v.votes} suara
                </span>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
