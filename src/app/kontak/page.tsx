import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, MessageCircle, QrCode, ShieldCheck } from "lucide-react";
import { getCachedViewAnalytics, trackPageViewAsync } from "@/lib/cache";
import { COMMUNITY_CONTACT, toWhatsAppUrl } from "@/lib/domain/characters";
import { Badge, Card, SectionHeader } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

const PAGE_LABELS: Record<string, string> = {
  home: "Beranda",
  pemain: "Pemain",
  ranking: "Ranking",
  media: "Media",
  club: "Club",
  sparring: "Sparring",
  turnamen: "Turnamen",
  kontak: "Kontak",
  aturan: "Aturan",
  daftar: "Pendaftaran",
};

function labelForPage(pageKey: string): string {
  return (
    PAGE_LABELS[pageKey.toLowerCase()] ??
    pageKey.charAt(0).toUpperCase() + pageKey.slice(1)
  );
}

export const metadata: Metadata = {
  title: "Kontak & Pembayaran",
  description:
    "Kontak resmi Admin Transfermarkt Flash Peak, akun TikTok resmi, dan QRIS pembayaran administrasi.",
};

export default async function KontakPage() {
  trackPageViewAsync("kontak");
  const analytics = await getCachedViewAnalytics();

  const waUrl = toWhatsAppUrl(
    COMMUNITY_CONTACT.adminWhatsappDigits,
    "Halo Admin Transfermarkt Flash Peak (LEOZEO GAMING), saya ingin konsultasi negosiasi transfer / verifikasi player."
  );

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-4 py-8">
      <SectionHeader
        eyebrow="Administrasi Resmi"
        title="Kontak Admin & Pembayaran QRIS"
        description="Seluruh negosiasi transfer, verifikasi data player, dan konfirmasi pembayaran dikelola langsung oleh tim Administrasi Transfermarkt Flash Peak."
      />

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/brand/admin-avatar.jpg"
                alt="Avatar Admin Transfermarkt Flash Peak"
                className="h-16 w-16 rounded-2xl border border-[var(--color-border)] object-cover"
              />
              <div className="min-w-0">
                <Badge tone="green">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Admin Terverifikasi</span>
                </Badge>
                <h2 className="mt-1.5 text-xl font-bold text-[var(--color-ink)]">
                  {COMMUNITY_CONTACT.brandOwner}
                </h2>
                <p className="font-mono-num text-sm text-[var(--color-ink-muted)]">
                  {COMMUNITY_CONTACT.adminPhoneDisplay}
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-2 rounded-xl bg-[var(--color-surface-subtle)] p-4 text-sm text-[var(--color-ink-muted)]">
              <p className="font-semibold text-[var(--color-ink)]">
                Layanan Administrasi Resmi:
              </p>
              <ul className="space-y-1 text-xs">
                <li>
                  • Verifikasi pendaftaran player baru (minimal 25 Bintang WC)
                </li>
                <li>• Mediasi negosiasi transfer antar Manajemen Club</li>
                <li>• Koordinasi dan pendaftaran turnamen komunitas</li>
                <li>• Publikasi berita &amp; poster resmi transfer</li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--color-accent)] px-4 text-sm font-bold text-white transition hover:bg-[var(--color-accent-strong)]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Chat WhatsApp Admin</span>
            </a>
            <a
              href={COMMUNITY_CONTACT.tiktokUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[var(--color-border-strong)] bg-white px-4 text-sm font-bold text-[var(--color-ink)] transition hover:border-[var(--color-accent)]"
            >
              <span>{COMMUNITY_CONTACT.tiktokHandle}</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <QrCode
                className="h-5 w-5 text-[var(--color-accent)]"
                aria-hidden="true"
              />
              <h2 className="text-lg font-bold text-[var(--color-ink)]">
                Pembayaran Resmi — QRIS
              </h2>
            </div>
            <Badge tone="neutral">ID Merchant QRIS</Badge>
          </div>
          <p className="font-mono-num mt-1 text-xs text-[var(--color-ink-muted)]">
            ID Merchant: {COMMUNITY_CONTACT.qrisNmid}
          </p>

          <div className="mt-4 overflow-hidden rounded-xl border border-[var(--color-border)] bg-white p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/brand/qris.jpg"
              alt="QRIS Pembayaran Transfermarkt Flash Peak"
              className="mx-auto max-h-80 w-auto rounded-lg object-contain"
            />
          </div>

          <p className="mt-3 text-xs text-[var(--color-ink-muted)]">
            Sertakan bukti transfer dan nama player/club saat konfirmasi ke
            WhatsApp Admin agar pembagian hak pemain, manajemen, dan
            administrasi diproses transparan sesuai{" "}
            <Link
              href="/aturan"
              className="font-semibold text-[var(--color-accent)] hover:underline"
            >
              Aturan A–E
            </Link>
            .
          </p>
        </Card>
      </div>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-wider text-[var(--color-accent)] uppercase">
              Aktivitas Komunitas
            </p>
            <h2 className="mt-0.5 text-lg font-bold text-[var(--color-ink)]">
              Statistik Kunjungan Langsung
            </h2>
          </div>
          <div className="text-right">
            <p className="text-xs text-[var(--color-ink-muted)]">
              Total Tayangan Tercatat
            </p>
            <p className="font-mono-num text-2xl font-bold text-[var(--color-accent-strong)]">
              {analytics.totalViews.toLocaleString("id-ID")}
            </p>
          </div>
        </div>
        {analytics.byPage.length > 0 ? (
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {analytics.byPage.slice(0, 8).map((item) => (
              <div
                key={item.pageKey}
                className="rounded-lg bg-[var(--color-surface-subtle)] px-3 py-2"
              >
                <p className="text-xs font-semibold text-[var(--color-ink-muted)]">
                  {labelForPage(item.pageKey)}
                </p>
                <p className="font-mono-num text-base font-bold text-[var(--color-ink)]">
                  {item.views.toLocaleString("id-ID")}
                </p>
              </div>
            ))}
          </div>
        ) : null}
      </Card>
    </main>
  );
}
