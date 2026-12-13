# Product Requirements Document (PRD) — Nihongo Dojo

## 1. Vision & Core Problem
Build an engaging, desktop-first Japanese learning web application hosted on GitHub Pages that solves two common problems:
1. Traditional certification/textbook study feels dry and disconnected from daily habit building.
2. Gamified apps often lack structured alignment with official Japanese school grades (SD–SMA), JLPT N5–N1 certification exams, and practical workplace/business Keigo.

## 2. Target User & Constraints
- **Device:** PC / Laptop browser (1280px–1920px+ screens), keyboard-friendly.
- **User Baseline:** Already fluent in reading Hiragana & Katakana. Already practices listening externally via podcasts.
- **Hosting:** Static files on GitHub Pages (HTML/CSS/JS/JSON). Works offline after initial load (optional lightweight Service Worker).
- **Modularity:** User can toggle modules on/off in Settings or add/remove feature folders without rewriting the core app.

## 3. Core Feature Modules (MVP → Full)
1. **Dashboard & Gamification Hub (`dashboard`)**
   - Active Learning Track selector: **Sekolah (SD 1–6, SMP/SMA)** | **Sertifikasi JLPT (N5–N1)** | **Bahasa Bisnis (Keigo)**.
   - Daily XP meter, Streak counter, Level & Rank badge (e.g., *Shoshinsha* → *Jōkyū* → *Meijin*).
   - 90-day GitHub-style Activity Heatmap.
   - 3 Daily Quests (e.g., "Review 15 Kanji", "Win 1 Quiz Combo", "Complete 1 Business Scenario").
   - Mastery progress bars per Grade / JLPT level.
2. **Kanji Dojo & SRS Flashcards (`kanji-dojo`)**
   - Split-pane desktop layout: Filterable Kanji Grid/Browser (left) + Deep Inspector (right: readings *On'yomi/Kun'yomi*, meanings, radicals/components, grade/JLPT badges, example words with `<ruby>` furigana, mnemonic notes).
   - Interactive **SM-2 Spaced Repetition Flashcard Session**: Keyboard-driven (`Space` flip, `1` Again, `2` Hard, `3` Good, `4` Easy, `F` toggle furigana).
   - Multi-mode Furigana toggle (`Always` / `Hover-Tap` / `Hidden`).
3. **Quiz Arena & JLPT Exam Simulator (`quiz-arena`)**
   - **Arcade Drill Mode:** Reading quiz, Meaning quiz, Context Cloze (fill-in-the-blank) with Combo Multiplier (`x2`, `x3`, `x5`), 3 Hearts (HP), and instant feedback.
   - **JLPT Certification Mock Mode:** Timed mini-exam structured by JLPT N5–N1 (Kanji Reading, Orthography, Context Vocabulary, Grammar) with pass/fail score threshold and weak-spot review.
4. **Business Japanese & Keigo Simulator (`biz-sim`)**
   - Random workplace scenario generator categorized by: *Hōrensō* (Report/Contact/Consult), Meetings & Scheduling, Apologies & Problem Escalation, Client/Boss Keigo (*Sonkeigo* vs *Kenjōgo* vs *Teineigo*).
   - **Mode 1 (Offline / Zero-Key):** Rich branching JSON scenarios with multiple response choices graded by politeness level, naturalness explanation, and alternative phrasing.
   - **Mode 2 (Dynamic AI Roleplay — BYOK):** Optional Gemini API integration using user's personal API key stored only in `localStorage`. Generates infinite random workplace situations, responds in character with `<ruby>` furigana, and critiques user's Keigo/grammar.
5. **Curriculum & Textbook Roadmap (`curriculum`)**
   - Structured learning path aligning:
     - *Minna no Nihongo I–II* & *Genki I–II* (N5–N4 foundation)
     - *Nihongo Sō-Matome* & *Shin Kanzen Master* (N3–N1 certification)
   - Interactive Grammar Point cards with pattern, Indonesian explanation, nuance comparison (e.g., similar grammar traps), example sentences with `<ruby>`, and quick 3-question mini-checks.
6. **Module Manager & Settings (`settings`)**
   - Live toggle switches to enable/disable any module.
   - Default Furigana mode, Light/Dark theme, Daily XP target.
   - BYOK Gemini API key configuration + connection test button.
   - Export/Import Progress JSON + Reset Progress with confirmation.
