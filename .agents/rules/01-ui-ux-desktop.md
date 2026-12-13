---
trigger: glob
globs: "**/index.html, **/*.css, **/*.js"
description: Desktop-first UI/UX design system, accessibility, keyboard shortcuts, and furigana rendering standards.
---

# Desktop-First UI/UX Design Rules

1. **Visual Aesthetic (Clean, Modern, Light-Mode First):**
   - Primary canvas: `#F8FAFC` (soft cool off-white), elevated cards: `#FFFFFF` with subtle `1px solid #E2E8F0` borders and gentle elevation shadows.
   - Brand accent: Deep Teal `#0F766E` / `#14B8A6` for primary actions and focus states; Navy Slate `#0F172A` for crisp typography; Mint/Emerald `#10B981` for mastery/correct answers; Warm Amber `#F59E0B` for XP, streaks, and combos; Coral Red `#EF4444` for errors/hearts.
   - Provide an optional Dark Mode toggle in Settings via CSS custom properties, defaulting to Light Mode.
   - Japanese typography: Load `Noto Sans JP` (or system fallback `"Hiragino Kaku Gothic ProN", "Yu Gothic", "Meiryo", sans-serif`) with generous line-height (`1.8`+ for sentences containing `<ruby>` furigana).
2. **Desktop Layout (1280px–1920px Optimization):**
   - Fixed collapsible left sidebar (`240px` expanded / `68px` collapsed) with module navigation and active Track indicator.
   - Slim top bar (`56px`) showing: Global Track Selector (`SD-SMA` | `JLPT N5-N1` | `Bisnis`), Quick Search (`Ctrl+K`), Daily XP progress bar, and Streak badge.
   - Main workspace uses multi-column / split-pane layouts where helpful (e.g., Kanji list on left + detail inspector on right; Business Scenario context on left + interactive chat/choices on right). Avoid giant single-column mobile forms stretched awkwardly across a laptop screen.
3. **Native Furigana Control (`<ruby>`):**
   - Always render kanji readings using native `<ruby>漢字<rt>かんじ</rt></ruby>`.
   - Support 3 global furigana modes toggled via top bar or `F` key:
     - `always`: `<rt>` always visible.
     - `hover`: `<rt>` hidden (`opacity: 0`) until hovered or clicked.
     - `off`: `<rt>` completely hidden (`display: none`).
4. **Keyboard-First Ergonomics:**
   - Every interactive module MUST support keyboard shortcuts and display subtle keycap hints (`[Space]`, `[1]`, `[F]`, `[Ctrl+K]`).
   - Clean up `keydown` listeners inside `unmount()` to prevent shortcut collisions across modules.
5. **Gamification Feedback (Engaging, Not Cluttered):**
   - Smooth CSS micro-animations for card flips, XP floaters (`+15 XP`), combo counters, and level-up toasts.
   - Keep animations respectful (`prefers-reduced-motion` support) and fast (`150ms–250ms`) so power users aren't slowed down.
