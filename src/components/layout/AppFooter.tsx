import Link from "next/link";
import { COMMUNITY_CONTACT, toWhatsAppUrl } from "@/lib/domain/characters";

export function AppFooter() {
  const adminWaUrl = toWhatsAppUrl(
    COMMUNITY_CONTACT.adminWhatsappDigits,
    "Halo Admin Transfermarkt Flash Peak, saya ingin menanyakan info transfer."
  );

  return (
    <footer className="mt-16 border-t border-[var(--color-border-strong)] bg-[var(--color-surface)]">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <p className="font-display-score text-2xl leading-none font-extrabold tracking-wide text-[var(--color-ink)] uppercase">
            {COMMUNITY_CONTACT.brandName}
          </p>
          <p className="mt-1 text-[11px] font-bold tracking-[0.12em] text-[var(--color-accent)] uppercase">
            by {COMMUNITY_CONTACT.brandOwner}
          </p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-[var(--color-ink-muted)]">
            Pusat data bursa transfer komunitas Flash Peak: valuasi Aturan A-E,
            direktori club, papan sparring, ruang berita, dan turnamen 3 mode
            hingga 100 tim.
          </p>
        </div>

        <div>
          <p className="text-[11px] font-bold tracking-[0.12em] text-[var(--color-ink-muted)] uppercase">
            Navigasi Bursa
          </p>
          <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm font-semibold text-[var(--color-ink)]">
            <li>
              <Link
                href="/ranking"
                className="transition-colors hover:text-[var(--color-accent)]"
              >
                Ranking Market
              </Link>
            </li>
            <li>
              <Link
                href="/pemain"
                className="transition-colors hover:text-[var(--color-accent)]"
              >
                Daftar Pemain
              </Link>
            </li>
            <li>
              <Link
                href="/club"
                className="transition-colors hover:text-[var(--color-accent)]"
              >
                Direktori Club
              </Link>
            </li>
            <li>
              <Link
                href="/sparring"
                className="transition-colors hover:text-[var(--color-accent)]"
              >
                Sparring Board
              </Link>
            </li>
            <li>
              <Link
                href="/turnamen"
                className="transition-colors hover:text-[var(--color-accent)]"
              >
                Turnamen 3 Mode
              </Link>
            </li>
            <li>
              <Link
                href="/aturan"
                className="transition-colors hover:text-[var(--color-accent)]"
              >
                Aturan A-E
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-[11px] font-bold tracking-[0.12em] text-[var(--color-ink-muted)] uppercase">
            Kanal Resmi
          </p>
          <div className="mt-3 flex flex-col gap-2 text-sm">
            <a
              href={adminWaUrl}
              target="_blank"
              rel="noreferrer"
              className="font-bold text-[var(--color-accent-strong)] hover:underline"
            >
              WhatsApp Admin: {COMMUNITY_CONTACT.adminPhoneDisplay}
            </a>
            <a
              href={COMMUNITY_CONTACT.tiktokUrl}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-[var(--color-ink)] hover:text-[var(--color-accent)]"
            >
              TikTok: {COMMUNITY_CONTACT.tiktokHandle}
            </a>
            <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">
              Negosiasi transfer dilakukan resmi antara Manajemen Tim dan Pihak
              Administrasi.
            </p>
          </div>
        </div>
      </div>
      <div className="bg-[var(--color-surface-strong)] px-4 py-3.5 text-center text-xs text-[var(--color-ink-inverse-muted)]">
        <span>
          © {new Date().getFullYear()} {COMMUNITY_CONTACT.brandName} by{" "}
          {COMMUNITY_CONTACT.brandOwner}. Platform komunitas independen Flash
          Peak.
        </span>
        <Link
          href="/admin"
          className="ml-3 underline-offset-2 transition-colors hover:text-white hover:underline"
        >
          Pengelola
        </Link>
      </div>
    </footer>
  );
}
