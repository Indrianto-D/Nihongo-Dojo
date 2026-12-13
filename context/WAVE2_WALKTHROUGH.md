# Nihongo Dojo — Wave 2 Final Walkthrough (Phases 7–11)

**Status:** Seluruh tugas **T7.1 – T11.4** pada `context/TASK_QUEUE.md` selesai (`[x]`) dan lulus seluruh gerbang verifikasi browser (`1440x900` & `1280x720`) dengan **0 console errors** dan **0 failed local network requests**.

---

## 1. Ringkasan Peningkatan Wave 2 (Sekarang 8 Modul Plug-and-Play)

| Fase | Fitur & Modul Baru / Ditingkatkan | File Utama |
| :--- | :--- | :--- |
| **Phase 7** | Switcher Bahasa Arti Kanji (`ID` / `EN` / `ID+EN`), **369 arti Indonesia** terverifikasi, **6 Font Jepang Dunia Nyata** lazy-loaded (`Noto Sans JP`, `Shippori Mincho`, `Klee One`, `Zen Kurenaido`, `Yuji Syuku`, `Zen Maru Gothic`) + Mode Font Acak, serta **KanjiVG Stroke Order & Direction Viewer** (Animasi, Step `←/→`, Nomor, Arah). | `src/core/fontManager.js`, `src/core/kanjiStrokeService.js`, `data/kanji_meanings_id.json`, `data/kanjivg_fallback.json`, `src/modules/kanji-dojo/index.js` |
| **Phase 8** | Modul baru **`kanji-writing` ("Tulis & Ketik")**: Kanvas High-DPI `PointerEvent` (`touch-action: none`) + Validasi Goresan KanjiVG client-side (urutan, titik awal/akhir, arah vektor, jarak resample) dengan 3 mode (`Jiplak`, `Panduan`, `Ingatan`) + **Latihan Ketik QWERTY** berbasis live Romaji→Hiragana IME (`konnichiha→こんにちは`, `kakunin→かくにん`). | `src/core/strokeMatcher.js`, `src/core/romajiIme.js`, `src/modules/kanji-writing/index.js`, `src/config/modules.json` |
| **Phase 9** | 2 Mode Game interaktif di `kanji-writing`: **Shodō Rush** (sprint goresan 60 detik, Combo `x2–x5`, bonus +5d, stempel Hanko `S/A/B/C`) dan **Kanji Defense** (arcade ketik QWERTY `requestAnimationFrame`, Random Font Chaos, Waves, Boss bisnis, high score tersimpan). | `src/modules/kanji-writing/index.js`, `src/core/store.js` |
| **Phase 10** | **JLPT Mock Exam Multi-Durasi** (`15 soal/10m`, `35 soal/25m`, `60 soal/50m`) dengan 3 seksi autentik (**Moji-Goi**, **Bunpō** termasuk soal susun `★`, **Dokkai** 10 bacaan N5–N1) + ambang seksi `足切り`. **Kurikulum Buku Teks Mendalam** (Rumus Sambung, Tabel Perbandingan Pola Mirip, Kesalahan Umum, 3-Soal Mini-Drill). | `data/jlpt_reading_passages.json`, `data/grammar_roadmap.json`, `src/modules/quiz-arena/index.js`, `src/modules/curriculum/index.js` |
| **Phase 11** | Modul baru **`real-nihongo` ("Real Nihongo")**: Lab **Buku Teks ↔ Obrolan Nyata** (20 kontraksi), Kamus **Slang & Medsos** (14 entri dengan **Social Safety Badges**: *Aman ke Teman* / *Khusus Medsos* / *DILARANG ke Atasan*) + 8 Filler percakapan + Latihan Register + integrasi `Ctrl+K` & tombol `"Latih Tulis →"` dari Kanji Dojo. | `data/real_japanese.json`, `src/modules/real-nihongo/index.js`, `src/main.js` |

---

## 2. Statistik Dataset Lengkap (10 File JSON Tervalidasi)
- `data/kanji_joyo.json`: **2.136** Jōyō Kanji resmi
- `data/kanji_meanings_id.json`: **369** arti Bahasa Indonesia (100% N5, 100% N4, 100% Bisnis, + N3 inti)
- `data/kanji_seed.json`: **98** kanji kaya contoh kalimat `<ruby>` Bahasa Indonesia
- `data/kanjivg_fallback.json`: **25** set jalur goresan resmi KanjiVG offline-ready (+ live fetch untuk 2.136 kanji)
- `data/grammar_roadmap.json`: **30** unit buku teks mendalam (masing-masing dengan Rumus, Tabel Perbandingan, Kesalahan Umum, dan 3-soal Mini-Drill)
- `data/jlpt_reading_passages.json`: **10** bacaan Dokkai orisinal N5–N1
- `data/biz_scenarios.json`: **20** skenario Keigo bisnis
- `data/real_japanese.json`: **20** kontraksi lisan, **14** slang berlabel keamanan sosial, **8** filler, **6** latihan register
- **Path Statis GitHub Pages:** **0 pelanggaran root-absolute**, `.nojekyll` aktif, 100% zero-build.

---

## 3. Hasil Gerbang Verifikasi Browser Wave 2
| Gate | Cakupan | Console Errors | Failed Local Requests | Hasil |
| :--- | :--- | :---: | :---: | :---: |
| **T7.4** | ID/EN/ID+EN switcher, 6 Real-World Fonts (`--font-kanji-active`), KanjiVG stroke animation & stepping (`学`, `人`) | **0** | **0** | PASS |
| **T8.4 + T9.3** | PointerEvent stroke validation (`一` → 91% + Hanko `優`), Romaji IME (`konnichiha→こんにちは`, `kakunin→かくにん`), Shodō Rush & Kanji Defense cleanup saat `unmount()` | **0** | **0** | PASS |
| **T10.3** | Full 60-Q Mock Exam (`50:00`, 60 navigator, Bunpō & Dokkai 25 `<ruby>` tags, 3-section result), Deep Curriculum formulas/tables/3-step Mini-Drill | **0** | **0** | PASS |
| **T11.4 [FINAL]** | Seluruh **8 modul** di `1440x900` & `1280x720` (0 overflow), `Real Nihongo` (Lab, Slang Safety Filter, Drill), `Ctrl+K` → `やばい`, `Latih Tulis →` → `山`, Live Settings Toggle, JSON Export/Import roundtrip (`meaningLanguage`, `kanjiFont`, `highScores`) | **0** | **0** | PASS |
