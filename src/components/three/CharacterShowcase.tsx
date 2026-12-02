"use client";

import { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import { Box, Layers, RotateCw } from "lucide-react";
import { getCharacterByKey } from "@/lib/domain/characters";
import { useRenderMode } from "@/components/layout/ModeContext";

const CharacterViewerCanvas = dynamic(
  () =>
    import("./CharacterViewerCanvas").then((mod) => mod.CharacterViewerCanvas),
  { ssr: false }
);

export function CharacterShowcase({
  characterKey,
  customAvatarUrl,
  heightClass = "h-72",
  autoLoad = false,
}: {
  readonly characterKey: string;
  readonly customAvatarUrl?: string | null;
  readonly heightClass?: string;
  readonly autoLoad?: boolean;
}) {
  const { isLiteMode, setMode } = useRenderMode();
  const character = getCharacterByKey(characterKey);
  const [activated, setActivated] = useState(autoLoad);
  const [loading3d, setLoading3d] = useState(autoLoad);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);

  const handleReady = useCallback(() => {
    setLoading3d(false);
  }, []);

  const handleError = useCallback((msg: string) => {
    setLoading3d(false);
    setErrorMsg(msg);
  }, []);

  const show3d = !isLiteMode && activated && !errorMsg && Boolean(character);
  const fallbackImage =
    customAvatarUrl ?? character?.cardImagePath ?? "/assets/brand/logo.jpg";
  const imageReady = loadedSrc === fallbackImage;

  return (
    <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-gradient-to-b from-[var(--color-surface-subtle)] to-white">
      <div className={`relative w-full ${heightClass}`}>
        {show3d && character ? (
          <>
            <CharacterViewerCanvas
              key={character.modelPath}
              modelPath={character.modelPath}
              onReady={handleReady}
              onError={handleError}
            />
            {loading3d ? (
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-white/75 backdrop-blur-xs">
                <RotateCw className="h-6 w-6 animate-spin text-[var(--color-accent)]" />
                <p className="mt-2 text-xs font-semibold text-[var(--color-ink-muted)]">
                  Memuat tampilan 3D {character.name}...
                </p>
              </div>
            ) : null}
          </>
        ) : (
          <div className="relative flex h-full flex-col items-center justify-center p-4">
            {!imageReady ? (
              <div className="pointer-events-none absolute inset-6 animate-pulse rounded-xl bg-[var(--color-surface-subtle)]" />
            ) : null}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={fallbackImage}
              src={fallbackImage}
              alt={character?.name ?? characterKey}
              onLoad={() => setLoadedSrc(fallbackImage)}
              onError={() => setLoadedSrc(fallbackImage)}
              className={`max-h-full w-auto rounded-lg object-contain transition-opacity duration-200 ${
                imageReady ? "opacity-100" : "opacity-0"
              }`}
            />
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-xs">
        <div className="min-w-0">
          <p className="font-display-score text-base leading-none font-extrabold text-[var(--color-ink)] uppercase">
            {character?.name ?? characterKey}{" "}
            {character ? `(${character.primaryPosition})` : ""}
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--color-ink-muted)]">
            {errorMsg
              ? errorMsg
              : show3d
                ? "Geser untuk putar 360° • Cubit/scroll untuk zoom"
                : isLiteMode
                  ? "Mode Hemat 2D aktif untuk performa lebih ringan"
                  : "Klik tombol Inspeksi 3D 360° untuk melihat tampilan 3D"}
          </p>
        </div>

        {show3d ? (
          <button
            type="button"
            onClick={() => setMode("2d")}
            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-surface-subtle)] px-2.5 text-xs font-bold text-[var(--color-ink)] transition-colors hover:border-[var(--color-accent)]"
          >
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Ke Mode 2D</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              setMode("3d");
              setActivated(true);
              setLoading3d(true);
            }}
            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-md bg-[var(--color-surface-strong)] px-3 text-xs font-bold text-white transition-colors hover:bg-[var(--color-accent)]"
          >
            <Box
              className="h-3.5 w-3.5 text-[var(--color-pitch-signal)]"
              aria-hidden="true"
            />
            <span>Inspeksi 3D 360°</span>
          </button>
        )}
      </div>
    </div>
  );
}
