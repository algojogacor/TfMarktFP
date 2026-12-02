import type { StandingRow } from "@/lib/domain/tournament";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card } from "@/components/ui/primitives";

export function TournamentStandingsTable({
  title,
  rows,
  qualifyTop = 0,
}: {
  readonly title: string;
  readonly rows: readonly StandingRow[];
  readonly qualifyTop?: number;
}) {
  if (rows.length === 0) return null;
  return (
    <Card className="overflow-hidden p-0">
      <div className="flex items-center justify-between border-b border-[var(--color-border-strong)] bg-[var(--color-surface-strong)] px-4 py-2.5 text-white">
        <h3 className="font-display-score text-base font-extrabold tracking-wide uppercase">
          {title}
        </h3>
        {qualifyTop > 0 ? (
          <span className="text-[10px] font-bold tracking-[0.08em] text-[var(--color-pitch-signal)] uppercase">
            Top {qualifyTop} Lolos
          </span>
        ) : null}
      </div>
      <Table className="min-w-[520px] text-xs">
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="w-10 px-3 py-2">#</TableHead>
            <TableHead className="px-3 py-2">Tim</TableHead>
            <TableHead className="px-2.5 py-2 text-center">M</TableHead>
            <TableHead className="px-2.5 py-2 text-center">W</TableHead>
            <TableHead className="px-2.5 py-2 text-center">D</TableHead>
            <TableHead className="px-2.5 py-2 text-center">L</TableHead>
            <TableHead className="px-2.5 py-2 text-center">GF/GA</TableHead>
            <TableHead className="px-2.5 py-2 text-center">SG</TableHead>
            <TableHead className="px-3 py-2 text-right">Poin</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r, i) => {
            const qualified = qualifyTop > 0 && i < qualifyTop;
            return (
              <TableRow
                key={r.team}
                className={qualified ? "bg-[var(--color-accent-soft)]/50" : ""}
              >
                <TableCell className="font-mono-num px-3 py-2.5 font-bold">
                  <span
                    className={`inline-flex h-5 w-5 items-center justify-center rounded-[4px] text-[11px] ${
                      qualified
                        ? "bg-[var(--color-accent)] text-white"
                        : "text-[var(--color-ink-muted)]"
                    }`}
                  >
                    {i + 1}
                  </span>
                </TableCell>
                <TableCell className="px-3 py-2.5 font-bold text-[var(--color-ink)]">
                  {r.team}
                </TableCell>
                <TableCell className="font-mono-num px-2.5 py-2.5 text-center">
                  {r.played}
                </TableCell>
                <TableCell className="font-mono-num px-2.5 py-2.5 text-center">
                  {r.won}
                </TableCell>
                <TableCell className="font-mono-num px-2.5 py-2.5 text-center">
                  {r.drawn}
                </TableCell>
                <TableCell className="font-mono-num px-2.5 py-2.5 text-center">
                  {r.lost}
                </TableCell>
                <TableCell className="font-mono-num px-2.5 py-2.5 text-center">
                  {r.goalsFor}/{r.goalsAgainst}
                </TableCell>
                <TableCell className="font-mono-num px-2.5 py-2.5 text-center font-semibold">
                  {r.goalDiff > 0 ? `+${r.goalDiff}` : r.goalDiff}
                </TableCell>
                <TableCell className="font-mono-num px-3 py-2.5 text-right text-sm font-extrabold text-[var(--color-accent-strong)]">
                  {r.points}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Card>
  );
}
