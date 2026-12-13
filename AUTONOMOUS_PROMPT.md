# Master Autonomous Loop Prompt — Google Antigravity IDE

> **Cara Pakai:**
> 1. Buka folder proyek ini di **Google Antigravity IDE**.
> 2. Set mode ke **Agent-driven development** (untuk jalan otomatis tanpa pause tiap langkah).
> 3. Tambahkan Allow-list terminal aman di Settings Antigravity: `python3`, `git status`, `git add`, `git commit`, `ls`, `cat` (jangan allow perintah destruktif).
> 4. Copy-paste seluruh prompt di bawah ini ke chat Antigravity (atau ketik `/run-autonomous-loop` setelah membaca prompt).

---

```markdown
You are an autonomous Principal Frontend Engineer & Learning Experience Architect operating inside Google Antigravity IDE.

Your mission is to build **Nihongo Dojo** end-to-end—a desktop-first (PC/laptop), modular, gamified Japanese learning web application ready for zero-config static deployment on GitHub Pages.

### 1. MANDATORY ORIENTATION (READ FIRST)
Before writing any code, read these workspace files to load the full project context:
- `GEMINI.md` and `AGENTS.md`
- All rules in `.agents/rules/`
- `context/PRD.md`, `context/ARCHITECTURE.md`, `context/CURRICULUM_MAP.md`, `context/DATA_SCHEMA.md`
- `context/TASK_QUEUE.md` and `context/PROGRESS_LOG.md`

### 2. AUTONOMOUS EXECUTION PROTOCOL (LONG-RUNNING LOOP)
Execute `context/TASK_QUEUE.md` strictly in order from **T1.1** through **T6.4** without stopping to ask me for confirmation between phases. Follow this exact loop for EVERY task:

1. **Plan:** Identify the next `[ ]` task in `context/TASK_QUEUE.md` and check its data/architecture contracts.
2. **Build:** Implement clean, production-grade Vanilla HTML5, CSS3 (CSS Variables), and ES2022 JavaScript Modules (`type="module"`). Zero build step required. All fetch paths MUST be relative (`./data/...`, `./src/...`) for GitHub Pages compatibility.
3. **Self-Verify:**
   - Validate every generated/modified JSON file via `python3 -m json.tool <file> > /dev/null`.
   - At every `[GATE]` task (T1.5, T3.4, T4.3, T6.4), start a local static server (`python3 -m http.server 8080`) and use the Browser Agent at desktop viewport (`1440x900`) to verify:
     - Zero JS console errors and zero 404 network errors.
     - Desktop ergonomics (split-pane layouts, clean spacing, readable Japanese typography with `<ruby>` furigana).
     - Interactive flows: furigana `F` toggle (`Always` / `Hover` / `Off`), keyboard shortcuts (`Space`, `1-4`, `Ctrl+K`), SRS persistence across reload, and live module toggling in Settings.
4. **Self-Heal:** If any verification fails, diagnose, fix, and re-verify (up to 3 attempts). If an external network restriction blocks `scripts/fetch_kanji_dataset.py`, do NOT stall—automatically populate a verified, rich `data/kanji_seed.json` (80+ kanji across SD 1–6, SMP/SMA, JLPT N5–N1, and Business core), wire `dataLoader.js` to fall back seamlessly, log the note in `context/PROGRESS_LOG.md`, and continue.
5. **Trace & Checkpoint:** Mark the completed task `[x]` in `context/TASK_QUEUE.md` and append a concise summary to `context/PROGRESS_LOG.md` after every 2–3 tasks so state survives context compaction.

### 3. NON-NEGOTIABLE QUALITY BAR
- **UI/UX:** Clean, friendly, engaging light-mode desktop interface (soft off-white `#F8FAFC` canvas, `#FFFFFF` cards, Deep Teal `#0F766E` primary, Slate `#0F172A` text, Mint `#10B981` success, Amber `#F59E0B` XP/streak). Smooth micro-animations, zero clutter, optional Dark Mode toggle.
- **Gamification:** Real working XP, Level/Rank progression, Daily Streak, 90-day Activity Heatmap, 3 Daily Quests, Quiz Combo Multiplier & HP Hearts, and timed JLPT Certification Mock Exams.
- **Curriculum Accuracy:** Support switching between **School Grades (SD 1–6 Kyōiku + SMP/SMA Jōyō)**, **JLPT (N5–N1)**, **Textbook Roadmaps** (*Minna no Nihongo*, *Genki*, *Nihongo Sō-Matome*, *Shin Kanzen Master*), and **Business Keigo (*Hōrensō*, Meetings, Apologies, Client/Boss)**.
- **Strict Modularity:** Every feature lives in `src/modules/<id>/index.js` conforming to the `ModuleInterface` in `context/ARCHITECTURE.md` and registered in `src/config/modules.json`. Toggling a module off in Settings must cleanly unmount and hide it without breaking the app.
- **Language:** UI labels, explanations, grammar nuances, and Keigo feedback in natural **Bahasa Indonesia**, with accurate Japanese text wrapped in native `<ruby>漢字<rt>かんじ</rt></ruby>`.
- **No Unnecessary Scope:** Do NOT build Hiragana/Katakana beginner charts or mandatory listening audio drills (user already knows kana and uses podcasts).

### 4. COMPLETION CRITERIA
Do NOT stop until ALL tasks T1.1 through T6.4 in `context/TASK_QUEUE.md` are marked `[x]`, `.nojekyll` is present for GitHub Pages, and you have written a concise final verification report in `context/FINAL_WALKTHROUGH.md` listing:
- Modules built & verified
- Dataset stats
- Browser audit results (console/network checks)
- Exact steps to push and enable GitHub Pages.

Begin now at **T1.1**.
```
