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
    // Preload 2D character card portraits on idle so switching characters is instant.
    const preload = () => {
      for (const char of GAME_CHARACTERS) {
        const img = new window.Image();
        img.src = char.cardImagePath;
      }
    };
    const timer = window.setTimeout(preload, 250);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <Card className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="flex flex-col justify-between gap-4">
        <div>
          <Badge tone="green">12 Karakter Resmi Flash Peak</Badge>
          <h2 className="mt-2.5 text-xl font-bold text-[var(--color-ink)] sm:text-2xl">
            Inspeksi 3D 360° &amp; Mode Hemat 2D
          </h2>
          <p className="mt-1.5 text-sm text-[var(--color-ink-muted)]">
            Pilih salah satu dari 12 karakter Flash Peak di bawah. Gambar
            karakter ringan agar cepat terbuka; tampilan 3D hanya aktif saat
            dipilih supaya tetap lancar di semua HP.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {GAME_CHARACTERS.map((char) => {
            const active = char.key === selected;
            return (
              <button
                key={char.key}
                type="button"
                onClick={() => setSelected(char.key)}
                className={`flex min-h-[54px] items-center gap-2 rounded-xl border p-2 text-left transition ${
                  active
                    ? "border-[var(--color-accent)] bg-[var(--color-accent-soft)]"
                    : "border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-border-strong)]"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={char.faceImagePath}
                  alt={char.name}
                  loading="lazy"
                  className="h-9 w-9 shrink-0 rounded-lg object-cover"
                />
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-[var(--color-ink)]">
                    {char.name}
                  </p>
                  <p className="text-[10px] font-semibold text-[var(--color-ink-muted)]">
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
