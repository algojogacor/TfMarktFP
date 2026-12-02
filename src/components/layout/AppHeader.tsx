"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Box, Layers, Menu, Shield, UserPlus, X } from "lucide-react";
import { useRenderMode } from "./ModeContext";

const NAV_ITEMS = [
  { href: "/", label: "Beranda" },
  { href: "/ranking", label: "Ranking" },
  { href: "/pemain", label: "Pemain" },
  { href: "/club", label: "Club" },
  { href: "/media", label: "Media" },
  { href: "/sparring", label: "Sparring" },
  { href: "/turnamen", label: "Turnamen" },
  { href: "/aturan", label: "Aturan" },
  { href: "/kontak", label: "Kontak" },
] as const;

export function AppHeader() {
  const pathname = usePathname();
  const { isLiteMode, toggleMode } = useRenderMode();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-surface)]/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
        <Link
          href="/"
          className="flex min-h-[44px] items-center gap-2.5 whitespace-nowrap"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/brand/logo.jpg"
            alt="Logo Transfermarkt Flash Peak"
            className="h-9 w-9 rounded-lg border border-[var(--color-border)] object-cover"
          />
          <div className="leading-tight">
            <span className="block font-[var(--font-display)] text-sm font-bold tracking-tight text-[var(--color-ink)]">
              TRANSFERMARKT FP
            </span>
            <span className="block text-[11px] font-semibold tracking-wide text-[var(--color-accent)]">
              by LEOZEO GAMING
            </span>
          </div>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-1 lg:flex"
        >
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-2 text-sm font-semibold whitespace-nowrap transition ${
                  active
                    ? "bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)]"
                    : "text-[var(--color-ink-muted)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-ink)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleMode}
            title="Alihkan antara tampilan 3D interaktif dan Mode Hemat 2D untuk HP RAM kecil"
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold whitespace-nowrap transition ${
              isLiteMode
                ? "border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)]"
                : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink-muted)] hover:border-[var(--color-accent)]"
            }`}
          >
            {isLiteMode ? (
              <>
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Hemat 2D</span>
              </>
            ) : (
              <>
                <Box className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mode 3D</span>
              </>
            )}
          </button>

          <Link
            href="/daftar"
            className="hidden min-h-[40px] items-center gap-1.5 rounded-lg bg-[var(--color-accent)] px-3.5 text-xs font-bold whitespace-nowrap text-white transition hover:bg-[var(--color-accent-strong)] sm:inline-flex"
          >
            <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Daftar Player</span>
          </Link>

          <Link
            href="/admin"
            aria-label="Panel Admin"
            className="hidden min-h-[40px] items-center justify-center rounded-lg border border-[var(--color-border)] px-2.5 text-[var(--color-ink-muted)] transition hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] sm:inline-flex"
          >
            <Shield className="h-4 w-4" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={mobileOpen}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-ink)] lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="border-t border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 lg:hidden">
          <div className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex min-h-[44px] items-center rounded-lg px-3 text-sm font-semibold whitespace-nowrap ${
                    active
                      ? "bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)]"
                      : "bg-[var(--color-surface-subtle)] text-[var(--color-ink)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
          <div className="mt-3 flex gap-2 border-t border-[var(--color-border)] pt-3">
            <Link
              href="/daftar"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[var(--color-accent)] px-4 text-sm font-bold text-white"
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              <span>Daftar Player</span>
            </Link>
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[var(--color-border)] px-4 text-sm font-semibold text-[var(--color-ink)]"
            >
              <Shield className="h-4 w-4" aria-hidden="true" />
              <span>Admin</span>
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
