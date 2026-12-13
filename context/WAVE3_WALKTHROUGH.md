# Nihongo Dojo — Wave 3 Final Walkthrough (Phases 12–15)

## Ringkasan Upgrade Wave 3
Seluruh tugas **T12.1 hingga T15.4** telah selesai diimplementasikan dan diverifikasi end-to-end dengan arsitektur zero-build Vanilla HTML5/CSS3/ES2022 yang 100% kompatibel untuk **GitHub Pages** (semua path relatif `./src/...`, `./data/...`, tanpa bundler).

---

## 1. Konsolidasi 7 Modul Bersih (`src/config/modules.json`)
Sidebar kini rapi dengan **7 modul terpadu** (menggantikan `biz-sim` dan `real-nihongo` yang digabung menjadi `kaiwa-dojo` dengan migrasi `localStorage` v3 aman):
1. **Dashboard** (`dashboard`) — Guided Learning Roadmap 5 langkah (non-locking), **Target Belajar Bulanan** (3 preset + target kustom + kalkulasi target harian otomatis), tombol **Tes Asesmen Tingkat**, Daily Quests, XP/Streak, dan Heatmap 90 hari.
2. **Kurikulum** (`curriculum`) — Guided Stepper non-locking (`Direkomendasikan` / `Selesai` / `Opsional / Bisa Lompat`), peluncur **Tes Asesmen Tingkat**, dan 30 unit tata bahasa buku teks (*Minna no Nihongo*, *Genki*, *Sō-Matome*, *Shin Kanzen Master*) dengan rumus sambung, tabel perbandingan, dan Mini-Drill.
3. **Kanji Dojo** (`kanji-dojo`) — 2.136 Jōyō Kanji, SRS SM-2, kontrol `<ruby>` Furigana (`F`), switcher bahasa arti (`ID / EN / Both`), 6 font Jepang dunia nyata, dan animasi urutan goresan KanjiVG.
4. **Studio Tulis & Ketik** (`kanji-writing`) — Studio latihan bebas distraksi dengan 2 tab fokus:
   - **Tulis Kanji:** Canvas high-DPI touchscreen/stylus/mouse dengan validasi goresan KanjiVG (Jiplak / Panduan / Ingatan).
   - **Ketik Kalimat (48 Kalimat):** Studio ketik kalimat penuh (`data/typing_sentences.json`) bergaya *Monkeytype/e-typing* dengan **Mode 1 Kana-Flow** (Romaji IME bawaan, highlight hijau/teal/merah per karakter, live WPM/CPM/Akurasi %) dan **Mode 2 Native OS IME** (`compositionstart`/`compositionend`), plus tombol cepat loncat ke latihan tulis Kanji dan CTA ke *Arena & Games*.
5. **Lab Percakapan** (`kaiwa-dojo`) — Penggabungan formal & santai dalam 4 tab:
   - **Spektrum 3-Level:** 25 paket perbandingan langsung **Santai/Slang ↔ Teineigo ↔ Keigo Bisnis** (`data/register_spectrum.json`) dengan tag peringatan anti-tertukar.
   - **Simulasi Skenario Acak:** Filter Bisnis/Keigo, Sehari-hari/Santai, atau Campuran Acak (uji refleks lawan bicara).
   - **Kamus Slang & Kontraksi:** Referensi kontraksi lisan & slang dengan lencana keamanan sosial.
   - **AI Roleplay (BYOK Gemini):** Pemilihan persona (Atasan Keigo / Klien Sangat Formal / Teman Kantor Kasual).
6. **Arena & Games** (`quiz-arena`) — Hub 4 tab:
   - **Kuis Arcade:** Bacaan, Arti, Tata Bahasa, + **Register Spotter** (Keigo vs Kasual) & Mode Font Acak.
   - **Ujian JLPT (15 / 35 / 60 Soal):** Moji-Goi, Bunpō (`★`), Dokkai, dan batas minimum per seksi (`足切り` ≥ 35%).
   - **Shodō Rush (Canvas 2D):** Gulungan kertas *Washi* dengan roller kayu, kuas tinta Sumi responsif kecepatan + percikan tinta, percikan emas, stempel Vermilion **Hanko (`極/良/可`)**, aura kombo, vignette urgensi `< 10 detik`, dan SFX Web Audio API.
   - **Kanji Defense (Canvas 2D 60fps):** Halaman dojo malam berilustrasi (bulan sabit, bintang, kelopak sakura, gerbang Torii, 3 lentera HP), musuh lentera *Chōchin* & *Boss Scroll Makimono*, *auto lock-on reticle*, tebasan katana bercahaya, partikel ledakan, *screen shake*, Wave banners, Jeda (`Esc`), dan SFX Web Audio API.
7. **Pengaturan** (`settings`) — Toggle modul live, preferensi bahasa/font/tema/SFX, serta Export/Import JSON v3.

---

## 2. Hasil Audit Akhir Browser (`T15.4 [FINAL GATE]`)
Diperiksa pada `http://127.0.0.1:8085/` di viewport **`1440×900`** dan **`1280×720`**:
- **Console Errors:** `0`
- **Failed Network Requests (HTTP ≥ 400 / 404):** `0` (50/50 permintaan HTTP 200; nol request tersisa ke `biz-sim` atau `real-nihongo`)
- **Full-Sentence Typing (`kanji-writing`):** Kana-Flow menyorot karakter hijau/teal/merah secara live, memperbarui WPM/CPM/Akurasi & XP; Native OS IME dirender bersih.
- **Canvas 2D Games & Cleanup (`quiz-arena`):** `#shodo-canvas` (DPR 660×690) dan `#defense-canvas` (DPR 1319×645) berjalan mulus, input Romaji `nichi` → `にち` terkonversi live, tombol `Esc` memicu overlay `DIJEDA (PAUSED)`, dan perpindahan mendadak ke `dashboard` memicu `unmount()` bersih tanpa error/kebocoran timer maupun `requestAnimationFrame`.
- **Persistensi & Backup JSON v3:** Export JSON (`nihongo-dojo-backup-*.json`) memuat `version: 3`, `monthlyPlan`, `roadmap`, `typingStats`, `highScores`, `meaningLanguage`, dan `kanjiFont`; seluruh progres bertahan setelah reload halaman.
- **Responsivitas `1280×720`:** Tidak ada horizontal overflow; sedikit pemotongan 2.82px pada tepi kanan topbar yang ditemukan audit langsung diperbaiki melalui aturan `@media (max-width: 1366px)` di `src/styles/layout.css`.
