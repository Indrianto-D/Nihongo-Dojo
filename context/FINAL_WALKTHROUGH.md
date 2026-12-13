# Nihongo Dojo — Final Verification Walkthrough

**Status:** Semua tugas **T1.1 – T6.4** pada `context/TASK_QUEUE.md` selesai (`[x]`) dan lulus seluruh gerbang verifikasi browser desktop (`1440x900`).

---

## 1. Modul yang Dibangun & Diverifikasi (Arsitektur Modular Plug-and-Play)

Seluruh 6 modul mengikuti kontrak `ModuleInterface` (`id`, `title`, `icon`, `mount`, `unmount`, `getSummaryStats`) dan terdaftar di `src/config/modules.json` tanpa saling mengimpor secara langsung:

| # | Module ID | File | Fitur Utama yang Diverifikasi |
| :-: | :--- | :--- | :--- |
| 1 | `dashboard` | `src/modules/dashboard/index.js` | Hero Level/Rank Dojo (`初心者`→`名人`), SVG Daily XP Ring, Streak, Peta Aktivitas 90 Hari, 3 Misi Harian interaktif, Track Mastery Breakdown dinamis (**SD–SMA**, **JLPT N5–N1**, **Bisnis**), Quick Actions. |
| 2 | `kanji-dojo` | `src/modules/kanji-dojo/index.js` | Split-pane Explorer (filter Search, SD 1–6 / SMP-SMA, JLPT N5–N1, Bisnis, Status SRS) + Deep Kanji Inspector (`<ruby>` contoh kalimat, On/Kun, arti ID/EN) + **SM-2 SRS Flashcard Session** (`Space` flip, `1–4` rating, preview interval). |
| 3 | `quiz-arena` | `src/modules/quiz-arena/index.js` | **Mode Arcade** (Bacaan Kanji, Arti, Grammar Cloze; 3 HP Hearts; Combo Multiplier `x2`–`x5`; shortcut `1–4` & `Enter`; evaluasi kesalahan) + **JLPT Certification Mock Exam** (N5–N1 berwaktu 8 menit, navigator 15 soal, skor per bagian, status lulus/belum lulus, pembersihan timer saat `unmount()`). |
| 4 | `biz-sim` | `src/modules/biz-sim/index.js` | **Mode Offline** (20 skenario *Hōrensō*, Rapat, Maaf, Keigo Klien; tombol Acak `R`; Politeness Meter 0–100; umpan balik Keigo Bahasa Indonesia) + **Mode AI Roleplay BYOK** (Gemini API langsung dari browser dengan kunci tersimpan lokal di `localStorage`). |
| 5 | `curriculum` | `src/modules/curriculum/index.js` | Roadmap tata bahasa JLPT N5–N1 selaras dengan *Minna no Nihongo I–II*, *Genki I–II*, *Nihongo Sō-Matome*, dan *Shin Kanzen Master*, lengkap dengan catatan nuansa perbandingan, contoh `<ruby>`, Mini-Quiz interaktif, dan tombol "Tandai Dikuasai". |
| 6 | `settings` | `src/modules/settings/index.js` | **Live Module Manager** (toggle modul non-core langsung menyembunyikan/menampilkan item sidebar), tema Terang/Gelap, default Furigana, slider target XP harian, konfigurasi & tes Gemini API Key, **Export/Import JSON**, dan modal konfirmasi Reset Data. |

**Lapisan Core (`src/core/`):** `eventBus.js`, `store.js` (`nihongo_dojo_v1`), `srs.js` (SM-2), `gamification.js`, `shortcuts.js` (global & auto-clean module-scoped), `furigana.js` (native `<ruby>` + safe sanitizer), `dataLoader.js` (cached relative fetch + seed enrichment/fallback), `router.js`, `icons.js`.

**Global Quick Search (`Ctrl+K`):** Pencarian lintas Kanji, Tata Bahasa, dan Skenario Bisnis dengan navigasi langsung ke item terkait (`src/main.js`).

---

## 2. Statistik Dataset Terverifikasi

Seluruh file JSON telah divalidasi dengan Python `json` tanpa kesalahan sintaks:

- **`data/kanji_joyo.json`** (diambil lewat `scripts/fetch_kanji_dataset.py` dari sumber open-source MIT/KANJIDIC2):
  - **Total: 2.136 Jōyō Kanji resmi**
  - **Sekolah Jepang:** `SD-1` (80), `SD-2` (160), `SD-3` (200), `SD-4` (200), `SD-5` (185), `SD-6` (181), `SMP-SMA` (1.130)
  - **JLPT:** `N5` (79), `N4` (166), `N3` (367), `N2` (367), `N1` (1.157)
- **`data/kanji_seed.json`**: **98 kanji inti & bisnis** dengan terjemahan Bahasa Indonesia, contoh kata & kalimat `<ruby>` furigana (otomatis digabungkan oleh `dataLoader.js` ke dataset 2.136 Jōyō sekaligus menjadi fallback offline).
- **`data/grammar_roadmap.json`**: **30 unit tata bahasa** (`N5`: 6, `N4`: 6, `N3`: 6, `N2`: 6, `N1`: 6) dipetakan ke 4 seri buku teks utama + mini-quiz.
- **`data/biz_scenarios.json`**: **20 skenario Keigo bisnis** (`horenso`: 5, `meetings`: 5, `apologies`: 4, `client-keigo`: 6).

---

## 3. Hasil Audit Browser Desktop (`1440x900`)

Semua 4 gerbang verifikasi (`T1.5`, `T3.4`, `T4.3`, `T6.4`) dijalankan melalui Browser Agent pada server lokal `http://127.0.0.1:8080/`:

| Gate | Cakupan Pengujian | Console Errors | Failed Network (404/500) | Hasil |
| :--- | :--- | :---: | :---: | :---: |
| **T1.5** | App Shell, Sidebar collapse/expand, Track Switcher, Furigana `F` cycle, navigasi 6 modul | **0** | **0** (27/27 HTTP 200) | PASS |
| **T3.4** | Dashboard + Kanji Dojo (filter SD-5 + N3, Inspektor `確`, 3 kartu SRS via `Space`/`3`/`4`, persistensi reload) | **0** | **0** (50/50 HTTP 200) | PASS |
| **T4.3** | Quiz Arena Arcade (`1–4` + `Enter`, HP & Combo) + Mock JLPT N3 (timer berjalan, navigator 15 soal, cleanup timer saat `unmount()`) | **0** | **0** | PASS |
| **T6.4** | Keigo Bisnis (20 skenario + BYOK prompt), Kurikulum (30 unit + buku teks + mini-quiz), `Ctrl+K` Jump (`ておく`, `報`), Dark/Light Mode, Live Toggle `quiz-arena`, Export/Import JSON roundtrip + reload | **0** | **0** (50/50 HTTP 200) | PASS |

**Kesiapan GitHub Pages:**
- File `.nojekyll` tersedia di root workspace.
- Audit statis memastikan **0 path root-absolute** (`/`): seluruh fetch dan asset menggunakan path relatif (`./src/...`, `./data/...`, `./manifest.json`) sehingga aman di subpath `https://<username>.github.io/<repo>/`.

---

## 4. Langkah Deploy ke GitHub Pages

1. Buat repository baru (Public) di GitHub, misalnya `nihongo-dojo`.
2. Dari folder root proyek ini, jalankan:
   ```bash
   git init
   git add .
   git commit -m "feat: initial release of Nihongo Dojo"
   git branch -M main
   git remote add origin https://github.com/<username>/nihongo-dojo.git
   git push -u origin main
   ```
3. Buka repository Anda di GitHub → **Settings** → **Pages**.
4. Pada **Build and deployment**:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` · **Folder:** `/ (root)`
   - Klik **Save**.
5. Tunggu 1–2 menit hingga badge hijau muncul, lalu buka:
   `https://<username>.github.io/nihongo-dojo/`
