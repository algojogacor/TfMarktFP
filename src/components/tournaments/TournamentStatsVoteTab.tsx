"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Award, ThumbsUp } from "lucide-react";
import type { TournamentDetailDto } from "@/lib/services/tournaments-core";
import { Card } from "@/components/ui/primitives";

interface CandidateOption {
  readonly key: string;
  readonly playerNick: string;
  readonly teamName: string;
}

type LeaderboardTab = "scorers" | "assists" | "gk" | "mvp";

export function TournamentStatsVoteTab({
  tournament,
  canManage,
  onSaveStat,
  onVote,
}: {
  readonly tournament: TournamentDetailDto;
  readonly canManage: boolean;
  readonly onSaveStat: (
    payload: Record<string, unknown>,
    msg: string
  ) => Promise<void>;
  readonly onVote: (playerNick: string, teamName: string) => Promise<void>;
}) {
  const [boardTab, setBoardTab] = useState<LeaderboardTab>("scorers");
  const [goals, setGoals] = useState(1);
  const [assists, setAssists] = useState(0);
  const [saves, setSaves] = useState(0);

  const rosterPlayers = useMemo<CandidateOption[]>(() => {
    const map = new Map<string, CandidateOption>();
    for (const team of tournament.teams) {
      for (const p of team.players) {
        const key = `${p.nick.trim().toLowerCase()}::${team.name.trim().toLowerCase()}`;
        if (!map.has(key)) {
          map.set(key, { key, playerNick: p.nick, teamName: team.name });
        }
      }
    }
    return Array.from(map.values()).sort((a, b) =>
      a.playerNick.localeCompare(b.playerNick)
    );
  }, [tournament.teams]);

  const candidates = rosterPlayers;
  const [statCandidateKey, setStatCandidateKey] = useState(
    rosterPlayers[0]?.key ?? ""
  );
  const [selectedCandidateKey, setSelectedCandidateKey] = useState(
    candidates[0]?.key ?? ""
  );

  const effectiveStatKey = rosterPlayers.some((c) => c.key === statCandidateKey)
    ? statCandidateKey
    : (rosterPlayers[0]?.key ?? "");
  const effectiveVoteKey = candidates.some(
    (c) => c.key === selectedCandidateKey
  )
    ? selectedCandidateKey
    : (candidates[0]?.key ?? "");

  const mvpRows = useMemo(() => {
    const voteLookup = new Map<string, number>();
    for (const v of tournament.leaderboards.bestPlayerVotes) {
      voteLookup.set(
        `${v.playerNick.trim().toLowerCase()}::${v.teamName.trim().toLowerCase()}`,
        v.votes
      );
    }
    return tournament.leaderboards.topScorers
      .map((s) => {
        const key = `${s.playerNick.trim().toLowerCase()}::${s.teamName.trim().toLowerCase()}`;
        const votes = voteLookup.get(key) ?? 0;
        const mvpPoints = s.goals * 3 + s.assists * 2 + s.saves + votes * 2;
        return { ...s, votes, mvpPoints };
      })
      .sort(
        (a, b) =>
          b.mvpPoints - a.mvpPoints ||
          b.votes - a.votes ||
          a.playerNick.localeCompare(b.playerNick)
      );
  }, [tournament.leaderboards]);

  async function handleVoteSubmit(e: FormEvent) {
    e.preventDefault();
    const chosen = candidates.find((c) => c.key === effectiveVoteKey);
    if (!chosen) return;
    await onVote(chosen.playerNick, chosen.teamName);
  }

  const activeStatRows =
    boardTab === "scorers"
      ? tournament.leaderboards.topScorers
      : boardTab === "assists"
        ? tournament.leaderboards.topAssists
        : tournament.leaderboards.bestGoalkeepers;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base font-bold">
            <Award className="h-4 w-4 text-[var(--color-accent)]" />
            <span>Leaderboard Pemain</span>
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ["scorers", "Top Scorer"],
                ["assists", "Top Assist"],
                ["gk", "Best GK"],
                ["mvp", "MVP"],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setBoardTab(k)}
                className={`min-h-[34px] rounded-lg px-2.5 text-xs font-bold ${
                  boardTab === k
                    ? "bg-[var(--color-accent)] text-white"
                    : "bg-[var(--color-surface-subtle)] text-[var(--color-ink-muted)]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2 text-xs">
          {boardTab === "mvp" ? (
            mvpRows.length === 0 ? (
              <p className="text-[var(--color-ink-muted)]">
                Belum ada peringkat MVP tercatat.
              </p>
            ) : (
              mvpRows.slice(0, 8).map((s, idx) => (
                <div
                  key={`${s.playerNick}-${s.teamName}`}
                  className="flex items-center justify-between gap-2 rounded-lg bg-[var(--color-surface-subtle)] px-3 py-2"
                >
                  <span>
                    {idx + 1}. <strong>{s.playerNick}</strong> ({s.teamName})
                  </span>
                  <span className="font-mono-num font-bold text-[var(--color-accent-strong)]">
                    {s.mvpPoints} poin ({s.goals}G • {s.assists}A • {s.saves}S •{" "}
                    {s.votes} suara)
                  </span>
                </div>
              ))
            )
          ) : activeStatRows.length === 0 ? (
            <p className="text-[var(--color-ink-muted)]">
              Belum ada statistik pemain tercatat.
            </p>
          ) : (
            activeStatRows.slice(0, 8).map((s, idx) => (
              <div
                key={`${s.playerNick}-${s.teamName}`}
                className="flex items-center justify-between gap-2 rounded-lg bg-[var(--color-surface-subtle)] px-3 py-2"
              >
                <span>
                  {idx + 1}. <strong>{s.playerNick}</strong> ({s.teamName})
                </span>
                <span className="font-mono-num font-bold">
                  {boardTab === "scorers"
                    ? `${s.goals} Gol`
                    : boardTab === "assists"
                      ? `${s.assists} Assist`
                      : `${s.saves} Save`}
                </span>
              </div>
            ))
          )}
        </div>

        {canManage ? (
          rosterPlayers.length === 0 ? (
            <div className="border-t border-[var(--color-border)] pt-4">
              <p className="text-xs font-bold text-[var(--color-accent)] uppercase">
                Input Statistik Pertandingan
              </p>
              <p className="mt-2 rounded-lg bg-[var(--color-surface-subtle)] p-3 text-xs text-[var(--color-ink-muted)]">
                Belum ada pemain di roster tim. Tambahkan pemain pada tab{" "}
                <strong>Peserta</strong> terlebih dahulu agar dapat dicatat
                statistiknya.
              </p>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const chosen = rosterPlayers.find(
                  (c) => c.key === effectiveStatKey
                );
                if (!chosen) return;
                void onSaveStat(
                  {
                    action: "stat",
                    matchId: null,
                    playerNick: chosen.playerNick,
                    teamName: chosen.teamName,
                    goals,
                    assists,
                    saves,
                  },
                  `Statistik ${chosen.playerNick} (${chosen.teamName}) tersimpan!`
                );
              }}
              className="space-y-3 border-t border-[var(--color-border)] pt-4"
            >
              <p className="text-xs font-bold text-[var(--color-accent)] uppercase">
                Input Statistik Pertandingan
              </p>
              <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
                Pilih Pemain dari Roster Terdaftar *
                <select
                  required
                  value={effectiveStatKey}
                  onChange={(e) => setStatCandidateKey(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-xs font-semibold text-[var(--color-ink)]"
                >
                  {rosterPlayers.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.playerNick} — {c.teamName}
                    </option>
                  ))}
                </select>
              </label>
              <div className="grid grid-cols-3 gap-2">
                <label className="text-xs font-semibold">
                  Gol
                  <input
                    type="number"
                    min={0}
                    value={goals}
                    onChange={(e) =>
                      setGoals(Math.max(0, Number(e.target.value)))
                    }
                    className="font-mono-num mt-1 min-h-[38px] w-full rounded-lg border border-[var(--color-border)] px-2"
                  />
                </label>
                <label className="text-xs font-semibold">
                  Assist
                  <input
                    type="number"
                    min={0}
                    value={assists}
                    onChange={(e) =>
                      setAssists(Math.max(0, Number(e.target.value)))
                    }
                    className="font-mono-num mt-1 min-h-[38px] w-full rounded-lg border border-[var(--color-border)] px-2"
                  />
                </label>
                <label className="text-xs font-semibold">
                  Save (GK)
                  <input
                    type="number"
                    min={0}
                    value={saves}
                    onChange={(e) =>
                      setSaves(Math.max(0, Number(e.target.value)))
                    }
                    className="font-mono-num mt-1 min-h-[38px] w-full rounded-lg border border-[var(--color-border)] px-2"
                  />
                </label>
              </div>
              <button
                type="submit"
                className="min-h-[40px] w-full cursor-pointer rounded-xl bg-[var(--color-surface-strong)] text-xs font-bold text-white"
              >
                Simpan Statistik
              </button>
            </form>
          )
        ) : null}
      </Card>

      <Card className="space-y-4">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold">
            <ThumbsUp className="h-4 w-4 text-[var(--color-accent)]" />
            <span>Voting Best Player (1 Pemilih = 1 Suara)</span>
          </h2>
          <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
            Setiap perangkat/browser hanya dapat mengirim 1 suara pada turnamen
            ini.
          </p>
        </div>

        {candidates.length === 0 ? (
          <p className="rounded-xl bg-[var(--color-surface-subtle)] p-3 text-xs text-[var(--color-ink-muted)]">
            Belum ada daftar pemain peserta pada turnamen ini untuk dipilih
            dalam voting.
          </p>
        ) : (
          <form onSubmit={handleVoteSubmit} className="space-y-3">
            <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
              Pilih Kandidat Pemain Terdaftar *
              <select
                required
                value={effectiveVoteKey}
                onChange={(e) => setSelectedCandidateKey(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm font-semibold text-[var(--color-ink)]"
              >
                {candidates.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.playerNick} — {c.teamName}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="submit"
              className="min-h-[42px] w-full rounded-xl bg-[var(--color-accent)] text-sm font-bold text-white transition hover:bg-[var(--color-accent-strong)]"
            >
              Kirim Suara Best Player
            </button>
          </form>
        )}

        <div className="space-y-2 border-t border-[var(--color-border)] pt-4 text-xs">
          <p className="font-bold text-[var(--color-ink-muted)] uppercase">
            Perolehan Suara Sementara
          </p>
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
