"use client";

import { useEffect, useState } from "react";
import { GAME_CHARACTERS, type CharacterKey } from "@/lib/domain/characters";
import { Badge, Card } from "@/components/ui/primitives";
import { CharacterShowcase } from "./CharacterShowcase";

export function HomeSpotlight() {
  const [selected, setSelected] = useState<CharacterKey>("maxim");
  const current =
    GAME_CHARACTERS.find((c) => c.key === selected) ?? GAME_CHARACTERS[0];

  useEffect(() => {
    const preload = () => {
      for (const char of GAME_CHARACTERS) {
        const img = new window.Image();
        img.src = char.cardImagePath;
      }
    };
    const timer = window.setTimeout(preload, 350);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <Card className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center">
      <div className="flex flex-col justify-between gap-5">
        <div>
          <Badge tone="solid">Roster 12 Karakter Flash Peak</Badge>
          <h2 className="mt-2.5 text-2xl font-extrabold text-[var(--color-ink)] uppercase sm:text-3xl">
            Inspeksi Karakter 2D &amp; 360°
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-ink-muted)]">
            Pilih karakter di bawah untuk melihat profil potret dan posisinya.
            Tampilan 3D hanya dimuat saat kamu menekan tombol inspeksi agar
            halaman tetap ringan di semua HP.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-3">
          {GAME_CHARACTERS.map((char) => {
            const active = char.key === selected;
            return (
              <button
                key={char.key}
                type="button"
                onClick={() => setSelected(char.key)}
                aria-pressed={active}
                className={`flex min-h-[52px] cursor-pointer items-center gap-2.5 rounded-lg border p-2 text-left transition-colors ${
                  active
                    ? "border-[var(--color-accent)] bg-[var(--color-surface-strong)] text-white shadow-xs"
                    : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface-subtle)]"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={char.faceImagePath}
                  alt={char.name}
                  loading="lazy"
                  className="h-9 w-9 shrink-0 rounded-md border border-black/10 bg-[var(--color-surface-subtle)] object-cover"
                />
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold">{char.name}</p>
                  <p
                    className={`mt-0.5 text-[10px] font-bold tracking-wider uppercase ${
                      active
                        ? "text-[var(--color-pitch-signal)]"
                        : "text-[var(--color-ink-muted)]"
                    }`}
                  >
                    {char.primaryPosition}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        {current ? (
          <CharacterShowcase
            characterKey={current.key}
            heightClass="h-80"
            autoLoad={false}
          />
        ) : null}
      </div>
    </Card>
  );
}
