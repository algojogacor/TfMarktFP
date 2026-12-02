import type { Metadata } from "next";
import {
  ADMIN_FIXED_FEE,
  CLUB_ACHIEVEMENT_RATES,
  FREE_AGENT_ACHIEVEMENT_BONUS,
  FREE_AGENT_MARKET_VALUE,
  MARKET_TIERS,
  MIN_WORLD_CLASS_STARS,
  formatRupiah,
  marketValue,
} from "@/lib/domain/pricing";
import { Badge, Card, SectionHeader } from "@/components/ui/primitives";
import { ValuationCalculator } from "@/components/rules/ValuationCalculator";

export const metadata: Metadata = {
  title: "Aturan Resmi A–E",
  description:
    "Panduan resmi perhitungan Market Value, Nilai Prestasi, Nilai Transfer, dan Persenan Potongan Transfermarkt Flash Peak.",
};

export default function AturanPage() {
  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-8">
      <SectionHeader
        eyebrow="Regulasi Resmi LEOZEO GAMING"
        title="Aturan A–E Market Value & Nilai Transfer"
        description={`Berlaku untuk seluruh posisi dan 12 karakter Flash Peak. Syarat minimal masuk bursa: Rank World Class Bintang ${MIN_WORLD_CLASS_STARS} di season terbaru.`}
      />

      <ValuationCalculator />

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-[var(--color-ink)]">
          A. Tabel Market Value Tier (Player Club)
        </h2>
        <Card className="overflow-x-auto p-0">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-xs font-bold tracking-wide text-[var(--color-ink-muted)] uppercase">
                <th className="px-4 py-3">Tier</th>
                <th className="px-4 py-3">Rentang Rating</th>
                <th className="px-4 py-3">Nilai Awal</th>
                <th className="px-4 py-3">Nilai Maks</th>
                <th className="px-4 py-3">Tambahan / +0.1</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {MARKET_TIERS.map((tier) => (
                <tr key={tier.tier} className="hover:bg-[var(--color-bg)]">
                  <td className="px-4 py-3 font-bold">
                    <Badge tone={tier.tier === "SS" ? "gold" : "green"}>
                      Tier {tier.tier} [+{tier.plus}]
                    </Badge>
                  </td>
                  <td className="font-mono-num px-4 py-3 font-semibold">
                    {tier.min.toFixed(1)} – {tier.max.toFixed(1)}
                  </td>
                  <td className="font-mono-num px-4 py-3">
                    {formatRupiah(tier.base)}
                  </td>
                  <td className="font-mono-num px-4 py-3 font-semibold text-[var(--color-accent-strong)]">
                    {formatRupiah(
                      marketValue({ rating: tier.max, isFreeAgent: false })
                    )}
                  </td>
                  <td className="font-mono-num px-4 py-3 text-[var(--color-ink-muted)]">
                    +{formatRupiah(tier.step)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <p className="text-xs font-bold tracking-wider text-[var(--color-accent)] uppercase">
            Aturan B — Negosiasi &amp; Pembagian Club
          </p>
          <h2 className="mt-1 text-lg font-bold">Pembagian 72% / 22% / 6%</h2>
          <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
            Negosiasi transfer hanya boleh dilakukan antara{" "}
            <strong className="text-[var(--color-ink)]">
              Manajemen Tim dengan Pihak Administrasi
            </strong>
            . Dilarang negosiasi langsung antara player dengan manajemen tim
            lain.
          </p>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              • <strong>72%</strong> diterima Player yang direkrut
            </li>
            <li>
              • <strong>22%</strong> diterima Manajemen Club asal (TIM A)
            </li>
            <li>
              • <strong>6%</strong> diterima Pihak Administrasi
            </li>
            <li className="text-xs text-[var(--color-ink-muted)]">
              Total dibayar club perekrut = Nilai Transfer +{" "}
              {formatRupiah(ADMIN_FIXED_FEE)}.
            </li>
          </ul>
        </Card>

        <Card>
          <p className="text-xs font-bold tracking-wider text-[var(--color-accent)] uppercase">
            Aturan C — Nilai Prestasi Turnamen
          </p>
          <h2 className="mt-1 text-lg font-bold">
            Bonus Prestasi per Pencapaian
          </h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt>Champion / Juara 1 (Club)</dt>
              <dd className="font-mono-num font-bold">
                {formatRupiah(CLUB_ACHIEVEMENT_RATES.juara)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt>Runner Up (Club)</dt>
              <dd className="font-mono-num font-bold">
                {formatRupiah(CLUB_ACHIEVEMENT_RATES.runnerUp)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt>Juara 3 (Club)</dt>
              <dd className="font-mono-num font-bold">
                {formatRupiah(CLUB_ACHIEVEMENT_RATES.peringkat3)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt>4 Besar (Club)</dt>
              <dd className="font-mono-num font-bold">
                {formatRupiah(CLUB_ACHIEVEMENT_RATES.besar4)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-[var(--color-border)] pt-2">
              <dt>Free Agent (Semua Prestasi 4B–Juara 1)</dt>
              <dd className="font-mono-num font-bold text-[var(--color-accent-strong)]">
                {formatRupiah(FREE_AGENT_ACHIEVEMENT_BONUS)} / prestasi
              </dd>
            </div>
          </dl>
        </Card>

        <Card>
          <p className="text-xs font-bold tracking-wider text-[var(--color-accent)] uppercase">
            Aturan D — Rumus Nilai Transfer Club
          </p>
          <h2 className="mt-1 text-lg font-bold">Komponen Penjumlahan</h2>
          <p className="font-mono-num mt-3 rounded-lg bg-[var(--color-surface-subtle)] p-3 text-xs leading-relaxed text-[var(--color-ink)]">
            Nilai Transfer = (Rating × 100) + Market Value + Bintang WC + Total
            MVP + Total Match Rank + Nilai Prestasi
          </p>
          <p className="mt-3 text-xs text-[var(--color-ink-muted)]">
            Contoh resmi <strong>LEOZEO GAMING</strong> (Rating 8.0, WC 150, MVP
            100, Match 250, 1× RU, 2× 4 Besar): 800 + 20.150 + 150 + 100 + 250 +
            6.000 = <strong>Rp 27.450</strong> → Total bayar perekrut{" "}
            <strong>Rp 27.675</strong>.
          </p>
        </Card>

        <Card>
          <p className="text-xs font-bold tracking-wider text-[var(--color-accent)] uppercase">
            Aturan E — Player Free Agent / Non-Club
          </p>
          <h2 className="mt-1 text-lg font-bold">
            Market Value Standar {formatRupiah(FREE_AGENT_MARKET_VALUE)}
          </h2>
          <p className="font-mono-num mt-3 rounded-lg bg-[var(--color-surface-subtle)] p-3 text-xs leading-relaxed text-[var(--color-ink)]">
            Nilai Transfer FA = Rp 2.500 + (Jumlah Prestasi × Rp 225)
          </p>
          <p className="mt-3 text-xs text-[var(--color-ink-muted)]">
            Pembagian total bayar perekrut (Nilai Transfer + Rp 225):{" "}
            <strong>77% Player</strong> dan <strong>23% Biaya Admin</strong>.
          </p>
        </Card>
      </div>
    </main>
  );
}
