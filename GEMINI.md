# Nihongo Dojo — Project Context & Agent Instructions

## Project Identity
**Nihongo Dojo** is a desktop-first (PC/laptop), modular, gamified Japanese learning web application hosted as a static site on **GitHub Pages** (zero backend required, vanilla HTML/CSS/ES Modules).

### Target User Profile & Scope
- **Already mastered:** Hiragana & Katakana (DO NOT build beginner kana tracing/chart modules).
- **Out of scope:** Listening audio drills (user uses external podcasts). Optional Web Speech API (`ja-JP`) button is allowed only as a subtle secondary icon, never a core dependency.
- **Core Learning Goals:**
  1. **Kanji Mastery with `<ruby>` Furigana Control** (Always / Hover-Tap / Hidden).
  2. **Multi-Track Curriculum Alignment:**
     - **Japanese School Track:** Kyōiku Kanji SD Grade 1–6 (1,026 kanji) + Jōyō SMP/SMA Upper Grade (1,110 kanji; total 2,136 Jōyō Kanji).
     - **Certification Track:** JLPT N5 → N1 structured progression + timed mock exams.
     - **Textbook Track:** Mapped to popular textbooks (*Minna no Nihongo I–II*, *Genki I–II*, *Nihongo Sō-Matome*, *Shin Kanzen Master*).
  3. **Business Japanese & Keigo Conversation Simulator:** Random interactive scenarios (*Hōrensō*, meetings, apologies, client/boss Keigo) — hybrid static branching JSON (offline-ready) + optional BYOK Gemini API mode (`localStorage` only, never hardcoded).
  4. **Gamified Retention Loop:** XP, Daily Streak, GitHub-style Activity Heatmap, Combo Quiz Arena, SM-2 Spaced Repetition System (SRS), Daily Quests.

## Workspace Navigation (Context Window Map)
Always consult these files before making architectural or content changes:
- `context/PRD.md` — Product requirements, UX goals, gamification mechanics.
- `context/ARCHITECTURE.md` — Zero-build ES Module architecture & Modular Plugin Contract.
- `context/CURRICULUM_MAP.md` — School grades (SD/SMP/SMA), JLPT N5–N1, and textbook alignment.
- `context/DATA_SCHEMA.md` — Exact JSON schemas for kanji, scenarios, grammar, and user state.
- `context/TASK_QUEUE.md` — Master autonomous execution checklist (Single Source of Truth).
- `context/PROGRESS_LOG.md` — Execution history, verification evidence, and known issues.
- `context/DECISIONS.md` — Architecture Decision Records (ADR).

## Non-Negotiable Guardrails
1. **Zero Hallucinated Datasets:** Never manually invent 2,136 kanji or large JLPT lists inside JS files. Use `scripts/fetch_kanji_dataset.py` to pull verified open-source JSON (`davidluzgouveia/kanji-data` / KANJIDIC2) or clearly label small seed datasets (`data/seed_*.json`) for smoke testing.
2. **GitHub Pages Static Compatibility:** All asset and data fetches MUST use relative paths (`./data/...`, `./src/...`). No server-side rendering, no Node backend required at runtime, no hardcoded API keys.
3. **Desktop-First Ergonomics:** Optimize for 1280×720 to 1920×1080+ viewports with full keyboard shortcuts (`Space`, `1-4`, `F`, `Enter`, `Esc`, `Ctrl+K`).
4. **Strict Modularity:** Every learning feature MUST live in `src/modules/<module-id>/` and register in `src/config/modules.json`. Disabling a module in Settings must cleanly hide it without breaking any other module.
5. **Verify Before Checking Off:** Never mark a task `[x]` in `context/TASK_QUEUE.md` without verifying it in a real local server / browser check with zero console errors.
