# System Architecture — Transfermarkt Flash Peak

> Modular Next.js App Router architecture designed for zero monthly hosting cost, strict separation of concerns, high mobile performance, and effortless maintainability.

---

## 1. Tech Stack

- **Framework:** Next.js 15+ (App Router, Server Components by default) + React 19 + TypeScript (`strict: true`)
- **Styling:** Tailwind CSS v4 (CSS-first tokens in `src/styles/tokens.css`, confirmed **White–Green** community brand identity)
- **3D Rendering:** Three.js (isolated dynamic client modules, lazy `.glb` loading, **Mode Hemat 2D** fallback for low-end phones)
- **Database:** Turso (libSQL / SQLite edge) + Drizzle ORM
- **Validation:** Zod (all API inputs, env vars, and server actions)
- **Media Storage:** Cloudinary (free tier; compressed player/sparring avatars `< 300 KB`, **Admin-only** Media tab uploads)
- **Notifications:** Telegram Bot API (`fetch` stateless HTTP from Vercel — zero VM required) + manual WA share link helper
- **Testing (Automated by Agent):** Vitest (domain logic, Zod schemas, tournament engine, API route tests)
- **Hosting & Domain:** Vercel + custom `.my.id` domain

---

## 2. Modular Directory Layout (Target Structure)

```text
src/
├── app/                      # Next.js App Router pages & API route handlers
│   ├── (public)/             # Beranda, Ranking, Pemain, Club, Daftar, Media, Sparring, Turnamen, Aturan, Kontak
│   ├── admin/                # Protected Admin panel (server-verified session)
│   └── api/                  # REST route handlers (thin: validate -> auth -> service -> JSON)
├── components/
│   ├── ui/                   # Reusable primitives (Button, Badge, Card, Modal, Tabs, EmptyState, ErrorState)
│   ├── layout/               # Header, Navigation, Footer, ModeToggle (2D/3D)
│   ├── three/                # Lazy-loaded Three.js 3D Arena & 360° Character Inspector ('use client' only)
│   ├── players/              # Player cards, registration form, calculator preview, detail view
│   ├── clubs/                # Club cards, logo gallery, club manager forms
│   ├── transfers/            # Transfer workflow, split breakdown, history ledger
│   ├── media/                # News feed, lightbox, transfer poster generator, TikTok helper
│   ├── sparring/             # Sparring board, filters, direct WA cards
│   └── tournaments/          # 3-mode tournament views (standings, matches, bracket, leaderboards)
├── db/
│   ├── client.ts             # Turso libSQL + Drizzle singleton
│   ├── schema/               # Split schema files by domain (players.ts, clubs.ts, media.ts, sparring.ts, tournaments.ts, system.ts)
│   └── migrations/           # Drizzle SQL migrations
├── lib/
│   ├── domain/               # PURE TypeScript logic (zero React/DB imports, 100% unit-tested)
│   │   ├── pricing.ts        # Aturan A-E tiers, marketRp, prestasiRp, transferRp, splitRp
│   │   ├── schedule.ts       # WIB open/close schedule evaluator
│   │   ├── tournament.ts     # Liga, Cup Knockout, RR-KO fixture/standings/bracket engine
│   │   └── characters.ts     # 12 Flash Peak characters metadata & asset paths
│   ├── validators/           # Zod schemas matching domain rules
│   ├── services/             # Server-only orchestration (DB transactions + Cloudinary + Telegram)
│   ├── auth/                 # Signed HTTP-only session cookies & password/code hashing (scrypt/timingSafeEqual)
│   └── integrations/         # Cloudinary signature/upload & stateless Telegram Bot notifier
└── styles/
    ├── tokens.css            # Design tokens (palette, typography, spacing, radii)
    └── globals.css
```

---

## 3. Modularity & Code Craft Rules

1. **File Size Guardrail:** Target `< 250` lines per file (hard ceiling `350` lines). Split by responsibility before a component or route handler grows monolithic.
2. **Thin Route Handlers:** `src/app/api/**` files only parse input with Zod, verify auth/rate limits, call a `src/lib/services/*` function, and map errors to clean HTTP status codes.
3. **Pure Domain Layer:** `src/lib/domain/*` MUST never import `react`, `next/*`, `three`, or `@libsql/client`. This keeps business logic fast to test and impossible to tangle with UI.
4. **Server vs Client Boundary:** Keep pages and data-fetching components as Server Components. Mark `'use client'` only on leaf interactive widgets, forms, and Three.js canvases.

---

## 4. Database Schema Blueprint (Turso / Drizzle)

- `clubs` — `id`, `name` (unique), `tag`, `manager`, `contact`, `city`, `description`, `logoUrl`, `logoPublicId`, `createdAt`, `updatedAt`
- `players` — `id`, `uid` (unique), `nick` (unique ci), `position`, `clubId` (nullable FK), `isFreeAgent`, `characterKey`, `rating`, `starsWc`, `mvpCount`, `matchRanked`, `totalMatch`, `trophyCount`, `rankRating`, `juara`, `runnerUp`, `peringkat3`, `besar4`, `besar8`, `besar16`, `achievementText`, `tournamentStats`, `transferStatus`, `tiktok`, `instagram`, `playerContact`, `managerContact`, `avatarUrl`, `avatarPublicId`, `verified`, `active`, `createdAt`, `updatedAt`
- `transfers` — `id`, `playerId`, `fromClubName`, `toClubName`, `transferValue`, `totalPaid`, `playerShare`, `managementShare`, `adminShare`, `note`, `createdAt`
- `media_posts` — `id`, `slug` (unique), `title`, `category`, `characterKey`, `description`, `externalLink`, `isAuto`, `assetsJson` (Cloudinary URLs + `publicId` + type), `createdAt`
- `sparring_listings` — `id`, `clubName`, `coach`, `captainName`, `contact1`, `contact2`, `preferredDate`, `preferredTime`, `format`, `mode`, `lineupText`, `staffText`, `notes`, `status`, `logoUrl`, `logoPublicId`, `createdAt`
- `tournaments`, `tournament_teams`, `tournament_players`, `tournament_matches`, `tournament_player_stats`, `tournament_votes` — full normalized 3-mode tournament storage.
- `app_settings` — open/close schedule JSON for `sparring` and `transfer`, hashed master committee code, site view counters.
- `audit_logs` — server-generated activity log (`Player`, `Transfer`, `Club`, `Media`, `Tournament`, `Admin`).

---

## 5. Security & Data Integrity Checklist

- **Environment Variables Only:** `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `ADMIN_AUTH_SECRET`, `ADMIN_PIN_HASH`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`.
- **Constant-Time Verification:** Compare Admin PIN/password and Committee codes using `crypto.timingSafeEqual` over salted hashes (never plaintext equality).
- **Contact Masking at Serialization:** Strip or mask `playerContact` and `managerContact` inside server queries/DTOs when the requester is not an authenticated Admin—never leak private numbers in SSR HTML or public JSON payloads.
- **Upload Validation:** Enforce MIME allowlist, file size caps, and Admin-only authorization for video uploads before issuing Cloudinary signed upload params.
