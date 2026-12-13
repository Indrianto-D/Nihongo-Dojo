---
name: verify-ui
description: Launch local static server and verify UI layout, console logs, furigana toggle, keyboard shortcuts, and module toggling in a desktop viewport.
---

# Skill: Desktop UI & Functional Verification

1. Ensure a local static server is running on port `8080` (`python3 -m http.server 8080`).
2. Open `http://localhost:8080` in the managed browser at desktop resolution (`1440x900`).
3. Inspect the browser console and network tab:
   - Assert **0 uncaught JS exceptions**.
   - Assert **0 HTTP 404/500 errors** on JSON/CSS/JS assets.
4. Test Core Flows:
   - **Navigation:** Click each enabled sidebar module and confirm smooth mount/unmount with no duplicated event listeners.
   - **Furigana Toggle:** Press `F` (or click header toggle) and verify `<rt>` switches across `always` → `hover` → `off`.
   - **Track Switcher:** Switch between `Sekolah (SD–SMA)`, `JLPT (N5–N1)`, and `Bisnis (Keigo)` and verify content filters update.
   - **Modularity Test:** Open Settings, disable a module, confirm it disappears from the sidebar cleanly, then re-enable it.
   - **Persistence:** Complete 1 flashcard or quiz item, reload the page, and confirm XP/streak persisted in `localStorage`.
5. Capture a screenshot or log verification results in `context/PROGRESS_LOG.md`.
