# 3D & Game Assets Pipeline — Flash Peak

> **CRITICAL:** Both `D:\Projects\FlashPeak` and `D:\Projects\web_prime` are **STRICTLY READ-ONLY** source directories. Never modify, patch, or delete files inside them. Write only web-ready derivatives into `public/assets/` inside this workspace.

---

## 1. Source Locations

- **Raw Game Assets (Unity bundles, tables, character models):** `D:\Projects\FlashPeak`
- **Existing Verified Extraction Script & 7 Ready Characters:** `D:\Projects\web_prime`
  - Reference extractor: `D:\Projects\web_prime\scripts\prepare-3d-assets.py` (UnityPy → glTF/GLB with Mecanim idle clip + LH→RH conversion)
  - Reference 2D portrait extractor: `D:\Projects\web_prime\scripts\prepare-assets.py`
  - Ready `.glb` models (`public/assets/3d/characters/`): `andrew.glb`, `ford.glb`, `homer.glb`, `kelly.glb`, `maxim.glb`, `rafael.glb`, `steffie.glb`
  - Ready `.webp` cards & faces (`public/assets/characters/`): `*-card.webp` (~32–41 KB) & `*-face.webp` (~4.5–5.8 KB)

---

## 2. All 12 Transfermarkt Characters Status

| Character | Position | ID (known) | 3D `.glb` Status | Source |
| :--- | :---: | :---: | :--- | :--- |
| **Andrew** | CB | `1003` | Ready (`~982 KB`) | `web_prime` / `FlashPeak` |
| **Kelly** | WF | `1004` | Ready (`~899 KB`) | `web_prime` / `FlashPeak` |
| **Maxim** | GK | `1005` | Ready (`~1.12 MB`) | `web_prime` / `FlashPeak` |
| **Rafael** | ST | `1007` | Ready (`~751 KB`) | `web_prime` / `FlashPeak` |
| **Ford** | CB | `1009` | Ready (`~855 KB`) | `web_prime` / `FlashPeak` |
| **Homer** | CM | `1010` | Ready (`~936 KB`) | `web_prime` / `FlashPeak` |
| **Steffie** | CB | `1012` | Ready (`~974 KB`) | `web_prime` / `FlashPeak` |
| **Orion** | ST | TBD | Extract from `D:\Projects\FlashPeak` | `D:\Projects\FlashPeak` |
| **Hayato** | CM | TBD | Extract from `D:\Projects\FlashPeak` | `D:\Projects\FlashPeak` |
| **Shirou** | ST | TBD | Extract from `D:\Projects\FlashPeak` | `D:\Projects\FlashPeak` |
| **Moco** | CM | TBD | Extract from `D:\Projects\FlashPeak` (also `Moco_Full_Model`) | `D:\Projects\FlashPeak` |
| **Tatsuya** | WF | TBD | Extract from `D:\Projects\FlashPeak` | `D:\Projects\FlashPeak` |

---

## 3. Mobile Performance Budget (Low-End Phone Protection)

- **List / Table / Feed Cards:** MUST use `*-face.webp` (`< 10 KB`) or `*-card.webp` (`< 45 KB`). Zero WebGL in lists.
- **3D Inspector (Detail Player / Registration Preview):** Load strictly **1 `.glb` model on demand** (`~0.8–1.1 MB`), cached in browser HTTP cache (`Cache-Control: public, max-age=31536000, immutable`).
- **3D Arena / Showcase (Beranda / Squad Spotlight):** Cap concurrent characters rendered on mobile (e.g., 3–5 top spotlight models on demand) AND expose a clear **"Mode Hemat (2D)"** toggle persisted in `localStorage`.
- **Renderer Caps:** `antialias` disabled or adaptive on mobile, `pixelRatio <= 1.75`, shadow maps lightweight or fake ground contact shadow, full `.dispose()` on unmount.
