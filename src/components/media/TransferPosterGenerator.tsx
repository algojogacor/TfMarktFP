"use client";

import { useState } from "react";
import { Check, Copy, Download, ExternalLink, Share2 } from "lucide-react";
import { getCharacterByKey } from "@/lib/domain/characters";
import type { MediaPostDto } from "@/lib/services/media";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/primitives";

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number
): number {
  const words = text.split(/\s+/);
  let line = "";
  let lineCount = 0;
  let currentY = y;

  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = word;
      currentY += lineHeight;
      lineCount += 1;
      if (lineCount >= maxLines - 1) break;
    } else {
      line = test;
    }
  }
  if (line && lineCount < maxLines) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

export function TransferPosterGenerator({
  post,
  caption,
  shareUrl,
}: {
  readonly post: MediaPostDto;
  readonly caption: string;
  readonly shareUrl: string;
}) {
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [generating, setGenerating] = useState(false);

  async function handleCopy(text: string, which: "caption" | "link") {
    try {
      await navigator.clipboard.writeText(text);
      if (which === "caption") {
        setCopiedCaption(true);
        setTimeout(() => setCopiedCaption(false), 2000);
      } else {
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2000);
      }
    } catch {
      // Clipboard fallback unavailable
    }
  }

  async function handleDownloadPoster() {
    setGenerating(true);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 1350;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Crisp White-Green Editorial Poster Background
      ctx.fillStyle = "#F6F9F7";
      ctx.fillRect(0, 0, 1080, 1350);

      // Top dark emerald masthead
      ctx.fillStyle = "#0C3B24";
      ctx.fillRect(0, 0, 1080, 210);

      ctx.fillStyle = "#9EE5BA";
      ctx.font = "bold 26px sans-serif";
      ctx.fillText("TRANSFERMARKT FLASH PEAK • LEOZEO GAMING", 72, 86);

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "bold 48px sans-serif";
      ctx.fillText(post.category, 72, 156);

      // Character portrait card if available
      const char = post.characterKey
        ? getCharacterByKey(post.characterKey)
        : null;
      const imageSrc =
        post.assets.find((a) => a.type === "image")?.url ??
        char?.cardImagePath ??
        "/assets/brand/logo.jpg";

      await new Promise<void>((resolve) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
          ctx.fillStyle = "#EDF5F0";
          ctx.fillRect(72, 255, 936, 480);
          const scale = Math.min(880 / img.width, 440 / img.height);
          const dw = img.width * scale;
          const dh = img.height * scale;
          ctx.drawImage(img, 72 + (936 - dw) / 2, 255 + (480 - dh) / 2, dw, dh);
          resolve();
        };
        img.onerror = () => resolve();
        img.src = imageSrc;
      });

      // Headline & Description
      ctx.fillStyle = "#0E1F16";
      ctx.font = "bold 50px sans-serif";
      const nextY = wrapCanvasText(ctx, post.title, 72, 815, 936, 62, 3);

      ctx.fillStyle = "#476052";
      ctx.font = "30px sans-serif";
      wrapCanvasText(ctx, post.description, 72, nextY + 24, 936, 44, 6);

      // Footer bar
      ctx.fillStyle = "#0F7A43";
      ctx.fillRect(0, 1230, 1080, 120);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "bold 28px sans-serif";
      ctx.fillText("Cek detail resmi & market value:", 72, 1280);
      ctx.font = "24px monospace";
      ctx.fillText(shareUrl.slice(0, 72), 72, 1318);

      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `poster-${post.slug}.png`;
      a.click();
    } finally {
      setGenerating(false);
    }
  }

  const waShareHref = `https://wa.me/?text=${encodeURIComponent(caption)}`;

  return (
    <Card className="space-y-4 overflow-hidden border-[var(--color-border-strong)] p-0">
      <div className="pitch-scoreboard px-5 py-4">
        <p className="text-[11px] font-bold tracking-[0.14em] text-[var(--color-pitch-signal)] uppercase">
          Bagikan ke TikTok &amp; WhatsApp
        </p>
        <h2 className="mt-0.5 text-2xl font-extrabold text-white uppercase">
          Unduh Poster PNG &amp; Salin Caption
        </h2>
      </div>

      <div className="space-y-4 p-5 pt-1">
        <pre className="max-h-48 overflow-auto rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-3.5 text-xs leading-relaxed whitespace-pre-wrap text-[var(--color-ink)]">
          {caption}
        </pre>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            disabled={generating}
            onClick={handleDownloadPoster}
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>{generating ? "Merender PNG..." : "Unduh Poster PNG"}</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={() => handleCopy(caption, "caption")}
          >
            {copiedCaption ? (
              <Check className="h-4 w-4 text-[var(--color-accent)]" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            <span>
              {copiedCaption ? "Caption Disalin" : "Salin Caption TikTok"}
            </span>
          </Button>

          <Button
            type="button"
            variant="subtle"
            onClick={() => handleCopy(shareUrl, "link")}
          >
            {copiedLink ? (
              <Check className="h-4 w-4 text-[var(--color-accent)]" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            <span>{copiedLink ? "Link Disalin" : "Salin Link"}</span>
          </Button>

          <Button asChild variant="outline">
            <a href={waShareHref} target="_blank" rel="noreferrer">
              <Share2
                className="h-4 w-4 text-[var(--color-accent)]"
                aria-hidden="true"
              />
              <span>Share WhatsApp</span>
            </a>
          </Button>

          <Button asChild variant="ghost">
            <a
              href="https://www.tiktok.com/upload"
              target="_blank"
              rel="noreferrer"
            >
              <span>Buka TikTok Upload</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </Button>
        </div>
      </div>
    </Card>
  );
}
