---
trigger: always_on
description: Strict state-machine rules for long-running uninterrupted autonomous execution without drift.
---

# Autonomous Execution Loop Rules

1. **Single Source of Truth:**
   - `context/TASK_QUEUE.md` drives all work. Never invent random side-quests not listed in the queue unless fixing a verified blocker/bug.
2. **Atomic Task Execution:**
   - Execute ONE task at a time in order.
   - After implementing a task, run verification (syntax check + local server + Browser Agent check for UI tasks).
   - Only mark `[x]` after verification passes.
3. **Context Compaction Survival:**
   - After every 2–3 completed tasks (or after finishing a Phase), write a compact summary into `context/PROGRESS_LOG.md` (files touched, what passed, next task ID) so future turns remain 100% grounded even if conversation history compacts.
4. **Self-Healing Bug Policy:**
   - If a test or browser check fails, diagnose the root cause, fix it, and re-verify (max 3 retries per blocker).
   - If still blocked after 3 attempts (e.g., offline environment preventing dataset fetch), implement the graceful fallback, log the exact issue under `## Blockers / Follow-ups` in `context/PROGRESS_LOG.md`, and proceed to the next non-dependent task instead of hanging.
5. **No Premature Stopping:**
   - Do NOT stop to ask "Should I continue to Phase 2?" while uncompleted `[ ]` tasks remain in `context/TASK_QUEUE.md` and no hard blocker exists. Continue looping until all phases are `[x]` and the final end-to-end audit passes.
