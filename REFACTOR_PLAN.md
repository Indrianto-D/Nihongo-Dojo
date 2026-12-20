# REFACTOR_PLAN.md — Nihongo Dojo Audit, Optimization & Luminous Neo-Washi Redesign

## 1. Codebase Audit Summary
- **Architecture:** Zero-build static ES2022 Modules (`index.html` + `src/main.js` + 7 modular plugins in `src/modules/` + 19 core utilities in `src/core/`).
- **Persistence Preserved 100%:** `localStorage` namespace `nihongo_dojo_v1` (schema v3: SRS cards, XP, streaks, activityLog, quests, monthlyPlan, mistakeBank, settings, Export/Import JSON, Sync Code).
- **Key Bottlenecks & Redundancies Identified:**
  1. **FOUC on Dark Mode:** `index.html` hardcodes `data-theme="light"` and waits for `src/main.js` to apply saved theme.
  2. **Eager Heavy Import:** `src/main.js` eagerly imports `src/modules/curriculum/linguisticsLabTab.js` (~45 KB) on initial boot solely for Quick Search (`Ctrl+K`).
  3. **Unmemoized Search & Filtering:** `kanji-dojo/index.js` (`getFilteredKanji`) re-scans 2,136 kanji on every render; `main.js` Quick Search rebuilds string haystacks on every keystroke.
  4. **Dashboard Redundancy:** Dashboard stacks a 4-card Quick-Launch Command Bento row (`dash-cmd-grid`) immediately below a Hero card that already duplicates Topbar XP/Streak metrics and primary actions.
  5. **Non-GPU Animations & Z-Index Sprawl:** 5 `@keyframes` animate `box-shadow`, `width`, or `background-position` (`currNodePulse`, `kdNodePulse`, `kd-meter-grow`, `qaCashFlash`, `xpFlow`), plus scattered `transition: all` / `box-shadow` transitions and unstandardized z-index values (`9999`, `300`, `220`, `120`, `58`).
  6. **Dead CSS Rules:** Unused sidebar classes in `src/styles/layout.css` (`.sidebar-track-card`, `.sidebar-track-label`, `.sidebar-track-value`, `.sidebar-footer`, `.nav-item-shortcut`).
  7. **No Direct Theme Switcher in Shell:** Users must navigate to Settings to switch Dark/Light mode.

---

## 2. Files to Delete / Prune
- *No dead standalone JS or data files found* (all 7 modules, 5 `*Visuals.js` modules, 19 `src/core/*.js` modules, and all `data/kaiwa/*.json` packs loaded via `data/kaiwa/manifest.json` are actively referenced).
- **Dead CSS & Redundant UI Blocks Pruned:**
  - `src/styles/layout.css`: Remove dead `.sidebar-track-*`, `.sidebar-footer`, `.nav-item-shortcut` rules.
  - `src/modules/dashboard/index.js`: Remove redundant 4-card Quick-Launch row (`dash-cmd-grid`) and consolidate its primary actions into the Asymmetric Bento Hero + Daily Pulse card.

---

## 3. Files to Create / Consolidate
- **Create `src/core/uiPrimitives.js`:** Unified, XSS-safe reusable UI primitives (`uiCard`, `uiButton`, `uiBadge`, `uiModal`, `uiInput`, `uiAudioTrigger`, `uiFuriganaText`, `triggerStateGlow`) for consistent Luminous Neo-Washi styling and state-reactive ambient glow (`correct` Jade / `wrong` Vermilion / `study` Indigo).

---

## 4. Files to Refactor & Redesign
| File | Refactor / Optimization / Redesign Scope |
| :--- | :--- |
| `index.html` | Add synchronous zero-FOUC theme bootstrap script in `<head>`; add fixed Ambient Aurora Mesh (`aurora-backdrop` with 3 GPU-drifting orbs) + subtle Washi grain layer; add 1-click Dark/Light theme toggle button in Topbar; refine floating glass Mobile Dock. |
| `src/main.js` | Lazy-load `linguisticsLabTab.js` only when Quick Search opens; memoize Quick Search index + debounce input; wire 1-click Topbar theme toggle; wire state-reactive ambient glow on XP/answer events; replace `transition: all` in toast. |
| `src/styles/tokens.css` | Full **Luminous Neo-Washi (Raden Aurora)** Design Tokens: Dark Mode (*Sumi & Bioluminescence* `#0B0D13`, `rgba(20,24,36,0.72)`, Aiiro Indigo `#3B82F6`→`#818CF8`, Shu-iro Vermilion `#FF4D4F`→`#FF8A65`, Hisui Jade `#10B981`→`#34D399`); Light Mode (*Frosted Washi & Soft Prism* `#F7F5F0`, `rgba(255,255,255,0.82)`, `#14161F`, Fuji Indigo `#4F46E5`, Sky Mist `#38BDF8`, Sakura Quartz `#F43F5E`, Matcha Jade `#059669`); standardized z-index scale; generous `<ruby>` `line-height: 1.95–2.1` and strict WCAG AA contrast. |
| `src/styles/layout.css` | Minimal collapsible slim desktop rail + floating glass mobile dock (`375px+`); fixed GPU-only Ambient Aurora orb drift (`15s–25s` `transform` loop) + state-reactive glow classes; clean asymmetric Bento Grid with spatial *Ma*; prune dead sidebar CSS. |
| `src/styles/components.css` | Unified frosted glass cards with Raden hover sheen (`translateY(-2px)` + subtle border highlight); remove non-GPU `xpFlow` `background-position` animation and `transition: all` / `box-shadow` frame transitions; strict `prefers-reduced-motion` support. |
| `src/modules/dashboard/index.js` & `dashboardVisuals.js` | Consolidate Hero + 4-card bento into clean Asymmetric Bento Grid (Primary Action Hero 2/3 + Daily Pulse/Weakest Skill 1/3, followed by clean 2-column Ma layout); fix `z-index: 9999` → `var(--z-tooltip)` and non-GPU transitions. |
| `src/modules/kanji-dojo/index.js` & `kanjiVisuals.js` | Memoize `getFilteredKanji()` cache keyed by filter/search/SRS signature; replace non-GPU `kdNodePulse` (`box-shadow`) with GPU `transform` + `opacity` ring. |
| `src/modules/curriculum/curriculumVisuals.js` | Replace non-GPU `currNodePulse` (`box-shadow`) and `transition: all` with GPU `transform` + `opacity`. |
| `src/modules/kaiwa-dojo/kaiwaVisuals.js` | Replace non-GPU `kd-meter-grow` (`width`) with `transform: scaleX(...)` and remove `transition: all`. |
| `src/modules/quiz-arena/arenaVfx.js` | Replace non-GPU `qaCashFlash` (`box-shadow`) with GPU `transform` + `opacity` and align z-index to token scale. |
| `sw.js` | Bump cache version to `nihongo-dojo-cache-v7` and include `./src/core/uiPrimitives.js` in `APP_SHELL`. |
