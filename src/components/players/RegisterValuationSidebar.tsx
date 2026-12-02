import { formatRupiah, type PlayerValuation } from "@/lib/domain/pricing";
import { Badge, Card } from "@/components/ui/primitives";
import { CharacterShowcase } from "@/components/three/CharacterShowcase";

export function RegisterValuationSidebar({
  characterKey,
  avatarUrl,
  valuation,
}: {
  readonly characterKey: string;
  readonly avatarUrl: string | null;
  readonly valuation: PlayerValuation;
}) {
  return (
    <div className="space-y-4">
      <div className="sticky top-20 space-y-4">
        <CharacterShowcase
          characterKey={characterKey}
          customAvatarUrl={avatarUrl}
          heightClass="h-60"
        />
        <Card>
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold tracking-wider text-[var(--color-accent)] uppercase">
              Preview Valuasi Resmi
            </p>
            <Badge tone="solid">{valuation.tierLabel}</Badge>
          </div>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-[var(--color-ink-muted)]">Market Value</dt>
              <dd className="font-mono-num font-bold">
                {formatRupiah(valuation.marketRp)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--color-ink-muted)]">Nilai Prestasi</dt>
              <dd className="font-mono-num font-bold">
                {formatRupiah(valuation.prestasiRp)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-[var(--color-border)] pt-2">
              <dt className="font-bold">Nilai Transfer</dt>
              <dd className="font-mono-num text-lg font-bold text-[var(--color-accent-strong)]">
                {formatRupiah(valuation.transferRp)}
              </dd>
            </div>
            <div className="flex justify-between text-xs text-[var(--color-ink-muted)]">
              <dt>Total Bayar Perekrut (+Rp 225)</dt>
              <dd className="font-mono-num font-semibold">
                {formatRupiah(valuation.split.totalPaid)}
              </dd>
            </div>
          </dl>
          <p className="mt-4 rounded-lg bg-[var(--color-surface-subtle)] p-3 text-xs text-[var(--color-ink-muted)]">
            Data awal masuk berstatus <strong>Belum Terverifikasi</strong>{" "}
            hingga dicek Admin. Nomor kontak selalu disensor otomatis bagi
            pengunjung umum.
          </p>
        </Card>
      </div>
    </div>
  );
}
