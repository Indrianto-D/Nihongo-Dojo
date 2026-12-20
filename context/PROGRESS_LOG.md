# Progress Log

> Auto-updated by the autonomous agent after each completed task or phase gate.

- **Init:** Workspace template initialized with Antigravity rules (`.agents/rules/`), skills (`.agents/skills/`), context specs (`context/`), and dataset ETL script (`scripts/fetch_kanji_dataset.py`). Ready for Phase 1 (`T1.1`).

- **Phase 1 Completed (T1.1–T1.5 [GATE]):**
  - Files created: `src/styles/{tokens,layout,components}.css`, `src/config/modules.json`, `src/core/{eventBus,store,srs,gamification,shortcuts,furigana,dataLoader,router,icons}.js`, `index.html`, `manifest.json`, `src/main.js`, plus initial stubs for all 6 modules.
  - Browser verification (`1440x900` on `http://127.0.0.1:8080/`): **0 console errors**, **0 failed network requests** (27/27 HTTP 200). Verified Furigana `F` cycling (`hover` → `off` → `always`), Track Switcher (`SD–SMA`, `JLPT N5–N1`, `Bisnis`), Sidebar collapse/expand, and dynamic module switching.
  - Next: Phase 2 (`T2.1` Kanji dataset ETL & seed, `T2.2` Grammar roadmap, `T2.3` Business Keigo scenarios).

- **Phase 2 Completed (T2.1–T2.3):**
  - `data/kanji_joyo.json`: Fetched **2,136** verified official Jōyō Kanji via `scripts/fetch_kanji_dataset.py` (`SD-1`: 80, `SD-2`: 160, `SD-3`: 200, `SD-4`: 200, `SD-5`: 185, `SD-6`: 181, `SMP-SMA`: 1,130 | `N5`: 79, `N4`: 166, `N3`: 367, `N2`: 367, `N1`: 1,157).
  - `data/kanji_seed.json`: Created **98** rich Bahasa Indonesia enriched core & business kanji (synced to official Joyo grades/strokes/JLPT) for seamless `dataLoader.js` enrichment + offline fallback.
  - `data/grammar_roadmap.json`: **30** grammar units spanning JLPT N5–N1 (6 per level) mapped to *Minna no Nihongo I–II*, *Genki I–II*, *Nihongo Sō-Matome*, and *Shin Kanzen Master*.
  - `data/biz_scenarios.json`: **20** Japanese workplace Keigo scenarios across `horenso` (5), `meetings` (5), `apologies` (4), and `client-keigo` (6).
  - All 4 JSON files validated cleanly via Python `json`.
  - Next: Phase 3 (`T3.1` Dashboard, `T3.2`–`T3.3` Kanji Dojo Explorer & SM-2 SRS, `T3.4 [GATE]`).

- **Phase 3 Completed (T3.1–T3.4 [GATE]):**
  - Built `src/modules/dashboard/index.js` (Hero status + Japanese rank, SVG Daily XP ring, 90-day Activity Heatmap, 3 interactive Daily Quests, Track-aware Mastery Breakdown for SD–SMA / JLPT N5–N1 / Bisnis, Quick Action cards).
  - Built `src/modules/kanji-dojo/index.js` (Desktop split-pane Kanji Explorer across 2,136 Joyo Kanji with multi-filter bar + Deep Inspector + SM-2 SRS Flashcard Session with 3D flip, `Space`/`1-4` shortcuts, interval preview, and XP/Quest integration).
  - Browser verification (`T3.4 [GATE]`, `1440x900`): **0 console errors**, **0 failed network requests**. Verified SD-5 + JLPT N3 filtering (66 kanji), Inspector `<ruby>` rendering for `確`, Furigana `F` cycling, completing 3 SRS cards via keyboard, and full `localStorage` persistence of XP (30 XP), Streak (1 hari), Daily Quest (3/10), and Heatmap (1 active day) after full page reload.
  - Next: Phase 4 (`T4.1` Arcade Quiz Arena, `T4.2` Timed JLPT Mock Exam, `T4.3 [GATE]`).

- **Phase 4 Completed (T4.1–T4.3 [GATE]):**
  - Built `src/modules/quiz-arena/index.js` with Arcade Combo Mode (3 HP Hearts, `x1`–`x5` Combo Multiplier, keyboard `1`–`4` + `Enter`, mistake review) and Timed JLPT Certification Mock Exam (N5–N1, 15 mixed questions across Reading/Vocab/Grammar, live countdown timer, 15-number navigator, section breakdown, pass/fail verdict).
  - Browser verification (`T4.3 [GATE]`, `1440x900`): **0 console errors**, **0 failed network requests**. Verified Arcade keyboard play, HP & combo HUD, Mock Exam split-pane + ticking timer + `<ruby>` grammar questions + result verdict, and clean timer cleanup when unmounting mid-exam back to Dashboard.
  - Next: Phase 5 (`T5.1`–`T5.2` Business Keigo Simulator Offline + BYOK Gemini AI Roleplay, `T5.3` Textbook & Grammar Curriculum Roadmap).

- **Phase 5 Completed (T5.1–T5.3):**
  - Built `src/modules/biz-sim/index.js` with Offline Random Scenario Mode (20 scenarios across Hōrensō, Meetings, Apologies, Client Keigo; keyboard `1`–`4` & `R` randomizer; politeness meter; Indonesian Keigo feedback) and Optional BYOK Gemini AI Roleplay Mode (`localStorage`-only key, direct REST API call, `<ruby>` safe rendering).
  - Built `src/modules/curriculum/index.js` aligning *Minna no Nihongo I–II*, *Genki I–II*, *Nihongo Sō-Matome*, and *Shin Kanzen Master* across JLPT N5–N1 with nuance comparison callouts, `<ruby>` example sentences, interactive mini-quizzes, and Mastery tracking.
  - Next: Phase 6 (`T6.1` Settings & Live Module Manager, `T6.2` Quick Search polish, `T6.3` GitHub Pages readiness, `T6.4 [FINAL GATE]`).

- **Phase 6 Completed (T6.1–T6.4 [FINAL GATE]):**
  - Built `src/modules/settings/index.js` (Live Module Manager toggles, Light/Dark theme, Default Furigana, Daily XP goal slider, BYOK Gemini API key + connection test, Export/Import JSON file & paste mode, Reset confirmation modal).
  - Polished Global Quick Search (`Ctrl+K`) in `src/main.js` with module-enabled awareness and prioritized Indonesian-enriched kanji search across Kanji, Grammar, and Business scenarios.
  - Verified `.nojekyll` present, **0 root-absolute path violations**, all 6 JSON files valid, and updated `README.md` with GitHub Pages deployment guide.
  - **T6.4 [FINAL GATE] Browser Audit (`1440x900`):** **0 console errors**, **0 failed network requests** (50/50 HTTP 200). Verified Business Keigo Simulator (20 offline scenarios + Politeness Meter + BYOK setup prompt), Curriculum Roadmap (30 grammar units + Textbook tabs + Mini-Quiz + Mastery toggle), `Ctrl+K` Quick Jump (`ておく` → Curriculum, `報` → Kanji Dojo), Light/Dark toggle, live disabling/re-enabling of `quiz-arena` in sidebar, and JSON Export/Import roundtrip persistence across reload.
  - Final report written to `context/FINAL_WALKTHROUGH.md`. All tasks T1.1–T6.4 complete!

- **Design Craft Overhaul Completed (Phases 1–4, 2 Visual Audit Cycles):**
  - Overhauled `index.html`, `src/styles/{tokens,layout,components}.css`, `src/core/icons.js`, `src/main.js`, and all 6 modules (`dashboard`, `kanji-dojo`, `quiz-arena`, `biz-sim`, `curriculum`, `settings`) with the Neo-Washi & Sumi Ink design system (`Plus Jakarta Sans` + `Noto Sans JP` + `Shippori Mincho`, Seigaiha hero texture, Vermilion Hanko seals, Genkō-yōshi Kanji hero, Bento Dashboard, Politeness Spectrum Meter, Curriculum Timeline, Raycast-style `Ctrl+K` glassmorphic Command Palette).
  - Cycle 1 → Cycle 2 visual audit (`1440x900` & `1280x720`): Fixed `.btn-success:hover` contrast, Dark Mode primary button contrast (`#0D9488`), single-line topbar search trigger, deduplicated XP/Quest toasts, balanced 90-day Heatmap card with 90-day XP/Consistency metrics, and clean Keigo comparison cards.
  - Final Cycle 2 scores: **9.0–9.5 / 10** across all 6 modules + `Ctrl+K` palette with **0 console errors**, **0 failed local requests**, and **0 horizontal overflow**. Full report in `context/DESIGN_AUDIT.md`.

- **Phase 7 Completed (T7.1–T7.4 [GATE]):**
  - Created `data/kanji_meanings_id.json` (**369** verified Indonesian meanings covering 100% N5, 100% N4, 100% Business core, and top N3 kanji) merged seamlessly in `dataLoader.js`.
  - Built `src/core/fontManager.js` with lazy-loading for 6 real-world Japanese fonts (`Noto Sans JP`, `Shippori Mincho`, `Klee One`, `Zen Kurenaido`, `Yuji Syuku`, `Zen Maru Gothic`) + Random Font Mode in SRS Flashcards.
  - Built `src/core/kanjiStrokeService.js` + bundled `data/kanjivg_fallback.json` (**25** official KanjiVG stroke sets) + interactive Stroke Order & Direction Viewer inside `kanji-dojo` Inspector.
  - Browser verification (`T7.4 [GATE]`, `1440x900`): **0 console errors**, **0 failed local requests**. Verified `ID`/`EN`/`ID+EN` switcher, 3+ font switches updating `--font-kanji-active`, and animated KanjiVG stroke playback on `学` & `人`.
  - Next: Phase 8 (`T8.1`–`T8.4` Kanji Writing Studio & QWERTY Romaji IME).

- **Phases 8 & 9 Completed (T8.1–T9.3 [GATE]):**
  - Built `src/core/strokeMatcher.js` (109x109 KanjiVG resampled point distance + start/end anchor + direction cosine validation), `src/core/romajiIme.js` (live Hepburn/Kunrei Romaji→Hiragana IME with `nn+vowel` fix verified via unit tests: `konnichiha→こんにちは`, `minna→みんな`, `kakunin→かくにん`), and registered `src/modules/kanji-writing/index.js` in `src/config/modules.json`.
  - Implemented 4 tabs inside `kanji-writing`: Handwriting Studio (`Jiplak`/`Panduan`/`Ingatan` on high-DPI `PointerEvent` canvas), QWERTY Typing Trainer (live WPM/CPM & accuracy), **Shodō Rush** (60s timed stroke sprint + Hanko S/A/B/C), and **Kanji Defense** (`requestAnimationFrame` arcade + Random Font Chaos + Boss compounds).
  - Bumped `store.js` schema to `v2` so existing users automatically enable new Wave 2 modules on upgrade.
  - Browser verification (`T8.4` + `T9.3 [GATE]`, `1440x900`): **0 console errors**, **0 failed local requests**. Verified pointer stroke validation (`91%` + Hanko `優`), live Romaji IME, timer & `requestAnimationFrame` cleanup on `unmount()`, and live Settings toggle OFF/ON.
  - Next: Phase 10 (`T10.1` Multi-Length 15/35/60-Q JLPT Mock Exam with Dokkai, `T10.2` Deep Textbook Curriculum Overhaul, `T10.3 [GATE]`).

- **Phase 10 Completed (T10.1–T10.3 [GATE]):**
  - Created `data/jlpt_reading_passages.json` (10 original Dokkai passages across JLPT N5–N1) and upgraded `src/modules/quiz-arena/index.js` to 3 realistic presets (15Q/10m, 35Q/25m, 60Q/50m) covering Moji-Goi, Bunpō (with `★` star-order), and Dokkai + JLPT sectional pass cutoff (`足切り`) warnings + Random Font Mode in Arcade.
  - Deepened all 30 units in `data/grammar_roadmap.json` and upgraded `src/modules/curriculum/index.js` with Connection Formulas, Confusable Comparison Tables, Common Mistake Warnings, and 3-question Mini-Drills.
  - Browser verification (`T10.3 [GATE]`, `1440x900`): **0 console errors**, **0 failed local requests**. Verified Full 60-Q Mock launch (`50:00`, 60 navigator buttons), Bunpō & Dokkai (25 `<ruby>` tags) section switching, 3-section result + Hanko `再挑戦`, and Curriculum formula/table/3-step Mini-Drill.
  - Next: Phase 11 (`T11.1`–`T11.4` Real Nihongo module, `Ctrl+K` indexing, Final 8-Module Audit).

- **Phase 11 & Wave 2 Completed (T11.1–T11.4 [FINAL GATE]):**
  - Registered `src/modules/real-nihongo/index.js` in `src/config/modules.json` + created `data/real_japanese.json` (20 Textbook↔Casual contractions, 14 Slang/Medsos entries with Social Safety Badges, 8 Fillers, 6 Natural Conversation Drills).
  - Indexed `real-nihongo` inside `Ctrl+K` Command Palette (`src/main.js`) and wired "Latih Tulis →" from Kanji Dojo directly into `kanji-writing`.
  - **T11.4 [FINAL GATE] Browser Audit (`1440x900` & `1280x720`):** All **8 modules** verified with **0 console errors**, **0 failed local requests**, **0 horizontal overflow**, live Settings toggle OFF/ON for `real-nihongo` & `kanji-writing`, `konnichiha → こんにちは` verified live, and Export/Import JSON roundtrip preserving `meaningLanguage`, `kanjiFont`, and `highScores`.
  - Final report written to `context/WAVE2_WALKTHROUGH.md`. All tasks T1.1–T11.4 complete!

- **Phases 12 & 13 Completed (T12.1–T13.3 [GATE]):**
  - Upgraded `store.js` to `version: 3` with safe migration (`biz-sim` + `real-nihongo` → `kaiwa-dojo`), `roadmap`, `monthlyPlan`, and `typingStats`.
  - Built `src/core/roadmapEngine.js` (non-locking 5-step Guided Roadmap + Monthly Goal pace calculator) and `src/core/assessmentModal.js` (12-question 5-minute Diagnostic Level Assessment with skill bars & Hanko seal), integrated into `dashboard` & `curriculum`.
  - Consolidated `biz-sim` + `real-nihongo` into 4-tab `src/modules/kaiwa-dojo/index.js` + created `data/register_spectrum.json` (**25** 3-level Santai↔Teineigo↔Keigo sets), updated `src/config/modules.json` to **7 modules**, updated `Ctrl+K` search, and deleted obsolete module folders.
  - Browser verification (`T12.4` + `T13.3 [GATE]`, `1440x900`): **0 console errors**, **0 failed local requests**. Verified 7-module sidebar, dynamic Monthly Planner pace updates, 12-question Assessment completion, 3-column Register Spectrum, and mixed-register simulator.
  - Next: Phase 14 (`T14.1`–`T14.2` Full-Sentence Typing Studio in `kanji-writing`), then Phase 15 (Canvas 2D visual games in `quiz-arena` + Final Audit).

### Checkpoint — Phase 14 (T14.1–T14.2) Completed
- **Files Created/Updated:** `data/typing_sentences.json` (48 realistic full Japanese sentences across N5–N1, Business & Casual, validated via `python -m json.tool`), `src/modules/kanji-writing/index.js` (rebuilt into a focused 2-tab Practice Studio: Touchscreen Kanji Writing + Monkeytype/e-typing-style Full-Sentence Typing with Mode 1 Kana-Flow Romaji ribbon & Mode 2 Native OS IME composition events, live WPM/CPM/Accuracy %, Kanji quick-jump chips, and CTA linking to `quiz-arena`).
- **Next:** Phase 15 (`T15.1`–`T15.4`) — Restructure `quiz-arena` into 4-tab "Arena & Games" Hub with Canvas 2D **Shodō Rush** and Canvas 2D **Kanji Defense** + Final Gate audit.

### Checkpoint — Phase 15 & Wave 3 Complete (T15.1–T15.4 [FINAL GATE])
- **Files Created/Updated:**
  - `src/core/sfx.js` — Pure Web Audio API procedural SFX engine (`brush`, `chime`, `hanko`, `slash`, `hit`, `fanfare`), zero external audio assets, respects `preferences.sfxEnabled`.
  - `src/modules/quiz-arena/shodoRushCanvas.js` — Canvas 2D Shodō Rush visual calligraphy duel (Washi scroll, wooden kakejiku rollers, velocity-sensitive Sumi ink brush, splatter/spark particles, animated Vermilion Hanko `極/良/可` burst, combo aura, <10s urgency vignette).
  - `src/modules/quiz-arena/kanjiDefenseCanvas.js` — Canvas 2D 60fps Kanji Defense night dojo courtyard (moon, stars, drifting sakura petals, Torii gate + 3 glowing HP lantern orbs, swinging Chōchin lanterns & Boss Makimono scrolls, lock-on reticle, Katana slash arc, ember explosion, screen shake, Wave banners, Pause `Esc`).
  - `src/modules/quiz-arena/index.js` — Unified 4-tab "Arena & Games" Hub (`Kuis Arcade` + Register Spotter, `Ujian JLPT 15/35/60`, `Shodō Rush`, `Kanji Defense`) with strict `stopAllLoops()` cleanup on tab switch and `unmount()`.
  - `src/styles/layout.css` — Added `@media (max-width: 1366px)` topbar spacing polish so 1280×720 has zero right-edge clipping.
  - `context/WAVE3_WALKTHROUGH.md` — Final Wave 3 verification summary.
- **T15.4 [FINAL GATE] Verification:** PASSED at `1440×900` and `1280×720` (`http://127.0.0.1:8085/`): 0 console errors, 0 failed network requests (50/50 HTTP 200), 7 consolidated modules verified, Kana-Flow full-sentence typing & Native IME verified, both Canvas 2D games & clean `unmount()` verified, Export JSON v3 & reload persistence verified.

### Checkpoint — Phase 16 (T16.1–T16.4 [GATE]) Completed
- **Kanji Defense Fix (`T16.1`):** Fixed multi-reading normalization (`normalizeReading`, `extractKanjiReadings`, `hiraganaToRomajiVariants` in `src/core/romajiIme.js`), added `shortcuts.setPaused` in `src/core/shortcuts.js`, auto-focus redirect + instant Kana/Romaji match & prefix highlight + Hint Mode (<50%) in `src/modules/quiz-arena/kanjiDefenseCanvas.js` & `index.js`.
- **Shodō Rush Blind Mode (`T16.2`):** Added `'blind'` tolerance profile in `src/core/strokeMatcher.js` and Blind / Tanpa Hint Mode (zero ghost overlay, 1.5× XP, Hanko `無双/極`) in `shodoRushCanvas.js`.
- **Kanji Impostor (`T16.3`):** Created `data/kanji_lookalikes.json` (48 pairs, validated) & `src/modules/quiz-arena/kanjiImpostor.js` as 5th tab in `quiz-arena`.
- **T16.4 Browser Gate:** PASSED at `1440×900` — typing `shutsu` for active target `出` destroyed enemy (`score: 0 -> 25`, `kills: 0 -> 1`, input auto-cleared), Blind Mode verified, 2 rounds of Kanji Impostor verified, 0 console errors, 0 failed requests.

### Checkpoint — Phases 17–19 & Wave 4 Complete (T17.1–T19.2 [FINAL GATE])
- **Phase 17 Practical Curriculum (`T17.1`–`T17.4`):**
  - `data/particles_guide.json` (13 particles, 5 contrast cards, 15 Cloze drills) + `src/modules/curriculum/particlesTab.js`
  - `src/core/conjugator.js` + `data/conjugation_guide.json` (10 patterns, 12 Jidōshi/Tadōshi pairs, 20 drill verbs) + `src/modules/curriculum/conjugationTab.js`
  - `data/onomatopoeia.json` (36 Giongo/Gitaigo) & `data/core_expressions.json` (42 connectors/adverbs) + `src/modules/curriculum/vocabLabTab.js`
- **Phase 18 Micro-Reader Tap-to-Mine SRS (`T18.1`):**
  - `data/micro_readers.json` (10 graded passages across N5–N2 & Bisnis) + `src/modules/curriculum/microReaderTab.js` + `store.addToSrs()` + `Ctrl+K` Quick Search indexing for Particles, Onomatopoeia, and Core Expressions.
- **Phase 19 Mobile Browser Compatibility (`T19.1`–`T19.2`):**
  - `index.html`, `manifest.json`, `src/main.js`, `src/styles/layout.css`, `src/styles/components.css`, `src/modules/kanji-writing/index.js`: Mobile Bottom Nav + `Lainnya` drawer, `100dvh`, `44px` touch targets, horizontally scrollable `.tabs`, hidden `.kbd` badges on mobile/coarse pointers, `requestAnimationFrame`-guarded `ResizeObserver`s on all canvases.
- **Dual-Viewport Gate Result (`1440×900`, `390×844`, `360×800`):** PASSED with `0` console errors, `0` failed HTTP requests, `0` horizontal overflow across all 7 modules & Canvas 2D games, clean topbar geometry (`6px` gaps, zero `<kbd>` overlap).

### Checkpoint — Wave 5 Complete (Phases 20–22, T20.1–T22.3 [FINAL PRODUCTION GATE])
- **Phase 20 Anti-Friction UX (`T20.1`–`T20.3`):** Created `src/core/quickSessionModal.js` (Sesi Cepat 5 Menit +50 XP), added `dailyNewCardCap` (`5–50`), `vacationMode` Streak Freeze, Leech Detector (`lapses >= 3`) + 1-click write shortcut, Personal Mnemonics auto-save, Smart Merge import, and `NDZ1:`/`NDR1:` Sync Code copy/paste across `store.js`, `dashboard`, `kanji-dojo`, and `settings`.
- **Phase 21 Hardening (`T21.1`–`T21.3`):** Added `.gitignore`, confirmed zero root-absolute paths, fixed `kanji-writing` `unmount()` `ResizeObserver` cleanup, added graceful `ja-JP` audio pronunciation buttons, created `src/core/sanitize.js` wired into `renderSafeRuby()`, and added corrupt `localStorage` backup/recovery + global error boundaries.
- **Phase 22 Installable PWA & Subpath Gate (`T22.1`–`T22.3`):** Generated `./assets/favicon.svg`, `./assets/icon-192.png`, `./assets/icon-512.png`; finalized `manifest.json`; created Network-First (HTML/JS/CSS/Data) + Cache-First (media/KanjiVG) Service Worker `./sw.js` (`nihongo-dojo-cache-v2`) with update toast; added Dashboard 30-second Onboarding Welcome Banner; passed simulated GitHub Pages subpath audit (`http://127.0.0.1:8086/nihongo-dojo-workspace/`) across `1440×900`, `1280×720`, and `390×844` with `0` console errors, `0` HTTP 404s, and `0` horizontal overflow.
- **Documentation:** Wrote `context/RELEASE_CHECKLIST.md` and updated `README.md`.

### Post-Wave 5 Polish — Canvas Crosshair, 2,136 Kanji Writing Picker & Progressive Kanji Defense
- **Centered Crosshair (`src/modules/kanji-writing/index.js`):** Updated `cssSize` dynamically inside `ResizeObserver` alongside `ctx.setTransform` so the dashed crosshair stays centered at `50%` across desktop & mobile (`276×276` verified).
- **Full 2,136 Jōyō Kanji Picker (`src/modules/kanji-writing/index.js`):** Added `#write-kanji-filter` (25 Offline Core, All 2,136 Jōyō, JLPT N5–N1, SD 1–6, SMP–SMA, Business), `#write-kanji-search`, and 25-tile pagination (`86` pages total), dynamically loading KanjiVG stroke SVGs (tested `桜` → `0685c.svg` 10 strokes, HTTP 200).
- **Kanji Defense Progressive Difficulty (`src/modules/quiz-arena/kanjiDefenseCanvas.js` & `index.js`):** Added 5 selectable levels (`Easy (Pemula) 1×` through `Extremely Hard (Oni) 4×`), tiered Boss Scrolls (`日本/先生/会社` on Easy, `確認/会議` on Normal, 3–4 kanji compounds on Hard+), and progressive speed & live score escalation multiplier over survival time/Wave. Verified at `1440×900` & `390×844` with `0` console errors.

### Post-Wave 5 UX Upgrade — Mobile Bottom-Sheet Kanji Inspector & Trik Menghafal
- **Mobile Bottom-Sheet Inspector (`src/styles/layout.css`, `src/modules/kanji-dojo/index.js`):** On viewports `<= 1080px`, the Kanji Inspector no longer sits at the bottom of the 96-tile grid; tapping any kanji tile opens a slide-up bottom sheet with sticky `← Sblm`, `Brkt →`, and `Tutup ✕` controls (plus backdrop-tap close). Desktop `> 1080px` retains the 2-column split-pane.
- **Trik Menghafal & Pola Kanji (`data/kanji_mnemonics.json`, `src/core/dataLoader.js`, `src/modules/kanji-dojo/index.js`):** Added 104 curated Indonesian visual memory tricks with formation badges (`Piktograf`, `Ideograf`, `Gabungan Bagian`) and component breakdowns (`亻 + 木 = 休`), plus automatic structural/contextual cues for the remaining 2,000+ Jōyō Kanji, shown in both the Inspector and SRS Flashcard back.
- **Verification:** Passed at `390×844` and `1440×900` (`0` console errors, `0` failed HTTP requests, `0` horizontal overflow).


## Phases 23–24 Checkpoint — Lab Percakapan (Paket A + Paket B)
- **Completed:** `T23.1`–`T23.4` (Paket A Quick Wins) & `T24.1`–`T24.3` (Paket B High-Impact Upgrades).
- **Files Touched:**
  - `src/modules/kaiwa-dojo/index.js`: Rendered `betterRuby` in AI Roleplay feedback; added `ja-JP` audio buttons across Slang/Contractions/Fillers/AI; added Textbook vs Real-Life side-by-side Contraction view; wired Hide-Translation toggle + 1-click Peek & Blind Register (Tanpa Spoiler) mode; added Active Recall blur/reveal + category filters + mobile 3-tab column switcher in `Spektrum 3-Level`; moved Mobile Scenario Picker into slide-up Bottom-Sheet drawer with Dialogue Stage placed on top (`<= 1080px`); added Visual *Uchi–Soto* relationship card + Multi-Turn 2-Giliran engine; upgraded AI Roleplay with 3 contextual Reply Hint Chips, live Romaji→Kana helper (`romajiIme.js`), 1-click `+ Simpan Frasa` + Saved Phrases drawer, and Post-Session Debrief.
  - `data/biz_scenarios.json`: Added `uchi_soto` relationship metadata to all 20 business scenarios + `follow_up` Turn 2 multi-turn branches to 6 flagship scenarios (`python -m json.tool` valid).
  - `src/core/store.js`: Added `savedPhrases` persistence (`savePhrase`, `removeSavedPhrase`) with Smart Merge deduplication & Export/Import support.
  - `src/core/icons.js`: Added `bookmark`, `award`, and `menu` SVG icons.
  - `src/styles/layout.css` & `sw.js`: Added Active Recall blur, mobile 3-tab Spectrum & Mobile Scenario Drawer rules; bumped Service Worker cache to `nihongo-dojo-cache-v4` with `cache: 'no-cache'` on Network-First requests.
- **Verification:** Dual-viewport Browser Agent gates (`1440×900` & `390×844`) passed 100% — `0` console errors, `0` failed network requests, zero horizontal overflow (`390px`), multi-turn 2-giliran, saved phrases, Reply Chips, live Romaji→Kana preview, and AI Debrief all verified.


## Phase 25 Checkpoint — Lab Percakapan Hybrid 3-Layer, Click-to-Inspect & SVG Illustrations
- **Completed:** `T25.1`–`T25.5` (ALL `[x]`).
- **Files Touched:**
  - `data/kaiwa/manifest.json` + 5 lazy-loaded packs (`pamit_salam.json`, `kantor_horenso.json`, `chat_email.json`, `makan_nongkrong.json`, `maaf_empati.json` — 80 curated Call-and-Response situations, ~22 KB/pack, all validated via `python -m json.tool`).
  - `src/core/kaiwaIllustrations.js`: 10 bespoke Neo-Washi inline SVG scene illustrations (~10 KB total, 100% offline).
  - `src/core/dataLoader.js` & `src/core/store.js`: Added lazy pack loader (`loadKaiwaManifest`, `loadKaiwaPack`) and `customKaiwaCards` persistence (`addCustomKaiwaCard`, `removeCustomKaiwaCard` + Smart Merge).
  - `src/modules/kaiwa-dojo/index.js` & `src/styles/layout.css`: Redesigned *Cara Membalas*, *Spektrum*, and *Slang & Kontraksi* into Click-to-Inspect Master–Detail (Desktop sticky pane / Mobile slide-up Bottom-Sheet); added Layer 2 Tatoeba Live Search and Layer 3 BYOK Gemini Custom Card Generator (`0 KB` repo bloat); bumped `sw.js` to `nihongo-dojo-cache-v5`.
- **Verification (`T25.5`):** Desktop (`1440×900`) & Mobile (`390×844`) passed 100% — `0` console errors, `0` failed network requests, `0` mobile overflow (`390px`), lazy pack load (`chat_email.json` HTTP 200), SVG banners, and mobile bottom-sheet open/close verified.

## Phase 26 — Retention Loop, Weakness Clinic, Numbers/Date Drill & Linguistics Active Recall (2026-12-20)
- **T26.1 (Flashcard Frasa Tersimpan):** Added active-recall flashcard review inside `kaiwa-dojo` `Frasa` drawer (+6 XP per remembered phrase, audio playback, re-queue on "Ulangi Lagi").
- **T26.2 (Bank Kesalahan / Klinik Kesalahan):** Added `mistakeBank` (max 30, deduplicated, auto-resolve on correct replay) in `src/core/store.js`, integrated mistake capture & Klinik Kesalahan replay in `src/modules/quiz-arena/index.js`, and added quick-launch Klinik Kelemahan banner on `dashboard`.
- **T26.3 (Studio Tulis ↔ SRS & Leech):** Added `Kanji SRS Saya` and `Sering Salah / Leech` filters in `src/modules/kanji-writing/index.js`.
- **T26.4 (Angka Besar/Tanggal/Harga & Uji Kilat Lab Linguistik):** Added 4th sub-tab `Angka, ¥ & Tanggal` (4-digit 万/億 Yen converter + irregular dates 1–24) and `Uji Kilat 5 Soal` active-recall quiz in `src/modules/curriculum/linguisticsLabTab.js`.
- **T26.5 (Ctrl+K & Backup Reminder):** Indexed Lab Linguistik & Saved Phrases in `src/main.js` Quick Search; added `lastBackupAt` tracking in `store.js`/`settings` + gentle 7-day backup reminder on `dashboard`.
- **T26.6 [GATE]:** Bumped `sw.js` to `nihongo-dojo-cache-v6`. Verified all 6 checks on `http://127.0.0.1:8088/` at `1280×800` — **0 console errors, 0 local 404s across 50 requests**.
