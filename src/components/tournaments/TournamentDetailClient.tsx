"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Play, Users } from "lucide-react";
import type { TournamentDetailDto } from "@/lib/services/tournaments-core";
import { Badge, Card, ErrorState } from "@/components/ui/primitives";
import { TournamentStandingsTable } from "./TournamentStandingsTable";
import { TournamentStatsVoteTab } from "./TournamentStatsVoteTab";

export function TournamentDetailClient({
  tournament,
  isAdmin,
}: {
  readonly tournament: TournamentDetailDto;
  readonly isAdmin: boolean;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"teams" | "matches" | "standings" | "stats">(
    "teams"
  );
  const [committeeCode, setCommitteeCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [teamName, setTeamName] = useState("");
  const [managerName, setManagerName] = useState("");
  const [teamContact, setTeamContact] = useState("");

  async function callPatch(payload: Record<string, unknown>, okMsg: string) {
    setError(null);
    setInfo(null);
    const res = await fetch(`/api/tournaments/${tournament.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, committeeCode }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Aksi panitia gagal.");
      return;
    }
    setInfo(okMsg);
    router.refresh();
  }

  async function handleRegisterTeam(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    const res = await fetch(`/api/tournaments/${tournament.id}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "team",
        name: teamName,
        managerName,
        contact: teamContact,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Gagal mendaftarkan tim.");
      return;
    }
    setTeamName("");
    setManagerName("");
    setTeamContact("");
    setInfo(`Tim ${data.team.name} berhasil didaftarkan!`);
    router.refresh();
  }

  async function handleScoreSubmit(
    matchId: string,
    form: HTMLFormElement
  ): Promise<void> {
    const fd = new FormData(form);
    await callPatch(
      {
        action: "score",
        matchId,
        homeGoals: Number(fd.get("homeGoals") ?? 0),
        awayGoals: Number(fd.get("awayGoals") ?? 0),
        penaltiesWinner: String(fd.get("penaltiesWinner") ?? "") || null,
      },
      "Skor laga disimpan."
    );
  }

  async function handleVote(playerNick: string, teamNameVal: string) {
    setError(null);
    setInfo(null);
    let token = "";
    try {
      token = window.localStorage.getItem("tfp_voter_id") ?? "";
      if (!token) {
        token = crypto.randomUUID();
        window.localStorage.setItem("tfp_voter_id", token);
      }
    } catch {
      token = `anon-${Date.now()}`;
    }

    const res = await fetch(`/api/tournaments/${tournament.id}/vote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        playerNick,
        teamName: teamNameVal,
        voterToken: token,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Voting gagal.");
      return;
    }
    setInfo(`Suara untuk ${playerNick} berhasil tercatat!`);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <Card className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["teams", `Peserta (${tournament.teamCount})`],
              ["matches", `Laga (${tournament.matches.length})`],
              ["standings", "Klasemen & Bagan"],
              ["stats", "Leaderboard & Voting"],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              className={`min-h-[40px] rounded-xl px-3.5 text-xs font-bold ${
                tab === k
                  ? "bg-[var(--color-accent)] text-white"
                  : "bg-[var(--color-surface-subtle)] text-[var(--color-ink-muted)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {!isAdmin ? (
          <label className="flex items-center gap-2 text-xs font-semibold text-[var(--color-ink-muted)]">
            <KeyRound className="h-4 w-4 text-[var(--color-accent)]" />
            <input
              type="password"
              value={committeeCode}
              onChange={(e) => setCommitteeCode(e.target.value)}
              placeholder="Kode Panitia (khusus kelola)"
              className="min-h-[38px] rounded-lg border border-[var(--color-border)] bg-white px-2.5 text-xs text-[var(--color-ink)]"
            />
          </label>
        ) : (
          <Badge tone="green">Mode Admin Aktif</Badge>
        )}
      </Card>

      {error ? <ErrorState message={error} /> : null}
      {info ? (
        <p className="rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-accent-soft)] px-4 py-3 text-xs font-bold text-[var(--color-accent-strong)]">
          {info}
        </p>
      ) : null}

      {tab === "teams" ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)]">
          <Card>
            <h2 className="flex items-center gap-2 text-base font-bold">
              <Users className="h-4 w-4 text-[var(--color-accent)]" />
              <span>Daftar Tim Peserta</span>
            </h2>
            {tournament.status === "Persiapan" ||
            tournament.status === "Pendaftaran" ? (
              <form onSubmit={handleRegisterTeam} className="mt-4 space-y-3">
                <input
                  required
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="Nama Tim *"
                  className="min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm"
                />
                <input
                  value={managerName}
                  onChange={(e) => setManagerName(e.target.value)}
                  placeholder="Nama Manajer / Kapten"
                  className="min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm"
                />
                <input
                  value={teamContact}
                  onChange={(e) => setTeamContact(e.target.value)}
                  placeholder="Kontak WA (10–15 digit, opsional)"
                  className="min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm"
                />
                <button
                  type="submit"
                  className="min-h-[44px] w-full rounded-xl bg-[var(--color-accent)] text-sm font-bold text-white"
                >
                  Daftarkan Tim
                </button>
              </form>
            ) : (
              <p className="mt-3 text-xs text-[var(--color-ink-muted)]">
                Pendaftaran ditutup (status:{" "}
                <strong>{tournament.status}</strong>
                ).
              </p>
            )}
          </Card>

          <Card className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold">
                Tim Terdaftar ({tournament.teamCount}/{tournament.maxTeams})
              </h2>
              <button
                type="button"
                onClick={() =>
                  callPatch(
                    { action: "generate_schedule" },
                    "Jadwal laga awal berhasil dibuat!"
                  )
                }
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[var(--color-surface-strong)] px-3 text-xs font-bold text-white"
              >
                <Play className="h-3.5 w-3.5" />
                <span>Buat Jadwal Awal (Panitia)</span>
              </button>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {tournament.teams.map((t, i) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between rounded-xl bg-[var(--color-surface-subtle)] px-3 py-2.5 text-sm"
                >
                  <div>
                    <p className="font-bold">
                      {i + 1}. {t.name}
                    </p>
                    {t.managerName ? (
                      <p className="text-xs text-[var(--color-ink-muted)]">
                        Manajer: {t.managerName}
                      </p>
                    ) : null}
                  </div>
                  {t.groupName ? (
                    <Badge tone="green">{t.groupName}</Badge>
                  ) : null}
                </div>
              ))}
            </div>
          </Card>
        </div>
      ) : null}

      {tab === "matches" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {tournament.format === "cup" ? (
              <button
                type="button"
                onClick={() =>
                  callPatch(
                    { action: "advance", stage: "cup_next" },
                    "Babak Cup berikutnya berhasil dibuat!"
                  )
                }
                className="min-h-[40px] rounded-xl bg-[var(--color-surface-strong)] px-4 text-xs font-bold text-white"
              >
                Buat Babak Cup Berikutnya
              </button>
            ) : null}
            {tournament.format === "rrko" ? (
              <>
                <button
                  type="button"
                  onClick={() =>
                    callPatch(
                      { action: "advance", stage: "rrko_sf" },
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
                    callPatch(
                      { action: "advance", stage: "rrko_final" },
                      "Final RR-KO berhasil dibuat!"
                    )
                  }
                  className="min-h-[40px] rounded-xl bg-[var(--color-accent)] px-4 text-xs font-bold text-white"
                >
                  Isi Final RR-KO
                </button>
              </>
            ) : null}
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {tournament.matches.map((m) => (
              <Card key={m.id} className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <Badge tone="neutral">{m.roundName}</Badge>
                  <Badge tone={m.status === "Selesai" ? "green" : "warning"}>
                    {m.isBye ? "BYE Otomatis" : m.status}
                  </Badge>
                </div>
                <p className="text-center text-sm font-bold text-[var(--color-ink)]">
                  {m.homeTeam}{" "}
                  <span className="font-mono-num mx-2 text-base text-[var(--color-accent-strong)]">
                    {m.homeGoals} - {m.awayGoals}
                  </span>{" "}
                  {m.awayTeam}
                </p>
                {!m.isBye ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void handleScoreSubmit(m.id, e.currentTarget);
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
                    {tournament.format !== "liga" ? (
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
        </div>
      ) : null}

      {tab === "standings" ? (
        <div className="space-y-6">
          {tournament.format === "rrko" ? (
            <div className="grid gap-6 lg:grid-cols-2">
              <TournamentStandingsTable
                title="Klasemen Grup A"
                rows={tournament.groupAStandings}
              />
              <TournamentStandingsTable
                title="Klasemen Grup B"
                rows={tournament.groupBStandings}
              />
            </div>
          ) : (
            <TournamentStandingsTable
              title="Klasemen & Statistik Tim"
              rows={tournament.standings}
            />
          )}
        </div>
      ) : null}

      {tab === "stats" ? (
        <TournamentStatsVoteTab
          tournament={tournament}
          onSaveStat={callPatch}
          onVote={handleVote}
        />
      ) : null}
    </div>
  );
}
