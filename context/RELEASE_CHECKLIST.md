# Nihongo Dojo — GitHub Pages & PWA Release Checklist

Status: **SIAP RILIS (`0` Console Errors · `0` HTTP 404s · Subpath Verified)**

---

## 1. Subpath GitHub Pages Compatibility Audit (`T21.1` + `T22.3`)
- [x] Seluruh referensi aset (`index.html`, `manifest.json`, `sw.js`, `src/**/*.js`, `src/**/*.css`) menggunakan **path relatif** (`./src/...`, `./data/...`, `./assets/...`, `./sw.js`).
- [x] Scan path absolut (`/data/`, `/src/`, `/assets/`) menghasilkan **0 kecocokan**.
- [x] File `.nojekyll` tersedia di root repository agar GitHub Pages tidak menjalankan Jekyll.
- [x] File `.gitignore` mencakup `.DS_Store`, `Thumbs.db`, `__pycache__/`, `*.pyc`, `.vscode/`, `.env`, `*.log`, `tmp/`, `_subpath_test/`.
- [x] Diuji langsung melalui server subpath simulasi `http://127.0.0.1:8086/nihongo-dojo-workspace/` — seluruh **7 modul**, JSON datasets, modul dinamis, `./manifest.json`, `./assets/favicon.svg`, `./assets/icon-192.png`, dan `./sw.js` mengembalikan **HTTP 200 OK** (0×404).

---

## 2. Security, Resilience & Lifecycle Audit (`T21.2` + `T21.3`)
- [x] **HTML Sanitizer (`src/core/sanitize.js`):** `sanitizeRubyHtml()` menghapus `<script>`, `<style>`, `<iframe>`, event `on*`, dan hanya mengizinkan `<ruby>`, `<rt>`, `<rp>`, `<mark>`, `<strong>`, `<em>`, `<span>`, `<br>`. Semua output AI Roleplay & `<ruby>` melewati jalur aman ini (`renderSafeRuby`).
- [x] **BYOK Keamanan API:** Gemini API Key tersimpan strictly di `localStorage` browser pengguna dan otomatis dikosongkan pada `exportJSON()` & Kode Sinkronisasi (`encodeSyncCode`).
- [x] **Corrupt `localStorage` Guard (`src/core/store.js`):** JSON rusak dicadangkan ke `nihongo_dojo_v1_corrupt_backup` dan dipulihkan ke default aman tanpa *white-screen*.
- [x] **Clean `unmount()`:** Seluruh timer, `requestAnimationFrame` (`Shodō Rush`, `Kanji Defense`), listener shortcut (`shortcuts.setPaused(false)`), dan `ResizeObserver` (`kanji-writing`, game Canvas 2D) dibersihkan tuntas saat pindah modul.

---

## 3. PWA & Mobile Browser Audit (`T22.1`–`T22.3`)
- [x] Ikon PWA dibuat dan diverifikasi: `./assets/favicon.svg`, `./assets/icon-192.png`, `./assets/icon-512.png`.
- [x] `./sw.js` (`nihongo-dojo-cache-v2`) menggunakan **Network-First** untuk HTML/JS/CSS/Data (pembaruan langsung terasa saat online) dan **Cache-First** untuk ikon/gambar/KanjiVG SVGs, plus toast *"Versi baru tersedia — Muat Ulang"*.
- [x] **Dual-Viewport Verification (`http://127.0.0.1:8086/nihongo-dojo-workspace/`):**
  - Desktop `1440×900` & `1280×720`: **0** console errors, **0** 404s, **0** horizontal overflow.
  - Mobile `390×844` (7 modul + kanvas game): **0** console errors (pasca SW v2 reload), **0** 404s, `scrollWidth <= innerWidth` di semua halaman.
  - Fitur diuji langsung: Onboarding Banner, **Sesi Cepat 5 Menit**, **Catatan Mnemonik & Leech Filter**, **Kode Sinkronisasi Smart Merge (`NDZ1:...`)**, **Mode Gelap/Terang**, **Kanji Defense (`kou` -> `行` hancur, `Skor: 25`)**, dan **Shodō Rush Blind Mode (`data-blind-mode="true"`)**.

---

## 4. Langkah Push ke GitHub & Aktifkan GitHub Pages
```bash
git status
git add .
git commit -m "feat: Nihongo Dojo v1.0 production PWA & subpath release"
git push -u origin main
```
Di GitHub Repository → **Settings** → **Pages** → **Deploy from a branch** → pilih `main` / `/ (root)` → **Save**.
