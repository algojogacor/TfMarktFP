# Manual Browser & Visual QA Checklist Template (For Arya)

> **Policy:** Agents run ALL non-visual tests by code (`typecheck`, `lint`, `vitest`, `build`). Arya performs ALL browser and visual testing manually. After any UI, layout, responsive, or 3D task, copy and fill this checklist in your final response.

---

```markdown
## Manual Browser QA Checklist — <Feature / Slice Name>

**Dev Server:** `npm run dev`
**Target Route(s):** `http://localhost:3000/<route>`

### 1. Visual & Responsive Check
- [ ] **Mobile viewport (~390px):** Layout rapi, tidak ada horizontal scroll liar, tombol mudah ditekan (>= 44px touch target), teks terbaca jelas.
- [ ] **Desktop viewport (~1280px+):** Hierarki visual, spacing, kontras warna, dan tabel/grid seimbang.

### 2. Interactive Flow Check
- [ ] **Happy path:** <Langkah klik 1 -> 2 -> 3> → Hasil yang diharapkan: <...>.
- [ ] **Validation / Error state:** <Input kosong / salah> → Muncul pesan error yang jelas dalam Bahasa Indonesia.
- [ ] **Empty & Loading state:** Tampilan saat data kosong dan saat memuat terlihat rapi (tidak berkedip/blank).

### 3. 3D & Mobile Performance Check (Only if 3D touched)
- [ ] **Lazy load:** Daftar list memakai gambar 2D ringan; model 3D baru dimuat saat dibuka/diklik.
- [ ] **Inspeksi 360°:** Karakter bisa diputar/zoom mulus dengan touch & mouse tanpa patah-patah.
- [ ] **Mode Hemat (2D):** Toggle 2D bekerja instan dan bertahan setelah refresh halaman.

### 4. Security / Access Visibility Check (If Admin/Private data touched)
- [ ] Nomor kontak player/manajemen tetap tersensor (`081****xx`) saat belum login Admin.
- [ ] Aksi Admin/Panitia terkunci dengan benar saat belum terautentikasi.
```
