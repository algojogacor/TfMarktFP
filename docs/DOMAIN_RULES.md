# Domain Rules — Transfermarkt Flash Peak (Single Source of Truth)

> Extracted and verified from Leozeo's prototype (`index (1).html`, version `v27Nov-G + Maxim`) and requirements voice note (`2026-12-02`). All calculations MUST be implemented as pure TypeScript functions in `src/lib/domain/` and verified with Vitest unit tests.

---

## 1. Eligibility & Roles

- **Community Identity:** TRANSFERMARKT FLASH PEAK by LEOZEO GAMING (unofficial community platform for *Flash Peak* 5v5 freestyle football — positioned as the community's "Fabrizio Romano" transfer hub).
- **Confirmed Visual Direction:** Light **White–Green** (`Putih–Hijau`) signature identity (clean, readable, mobile-first, with Mode Hemat 2D fallback for low-end devices).
- **Confirmed Media Policy:** Media tab uploads (images, short clips, news posts) are **Admin-only** (plus automated system posts for registration/negotiation/transfer). Public visitors can view, share links, and copy captions.
- **Confirmed Notifications:** Stateless **Telegram Bot** push (`Poster + Caption + Link`) on transfer/news events + one-click WhatsApp share link for manual posting to WA groups.
- **Confirmed Scope:** Full package including **3-Mode Tournament Engine** (`liga`, `cup`, `rrko`).
- **Minimum Entry Requirement:** Rank World Class **25 Stars** (`Bintang 25`) in the latest Flash Peak season.
- **Supported Positions (Single & Multi-Position):**
  - Single: `GK`, `CB`, `CM`, `WF`, `ST`
  - Multi: `GK / CB`, `CB / CM`, `CM / WF`, `WF / ST`, `CB / WF`
- **Supported Game Characters (12 total):**
  - `Andrew` (CB), `Ford` (CB), `Steffie` (CB)
  - `Homer` (CM), `Hayato` (CM), `Moco` (CM)
  - `Kelly` (WF), `Tatsuya` (WF)
  - `Rafael` (ST), `Orion` (ST), `Shirou` (ST)
  - `Maxim` (GK)
- **Transfer Statuses:** `Siap Ditransfer`, `Tidak Dijual`, `Negosiasi`
- **Player Flags:** `verified` (boolean, defaults `false` on public registration until Admin approves), `active` (boolean, defaults `true`), `isFreeAgent` (`fa` boolean).
- **Uniqueness:** `uid` and `nick` (case-insensitive) MUST be unique across all players.
- **Contact Privacy:** Player contact (`kp`) and Club management contact (`km`) must be 10–15 digits when provided and MUST be masked (`081****60`) for non-admin visitors. *(Exception: Sparring board management contacts are intentionally public so teams can message each other directly on WhatsApp.)*

---

## 2. Official Pricing Formulas (Aturan A–E)

### A. Market Value Tiers (Club Players)
Rating valid range: `5.9` to `9.9` (step `0.1`).

| Tier | Plus | Min Rating | Max Rating | Base Value (Rp) | Step per `+0.1` (Rp) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| `E` | `+0` | `5.9` | `6.3` | `2,250` | `225` |
| `D` | `+1` | `6.4` | `6.8` | `3,650` | `500` |
| `C` | `+2` | `6.9` | `7.3` | `6,350` | `700` |
| `B` | `+3` | `7.4` | `7.8` | `10,350` | `1,200` |
| `A` | `+4` | `7.9` | `8.3` | `17,750` | `2,400` |
| `S` | `+5` | `8.4` | `8.9` | `30,750` | `3,600` |
| `SS` | `+6` | `9.0` | `9.9` | `55,950` | `7,200` |

- **Club Player Market Value:**
  `marketRp = tier.base + Math.round((rating - tier.min) * 10) * tier.step`
- **Free Agent Market Value:**
  Flat **`Rp 2,500`**.

### B. Achievement Bonus (`prestasiRp`)
- **Club Player:**
  `juara * 7,200 + runnerUp * 3,600 + peringkat3 * 2,400 + besar4 * 1,200`
  *(8 Besar and 16 Besar are recorded for profile display, `0` bonus in formula.)*
- **Free Agent:**
  `(juara + runnerUp + peringkat3 + besar4) * 225`

### C. Transfer Value (`transferRp`)
- **Club Player:**
  `Math.round(rating * 100) + marketRp + bintangWC + totalMvp + matchRanked + prestasiRp`
- **Free Agent:**
  `2,500 + prestasiRp`

### D. Recruiter Total Payment & Split (`splitRp`)
- `ADMIN_FIXED_FEE = 225`
- `totalPaid = transferRp + 225`
- **Club Player Split (72% / 22% / 6%):**
  - `player = Math.round(totalPaid * 0.72)`
  - `management = Math.round(totalPaid * 0.22)`
  - `admin = totalPaid - player - management` *(ensures exact integer sum)*
- **Free Agent Split (77% / 23%):**
  - `player = Math.round(totalPaid * 0.77)`
  - `management = 0`
  - `admin = totalPaid - player`

### E. Mandatory Unit Test Reference Vectors
1. **Club Player (`LEOZEO GAMING`):** `rating=8.0, bintang=150, mvp=100, matchR=250, ru=1, b4=2, fa=false`
   - `marketRp = 20,150`, `prestasiRp = 6,000`, `transferRp = 27,450`, `totalPaid = 27,675`
   - `player = 19,926`, `management = 6,089`, `admin = 1,660` (sum = `27,675`)
2. **Free Agent:** `juara=1, ru=1, p3=1, b4=0, fa=true`
   - `marketRp = 2,500`, `prestasiRp = 675`, `transferRp = 3,175`, `totalPaid = 3,400`
   - `player = 2,618`, `management = 0`, `admin = 782` (sum = `3,400`)

---

## 3. Core Workflows

### Transfer & Auto-News + TikTok Helper
- **Negotiation Rule:** Only Club Management ↔ Admin (Player-to-Club direct poaching prohibited).
- **Automated Media Generation:** The following events automatically create a Media post with a unique shareable URL (`/media/[slug-or-id]`):
  1. New player registration (`REKRUT PLAYER`)
  2. Admin player verification (`REKRUT PLAYER`)
  3. Admin starts negotiation (`NEGOSIASI PLAYER`)
  4. Admin confirms transfer (`TRANSFER PLAYER`)
- **TikTok Publishing Helper (NOT Auto-Upload):** Each post provides:
  - Auto-generated Transfer Card Poster (PNG)
  - Auto-generated TikTok caption + hashtags (`#transfermarktflashpeak #flashpeak ...`)
  - Copy-link + Open TikTok Upload flow
  - Optional: Stateless Telegram Bot push (`Poster + Caption + Link`) to Admin/Community channel.

### Sparring Board
- Public form to register a team looking for sparring: Logo, Club Name, Coach (optional), Manager/Captain Name, Public WhatsApp Contact 1 (required) & 2 (optional), Preferred Date (optional/flexible), Time (`16:00`–`23:00` or Flexible), Format (`5v5`, `6v6`, `11v11`, `Bebas`), Mode (`Online / Room FP`, `Online + Live`, `Offline`), Lineup Players, Technical Staff, Notes.
- Statuses: `Buka`, `Penuh`, `Selesai`.
- Direct WhatsApp link (`wa.me/62...`) exposed publicly so teams coordinate sparring directly without Admin bottleneck.

### Admin Open/Close Schedules
- Both **Sparring Registration** and **Player Transfer** support Admin-configured availability modes:
  - `buka` (always open)
  - `tutup` (always closed)
  - `jadwal` (open only on selected weekdays `0..6`, optional date range `DD/MM/YYYY`, and time window `HH:MM–HH:MM` in `Asia/Jakarta` / WIB).

### 3-Mode Tournament Engine (Full Package)
- **Access Control:**
  - Creating a tournament requires either **Admin session** or valid **Master Committee Code** (set by Admin).
  - Managing matches/scores/stats requires either **Admin session** or the tournament's **Committee Code**.
  - Public visitors can view all tabs, register teams/players while status is `Persiapan`/`Pendaftaran`, and vote for Best Player (1 vote per voter per tournament).
- **Max Teams:** `2` to `100` teams per tournament.
- **Formats:**
  1. `liga` — Round-robin fixtures; standings sorted by Points (`W=3, D=1, L=0`) → Goal Difference (`GP - GC`) → Goals For (`GP`).
  2. `cup` — Single-elimination knockout bracket (handles odd team counts via `BYE`), with explicit "Generate Next Round" progression through Semifinal and Final.
  3. `rrko` — Split teams into Group A & Group B round-robin → auto-seed Semifinals (`Winner A vs Runner-up B`, `Winner B vs Runner-up A`) → auto-seed Final.
- **Leaderboards:** Top Scorer (`gol`), Top Assist (`assist`), Best Goalkeeper (`save`), Best Player Voting (`suara`), plus Team Stats table.
