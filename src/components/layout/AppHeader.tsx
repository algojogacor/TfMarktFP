"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Box, Layers, Menu, UserPlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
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
    <header className="sticky top-0 z-40 border-b border-[var(--color-border-strong)] bg-[var(--color-surface)]/95 backdrop-blur-sm">
      <div
        className="h-[3px] w-full bg-[var(--color-accent)]"
        aria-hidden="true"
      />
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5">
        <Link
          href="/"
          className="flex min-h-[44px] items-center gap-2.5 whitespace-nowrap"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/brand/logo.jpg"
            alt="Logo Transfermarkt Flash Peak"
            className="h-9 w-9 rounded-lg border border-[var(--color-border-strong)] object-cover"
          />
          <div className="leading-none">
            <span className="font-display-score block text-lg font-extrabold tracking-[0.02em] text-[var(--color-ink)] uppercase">
              TRANSFERMARKT FP
            </span>
            <span className="mt-0.5 block text-[10px] font-bold tracking-[0.12em] text-[var(--color-accent)] uppercase">
              by LEOZEO GAMING
            </span>
          </div>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-0.5 lg:flex"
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
                aria-current={active ? "page" : undefined}
                className={`relative px-3 py-2 text-[13px] font-bold whitespace-nowrap transition-colors ${
                  active
                    ? "text-[var(--color-accent-strong)]"
                    : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
                }`}
              >
                {item.label}
                {active ? (
                  <span
                    aria-hidden="true"
                    className="absolute right-2.5 bottom-0 left-2.5 h-[2.5px] rounded-full bg-[var(--color-accent)]"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleMode}
            title="Alihkan antara Mode Hemat 2D (ringan) dan Mode Visual 3D"
            className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-md border px-2.5 text-xs font-bold whitespace-nowrap transition-colors ${
              isLiteMode
                ? "border-[var(--color-border-strong)] bg-[var(--color-surface-subtle)] text-[var(--color-ink)] hover:border-[var(--color-accent)]"
                : "border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)]"
            }`}
          >
            {isLiteMode ? (
              <>
                <Layers
                  className="h-3.5 w-3.5 text-[var(--color-accent)]"
                  aria-hidden="true"
                />
                <span>Hemat 2D</span>
              </>
            ) : (
              <>
                <Box className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Visual 3D</span>
              </>
            )}
          </button>

          <Button asChild size="sm" className="hidden sm:inline-flex">
            <Link href="/daftar">
              <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Daftar Player</span>
            </Link>
          </Button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={mobileOpen}
            className="inline-flex min-h-[42px] min-w-[42px] cursor-pointer items-center justify-center rounded-lg border border-[var(--color-border-strong)] text-[var(--color-ink)] lg:hidden"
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
          <div className="grid grid-cols-2 gap-1.5">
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
                  className={`flex min-h-[42px] items-center justify-between rounded-lg px-3 text-sm font-bold whitespace-nowrap ${
                    active
                      ? "bg-[var(--color-surface-strong)] text-[var(--color-ink-inverse)]"
                      : "bg-[var(--color-surface-subtle)] text-[var(--color-ink)]"
                  }`}
                >
                  <span>{item.label}</span>
                  {active ? (
                    <span
                      className="h-2 w-2 rounded-full bg-[var(--color-pitch-signal)]"
                      aria-hidden="true"
                    />
                  ) : null}
                </Link>
              );
            })}
          </div>
          <div className="mt-3 border-t border-[var(--color-border)] pt-3">
            <Button asChild className="w-full">
              <Link href="/daftar" onClick={() => setMobileOpen(false)}>
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                <span>Daftar Player</span>
              </Link>
            </Button>
          </div>
        </div>
      ) : null}
    </header>
  );
}
