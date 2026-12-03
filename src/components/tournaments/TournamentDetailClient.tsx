"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { KeyRound } from "lucide-react";
import type { PlayerPosition } from "@/lib/domain/characters";
import type { TournamentDetailDto } from "@/lib/services/tournaments-core";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge, Card, ErrorState } from "@/components/ui/primitives";
import { TournamentMatchesTab } from "./TournamentMatchesTab";
import { TournamentStandingsTab } from "./TournamentStandingsTab";
import { TournamentStatsVoteTab } from "./TournamentStatsVoteTab";
import { TournamentTeamsTab } from "./TournamentTeamsTab";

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
  const [showPanitiaForm, setShowPanitiaForm] = useState(false);
  const [codeInput, setCodeInput] = useState("");
  const [verifiedCode, setVerifiedCode] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const canManage = isAdmin || verifiedCode !== null;

  async function handleVerifyCommittee(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setVerifying(true);
    try {
      const res = await fetch(`/api/tournaments/${tournament.id}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ committeeCode: codeInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Kode panitia tidak valid.");
        return;
      }
      setVerifiedCode(codeInput.trim());
      setCodeInput("");
      setShowPanitiaForm(false);
      setInfo(
        "Mode Panitia aktif. Anda dapat mengelola tim, grup, jadwal, skor, dan statistik."
      );
    } finally {
      setVerifying(false);
    }
  }

  async function callPatch(payload: Record<string, unknown>, okMsg: string) {
    setError(null);
    setInfo(null);
    const res = await fetch(`/api/tournaments/${tournament.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, committeeCode: verifiedCode ?? "" }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Aksi panitia gagal.");
      return;
    }
    setInfo(okMsg);
    router.refresh();
  }

  async function handleRegisterTeam(payload: {
    readonly name: string;
    readonly managerName: string;
    readonly contact: string;
    readonly roster: ReadonlyArray<{
      readonly nick: string;
      readonly position: PlayerPosition;
    }>;
  }): Promise<boolean> {
    setError(null);
    setInfo(null);
    const res = await fetch(`/api/tournaments/${tournament.id}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "team",
        ...payload,
        committeeCode: verifiedCode ?? undefined,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Gagal mendaftarkan tim.");
      return false;
    }
    setInfo(`Tim ${data.team.name} berhasil didaftarkan!`);
    router.refresh();
    return true;
  }

  async function handleRegisterPlayer(payload: {
    readonly teamId: string;
    readonly nick: string;
    readonly position: PlayerPosition;
  }): Promise<boolean> {
    setError(null);
    setInfo(null);
    const res = await fetch(`/api/tournaments/${tournament.id}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "player",
        ...payload,
        committeeCode: verifiedCode ?? undefined,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Gagal menambahkan pemain.");
      return false;
    }
    setInfo(`Pemain ${data.player.nick} ditambahkan ke roster!`);
    router.refresh();
    return true;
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
    <Tabs
      value={tab}
      onValueChange={(v) =>
        setTab(v as "teams" | "matches" | "standings" | "stats")
      }
      className="space-y-6"
    >
      <Card className="space-y-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabsList>
            <TabsTrigger value="teams">
              Peserta ({tournament.teamCount})
            </TabsTrigger>
            <TabsTrigger value="matches">
              Laga ({tournament.matches.length})
            </TabsTrigger>
            <TabsTrigger value="standings">Klasemen &amp; Bagan</TabsTrigger>
            <TabsTrigger value="stats">Leaderboard &amp; Voting</TabsTrigger>
          </TabsList>

          {isAdmin ? (
            <Badge tone="green">Mode Admin Aktif</Badge>
          ) : verifiedCode ? (
            <div className="flex items-center gap-2">
              <Badge tone="green">Mode Panitia Aktif</Badge>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setVerifiedCode(null);
                  setInfo(null);
                }}
              >
                Keluar Panitia
              </Button>
            </div>
          ) : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setShowPanitiaForm((prev) => !prev);
                setError(null);
              }}
            >
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Akses Panitia</span>
            </Button>
          )}
        </div>

        {showPanitiaForm && !canManage ? (
          <form
            onSubmit={handleVerifyCommittee}
            className="flex flex-wrap items-center gap-2 border-t border-[var(--color-border)] pt-3"
          >
            <label htmlFor="committee-code-input" className="sr-only">
              Kode Panitia Turnamen
            </label>
            <input
              id="committee-code-input"
              type="password"
              required
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              placeholder="Masukkan Kode Panitia Turnamen"
              className="min-h-[40px] flex-1 rounded-lg border border-[var(--color-border)] bg-white px-3 text-xs text-[var(--color-ink)]"
            />
            <Button
              type="submit"
              variant="pitch"
              size="sm"
              disabled={verifying}
            >
              {verifying ? "Memverifikasi..." : "Aktifkan Mode Panitia"}
            </Button>
          </form>
        ) : null}
      </Card>

      {error ? <ErrorState message={error} /> : null}
      {info ? (
        <p
          role="status"
          className="rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-accent-soft)] px-4 py-3 text-xs font-bold text-[var(--color-accent-strong)]"
        >
          {info}
        </p>
      ) : null}

      <TabsContent value="teams">
        <TournamentTeamsTab
          tournament={tournament}
          canManage={canManage}
          onRegisterTeam={handleRegisterTeam}
          onRegisterPlayer={handleRegisterPlayer}
          onPatch={callPatch}
        />
      </TabsContent>

      <TabsContent value="matches">
        <TournamentMatchesTab
          tournament={tournament}
          canManage={canManage}
          onAdvance={(stage, okMsg) =>
            callPatch({ action: "advance", stage }, okMsg)
          }
          onScoreSubmit={handleScoreSubmit}
        />
      </TabsContent>

      <TabsContent value="standings">
        <TournamentStandingsTab tournament={tournament} />
      </TabsContent>

      <TabsContent value="stats">
        <TournamentStatsVoteTab
          tournament={tournament}
          canManage={canManage}
          onSaveStat={callPatch}
          onVote={handleVote}
        />
      </TabsContent>
    </Tabs>
  );
}
