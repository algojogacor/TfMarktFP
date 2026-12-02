"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Award, KeyRound, Play, ThumbsUp, Users } from "lucide-react";
import type { StandingRow } from "@/lib/domain/tournament";
import type { TournamentDetailDto } from "@/lib/services/tournaments-core";
import { Badge, Card, ErrorState } from "@/components/ui/primitives";

function StandingsTable({
  title,
  rows,
}: {
  readonly title: string;
  readonly rows: readonly StandingRow[];
}) {
  if (rows.length === 0) return null;
  return (
    <Card className="overflow-x-auto p-0">
      <div className="border-b border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-4 py-3">
        <h3 className="text-sm font-bold text-[var(--color-ink)]">{title}</h3>
      </div>
      <table className="w-full min-w-[540px] border-collapse text-left text-xs">
        <thead>
          <tr className="border-b border-[var(--color-border)] text-[var(--color-ink-muted)] uppercase">
            <th className="px-3 py-2">#</th>
            <th className="px-3 py-2">Tim</th>
            <th className="px-3 py-2">M</th>
            <th className="px-3 py-2">W</th>
            <th className="px-3 py-2">D</th>
            <th className="px-3 py-2">L</th>
            <th className="px-3 py-2">GF/GA</th>
            <th className="px-3 py-2">SG</th>
            <th className="px-3 py-2">Poin</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--color-border)]">
          {rows.map((r, i) => (
            <tr key={r.team}>
              <td className="font-mono-num px-3 py-2 font-bold">{i + 1}</td>
              <td className="px-3 py-2 font-bold text-[var(--color-ink)]">
                {r.team}
              </td>
              <td className="font-mono-num px-3 py-2">{r.played}</td>
              <td className="font-mono-num px-3 py-2">{r.won}</td>
              <td className="font-mono-num px-3 py-2">{r.drawn}</td>
              <td className="font-mono-num px-3 py-2">{r.lost}</td>
              <td className="font-mono-num px-3 py-2">
                {r.goalsFor}/{r.goalsAgainst}
              </td>
              <td className="font-mono-num px-3 py-2">{r.goalDiff}</td>
              <td className="font-mono-num px-3 py-2 font-bold text-[var(--color-accent-strong)]">
                {r.points}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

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

  // Team registration
  const [teamName, setTeamName] = useState("");
  const [managerName, setManagerName] = useState("");
  const [teamContact, setTeamContact] = useState("");

  // Stat input
  const [statNick, setStatNick] = useState("");
  const [statTeam, setStatTeam] = useState(tournament.teams[0]?.name ?? "");
  const [goals, setGoals] = useState(1);
  const [assists, setAssists] = useState(0);
  const [saves, setSaves] = useState(0);

  // Vote input
  const [voteNick, setVoteNick] = useState("");
  const [voteTeam, setVoteTeam] = useState(tournament.teams[0]?.name ?? "");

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

  async function handleVote(e: FormEvent) {
    e.preventDefault();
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
        playerNick: voteNick,
        teamName: voteTeam,
        voterToken: token,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Voting gagal.");
      return;
    }
    setInfo(`Suara untuk ${voteNick} berhasil tercatat!`);
    setVoteNick("");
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
                Pendaftaran ditutup karena turnamen sudah berstatus{" "}
                <strong>{tournament.status}</strong>.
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
              <StandingsTable
                title="Klasemen Grup A"
                rows={tournament.groupAStandings}
              />
              <StandingsTable
                title="Klasemen Grup B"
                rows={tournament.groupBStandings}
              />
            </div>
          ) : (
            <StandingsTable
              title="Klasemen & Statistik Tim"
              rows={tournament.standings}
            />
          )}
        </div>
      ) : null}

      {tab === "stats" ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="space-y-4">
            <h2 className="flex items-center gap-2 text-base font-bold">
              <Award className="h-4 w-4 text-[var(--color-accent)]" />
              <span>Input Statistik Pemain (Panitia)</span>
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void callPatch(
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
            <form onSubmit={handleVote} className="space-y-3">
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
      ) : null}
    </div>
  );
}
