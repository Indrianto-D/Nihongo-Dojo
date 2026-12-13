# Nihongo Dojo — Design Audit & Art Direction Plan

## 1. Reference Synthesis & Art Direction
Synthesizing desktop ergonomics from **Linear / Raycast / Notion**, Japanese learning craft from **WaniKani / Bunpro / MaruMori**, and **Modern Japanese Editorial (Neo-Washi)** design:
- **Neo-Washi Surface Hierarchy:** Layered warm porcelain canvas (`#F7F8F6`), crisp elevated cards (`#FFFFFF`), recessed inset panels (`#F1F5F4`), hairline borders (`rgba(15, 23, 42, 0.08)`), and realistic multi-layer soft shadows. Deep Sumi Slate Dark Mode (`#0E131A` / `#151C26` / `#1D2633`, never harsh `#000000`).
- **Editorial Japanese Typography:** `Plus Jakarta Sans` (crisp modern UI), `Noto Sans JP` (clean Japanese body with `line-height: 2.0`), and `Shippori Mincho` (authentic calligraphic presence for Kanji heroes, flashcards, Dojo rank, and Hanko stamps).
- **Signature Japanese Craft Accents:** Deep Teal (`#0F766E` / `#14B8A6`) + Sumi Ink (`#0F172A`), Vermilion *Hanko* red (`#D9483B`) strictly for mastery stamps (`合格` / `済` / `再挑戦`), Matcha Mint (`#10B981`) for SRS mastery, Warm Amber (`#D97706`) for XP/Streak/Combo, and ultra-faint (`<=3%` opacity) inline SVG *Seigaiha* (青海波) wave texture in hero headers.
- **Anti-Generic Guardrails:** Zero giant emojis as UI icons (consistent 1.5px stroke SVGs), zero generic purple/neon gradients, zero monotonous equal-sized card grids, zero raw internal slugs in visible UI.

---

## 2. Baseline Visual Audit (`1440x900` — Pre-Overhaul)
*Verified at `http://127.0.0.1:8085/` with 0 console errors and 0 failed network requests.*

| Flaw Category | Specific Baseline Issues Observed | Planned Concrete Fix |
| :--- | :--- | :--- |
| **Flat Surfaces & Monotony** | Flat `#FFFFFF` on `#F8FAFC` with 1px slate borders everywhere; overused 3px left-accent callouts; nested card-on-card filter bar in Keigo Bisnis. | Introduce 3-tier Neo-Washi surface depth (`#F7F8F6` canvas, `#FFFFFF` elevated, `#F1F5F4` inset), hairline `rgba(15,23,42,0.08)` borders, multi-layer soft shadows, and frameless inline filter bars. |
| **Kanji Typography & `<ruby>`** | Kanji rendered in plain sans-serif; `hover` furigana dotted underlines and `<rt>` sizing caused awkward inline spacing gaps in Keigo sentences. | Load `Shippori Mincho` for Kanji heroes/flashcards; tune `<ruby>`/`<rt>` (`line-height: 2.0`, `font-size: 0.52em`, tight tracking, remove dotted box underlines, smooth hover/click fade). |
| **Dashboard Hierarchy** | Uniform 4-column equal shortcut cards with no primary CTA emphasis; Heatmap & Summary clipped below fold at `1440x900`. | Asymmetric **Bento Grid**: Hero banner with *Seigaiha* SVG texture + glowing XP ring, featured primary SRS bento card + compact secondary tiles, tighter vertical rhythm so Heatmap is cleanly visible. |
| **Kanji Dojo Craft** | Small `68px` sans-serif kanji box; `✨` emoji in empty SRS state; no visual SRS stage progression. | Monumental `Shippori Mincho` Kanji hero with *genkō yōshi* crosshair guides, visual 4-stage SRS progress stepper + *Hanko* `済` stamp, crisp SVG empty state, and spring 3D flip + tactile keycap press-down feedback. |
| **Quiz Arena & Mock Exam** | Rigid 50/50 split with dead whitespace on right; uniform purple badges for N5–N1; giant emojis (`🏆`, `🛡️`). | Progressive color-coded N5–N1 level cards, tactile game-feel (heart-loss shake, combo pulse, floating `+XP`), authentic JLPT Exam Paper styling + animated Vermilion *Hanko* (`合格` / `再挑戦`) stamp on result sheet. |
| **Keigo Bisnis & Kurikulum** | Raw slugs (`kenjougo`, `teineigo`, `HORENSO`) in UI; `Tandai Dikuasai` button stretched vertically to ~100px tall (missing `.items-start` utility); identical purple badges on all 30 grammar items. | Replace raw slugs with localized labels; add crisp SVG speaker avatars + visual **Politeness Spectrum Meter** (*Kasual → Teineigo → Keigo Optimal*); add vertical timeline connectors + color-coded JLPT badges + properly anchored mastery button & *Hanko* `済` seal. |
| **Settings & `Ctrl+K` Palette** | Bare text `Tempel JSON Manual` next to bordered buttons; weak danger zone contrast; ungrouped plain white `Ctrl+K` list with raw metadata. | Cohesive button hierarchy, crisp danger zone framing, and a **Raycast-style glassmorphic `Ctrl+K` Command Palette** (`backdrop-filter: blur(14px)`, grouped section headers, localized metadata, polished shortcut footer). |

---

## 3. Visual Self-Evaluation Rubric (Phase 4 Iterations)

### Cycle 1 → Cycle 2 Score Progression (`1440x900` + `1280x720`)
| Module / Surface | Cycle 1 Lowest Criterion | Fixes Applied in Cycle 2 | Cycle 2 Overall Score |
| :--- | :--- | :--- | :---: |
| **Dashboard (`#/dashboard`)** | 8.2/10 (Heatmap right whitespace; topbar search 2-line wrap) | Added right-side 90-day XP & Consistency summary cards beside 15px heatmap; locked single-line `whitespace: nowrap` topbar search trigger | **9.5 / 10** |
| **Kanji Dojo (`#/kanji-dojo`)** | 8.8/10 (All >= 8.5) | Genkō-yōshi `Shippori Mincho` hero, 4-stage SRS stepper, SVG empty state, Hanko `済` seal, spring 3D flip + tactile keycap feedback | **9.5 / 10** |
| **Quiz Arena (`#/quiz-arena`)** | 9.1/10 (All >= 8.5) | Asymmetric setup + recent history, color-coded N5–N1 badges, heart-loss shake, combo pulse, authentic Exam Paper + Vermilion Hanko `合格` / `再挑戦` | **9.5 / 10** |
| **Keigo Bisnis (`#/biz-sim`)** | 8.3/10 (Overlapping XP/Quest toasts; cramped side-by-side comparison) | Deduplicated XP/Quest toast emission (`silent: true` on quest reward), compacted toast stack, stacked full-width comparison cards with `line-break: strict` | **9.0 / 10** |
| **Kurikulum (`#/curriculum`)** | 6.8/10 (Missing `.btn-success:hover` caused pale text on light gray hover) | Added explicit `.btn-success:hover` / `:focus-visible` (`#047857` + `#FFFFFF`), removed redundant `✓` beside Hanko `済` stamp | **9.5 / 10** |
| **Pengaturan (`#/settings`) & Dark Mode** | 8.3/10 (Soft white-on-mint contrast in Dark Mode) | Introduced `--color-primary-btn: #0D9488` / `#0F766E` in Dark Mode for crisp WCAG AA contrast on primary buttons | **9.5 / 10** |
| **`Ctrl+K` Command Palette** | 9.2/10 (All >= 8.5) | Raycast-style glassmorphic backdrop, grouped sections (`KANJI DOJO`, `KURIKULUM & TATA BAHASA`, `SIMULATOR KEIGO BISNIS`), localized metadata | **9.5 / 10** |

### Final Before vs After Summary
- **Typography & `<ruby>` Craft:** Upgraded from flat sans-serif with dotted-box `<ruby>` gaps to expressive `Plus Jakarta Sans` + `Noto Sans JP` (`line-height: 2.0`) + calligraphic `Shippori Mincho` for Kanji heroes, flashcards, exam headers, and Hanko stamps.
- **Anti-Generic Visual Identity:** Replaced generic equal grids, giant emojis (`🎉`, `✨`, `🏆`, `🛡️`), and raw slugs (`kenjougo`, `HORENSO`) with layered Neo-Washi porcelain surfaces, ultra-faint *Seigaiha* (青海波) wave texture, asymmetric Bento Dashboard, consistent 1.65px stroke SVGs, custom Workplace NPC avatars, visual Politeness Spectrum Meter, Curriculum vertical timeline connectors, and Vermilion *Hanko* seals (`済`, `合格`, `再挑戦`, `完了`, `皆伝`).
- **Technical Integrity:** **0 console errors**, **0 failed local network requests**, **0 horizontal overflow** at both `1440x900` and `1280x720`, `prefers-reduced-motion` respected, and 100% zero-build GitHub Pages static compatibility preserved.
