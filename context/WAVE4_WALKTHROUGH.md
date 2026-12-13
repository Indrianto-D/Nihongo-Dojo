# Nihongo Dojo — Wave 4 Final Walkthrough (Phases 16–19)

Upgrade Wave 4 (**T16.1–T19.2**) telah selesai diimplementasikan dan diverifikasi pada **Desktop (`1440×900`)** maupun **Mobile Phone (`390×844` & `360×800`)**, tetap 100% zero-build Vanilla HTML5/CSS3/ES2022 untuk **GitHub Pages**.

---

## 1. Perbaikan Kritis Game & Mini-Game Baru (Fase 16)
- **Root-Cause Fix Kanji Defense (`src/core/romajiIme.js`, `src/core/shortcuts.js`, `src/modules/quiz-arena/kanjiDefenseCanvas.js`, `index.js`):**
  - Menambahkan `normalizeReading()`, `extractKanjiReadings()`, dan `hiraganaToRomajiVariants()` (mendukung semua bacaan On'yomi/Kun'yomi serta varian Hepburn & Kunrei seperti `shi/si`, `chi/ti`, `tsu/tu`, `fu/hu`, `ji/zi`, `n/nn/n'`).
  - Mem-pause pintasan keyboard global saat bermain (`shortcuts.setPaused(true)`), mengarahkan keystroke otomatis ke `#def-romaji-input` (`enterkeyhint="send"`), menampilkan sorotan prefix real-time + Hint Mode (< 50% tinggi layar), serta langsung menghancurkan lentera saat bacaan Kana maupun Romaji cocok.
  - Teruji fungsional di browser (`T16.4`): mengetik `shutsu` untuk target `出` menghancurkan musuh (`Skor: 0 → 25`, `Hancur: 1`, input otomatis kosong).
- **Shodō Rush Mode Blind / Tanpa Hint (`src/core/strokeMatcher.js`, `shodoRushCanvas.js`):**
  - Menambahkan opsi **Master / Tanpa Hint (Blind · 1.5× XP)** yang menyembunyikan seluruh jalur bayangan, nomor urut, dan titik awal pada gulungan *Washi*, menggunakan toleransi `'blind'`, serta memberi stempel Vermilion Hanko `無双` / `極`.
- **Kanji Impostor — Pemburu Kembaran (`data/kanji_lookalikes.json`, `kanjiImpostor.js`):**
  - Tab ke-5 di **Arena & Games** dengan 48 set kembaran mirip (seperti `待/持`, `未/末`, `土/士`, `管/官`, `酒/配`), grid `3×3 → 4×4 → 5×5`, Mode Font Acak, dan kartu perbandingan arti/bacaan tiap ronde.

---

## 2. Perluasan Kurikulum Praktis & Micro-Reader Tap-to-Mine SRS (Fase 17–18)
Modul **Kurikulum** (`src/modules/curriculum/index.js`) kini memiliki **6 tab lengkap**:
1. **Tata Bahasa (30 unit):** Peta buku teks (*Minna no Nihongo*, *Genki*, *Sō-Matome*, *Shin Kanzen Master*).
2. **Partikel (`data/particles_guide.json`, `particlesTab.js`):** 13 partikel inti, 5 *Contrast Cards* (`は vs が`, `に vs で`, `に vs へ`, `を vs が`, `と vs や`), dan 15 soal *Cloze Drill*.
3. **Konjugasi & Pola (`src/core/conjugator.js`, `data/conjugation_guide.json`, `conjugationTab.js`):** Mesin konjugasi Godan/Ichidan/Irregular/Adjektiva + 11 bentuk hasil langsung, 10 pola akhiran penting, 12 pasangan *Jidōshi ↔ Tadōshi*, dan *Speed Drill*.
4. **Onomatope (`data/onomatopoeia.json`, `vocabLabTab.js`):** 36 kata Giongo/Gitaigo (Emosi, Kerja, Fisik) + Kuis Konteks.
5. **Kata Wajib (`data/core_expressions.json`, `vocabLabTab.js`):** 42 konektor & adverbia frekuensi tinggi (`つまり`, `とりあえず`, `せっかく`, `一応`, `ちなみに`, dll) + Kuis Konteks.
6. **Bacaan (Mining) (`data/micro_readers.json`, `microReaderTab.js`):** 10 bacaan bertingkat (N5–N2 & Memo/Email Kerja) lengkap dengan *Word Inspector* klik-untuk-tambang ke antrean SRS (`store.addToSrs`) dan kuis pemahaman. Partikel, Onomatope, dan Kata Wajib juga terindeks di **Quick Search (`Ctrl+K`)**.

---

## 3. Kompatibilitas Mobile Browser & Hasil Audit Dual-Viewport (Fase 19)
- **Navigasi & Layout Mobile (`index.html`, `manifest.json`, `src/main.js`, `src/styles/layout.css`, `src/styles/components.css`):**
  - `viewport-fit=cover`, tinggi shell `100dvh`, `.sidebar` tersembunyi pada `≤ 768px` dan digantikan **Mobile Bottom Navigation Bar** (`Home`, `Kurikulum`, `Kanji`, `Arena`, `Lainnya` drawer), tombol ketuk minimum `44px`, tab strip horizontal-scroll tanpa membungkus berantakan, dan seluruh kanvas adaptif via `ResizeObserver` (dibungkus `requestAnimationFrame` sehingga nol peringatan *ResizeObserver*).
- **Hasil Audit Browser (`T19.2 [FINAL GATE]`):**
  - **Desktop (`1440×900`):** 0 console errors, 0 HTTP 404/failed requests, seluruh 6 tab Kurikulum + Tambang SRS + reload persistence (`2 kartu di SRS`), Quick Search `わくわく`, dan seluruh 5 tab Arena & Games lolos.
  - **Mobile (`390×844` & `360×800`):** 0 console errors, 0 HTTP 404/failed requests, `scrollWidth <= innerWidth` (0 horizontal overflow) di seluruh **7 modul** + kanvas *Shodō Rush* & *Kanji Defense*, serta tata letak *topbar* rapi tanpa tumpang-tindih `<kbd>`.
