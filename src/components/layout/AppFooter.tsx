import Link from "next/link";
import { COMMUNITY_CONTACT, toWhatsAppUrl } from "@/lib/domain/characters";

export function AppFooter() {
  const adminWaUrl = toWhatsAppUrl(
    COMMUNITY_CONTACT.adminWhatsappDigits,
    "Halo Admin Transfermarkt Flash Peak, saya ingin menanyakan info transfer."
  );

  return (
    <footer className="mt-16 border-t border-[var(--color-border)] bg-[var(--color-surface)]">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-3">
        <div>
          <p className="font-[var(--font-display)] text-base font-bold text-[var(--color-ink)]">
            {COMMUNITY_CONTACT.brandName}
          </p>
          <p className="mt-1 text-xs font-semibold text-[var(--color-accent)]">
            by {COMMUNITY_CONTACT.brandOwner}
          </p>
          <p className="mt-3 text-sm text-[var(--color-ink-muted)]">
            Pusat data resmi komunitas Flash Peak untuk Market Value, Nilai
            Transfer Aturan A–E, Sparring Board, Media Transfer, dan Turnamen 3
            Mode.
          </p>
        </div>

        <div>
          <p className="text-xs font-bold tracking-wider text-[var(--color-ink-muted)] uppercase">
            Menu Utama
          </p>
          <ul className="mt-3 grid grid-cols-2 gap-2 text-sm font-medium text-[var(--color-ink)]">
            <li>
              <Link
                href="/ranking"
                className="hover:text-[var(--color-accent)]"
              >
                Ranking Market
              </Link>
            </li>
            <li>
              <Link href="/pemain" className="hover:text-[var(--color-accent)]">
                Daftar Pemain
              </Link>
            </li>
            <li>
              <Link href="/club" className="hover:text-[var(--color-accent)]">
                Direktori Club
              </Link>
            </li>
            <li>
              <Link
                href="/sparring"
                className="hover:text-[var(--color-accent)]"
              >
                Sparring Board
              </Link>
            </li>
            <li>
              <Link
                href="/turnamen"
                className="hover:text-[var(--color-accent)]"
              >
                Turnamen 3 Mode
              </Link>
            </li>
            <li>
              <Link href="/aturan" className="hover:text-[var(--color-accent)]">
                Aturan A–E
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-bold tracking-wider text-[var(--color-ink-muted)] uppercase">
            Kanal Resmi
          </p>
          <div className="mt-3 flex flex-col gap-2 text-sm">
            <a
              href={adminWaUrl}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-[var(--color-accent-strong)] hover:underline"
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
            <p className="text-xs text-[var(--color-ink-muted)]">
              Negosiasi transfer hanya dilakukan antara Manajemen Tim dengan
              Pihak Administrasi.
            </p>
          </div>
        </div>
      </div>
      <div className="border-t border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-4 text-center text-xs text-[var(--color-ink-muted)]">
        © {new Date().getFullYear()} {COMMUNITY_CONTACT.brandName} by{" "}
        {COMMUNITY_CONTACT.brandOwner} — Platform komunitas independen Flash
        Peak.{" "}
        <Link
          href="/admin"
          className="ml-2 underline-offset-2 hover:text-[var(--color-ink)] hover:underline"
        >
          Pengelola
        </Link>
      </div>
    </footer>
  );
}
