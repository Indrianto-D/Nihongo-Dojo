---
name: run-autonomous-loop
description: Execute the Nihongo Dojo build autonomously phase-by-phase from context/TASK_QUEUE.md with built-in verification and progress logging.
---

# Skill: Autonomous Build Loop

Follow this exact cycle until all tasks in `context/TASK_QUEUE.md` are marked `[x]`:

1. **Read State:** Open `context/TASK_QUEUE.md` and `context/PROGRESS_LOG.md`. Locate the first `[ ]` task.
2. **Load Relevant Context:** Read only the needed sections of `context/ARCHITECTURE.md`, `context/DATA_SCHEMA.md`, or `context/CURRICULUM_MAP.md`.
3. **Implement:** Create or update files cleanly according to `.agents/rules/`.
4. **Verify:**
   - Validate JSON files with `python3 -m json.tool <file> > /dev/null`.
   - For UI/JS changes, serve the project locally (`python3 -m http.server 8080`) and run the `/verify-ui` checks (confirm 0 console errors, 0 failed network requests, interactive states work).
5. **Commit Progress to State Files:**
   - Update `[ ]` to `[x]` in `context/TASK_QUEUE.md`.
   - Append a timestamped entry to `context/PROGRESS_LOG.md`.
   - If Git is initialized, make a clean atomic commit (`git add . && git commit -m "feat(<phase>): <task summary>"`).
6. **Loop:** Immediately move to the next `[ ]` task without pausing for user input. Stop ONLY when all tasks in `context/TASK_QUEUE.md` are `[x]` and the final walkthrough report is written to `context/FINAL_WALKTHROUGH.md`.
