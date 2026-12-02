import type { StandingRow } from "@/lib/domain/tournament";
import { Card } from "@/components/ui/primitives";

export function TournamentStandingsTable({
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
