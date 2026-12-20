# Autonomous Task Queue — Nihongo Dojo

> **Instructions for Agent:** Execute tasks sequentially from top to bottom. Do NOT skip verification gates. Update `[ ]` to `[x]` ONLY after confirming zero errors.

## Phase 1: Foundation, Design System & Core Engine
- [x] **T1.1** Create `src/styles/tokens.css`, `src/styles/layout.css`, and `src/styles/components.css` implementing the clean desktop-first light-mode design system (teal/slate/mint/amber palette, dark mode variables, `<ruby>` furigana states, keycap badges, split-pane layout).
- [x] **T1.2** Create `src/config/modules.json` registering all 6 modular features (`dashboard`, `kanji-dojo`, `quiz-arena`, `biz-sim`, `curriculum`, `settings`).
- [x] **T1.3** Build core engine in `src/core/`: `eventBus.js`, `store.js` (localStorage + schema validation + Export/Import), `srs.js` (SM-2 algorithm), `gamification.js` (XP, levels, streaks, 90-day heatmap, daily quests), `shortcuts.js` (global + module-scoped), `furigana.js`, and `dataLoader.js`.
- [x] **T1.4** Build `index.html`, `src/core/router.js`, and `src/main.js` with collapsible left sidebar, top bar (Track Switcher, Furigana toggle, `Ctrl+K` Quick Search modal, XP/Streak badges), and dynamic module mounting.
- [x] **T1.5 [GATE]** Start local server (`python3 -m http.server 8080`) and verify shell renders cleanly at `1440x900` with 0 console errors.

## Phase 2: Verified Datasets & Curriculum Content
- [x] **T2.1** Run `python3 scripts/fetch_kanji_dataset.py` to generate `data/kanji_joyo.json` (fallback to generating a rich, verified 80+ entry `data/kanji_seed.json` covering SD G1–G6, SMP/SMA, JLPT N5–N1, and Business core if offline). Validate JSON syntax.
- [x] **T2.2** Create `data/grammar_roadmap.json` with at least 25 well-structured grammar points spanning JLPT N5 → N1 mapped to *Minna no Nihongo*, *Genki*, *Nihongo Sō-Matome*, and *Shin Kanzen Master*, each with `<ruby>` examples, nuance notes, and a mini-quiz.
- [x] **T2.3** Create `data/biz_scenarios.json` with at least 18 diverse Japanese workplace/business scenarios across *Hōrensō*, Meetings, Apologies, and Client/Boss Keigo, each with 3–4 graded choices (`too_casual`, `acceptable`, `optimal`, `over_polite/unnatural`) and detailed Indonesian feedback.

## Phase 3: Core Learning Modules (Dashboard + Kanji Dojo)
- [x] **T3.1** Build `src/modules/dashboard/index.js`: Welcome status banner, Daily XP ring/bar, Streak + 90-day Activity Heatmap, 3 interactive Daily Quests, Track Mastery Breakdown (SD 1–6 / SMP-SMA or JLPT N5–N1), and Quick Action cards.
- [x] **T3.2** Build `src/modules/kanji-dojo/index.js` — Explorer View: Desktop split-pane with multi-filter bar (Search, School Grade SD 1–6 / SMP-SMA, JLPT N5–N1, Business tag, Mastery status) on the left and Deep Kanji Inspector on the right (stroke count, On/Kun readings, Indonesian meanings, `<ruby>` example words/sentences, "Add to SRS" toggle).
- [x] **T3.3** Extend `src/modules/kanji-dojo/index.js` — SRS Flashcard Session: Dedicated focus mode with SM-2 due queue, 3D card flip (`Space`), rating buttons (`1` Again, `2` Hard, `3` Good, `4` Easy), next-interval preview, session summary + XP award.
- [x] **T3.4 [GATE]** Run `/verify-ui`: test filtering by SD Grade & JLPT, furigana `F` toggle, completing 3 SRS cards, and confirming XP & heatmap update after page reload.

## Phase 4: Gamified Quiz Arena & Certification Mock Exam
- [x] **T4.1** Build `src/modules/quiz-arena/index.js` — Arcade Mode: Configurable drill (Kanji Reading, Kanji Meaning, Grammar Cloze) filtered by Track/Level, with 3 Hearts (HP), Combo Multiplier (`x2`–`x5`), keyboard answer selection (`1`–`4`), animated XP gains, and mistake review at session end.
- [x] **T4.2** Extend `src/modules/quiz-arena/index.js` — JLPT Certification Mock Mode: Timed mock exam (N5–N1) mixing Kanji, Vocab, and Grammar questions with countdown timer, question navigator sidebar, section score breakdown, pass/fail certification verdict, and weak-area recommendations.
- [x] **T4.3 [GATE]** Run `/verify-ui` on both Arcade and Mock Exam modes; verify timer cleanup on `unmount()`.

## Phase 5: Business Keigo Simulator & Textbook Curriculum
- [x] **T5.1** Build `src/modules/biz-sim/index.js` — Offline Random Scenario Mode: Category filter + "Acak Skenario" button, split-pane layout (Situation Brief & Register Target on left; Dialogue Stage, choices, politeness meter, and Keigo explanation on right).
- [x] **T5.2** Extend `src/modules/biz-sim/index.js` — Optional BYOK Gemini AI Roleplay Mode: Uses user's saved Gemini API key from `localStorage` (calls `generativelanguage.googleapis.com` REST API directly from browser) for free-text business chat with `<ruby>` furigana and real-time Keigo correction. Displays clear setup prompt if key is empty.
- [x] **T5.3** Build `src/modules/curriculum/index.js`: Visual Roadmap tabs (*Minna no Nihongo*, *Genki*, *Sō-Matome*, *Shin Kanzen Master* / JLPT N5–N1), expandable grammar cards, nuance comparison callouts, interactive mini-quiz, and "Mark Mastered" progress tracking.

## Phase 6: Settings, Modularity Proof, Polish & GitHub Pages Readiness
- [x] **T6.1** Build `src/modules/settings/index.js`: Live Module Manager toggles (enable/disable non-core modules with instant sidebar update), Theme & Furigana defaults, Daily XP goal slider, BYOK API Key input + Test button, Export/Import JSON progress, and Reset Data modal.
- [x] **T6.2** Implement Global Quick Search (`Ctrl+K`) modal searching across Kanji, Grammar points, and Business scenarios with instant jump-to-item navigation.
- [x] **T6.3** Polish responsive edge cases, verify all relative paths for GitHub Pages subpath deployment (`./data/...`, `./src/...`), add `.nojekyll` file in root, and update `README.md` with exact GitHub Pages deploy steps.
- [x] **T6.4 [FINAL GATE]** Run full `/verify-ui` audit across all 6 modules, verify zero console/network errors, verify module disable/enable lifecycle, verify JSON Export/Import roundtrip, and write final summary to `context/FINAL_WALKTHROUGH.md`.

## Phase 7: Language Switcher, Real-World Kanji Fonts & Stroke Order Foundation
- [x] **T7.1** Meaning Language Preference (`id` | `en` | `both`) in `store.js`, Settings, and Kanji Dojo + `data/kanji_meanings_id.json` (250+ verified N5/N4/Business/top N3 Indonesian meanings) merged seamlessly in `dataLoader.js`.
- [x] **T7.2** Real-World Kanji Font Switcher (`src/core/fontManager.js` lazy-loading 6 Google Fonts: Noto Sans JP, Shippori Mincho, Klee One, Zen Kurenaido, Yuji Syuku, Zen Maru Gothic) in Settings, Kanji Dojo & Flashcards + optional "Mode Font Acak" in Flashcards & Quiz Arena.
- [x] **T7.3** KanjiVG Stroke Order & Direction Engine (`src/core/kanjiStrokeService.js` + offline fallback `data/kanjivg_fallback.json` with 20+ real KanjiVG paths) + interactive Stroke Order & Direction Viewer inside `kanji-dojo` Inspector (Play/Pause, Step Prev/Next, numbers & arrows).
- [x] **T7.4 [GATE]** Verify at `1440x900`: test ID/EN/Both toggle, switch across >=3 fonts confirming CSS updates, and play stroke animation in Kanji Dojo with 0 console errors.

## Phase 8: New Modular Feature — Kanji Writing Studio & QWERTY Japanese Typing (`kanji-writing`)
- [x] **T8.1** Register new plug-and-play module `src/modules/kanji-writing/index.js` in `src/config/modules.json` conforming strictly to `ModuleInterface`.
- [x] **T8.2** Touchscreen & Stylus Handwriting Practice: High-DPI HTML5 Canvas (`PointerEvent`, `touch-action: none`, `devicePixelRatio`) + client-side KanjiVG Stroke Validation Engine (order, start/end anchor, direction vector, resampled point distance) + 3 modes (Jiplak/Trace, Panduan/Guided, Ingatan/Blind Recall).
- [x] **T8.3** QWERTY-to-Japanese Typing Trainer (`src/core/romajiIme.js` live Romaji→Hiragana/Katakana engine) + Tab 2 in `kanji-writing` ("Latihan Ketik") with live WPM/CPM, accuracy %, and `<ruby>` feedback.
- [x] **T8.4 [GATE]** Verify `kanji-writing` in Browser Agent: crisp DPR canvas, pointer stroke validation, Romaji `konnichiha`/`kakunin` conversion, and clean module toggle in Settings.

## Phase 9: Writing & Typing Game Modes
- [x] **T9.1** Game 1 — Shodō Rush (timed stroke accuracy & speed challenge with Combo `x2`–`x5`, Time Bonus, Vermilion Hanko Rank `S/A/B/C`, XP & High Score persistence).
- [x] **T9.2** Game 2 — Kanji Defense (QWERTY typing arcade with `requestAnimationFrame` cleanly cancelled in `unmount()`, Random Font Chaos modifier, 3 Lives, Waves, Boss compounds, XP/Quest & High Score persistence).
- [x] **T9.3 [GATE]** Verify both games in Browser Agent: timers & `requestAnimationFrame` cleanup on `unmount()`, high score persistence, 0 console errors.

## Phase 10: Expanded Realistic JLPT Mock Exam & Deep Textbook Curriculum
- [x] **T10.1** Multi-Length Realistic JLPT Mock Exam in `quiz-arena` (15Q/10m, 35Q/25m, 60Q/50m) with Moji-Goi, Bunpō (incl. `★` star-order), and Dokkai (`data/jlpt_reading_passages.json`), sectional pass criteria warnings, and Mistake Review.
- [x] **T10.2** Deep Textbook-Aligned Curriculum Overhaul (`data/grammar_roadmap.json` & `src/modules/curriculum/index.js`) with Connection Formulas, Deep Context Explanations, Confusable Comparison Tables, Common Mistake Warnings, 3–4 `<ruby>` examples, and 3-question Mini-Drills per unit.
- [x] **T10.3 [GATE]** Verify Full 60-question Mock Exam, section switching, Dokkai passage rendering, and deepened Curriculum cards with formulas, comparison tables, and 3-question drills.

## Phase 11: New Modular Feature — "Real Nihongo" (Casual, Spoken & Slang) + Final Audit
- [x] **T11.1** Register new plug-and-play module `src/modules/real-nihongo/index.js` in `src/config/modules.json` + create `data/real_japanese.json` (20+ Textbook vs Real-Life contractions, Slang/Medsos with Social Safety Tags, Conversation Fillers & Tone).
- [x] **T11.2** Interactive "Switch Register" Lab (side-by-side Textbook ↔ Real-Life live toggle), filterable Slang Dictionary with Safety Badges, and Natural Conversation Drill.
- [x] **T11.3** Global Search (`Ctrl+K`) indexing `real-nihongo` + "Latih Tulis" shortcut button inside Kanji Dojo Inspector jumping directly to `kanji-writing` for that Kanji.
- [x] **T11.4 [FINAL GATE]** Full `/verify-ui` audit across ALL 8 modules at `1440x900` and `1280x720`, 0 console errors, 0 404s, Settings toggle proof for `kanji-writing` & `real-nihongo`, Export/Import JSON roundtrip preserving new preferences/high scores, and final report in `context/WAVE2_WALKTHROUGH.md`.

## Phase 12: Guided Roadmap, Non-Locking Assessment & Monthly Goal Planner
- [x] **T12.1** Build Guided Learning Path Engine (`src/core/roadmapEngine.js`) evaluating 5-step study cycle (Kanji → Writing/Typing → Grammar → Conversation → Level Assessment) with strictly non-locking advisory badges (`Direkomendasikan`, `Selesai`, `Opsional / Bisa Lompat`) + Monthly Goal pace calculator & 3 presets.
- [x] **T12.2** Build Diagnostic Level Assessment Test (`src/core/assessmentModal.js`) accessible from `dashboard` and `curriculum` (~12 targeted questions across Kanji, Grammar, Register; 5-min timer; skill breakdown; updates recommended tier at >=75% without locking anything).
- [x] **T12.3** Integrate Monthly Goal & Milestone Planner + Guided Roadmap widget into `dashboard` (and Guided Stepper + Assessment launcher into `curriculum`) with editable multi-month targets, live daily pace math, and 3 starter presets.
- [x] **T12.4 [GATE]** Verify at `1440x900`: configure 2-month plan, verify daily pace math updates dynamically, complete Level Assessment test, verify recommended step updates without locking other levels, 0 console errors.

## Phase 13: Unify Conversation Lab (`kaiwa-dojo`: Formal Keigo ↔ Non-Formal/Slang)
- [x] **T13.1** Consolidate `biz-sim` + `real-nihongo` into `src/modules/kaiwa-dojo/index.js`, update `src/config/modules.json` (7 modules total), remove obsolete `biz-sim` and `real-nihongo` folders, and update `Ctrl+K` quick search + `store.js` migration so zero dead links/404s remain.
- [x] **T13.2** Create `data/register_spectrum.json` (25+ practical 3-level intent sets: Santai/Slang ↔ Teineigo ↔ Keigo Bisnis) and build 4-tab `kaiwa-dojo` (Spektrum 3-Level, Simulasi Skenario Campuran Formal/Santai, Kamus Slang & Kontraksi, Persona-Aware BYOK AI Roleplay).
- [x] **T13.3 [GATE]** Verify `kaiwa-dojo` in Browser Agent: confirm `biz-sim` & `real-nihongo` removed from sidebar, test 3-column Register Spectrum, run mixed-register scenario quiz, 0 console/404 errors.

## Phase 14: Upgrade `kanji-writing` to Full-Sentence Typing & Pure Practice Studio
- [x] **T14.1** Create `data/typing_sentences.json` (45+ realistic full Japanese sentences across N5–N1, Business & Casual) and rebuild Typing Tab in `kanji-writing` into a Full-Sentence Typing Studio (Mode 1: Kana-Flow built-in Romaji IME ribbon; Mode 2: Native OS IME composition events; live WPM/CPM, Accuracy %, filters, direct Kanji jump).
- [x] **T14.2** Remove game tabs (`Shodō Rush` & `Kanji Defense`) from `kanji-writing` so it is a distraction-free 2-tab Practice Studio with a clean CTA card linking to `quiz-arena`.

## Phase 15: Unified `quiz-arena` ("Arena & Games") with Rich Canvas 2D Visual Games + Final Audit
- [x] **T15.1** Restructure `quiz-arena` into 4-tab "Arena & Games" Hub (`Kuis Arcade`, `Ujian JLPT 15/35/60`, `Shodō Rush`, `Kanji Defense`) + update `src/config/modules.json` title/subtitle.
- [x] **T15.2** Visual Overhaul — Game 1: Shodō Rush on Canvas 2D (textured Washi scroll with wood rollers, velocity-sensitive ink brush, splatter particles, Hanko `極/良/可` burst, combo aura, urgency vignette, optional Web Audio API SFX).
- [x] **T15.3** Visual Overhaul — Game 2: Kanji Defense on Canvas 2D (60fps `requestAnimationFrame` night dojo courtyard with Torii/barrier, HP lantern orbs, drifting sakura petals, swinging Chōchin lanterns & Boss Makimono scrolls, lock-on reticle, katana slash arc, particle explosions, screen shake, Pause `Esc`, Web Audio SFX, strictly cleaned up in `unmount()`).
- [x] **T15.4 [FINAL GATE]** Full `/verify-ui` audit across ALL 7 consolidated modules at `1440x900` and `1280x720`, 0 console errors, 0 404s, verify Canvas 2D games cleanup on `unmount()`, full-sentence typing, Monthly Planner + Roadmap + Assessment + `kaiwa-dojo` persistence & Export/Import roundtrip, and write `context/WAVE3_WALKTHROUGH.md`.

## Phase 16: Critical Game Fixes (Kanji Defense & Shodō Rush) + Kanji Impostor
- [x] **T16.1** Root-Cause Fix — Kanji Defense Typing Mechanism (`normalizeReading`, `extractKanjiReadings`, Hepburn+Kunrei Romaji variants, pause global single-key shortcuts while playing, visible auto-focused `<input enterkeyhint="send">`, real-time prefix highlight + instant auto-match destroy, Hint Mode below 50%).
- [x] **T16.2** Shodō Rush — Add Blind / Tanpa Hint Mode (hide ghost kanji overlay, stroke numbers & directional arrows; fair blind tolerance; 1.5× XP & Vermilion Hanko `無双`/`極`).
- [x] **T16.3** New Mini-Game in `quiz-arena` — **Kanji Impostor** (`data/kanji_lookalikes.json` with 45+ verified lookalike sets, 5th tab in `quiz-arena`, `3×3 → 4×4 → 5×5` grid, Random Font option, side-by-side comparison feedback, Combo & High Score).
- [x] **T16.4 [GATE]** Functional Game Test in Browser Agent at `1440×900`: programmatically type active enemy reading in Kanji Defense & assert destruction + score > 0 + input clear; verify Shodō Rush Blind Mode hides ghost strokes; play 2 rounds of Kanji Impostor with 0 console errors.

## Phase 17: Practical Curriculum Overhaul (Particles, Conjugations, Onomatopoeia & Core Words)
- [x] **T17.1** Create `data/particles_guide.json` (13 particles + 5 contrast cards + 15 Cloze drills) and **Partikel** tab in `curriculum`.
- [x] **T17.2** Build `src/core/conjugator.js` + `data/conjugation_guide.json` (10 patterns + 12 Jidōshi/Tadōshi pairs + 20 drill verbs) and **Konjugasi & Pola** tab with live Conjugator Sandbox & Speed Drill.
- [x] **T17.3** Create `data/onomatopoeia.json` (35+ Giongo/Gitaigo) and `data/core_expressions.json` (40+ frequent connectors/adverbs) + **Onomatope** & **Kata Wajib** tabs in `curriculum` with contextual quizzes.
- [x] **T17.4 [GATE]** Validate all 4 JSON files via `python -m json.tool`, verify all new Curriculum tabs render cleanly & drills award XP with 0 console errors.

## Phase 18: Graded Micro-Reader with Tap-to-Mine SRS
- [x] **T18.1** Create `data/micro_readers.json` (10 original passages across N5–N2 & Workplace memos), add **Bacaan (Mining)** tab in `curriculum` with clickable Word Inspector + 1-click `+ Simpan ke SRS` (`store.addToSrs`) + comprehension checks, and index new Curriculum entries in `Ctrl+K` Quick Search.

## Phase 19: Full Mobile Browser Compatibility & Dual-Viewport Verification
- [x] **T19.1** Responsive Mobile-First Adaptation (`index.html` viewport-fit=cover + Mobile Bottom Nav + `Lainnya` drawer, `100dvh`, stacked split-panes & horizontal-scroll tabs under `@media (max-width: 768px)`, `44px` tap targets, hide `.kbd` on coarse pointers, `ResizeObserver` on all canvases, zero horizontal overflow).
- [x] **T19.2 [FINAL GATE]** Dual-Viewport Audit (`1440×900` desktop & `390×844` / `360×800` mobile) across all 7 modules + `WAVE4_WALKTHROUGH.md` (0 console errors, 0 404s, `scrollWidth <= innerWidth` everywhere).

## Phase 20: Anti-Friction UX & Retention Polish
- [x] **T20.1** Build **"Sesi Cepat 5 Menit"** Smart Guided Launcher (`src/core/quickSessionModal.js`) on Dashboard chaining 5 Due/New SRS Kanji + 3 Quick Drills + 1 Kaiwa Scenario with 3-step stepper and +50 XP completion bonus.
- [x] **T20.2** Add **SRS Ergonomics** (`dailyNewCardCap` configurable 5–50, `vacationMode` Streak Freeze in Settings, Leech detector `lapses >= 3` with filter chip & 1-click write shortcut, and auto-saved Personal Mnemonics per kanji in `kanji-dojo`).
- [x] **T20.3** Implement **Low-Friction PC ↔ Phone Sync** in `store.js` & `settings`: Smart Merge import option (default) + Copy-Paste compressed Sync Code (`encodeSyncCode`/`decodeSyncCode` using `CompressionStream('gzip')` with `NDR1:` fallback).

## Phase 21: Deep Debugging, Performance, Security & GitHub Pages Subpath Hardening
- [x] **T21.1** Create `.gitignore` and audit all HTML/CSS/JS/manifest paths for 100% relative subpath compatibility (`./...`, zero `/data/` or `/src/`).
- [x] **T21.2** Verify lazy-loading & caching in `dataLoader.js`, fix `kanji-writing` `unmount()` `ResizeObserver` cleanup, audit all 7 modules for zero listener/timer/RAF leaks, and add graceful `ja-JP` Web Speech buttons on Kanji, Kaiwa & Core Expressions.
- [x] **T21.3** Create `src/core/sanitize.js` (`sanitizeRubyHtml`) wired into `renderSafeRuby` + global error resilience and corrupt `localStorage` auto-recovery guard in `store.js` & `main.js`.

## Phase 22: Real Installable PWA + Final Visual Polish & Subpath Gate
- [x] **T22.1** Generate minimalist brand icons (`assets/favicon.svg`, `assets/icon-192.png`, `assets/icon-512.png`), finalize relative `manifest.json`, create `./sw.js` (Network-First for HTML/data, Cache-First for static assets), and register safely in `main.js` with update toast.
- [x] **T22.2** Visual Light/Dark consistency sweep + dismissible **30-second Onboarding Welcome Banner** on Dashboard.
- [x] **T22.3 [FINAL PRODUCTION GATE]** Simulated GitHub Pages subpath test (`http://127.0.0.1:8086/nihongo-dojo-workspace/`) at `1440×900`, `1280×720`, and `390×844`: 0 console errors, 0 404s, SW/manifest/icons HTTP 200, zero mobile overflow, write `context/RELEASE_CHECKLIST.md`, and update `README.md`.


## Phase 23: Lab Percakapan — Paket A (Quick Wins & Mobile Ergonomics)
- [x] **T23.1 (Fix `betterRuby`, Audio Coverage & Contraction Side-by-Side):** Render `better_phrasing_ruby` in AI Roleplay feedback, add `ja-JP` audio buttons to Slang/Contractions/Fillers/AI replies, and display Textbook vs Real-Life sentences side-by-side in Contractions.
- [x] **T23.2 (Hide-Translation Toggle & Blind Register Mode):** Wire `showTranslation` toggle (default hidden with 1-click peek) and Blind Register mode (hides `Target Register` spoiler until answered) in `Simulasi Acak`.
- [x] **T23.3 (Spektrum Active Recall & Mobile Bottom-Sheet Ergonomics):** Add category filter + Active Recall blur/reveal mode in `Spektrum 3-Level`, compact 3-tab mobile card switcher (`<= 768px`), and slide-up Mobile Scenario Picker drawer (`<= 1080px`) so dialogue appears immediately at the top.
- [x] **T23.4 [GATE — Paket A Verification]:** Browser audit on desktop (`1440×900`) and mobile (`390×844`) verifying 0 console errors, 0 404s, zero horizontal overflow, and all Paket A controls.

## Phase 24: Lab Percakapan — Paket B (High-Impact Pedagogical & AI Upgrades)
- [x] **T24.1 (Visual Uchi-Soto Diagram & Multi-Turn 2–3 Giliran Scenarios):** Add `uchi_soto` metadata and multi-turn `follow_up` conversation branches to `data/biz_scenarios.json` + render visual Uchi-Soto relationship card & turn stepper in `Simulasi Acak`.
- [x] **T24.2 (AI Roleplay Upgrade — Reply Chips, Romaji Helper, Phrase Mining & Session Debrief):** Add contextual Reply Hint Chips, live Romaji→Kana helper (`romajiIme.js`), 1-click `+ Simpan Frasa` persisted in `store.js`, and Post-Session Debrief modal/panel.
- [x] **T24.3 [GATE — Paket B Final Verification & SW Bump]:** Validate JSON, bump `sw.js` cache version, run dual-viewport Browser Agent verification (`1440×900` & `390×844`), and update `context/PROGRESS_LOG.md`.


## Phase 25: Lab Percakapan — Hybrid 3-Layer, Click-to-Inspect & Scene Illustrations
- [x] **T25.1 (Lazy-Loaded Call-and-Response Packs — `data/kaiwa/`):** Create `manifest.json` + 5 lightweight lazy-loaded category packs (80 curated real-life situations: *Pamit & Pulang*, *Kantor & Hōrensō*, *Chat & Email*, *Makan & Nongkrong*, *Maaf, Pujian & Empati*) with incoming speaker line + 3–4 register-tagged reply variations; wire lazy loader in `dataLoader.js`.
- [x] **T25.2 (Neo-Washi SVG Scene Illustrations):** Create `src/core/kaiwaIllustrations.js` with 10 crisp, theme-adaptive inline SVG scene illustrations (~12 KB total, 100% offline).
- [x] **T25.3 (Click-to-Inspect Master–Detail UI Redesign):** Convert *Cara Membalas*, *Spektrum 3-Level*, and *Slang & Kontraksi* to compact scannable lists where clicking an item opens the sticky Desktop Detail Inspector or Mobile Slide-Up Bottom-Sheet with SVG scene illustration, audio, Active Recall blur, and `+ Simpan Frasa`.
- [x] **T25.4 (Layer 2 Live Tatoeba Lookup + Layer 3 On-Demand AI Reply Generator):** Add zero-bloat Tatoeba live example lookup (with graceful offline fallback) and BYOK Gemini custom situation generator with `+ Simpan ke Katalog Pribadi` persisted in `store.js`.
- [x] **T25.5 [GATE — Phase 25 Verification & SW Bump]:** Validate all `data/kaiwa/*.json`, bump `sw.js` to `v5`, verify Desktop (`1440×900`) & Mobile (`390×844`) with 0 console errors, 0 404s, and 0 horizontal overflow, then log in `context/PROGRESS_LOG.md`.

## Phase 26: Retention Loop, Weakness Clinic, Numbers/Date Drill & Linguistics Active Recall
- [x] **T26.1 (Flashcard Frasa Tersimpan):** Add interactive Active-Recall Flashcard review mode inside the `Frasa` drawer of `kaiwa-dojo` (Indonesian prompt → flip to reveal Japanese `<ruby>`, audio, Ingat/Ulang grading, XP award).
- [x] **T26.2 (Bank Kesalahan / Weakness Clinic):** Persist recent quiz mistakes in `store.js` (`mistakeBank`, max 30, deduplicated, auto-removed when answered correctly) and add a **"Klinik Kesalahan"** replay mode in `quiz-arena` + quick-launch callout on `dashboard`.
- [x] **T26.3 (Studio Tulis ↔ SRS & Leech Filter):** Add `"Kanji SRS Saya"` and `"Sering Salah (Leech)"` filter options inside `kanji-writing` so handwriting practice reinforces active SRS cards.
- [x] **T26.4 (Angka Besar/Tanggal/Harga & Uji Kilat Lab Linguistik):** Add 4th sub-tab **Angka, Harga & Tanggal (数字・日付)** (4-digit 万/億 converter + irregular dates 1–20 + quick drill) and **Uji Kilat 5 Soal** across Synonyms, Pitch Accent, and Counters in `src/modules/curriculum/linguisticsLabTab.js`.
- [x] **T26.5 (Global Search `Ctrl+K` Expansion & Backup Reminder):** Index Saved Phrases & Lab Linguistik items in `Ctrl+K` (`src/main.js`); track `lastBackupAt` in `store.js`/`settings` and show a gentle backup reminder on `dashboard` for active users who haven't backed up in 7+ days.
- [x] **T26.6 [GATE — Phase 26 Verification]:** Verify all Phase 26 features on local HTTP server via Browser Agent (0 console errors, 0 local 404s), check off `TASK_QUEUE.md`, and log results in `context/PROGRESS_LOG.md`.
