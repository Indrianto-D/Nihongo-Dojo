# Nihongo Dojo (日本語道場)

Aplikasi web belajar bahasa Jepang **modular**, **gamified**, **responsif (Desktop & Mobile PWA)**, dan siap deploy langsung ke **GitHub Pages** tanpa build step (100% Vanilla HTML5, CSS3 Variables, dan ES2022 Modules).

Dirancang khusus untuk pembelajar yang sudah menguasai Hiragana & Katakana dan ingin naik kelas secara terstruktur di **Kanji (SD–SMA & JLPT N5–N1)**, **Kurikulum Praktis**, **Menulis & Mengetik Kalimat**, **Percakapan Formal ↔ Kasual**, hingga **Mini-Games Visual Canvas 2D**.

---

## 7 Modul Terpadu (`src/config/modules.json`)

Semua modul dapat diaktifkan/dinonaktifkan secara live dari menu **Pengaturan**:

1. **Dashboard (`dashboard`)**
   - Banner Onboarding 30 detik (jalur & preferensi Furigana awal), tombol cepat **Mulai Sesi Cepat (5 Menit)** (+50 XP), **Target Belajar Bulanan** (3 preset + target kustom + kalkulasi target harian otomatis), **Guided Roadmap 5-Langkah** (non-locking), **Tes Asesmen Tingkat**, Peta Aktivitas 90 Hari, dan 3 Misi Harian.
2. **Kurikulum & Lab Bahasa Praktis (`curriculum`)**
   - **Tata Bahasa (30 unit):** Selaras *Minna no Nihongo I–II*, *Genki I–II*, *Nihongo Sō-Matome*, dan *Shin Kanzen Master* lengkap dengan Rumus Sambung, perbandingan pola mirip, dan Mini-Drill 3 soal.
   - **Partikel:** 13 partikel inti, 5 kartu perbandingan jebakan (`は vs が`, `に vs で`, dll), dan 15 soal isian.
   - **Konjugasi & Pola:** Simulator konjugasi otomatis 11 bentuk (Godan, Ichidan, Irregular, Adjektiva), 10 pola akhiran, 12 pasangan *Jidōshi ↔ Tadōshi*, dan *Speed Drill*.
   - **Onomatope (36 entri)** & **Kata Wajib (42 entri):** Dilengkapi filter kategori, nuansa pakai, audio pelafalan `ja-JP` opsional, dan kuis konteks.
   - **Bacaan (Mining):** 10 bacaan pendek bertingkat (N5–N2 & Memo Kerja) dengan *Tap-to-Mine Word Inspector* (1-klik **+ Simpan ke SRS**).
3. **Kanji Dojo & SM-2 SRS Flashcards (`kanji-dojo`)**
   - **2.136 Jōyō Kanji** diperkaya ratusan arti Bahasa Indonesia, switcher arti (`ID / EN / ID+EN`), 6 pilihan font Jepang dunia nyata + *Mode Font Acak*, animasi urutan goresan **KanjiVG**, batas kartu baru harian yang dapat diatur, detektor **Sering Salah (Leech)**, serta **Catatan / Mnemonik Pribadi** per kanji.
4. **Studio Tulis & Ketik (`kanji-writing`)**
   - **Tulis Kanji:** Kanvas high-DPI (touchscreen/stylus/mouse) dengan validasi goresan KanjiVG (Mode *Jiplak*, *Panduan*, dan *Ingatan*).
   - **Ketik Kalimat (48 Kalimat):** Latihan ketik kalimat penuh bergaya *Monkeytype/e-typing* via **Kana-Flow** (Romaji IME bawaan) maupun **Native OS IME** (`compositionstart`/`compositionend`) lengkap dengan metrik WPM/CPM & Akurasi %.
5. **Lab Percakapan (`kaiwa-dojo`)**
   - **Spektrum 3-Level:** 25 set perbandingan sejajar **Santai/Slang ↔ Teineigo ↔ Keigo Bisnis**.
   - **Simulasi Skenario Acak:** Bisnis/Keigo (*Hōrensō*, rapat, maaf, klien), Santai sehari-hari, atau Campuran Uji Refleks.
   - **Kamus Slang & Kontraksi** dengan lencana keamanan sosial (`Aman ke Teman` / `Khusus Medsos` / `DILARANG ke Atasan`).
   - **AI Roleplay (BYOK Gemini API):** Pemilihan persona Atasan / Klien / Teman Sebaya. API Key tersimpan hanya di `localStorage` browser.
6. **Arena & Games (`quiz-arena`)**
   - **Kuis Arcade:** Bacaan, Arti, Tata Bahasa, Register Spotter + Combo Multiplier & Mode Font Acak.
   - **Ujian JLPT (15 / 35 / 60 Soal):** *Moji-Goi*, *Bunpō* (`★`), dan *Dokkai* dengan batas kelulusan per seksi (`足切り` ≥ 35%).
   - **Shodō Rush (Canvas 2D):** Duel kaligrafi kertas *Washi* (Mode *Normal* maupun *Blind / Tanpa Hint* 1.5× XP dengan stempel Hanko `無双`/`極`).
   - **Kanji Defense (Canvas 2D 60fps):** Pertahanan dojo malam ber-BGM SFX Web Audio (lentera *Chōchin*, *Boss Scroll*, *Auto Lock-On*, tebasan katana, serta *Hint Mode* pemula).
   - **Kanji Impostor:** Pemburu kembaran mirip (`3×3 → 4×4 → 5×5`) dengan kartu perbandingan tiap ronde.
7. **Pengaturan (`settings`)**
   - Toggle modul live, tema Terang/Gelap, mode Furigana default, bahasa arti & font kanji, **Batas Kartu Baru Harian**, **Mode Libur (Jeda Streak)**, **Export/Import JSON (Smart Merge)**, dan **Kode Sinkronisasi PC ↔ HP (`NDZ1:...`)**.

---

## Pintasan Keyboard Desktop
- `Ctrl+K` / `Cmd+K`: Pencarian Cepat (Kanji, Tata Bahasa, Partikel, Onomatope, Kata Wajib, Percakapan)
- `F`: Ubah mode Furigana (`Selalu` → `Hover/Klik` → `Sembunyi`)
- `Alt+1` – `Alt+7`: Pindah modul
- `Space` / `1`–`4` / `Enter`: Kontrol Flashcard SRS & Kuis Arcade
- `Esc`: Jeda *Kanji Defense* atau tutup modal

---

## Menjalankan Lokal & PWA Offline
```bash
python -m http.server 8080 --bind 127.0.0.1
```
Buka `http://127.0.0.1:8080` di browser desktop atau ponsel Anda (mendukung **Install App / Add to Home Screen** via `manifest.json` & `sw.js`).

*(Opsional)* Perbarui dataset Jōyō Kanji dari sumber open-source (KANJIDIC2 / MIT):
```bash
python scripts/fetch_kanji_dataset.py
```

---

## Deploy ke GitHub Pages (Zero-Config Subpath Safe)
1. Push seluruh file ke branch `main` repository GitHub Anda.
2. Buka **Settings → Pages → Build and deployment**.
3. Pilih **Deploy from a branch** → branch `main` dan folder `/ (root)` → klik **Save**.
4. Aplikasi siap diakses di `https://<username>.github.io/<nama-repo>/`.
