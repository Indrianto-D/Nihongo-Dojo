---
trigger: always_on
description: Core static web architecture, modularity contract, and GitHub Pages compatibility rules.
---

# Core Architecture Rules

1. **Zero-Build Static Architecture:**
   - Use native HTML5, modern CSS3 (CSS Variables, Grid, Flexbox), and Vanilla JavaScript ES Modules (`<script type="module" src="./src/main.js">`).
   - Do NOT introduce Webpack, Vite, or React build chains unless explicitly requested, so the repository deploys directly to GitHub Pages from `main` (`/root`) without CI friction.
2. **Modular Plugin System:**
   - All feature modules reside in `src/modules/<id>/index.js`.
   - Every module MUST export:
     ```js
     export default {
       id: 'module-id',
       title: 'Display Title',
       icon: 'svg-or-icon-name',
       mount(container, appContext) { /* render & bind events */ },
       unmount() { /* cleanup listeners & timers */ },
       getSummaryStats(store) { /* return { label, value, progress } */ }
     };
     ```
   - `src/config/modules.json` controls which modules are enabled by default. The shell (`src/core/router.js`) dynamically loads only enabled modules.
   - Modules MUST NOT import each other directly. Communicate via `appContext.eventBus` or `appContext.store`.
3. **Persistence & Portability:**
   - Store SRS cards, XP, streaks, settings, and module toggles in `localStorage` (namespace `nihongo_dojo_v1`) with versioned schema migration support. If kanji SRS grows large, provide an abstraction layer (`src/core/storage.js`) that can swap to `IndexedDB` cleanly.
   - Always maintain working **Export JSON** and **Import JSON** backup functions.
4. **Security (BYOK):**
   - Never commit API keys or secrets. Any AI API key (e.g., Gemini API for Business Roleplay) must be entered by the user in Settings and stored strictly in local browser storage.
