"use client";

import { useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Play,
  Plus,
  Shuffle,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import { PLAYER_POSITIONS, type PlayerPosition } from "@/lib/domain/characters";
import { groupLabelFromIndex } from "@/lib/domain/tournament";
import type { TournamentDetailDto } from "@/lib/services/tournaments-core";
import { Badge, Card } from "@/components/ui/primitives";

interface RosterDraft {
  readonly nick: string;
  readonly position: PlayerPosition;
}

export function TournamentTeamsTab({
  tournament,
  canManage,
  onRegisterTeam,
  onRegisterPlayer,
  onPatch,
}: {
  readonly tournament: TournamentDetailDto;
  readonly canManage: boolean;
  readonly onRegisterTeam: (payload: {
    readonly name: string;
    readonly managerName: string;
    readonly contact: string;
    readonly roster: readonly RosterDraft[];
  }) => Promise<boolean>;
  readonly onRegisterPlayer: (payload: {
    readonly teamId: string;
    readonly nick: string;
    readonly position: PlayerPosition;
  }) => Promise<boolean>;
  readonly onPatch: (
    payload: Record<string, unknown>,
    okMsg: string
  ) => Promise<void>;
}) {
  const [teamName, setTeamName] = useState("");
  const [managerName, setManagerName] = useState("");
  const [teamContact, setTeamContact] = useState("");
  const [rosterRows, setRosterRows] = useState<RosterDraft[]>([
    { nick: "", position: "ST" },
  ]);
  const [addingPlayerTeamId, setAddingPlayerTeamId] = useState<string | null>(
    null
  );
  const [newPlayerNick, setNewPlayerNick] = useState("");
  const [newPlayerPos, setNewPlayerPos] = useState<PlayerPosition>("ST");

  const registrationOpen =
    tournament.status === "Persiapan" || tournament.status === "Pendaftaran";
  const canAddPlayer =
    registrationOpen || (canManage && tournament.status !== "Selesai");
  const showCardActions = canAddPlayer || canManage;

  const groupChoices = (() => {
    if (tournament.format === "rrko") return ["Grup A", "Grup B"];
    if (tournament.format === "cup") {
      const count = Math.max(
        2,
        Math.round(Math.max(4, tournament.teamCount) / tournament.groupSize)
      );
      return Array.from({ length: count }, (_, idx) =>
        groupLabelFromIndex(idx)
      );
    }
    return [];
  })();

  async function handleTeamSubmit(e: FormEvent) {
    e.preventDefault();
    const cleanedRoster = rosterRows
      .map((r) => ({ nick: r.nick.trim(), position: r.position }))
      .filter((r) => r.nick.length >= 2);
    const ok = await onRegisterTeam({
      name: teamName,
      managerName,
      contact: teamContact,
      roster: cleanedRoster,
    });
    if (ok) {
      setTeamName("");
      setManagerName("");
      setTeamContact("");
      setRosterRows([{ nick: "", position: "ST" }]);
    }
  }

  async function handleAddPlayerSubmit(e: FormEvent, teamId: string) {
    e.preventDefault();
    const ok = await onRegisterPlayer({
      teamId,
      nick: newPlayerNick,
      position: newPlayerPos,
    });
    if (ok) {
      setNewPlayerNick("");
      setAddingPlayerTeamId(null);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.35fr)]">
      <Card>
        <h2 className="flex items-center gap-2 text-base font-bold">
          <Users className="h-4 w-4 text-[var(--color-accent)]" />
          <span>Daftar Tim &amp; Roster</span>
        </h2>
        {registrationOpen ? (
          <form onSubmit={handleTeamSubmit} className="mt-4 space-y-3">
            <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
              Nama Tim *
              <input
                required
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                placeholder="Contoh: Garuda Muda FC"
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-ink)]"
              />
            </label>
            <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
              Nama Manajer / Kapten
              <input
                value={managerName}
                onChange={(e) => setManagerName(e.target.value)}
                placeholder="Contoh: Coach Raka"
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-ink)]"
              />
            </label>
            <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
              Nomor WhatsApp (opsional)
              <input
                value={teamContact}
                onChange={(e) => setTeamContact(e.target.value)}
                placeholder="Contoh: 081234567890"
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-ink)]"
              />
            </label>

            <div className="space-y-2 rounded-xl bg-[var(--color-surface-subtle)] p-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[var(--color-ink)]">
                  Daftar Pemain (Roster)
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setRosterRows((prev) =>
                      prev.length >= 15
                        ? prev
                        : [...prev, { nick: "", position: "ST" }]
                    )
                  }
                  className="inline-flex items-center gap-1 text-xs font-bold text-[var(--color-accent)] hover:underline"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Tambah Baris</span>
                </button>
              </div>
              {rosterRows.map((row, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    value={row.nick}
                    onChange={(e) =>
                      setRosterRows((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, nick: e.target.value } : item
                        )
                      )
                    }
                    placeholder={`Nick pemain #${idx + 1}`}
                    className="min-h-[38px] flex-1 rounded-lg border border-[var(--color-border)] bg-white px-2.5 text-xs text-[var(--color-ink)]"
                  />
                  <select
                    aria-label={`Posisi pemain ${idx + 1}`}
                    value={row.position}
                    onChange={(e) =>
                      setRosterRows((prev) =>
                        prev.map((item, i) =>
                          i === idx
                            ? {
                                ...item,
                                position: e.target.value as PlayerPosition,
                              }
                            : item
                        )
                      )
                    }
                    className="min-h-[38px] rounded-lg border border-[var(--color-border)] bg-white px-2 text-xs font-semibold"
                  >
                    {PLAYER_POSITIONS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
              <p className="text-[11px] text-[var(--color-ink-muted)]">
                Pemain yang diisi otomatis masuk kandidat Voting Best Player.
              </p>
            </div>

            <button
              type="submit"
              className="min-h-[44px] w-full rounded-xl bg-[var(--color-accent)] text-sm font-bold text-white transition hover:bg-[var(--color-accent-strong)]"
            >
              Daftarkan Tim
            </button>
          </form>
        ) : (
          <p className="mt-3 text-xs text-[var(--color-ink-muted)]">
            Pendaftaran ditutup (status: <strong>{tournament.status}</strong>).
          </p>
        )}
      </Card>

      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold">
            Tim Terdaftar ({tournament.teamCount}/{tournament.maxTeams})
          </h2>
          {canManage ? (
            <div className="flex flex-wrap gap-2">
              {tournament.format !== "liga" && registrationOpen ? (
                <button
                  type="button"
                  onClick={() =>
                    onPatch(
                      { action: "assign_groups", shuffle: true },
                      "Pembagian grup acak berhasil diperbarui!"
                    )
                  }
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-xs font-bold text-[var(--color-ink)]"
                >
                  <Shuffle className="h-3.5 w-3.5" />
                  <span>Acak Grup</span>
                </button>
              ) : null}
              <button
                type="button"
                onClick={() =>
                  onPatch(
                    { action: "generate_schedule", shuffle: false },
                    "Jadwal pertandingan awal berhasil disusun!"
                  )
                }
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[var(--color-surface-strong)] px-3 text-xs font-bold text-white"
              >
                <Play className="h-3.5 w-3.5" />
                <span>Buat Jadwal Awal</span>
              </button>
            </div>
          ) : null}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {tournament.teams.map((t, i) => (
            <div
              key={t.id}
              className="space-y-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-3 text-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-bold text-[var(--color-ink)]">
                    {i + 1}. {t.name}
                  </p>
                  {t.managerName ? (
                    <p className="text-xs text-[var(--color-ink-muted)]">
                      Manajer: {t.managerName}
                    </p>
                  ) : null}
                </div>
                <div className="flex flex-wrap items-center justify-end gap-1">
                  {t.groupName ? (
                    <Badge tone="green">{t.groupName}</Badge>
                  ) : null}
                  <Badge tone={t.verified ? "solid" : "warning"}>
                    {t.verified ? "Terverifikasi" : "Menunggu"}
                  </Badge>
                </div>
              </div>

              {t.players.length > 0 ? (
                <div className="flex flex-wrap gap-1">
                  {t.players.map((p) => (
                    <span
                      key={p.id}
                      className="rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-[var(--color-ink)]"
                    >
                      {p.nick} ({p.position})
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-[11px] text-[var(--color-ink-muted)]">
                  Belum ada roster pemain.
                </p>
              )}

              {showCardActions ? (
                <div className="flex flex-wrap items-center gap-1.5 border-t border-[var(--color-border)] pt-2">
                  {canAddPlayer ? (
                    <button
                      type="button"
                      onClick={() =>
                        setAddingPlayerTeamId((prev) =>
                          prev === t.id ? null : t.id
                        )
                      }
                      className="inline-flex min-h-[30px] cursor-pointer items-center gap-1 rounded-md border border-[var(--color-border)] bg-white px-2 text-[11px] font-bold text-[var(--color-accent-strong)]"
                    >
                      <UserPlus className="h-3 w-3" />
                      <span>Tambah Pemain</span>
                    </button>
                  ) : null}

                  {canManage && groupChoices.length > 0 && registrationOpen ? (
                    <select
                      aria-label={`Pilih grup untuk ${t.name}`}
                      value={t.groupName ?? ""}
                      onChange={(e) =>
                        void onPatch(
                          {
                            action: "set_team_group",
                            teamId: t.id,
                            groupName: e.target.value || null,
                          },
                          `Grup tim ${t.name} diperbarui.`
                        )
                      }
                      className="min-h-[30px] rounded-md border border-[var(--color-border)] bg-white px-2 text-[11px] font-semibold"
                    >
                      <option value="">Belum ada grup</option>
                      {groupChoices.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  ) : null}

                  {canManage ? (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          void onPatch(
                            {
                              action: "verify_team",
                              teamId: t.id,
                              verified: !t.verified,
                            },
                            t.verified
                              ? `Status tim ${t.name} dikembalikan ke menunggu.`
                              : `Tim ${t.name} diverifikasi!`
                          )
                        }
                        className="inline-flex min-h-[30px] cursor-pointer items-center gap-1 rounded-md border border-[var(--color-border)] bg-white px-2 text-[11px] font-bold text-[var(--color-ink)]"
                      >
                        <CheckCircle2 className="h-3 w-3 text-[var(--color-accent)]" />
                        <span>{t.verified ? "Batal Verif" : "Verifikasi"}</span>
                      </button>
                      {registrationOpen ? (
                        <button
                          type="button"
                          onClick={() =>
                            void onPatch(
                              { action: "remove_team", teamId: t.id },
                              `Tim ${t.name} dihapus dari daftar.`
                            )
                          }
                          aria-label={`Hapus tim ${t.name}`}
                          className="inline-flex min-h-[30px] cursor-pointer items-center rounded-md border border-[var(--color-danger)]/30 bg-white px-2 text-[11px] font-bold text-[var(--color-danger)]"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      ) : null}
                    </>
                  ) : null}
                </div>
              ) : null}

              {canAddPlayer && addingPlayerTeamId === t.id ? (
                <form
                  onSubmit={(e) => void handleAddPlayerSubmit(e, t.id)}
                  className="flex flex-wrap gap-1.5 pt-1"
                >
                  <input
                    required
                    value={newPlayerNick}
                    onChange={(e) => setNewPlayerNick(e.target.value)}
                    placeholder="Nick pemain *"
                    className="min-h-[34px] flex-1 rounded-lg border border-[var(--color-border)] bg-white px-2 text-xs"
                  />
                  <select
                    value={newPlayerPos}
                    onChange={(e) =>
                      setNewPlayerPos(e.target.value as PlayerPosition)
                    }
                    className="min-h-[34px] rounded-lg border border-[var(--color-border)] bg-white px-2 text-xs font-semibold"
                  >
                    {PLAYER_POSITIONS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="min-h-[34px] rounded-lg bg-[var(--color-accent)] px-3 text-xs font-bold text-white"
                  >
                    Simpan
                  </button>
                </form>
              ) : null}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
