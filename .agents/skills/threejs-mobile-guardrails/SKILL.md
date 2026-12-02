---
name: threejs-mobile-guardrails
description: Mobile-first Three.js 3D showcase and raw Flash Peak asset extraction guardrails. Read before building any 3D component, GLB loader, or touching D:\Projects\FlashPeak.
---

# Three.js Mobile Guardrails & Flash Peak 3D Assets

Read `docs/ASSETS_PIPELINE.md` before adding 3D characters or building WebGL views.

## Core Performance Rules (Low-End Mobile & In-App Browsers)
1. **2D-First List Views:** Rankings, player lists, club grids, and news feeds MUST render lightweight `.webp` portraits/cards (`< 40 KB` each). Never mount WebGL canvases inside scrolling list items.
2. **Single-Canvas Lazy Load:** Only load a `.glb` character model (`~0.75–1.1 MB`) when the user opens a Player Detail 360° inspector, selects a character in the registration preview, or explicitly activates the Hero/Squad 3D Arena.
3. **Mode Hemat (2D Fallback):** Provide a persistent **2D / Mode Hemat** toggle (and graceful WebGL context-loss fallback) so low-RAM phones and TikTok/WhatsApp in-app browsers remain fast and crash-free.
4. **Strict WebGL Disposal:** Every Three.js scene MUST dispose geometries, materials, textures, animation mixers, `ResizeObserver`, and `renderer.dispose()` on unmount. Cap `devicePixelRatio` at `Math.min(window.devicePixelRatio, 1.75)`.
5. **Dynamic Client Import:** Always isolate Three.js inside dedicated `'use client'` modules loaded via `next/dynamic(..., { ssr: false })` so SSR bundles stay lean.

## Raw Asset Extraction (`D:\Projects\FlashPeak`)
- Treat `D:\Projects\FlashPeak` as **STRICTLY READ-ONLY**. Never write, patch, or delete anything inside `D:\Projects\FlashPeak`.
- Output only optimized `.glb` and `.webp` derivatives into this repository's `public/assets/` directory.
