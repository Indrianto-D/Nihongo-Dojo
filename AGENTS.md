# AGENTS.md — Autonomous Engineering Protocol

Read `GEMINI.md` and `.agents/rules/*.md` before executing any task.

## Operating Loop (Plan → Build → Verify → Trace)
1. **Orient:** Read `context/TASK_QUEUE.md` and `context/PROGRESS_LOG.md` to identify the next uncompleted `[ ]` task.
2. **Design Check:** Verify data contracts in `context/DATA_SCHEMA.md` and module rules in `context/ARCHITECTURE.md`.
3. **Implement:** Write clean, modular, zero-dependency ES2022 code (no build step required unless explicitly approved).
4. **Verify:** Start a local static server (`python3 -m http.server 8080`), inspect the running app via Browser Agent or automated verification script, confirm zero JS console errors, zero 404s, and working keyboard shortcuts.
5. **Trace:** Update `context/TASK_QUEUE.md` (`[ ]` → `[x]`), append a concise entry to `context/PROGRESS_LOG.md`, and record any architectural trade-offs in `context/DECISIONS.md`.

## Available Antigravity Skills (Slash Commands)
- `/run-autonomous-loop` — Execute tasks sequentially from `context/TASK_QUEUE.md` with self-verification.
- `/verify-ui` — Run browser/visual and console verification on localhost.
- `/add-module` — Scaffold a new plug-and-play module conforming to `ARCHITECTURE.md`.
- `/build-dataset` — Run ETL script to fetch and normalize verified open-source Kanji/JLPT JSON datasets.
