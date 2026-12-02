# Rangkuman Lengkap Proyek — Transfermarkt Flash Peak by LEOZEO GAMING

> **Platform resmi bursa transfer, valuasi pemain (Aturan A–E), sparring board, ruang media & poster, serta sistem turnamen 3 mode (hingga 100 tim) untuk komunitas *Flash Peak*.**

- **Live Production URL:** https://transfermarktflashpeakweb.vercel.app
- **Repository GitHub:** https://github.com/algojogacor/TfMarktFP
- **Deployment & Infrastruktur:** Vercel (`sin1` — Singapura) + Turso Cloud (`aws-ap-southeast-1` — Singapura) + Cloudinary (Media CDN) + Opsional Telegram Bot Notifier

---

## 1. Tech Stack & Arsitektur Singkat

| Lapisan | Teknologi | Peran Utama |
| :--- | :--- | :--- |
| **Framework & UI** | Next.js 15 (App Router), React 19, TypeScript (Strict), Tailwind CSS v4 | SSR/RSC cepat, sistem desain editorial Putih–Hijau, responsif desktop & mobile |
| **Visual 3D & 2D** | Three.js (`GLTFLoader`, `OrbitControls`) + Potret 2D WebP Native | Inspeksi karakter 360° yang dimuat on-demand + **Mode Hemat 2D** persisten |
| **Database & ORM** | Turso (libSQL / SQLite) + Drizzle ORM | 14 tabel relasional dengan migrasi SQL terversi & transaksi atomik |
| **Validasi & Keamanan** | Zod v4, `scrypt` + `timingSafeEqual`, HMAC-SHA256 HTTP-only Cookie | Validasi batas input, autentikasi Admin & Panitia server-side, sensor kontak publik |
| **Media Storage** | Cloudinary (Signed Upload) | Kompresi otomatis & penyimpanan foto profil, logo club, poster turnamen, & klip video Admin |
| **Notifikasi (Opsional)** | Telegram Bot API (Stateless HTTP) | Pengumuman otomatis berita/transfer ke channel Telegram jika dikonfigurasi |
| **Testing & Kualitas** | Vitest (`15` suite, `59` test), ESLint, Prettier, Husky + lint-staged | Uji otomatis seluruh rumus domain, autentikasi, layanan DB, hingga simulasi turnamen 100 tim |

---

## 2. Daftar Fitur Lengkap

### A. Valuasi Pemain Resmi (Aturan A–E) & Kalkulator Interaktif (`/aturan`)
- **Perhitungan Otomatis Berbasis Rumus Baku:**
  - **Aturan A (Base & Tier Rating):** Menentukan tier (*Tier SS* sampai *Tier E*, level `[+0]`–`[+6]`) berdasarkan Rating Ranked (`5.9–9.9`).
  - **Aturan B (Bintang World Class):** Syarat minimal pendaftaran **25 Bintang WC**.
  - **Aturan C (MVP & Match Ranked):** Kontribusi total MVP dan jumlah pertandingan Ranked.
  - **Aturan D (Bonus Prestasi Turnamen):** Tambahan valuasi dari Juara 1, Runner-Up, Juara 3, dan 4 Besar.
  - **Aturan E (Free Agent & Skema Pembagian Transfer):**
    - Pemain **Ber-Club:** Skema pembagian **72% Player / 22% Manajemen / 6% Admin** (+ Rp 225 biaya transaksi perekrut).
    - Pemain **Free Agent (Tanpa Club):** Nilai transfer dasar Rp 0 atau skema **77% Player / 23% Admin** sesuai aturan resmi.
- **Kalkulator Simulasi Interaktif (`/aturan`):** Pengunjung bisa mencoba berbagai kombinasi Rating, Bintang WC, MVP, Match Ranked, Prestasi, dan status Club/Free Agent secara instan.

### B. Direktori Pemain, Ranking & Pendaftaran (`/pemain`, `/pemain/[id]`, `/ranking`, `/daftar`)
- **Ranking Market Value (`/ranking`):** Peringkat seluruh pemain aktif diurutkan berdasarkan Nilai Transfer tertinggi dengan badge tier, posisi, dan tautan langsung ke profil detail.
- **Direktori Pemain (`/pemain`):** Pencarian instan (nickname, ID akun, club, karakter), filter **multi-posisi** (`GK`, `CB`, `CM`, `WF`, `ST`, serta kombinasi seperti `GK / CB`, `ST / WF`), filter **Player Club / Free Agent**, dan pengurutan (*Nilai Transfer, Market Value, Rating, Bintang WC*).
- **Profil Detail Pemain (`/pemain/[id]`):**
  - Tampilan karakter 2D tajam + tombol **Inspeksi 3D 360°** (memuat model `.glb` on-demand).
  - Rincian lengkap Market Value, Bonus Prestasi, Nilai Transfer, Total Bayar Perekrut, dan pembagian hak.
  - Riwayat perpindahan club (transfer history).
  - **Privasi Kontak:** Nomor WhatsApp Player & Manajemen otomatis disensor (`628****01`) untuk pengunjung publik dan hanya tampil utuh saat login sebagai Admin.
  - Tombol **Ajukan Negosiasi via Admin** (otomatis nonaktif menjadi *Tidak Tersedia untuk Transfer* bila status pemain `Tidak Dijual`).
- **Formulir Pendaftaran Player (`/daftar`):**
  - Validasi inline real-time (Rating `5.9–9.9`, minimal `25 Bintang WC`, anti-nilai negatif, format WA `10–15 digit`).
  - Pratinjau kalkulasi valuasi & tampilan karakter secara langsung di samping formulir.
  - Upload foto profil opsional (< 300 KB terkompresi) atau memakai potret karakter resmi.
  - Otomatis menerbitkan berita pendaftaran di Ruang Media.

### C. Showcase 12 Karakter Resmi Flash Peak (2D Native + 3D 360°)
- **12 Karakter Lengkap:** `Andrew`, `Ford`, `Hayato`, `Homer`, `Kelly`, `Maxim`, `Moco`, `Orion`, `Rafael`, `Shirou`, `Steffie`, `Tatsuya`.
- **Aset Native Game:**
  - 12 cutout 2D transparan (`450×450` WebP) + 12 ikon wajah (`100×100` WebP) diekstrak langsung dari *SpriteAtlas* asli game (`FPCard` & `PlayerAvatar`).
  - 12 model 3D `.glb` dengan pembersihan memori WebGL (*geometry/material/texture/renderer disposal*) saat ditutup.
- **Mode Hemat 2D / Mode 3D:** Toggle global di header yang tersimpan di browser — daftar/kartu selalu memakai gambar ringan, model 3D hanya dimuat saat user meminta, dan otomatis jatuh ke Mode 2D jika perangkat tidak mendukung 3D.

### D. Direktori Club (`/club`)
- Menampilkan seluruh club komunitas lengkap dengan **jumlah pemain aktif** dan **total valuasi skuad** yang dihitung otomatis dari roster aktif.
- Fallback **emblem monogram berwarna unik** per club bila logo kustom belum diunggah.
- Kontak manajer otomatis ter-masking untuk publik.

### E. Transaksi Transfer Resmi Atomik & Ruang Media / Poster (`/media`, `/media/[slug]`)
- **Transfer Atomik (Panel Admin):** Dalam 1 transaksi database, memindahkan club pemain, memperbarui status, mencatat histori transfer beserta pembagian `72/22/6` atau `77/23`, mencatat audit log, dan menerbitkan berita resmi otomatis di `/media`.
- **Ruang Media (`/media` & `/media/[slug]`):**
  - Filter kategori instan di client (*Semua Berita, Transfer Player, Negosiasi Player, Sparring, Turnamen, Berita*).
  - Timestamp seragam dalam zona waktu **WIB (`Asia/Jakarta`)**.
  - **Generator Poster Transfer PNG (Canvas):** Mengunduh poster siap posting ke TikTok/Instagram langsung dari browser, lengkap dengan tombol **Salin Caption TikTok**, **Salin Link**, dan **Share WhatsApp**.
  - Publikasi manual & upload foto/video media khusus **Admin**.

### F. Sparring Board & Jadwal Buka–Tutup WIB (`/sparring`)
- Papan pencarian lawan sparring format `5v5`, `6v6`, `11v11` dengan info kapten/coach, tanggal, jam WIB, lineup, dan tombol ajak tanding langsung ke WhatsApp.
- Filter format & status (`Buka`, `Penuh`, `Ditutup`). Kartu berstatus `Penuh` / `Ditutup` otomatis menonaktifkan tombol WA.
- **Kontrol Jadwal WIB oleh Admin:** Admin dapat membuka/menutup fitur Sparring secara manual atau menjadwalkannya berdasarkan hari & jam **WIB**.

### G. Sistem Turnamen 3 Mode & Hosting EO Rekanan — Maks 100 Tim (`/turnamen`, `/turnamen/[id]`)
Dirancang agar panitia turnamen (*EO*) komunitas Flash Peak dapat bekerja sama memakai platform ini dengan isolasi kode panitia per turnamen:
1. **Liga (`liga`):** 1 klasemen Round-Robin penuh (*Circle Method*), terbagi per **Pekan (`Matchday`)**, mendukung opsi **2 Leg (Home–Away)**, dan tie-breaker **Poin → Selisih Gol (GD) → Gol Masuk (GF) → Head-to-Head → Alfabet**.
2. **CUP Sistem Grup (`cup`):** Multi-grup dinamis (panitia atur `3–8` tim/grup; misal 100 tim → 25 grup `Grup A`–`Grup Y`) → Juara & Runner-up tiap grup otomatis disilang ke **Babak Gugur pangkat 2 ($2^n$)** dengan **seluruh BYE diselesaikan di Babak 1** (contoh: 50 tim lolos → bracket 64 → 14 BYE → 32 Besar → 16 Besar → Perempat Final → Semifinal → Final).
3. **RR-KO (`rrko`):** 2 Grup (`Grup A` & `Grup B`) → Semifinal silang (`A1 vs B2`, `B1 vs A2`) → Final.
4. **Fitur Operasional Panitia & Skala 100 Tim:**
   - **Identitas EO:** Poster/Banner turnamen, Nama Penyelenggara/EO, Prize Pool, Biaya Pendaftaran, dan tombol **Hubungi Panitia EO via WhatsApp**.
   - **Pendaftaran Tim + Roster Pemain:** Publik/kapten dapat langsung mengisi daftar pemain (Nick + Posisi) saat daftar tim maupun lewat tombol **Tambah Pemain**.
   - **Mode Panitia Terproteksi:** Seluruh tombol manajemen tersembunyi dari publik; terbuka hanya setelah verifikasi server-side lewat tombol **Akses Panitia** (Kode Panitia unik per turnamen) atau login Admin.
   - **Random Draw & Edit Grup Manual:** Panitia bisa klik **Acak Grup**, memindahkan tim antar grup secara manual sebelum jadwal dikunci, serta memverifikasi atau menghapus tim.
   - **Adu Penalti & Perebutan Juara 3:** Laga seri di babak gugur wajib memilih pemenang penalti; opsi **Perebutan Juara 3** otomatis membuat laga Juara 3 bersamaan dengan Final.
   - **Batch Insert & Filter Skala Besar:** Penulisan jadwal memakai batch per 50 laga agar aman hingga 4.950 laga (Liga 100 tim); tab Laga dilengkapi filter **Babak/Grup**, **Pekan**, **Status**, serta **pagination 24 laga/halaman**.
   - **Leaderboard 4 Tab & Voting Resmi:** Tab *Top Scorer*, *Top Assist*, *Best GK*, dan *MVP*, serta **Voting Best Player** (1 pemilih = 1 suara, dropdown terkunci hanya untuk pemain peserta terdaftar).
   - **Podium Juara Otomatis:** Begitu laga Final (+ Juara 3 bila aktif) atau seluruh laga Liga selesai, status otomatis menjadi `Selesai` dengan **Banner Podium Juara 1, Runner-Up, & Juara 3**.

### H. Kontak Admin, QRIS & Statistik Kunjungan (`/kontak`)
- Profil Admin Terverifikasi (`LEOZEO GAMING`), tombol WhatsApp & TikTok resmi, gambar **QRIS pembayaran resmi** beserta ID Merchant, dan statistik kunjungan langsung per halaman.

### I. Panel Admin Terproteksi (`/admin`)
- Login PIN Admin ter-hash `scrypt` (`scrypt:<salt>:<hash>`) dengan sesi signed HTTP-only cookie (`7 hari`).
- Mengelola seluruh modul dalam satu dashboard: **Pemain** (verifikasi, edit, hapus, lihat WA asli), **Club** (tambah, edit, hapus), **Eksekusi Transfer Atomik & Publikasi Media**, **Jadwal Buka–Tutup WIB & Sparring**, **Kode Panitia Master Turnamen**, serta **Audit Log**.

---

## 3. Peta Halaman & Endpoint API

### 14 Halaman Aplikasi (`src/app/`)
| Rute | Deskripsi |
| :--- | :--- |
| `/` | Beranda (Hero, Transfer Wire Live, 4 Stat, 12 Character Spotlight, Berita Terbaru) |
| `/ranking` | Leaderboard peringkat pemain berdasarkan Nilai Transfer |
| `/pemain` | Direktori pemain dengan pencarian, filter multi-posisi, Free Agent, dan sorting |
| `/pemain/[id]` | Detail valuasi Aturan A–E, pembagian transfer, riwayat club, & inspeksi 3D 360° |
| `/club` | Direktori club, roster aktif, valuasi skuad, & monogram fallback |
| `/media` | Ruang berita komunitas dengan filter kategori instan di client |
| `/media/[slug]` | Detail berita + Generator Poster Transfer PNG & salin caption TikTok/WA |
| `/sparring` | Papan sparring 5v5/6v6/11v11, jadwal WIB, & form pasang sparring |
| `/turnamen` | Daftar turnamen komunitas/EO & form pembuatan turnamen 3 mode (maks 100 tim) |
| `/turnamen/[id]` | Detail turnamen: Peserta/Roster, Laga (filter+pagination), Klasemen/Bagan/Podium, Leaderboard & Voting |
| `/daftar` | Formulir pendaftaran pemain baru dengan validasi inline & kalkulator pratinjau |
| `/aturan` | Penjelasan lengkap Aturan A–E & kalkulator valuasi interaktif |
| `/kontak` | Kontak Admin, QRIS pembayaran resmi, & statistik kunjungan |
| `/admin` | Panel pengelolaan khusus Admin (akses via `/admin` atau tautan *Pengelola* di footer) |

### 19 Endpoint API (`src/app/api/`)
- **Admin & Sistem:** `/api/admin/auth`, `/api/admin/overview`, `/api/admin/master-code`, `/api/schedules`, `/api/upload/sign`
- **Bursa Pemain & Club:** `/api/players`, `/api/players/[id]`, `/api/clubs`, `/api/clubs/[id]`, `/api/transfers`
- **Media & Sparring:** `/api/media`, `/api/media/[id]`, `/api/sparring`, `/api/sparring/[id]`
- **Turnamen:** `/api/tournaments`, `/api/tournaments/[id]`, `/api/tournaments/[id]/register`, `/api/tournaments/[id]/verify`, `/api/tournaments/[id]/vote`

---

## 4. Struktur Database (14 Tabel di Turso / Drizzle ORM)

Didefinisikan secara modular di `src/db/schema/`:
1. `clubs` — Data club, tag, manajer, kontak, kota, logo.
2. `players` — Profil pemain, ID akun, multi-posisi, karakter, statistik Ranked/WC/prestasi, status transfer, verifikasi.
3. `transfers` — Riwayat transfer resmi atomik beserta angka pembagian Player/Manajemen/Admin.
4. `media_posts` — Berita otomatis & manual beserta aset gambar/video dan jumlah tayangan.
5. `sparring_listings` — Listing sparring 5v5/6v6/11v11 beserta kontak WA dan status slot.
6. `tournaments` — Konfigurasi turnamen 3 mode, identitas EO (banner, hadiah, biaya, WA), aturan (`group_size`, `double_leg`, `third_place_match`), dan hash kode panitia.
7. `tournament_teams` — Tim peserta per turnamen, grup, dan status verifikasi.
8. `tournament_players` — Roster pemain per tim peserta.
9. `tournament_matches` — Jadwal & hasil pertandingan (babak, stage, pekan/matchday, skor, pemenang penalti, BYE).
10. `tournament_player_stats` — Catatan Gol, Assist, dan Save GK per pemain.
11. `tournament_votes` — Suara Voting Best Player dengan indeks unik `(tournament_id, voter_hash)`.
12. `app_settings` — Pengaturan jadwal buka–tutup WIB dan hash Kode Panitia Master.
13. `page_views` — Penghitung tayangan per halaman.
14. `audit_logs` — Jejak aktivitas operasional Admin & Panitia.

---

## 5. Optimasi Performa & Keamanan Produksi

- **Region Co-Location (`vercel.json`):** Serverless function Vercel dikunci di **Singapura (`sin1`)**, satu wilayah dengan database Turso (`aws-ap-southeast-1`) dan dekat dengan pengguna di Indonesia.
- **Skip Runtime Migrasi di Turso Cloud:** Menghilangkan overhead cold start pada instance serverless produksi (`src/db/ensure.ts`).
- **Non-Blocking Analytics (`after()`):** Pencatatan tayangan berjalan di background setelah respons HTML terkirim ke browser (0 ms menghambat navigasi).
- **Caching + On-Demand Invalidation (`src/lib/cache.ts`):** Pembacaan halaman publik menggunakan `unstable_cache` (tidak pernah men-cache data kontak unmasked Admin) dan otomatis ter-invalidasi via `revalidateTag` di setiap mutasi API.
- **Transisi Instan (`src/app/loading.tsx`):** Skeleton loading ringan menjaga respons navigasi tetap instan.
- **Security Headers (`next.config.ts`):** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, dan `Permissions-Policy`.

---

## 6. Struktur Folder Utama

```text
transfermarkt-fpeak/
├── docs/                   # Dokumentasi arsitektur, aturan domain, aset, git, QA, & ringkasan proyek
├── public/assets/
│   ├── 3d/characters/      # 12 model karakter 3D (.glb)
│   ├── characters/         # 24 gambar 2D WebP (12 card cutout + 12 face icon)
│   └── brand/              # Logo brand, avatar admin, gambar QRIS
├── scripts/
│   ├── seed.ts             # Seeder idempoten (4 club, 12 player, 2 transfer, 4 media, 3 sparring, 2 turnamen)
│   └── hash-pin.ts         # Utilitas pembangkit hash PIN Admin (scrypt:)
├── src/
│   ├── app/                # 14 halaman Next.js App Router + loading.tsx + 19 API routes
│   ├── components/         # Komponen UI modular (layout, players, media, sparring, tournaments, three, admin)
│   ├── db/                 # Koneksi Turso/libSQL, 14 skema tabel Drizzle, & migrasi SQL
│   └── lib/                # Pure domain engine (pricing, characters, schedule, tournament), auth, cache, validators, services, integrations
├── vercel.json             # Pengaturan region production sin1 (Singapura)
└── WORKLOG.md              # Catatan kronologis seluruh perubahan & verifikasi proyek
```

---

## 7. Catatan Operasional Sebelum Rilis Publik Penuh

1. **Rotasi PIN Admin:** Ganti PIN Admin sementara (`123456`) memakai `npm run auth:hash <PIN_BARU>` lalu perbarui `ADMIN_PIN_HASH` di Vercel Environment Variables.
2. **Bersihkan Data Demo/QA:** Hapus atau ganti data seed demo/uji di Turso Cloud ketika bursa resmi mulai menerima pendaftaran publik.
3. **Custom Domain & Google Safe Browsing:** Disarankan menghubungkan custom domain sendiri (serta verifikasi Google Search Console) untuk menggantikan subdomain `*.vercel.app` saat peluncuran resmi.
4. **Telegram Bot (Opsional):** Isi `TELEGRAM_BOT_TOKEN` dan `TELEGRAM_CHAT_ID` di Vercel jika ingin notifikasi berita/transfer otomatis terkirim ke channel Telegram komunitas.
