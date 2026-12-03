"use client";

import { useMemo, useState } from "react";
import { Calendar, Clock, MessageCircle, Plus } from "lucide-react";
import type { ScheduleEvaluation } from "@/lib/domain/schedule";
import type { SparringDto } from "@/lib/services/sparring";
import {
  SPARRING_FORMATS,
  SPARRING_STATUSES,
} from "@/lib/validators/sparring-schedule";
import { Badge, Card, EmptyState } from "@/components/ui/primitives";
import { SparringCreateForm } from "./SparringCreateForm";

export function SparringBoardClient({
  listings,
  availability,
}: {
  readonly listings: readonly SparringDto[];
  readonly availability: ScheduleEvaluation;
}) {
  const [formatFilter, setFormatFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [showForm, setShowForm] = useState(false);

  const filtered = useMemo(
    () =>
      listings.filter((item) => {
        if (formatFilter !== "ALL" && item.format !== formatFilter)
          return false;
        if (statusFilter !== "ALL" && item.status !== statusFilter)
          return false;
        return true;
      }),
    [listings, formatFilter, statusFilter]
  );

  return (
    <div className="space-y-6">
      <div
        className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 text-sm ${
          availability.isOpen
            ? "border-[var(--color-border-strong)] bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)]"
            : "border-[#f5d08a] bg-[var(--color-warning-soft)] text-[var(--color-warning)]"
        }`}
      >
        <div>
          <p className="font-bold">
            {availability.isOpen
              ? "Pendaftaran Sparring Sedang DIBUKA"
              : "Pendaftaran Sparring Sedang DITUTUP"}
          </p>
          <p className="text-xs">
            {availability.reason} • Jadwal: {availability.summary} (WIB:{" "}
            {availability.wibTime})
          </p>
        </div>

        {availability.isOpen ? (
          <button
            type="button"
            onClick={() => setShowForm((prev) => !prev)}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[var(--color-accent)] px-4 text-xs font-bold text-white"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{showForm ? "Tutup Formulir" : "Buka Jadwal Sparring"}</span>
          </button>
        ) : null}
      </div>

      {showForm && availability.isOpen ? (
        <SparringCreateForm onSuccess={() => setShowForm(false)} />
      ) : null}

      <div className="flex flex-wrap gap-1.5">
        {["ALL", ...SPARRING_FORMATS].map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFormatFilter(f)}
            aria-pressed={formatFilter === f}
            className={`min-h-[34px] cursor-pointer rounded-[4px] px-3 text-xs font-bold tracking-wide uppercase transition-colors ${
              formatFilter === f
                ? "bg-[var(--color-accent)] text-white"
                : "border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink-muted)] hover:border-[var(--color-accent)]"
            }`}
          >
            {f === "ALL" ? "Semua Format" : f}
          </button>
        ))}
        <span
          className="mx-1 h-4 w-px self-center bg-[var(--color-border-strong)]"
          aria-hidden="true"
        />
        {["ALL", ...SPARRING_STATUSES].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatusFilter(s)}
            aria-pressed={statusFilter === s}
            className={`min-h-[34px] cursor-pointer rounded-[4px] px-3 text-xs font-bold tracking-wide uppercase transition-colors ${
              statusFilter === s
                ? "bg-[var(--color-surface-strong)] text-white"
                : "border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink-muted)] hover:border-[var(--color-accent)]"
            }`}
          >
            {s === "ALL" ? "Semua Status" : s === "Buka" ? "Tersedia" : s}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Belum ada jadwal sparring"
          description="Buka jadwal sparring pertama untuk tim Anda agar lawan komunitas bisa langsung menghubungi via WhatsApp."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <Card key={item.id} className="flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Badge
                    tone={
                      item.status === "Buka"
                        ? "green"
                        : item.status === "Penuh"
                          ? "warning"
                          : "neutral"
                    }
                  >
                    {item.status === "Buka" ? "Tersedia" : item.status}
                  </Badge>
                  <div className="flex gap-1.5">
                    <Badge tone="neutral">{item.format}</Badge>
                    <Badge tone="neutral">{item.mode}</Badge>
                  </div>
                </div>

                <h3 className="mt-3 text-lg font-bold text-[var(--color-ink)]">
                  {item.clubName}
                </h3>
                <p className="text-xs text-[var(--color-ink-muted)]">
                  Manajer/Kapten: <strong>{item.captainName}</strong>
                  {item.coach ? ` • Coach: ${item.coach}` : ""}
                </p>

                <div className="mt-3 flex flex-wrap gap-3 text-xs text-[var(--color-ink-muted)]">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                    {item.preferredDate ?? "Jadwal fleksibel"}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                    {item.preferredTime}
                  </span>
                </div>

                {item.lineupText ? (
                  <p className="mt-3 rounded-lg bg-[var(--color-surface-subtle)] p-2.5 text-xs text-[var(--color-ink)]">
                    <strong>Lineup:</strong> {item.lineupText}
                  </p>
                ) : null}
                {item.notes ? (
                  <p className="mt-2 text-xs text-[var(--color-ink-muted)]">
                    {item.notes}
                  </p>
                ) : null}
              </div>

              <div className="flex gap-2">
                {item.status === "Buka" ? (
                  <>
                    <a
                      href={item.waUrl1}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--color-accent)] px-3 text-xs font-bold text-white transition hover:bg-[var(--color-accent-strong)]"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Ajak Sparring via WA</span>
                    </a>
                    {item.waUrl2 ? (
                      <a
                        href={item.waUrl2}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-[var(--color-border-strong)] px-3 text-xs font-bold text-[var(--color-ink)]"
                      >
                        WA 2
                      </a>
                    ) : null}
                  </>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="inline-flex min-h-[42px] flex-1 cursor-not-allowed items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-3 text-xs font-bold text-[var(--color-ink-muted)]"
                  >
                    {item.status === "Penuh"
                      ? "Slot Penuh"
                      : "Sparring Ditutup"}
                  </button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
