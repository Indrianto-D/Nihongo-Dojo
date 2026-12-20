/**
 * Reusable Visual Assets & Scoped FX Styles for Curriculum & Labs
 * - Custom SVG emblems for all 7 Curriculum tabs & Linguistics sub-tabs
 * - Animated Spatial & Vector SVG diagrams for all 13 Japanese Particles
 * - Illustrated SVG header banners for Micro-Reader genres
 * - Category SVG icons & kinetic animation classifiers for Onomatopoeia & Core Expressions
 * - Scoped CSS injected into <style id="curriculum-fx-css"> (Light & Dark mode safe)
 */

const STYLE_ID = 'curriculum-fx-css';

const CURRICULUM_FX_CSS = `
/* ==========================================================================
   Curriculum & Labs — Interactive Visuals & Scoped Animations
   ========================================================================== */
.curr-main-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.curr-main-tab {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), background-color 180ms ease, color 180ms ease, box-shadow 180ms ease;
}

.curr-main-tab .curr-tab-emblem {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  opacity: 0.85;
  transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease;
}

.curr-main-tab:hover .curr-tab-emblem,
.curr-main-tab.active .curr-tab-emblem {
  opacity: 1;
  transform: scale(1.1);
}

/* --- 1. Interactive Grammar Roadmap Header --- */
.curr-roadmap-strip {
  position: relative;
  padding: 16px 18px;
  border-radius: var(--radius-lg, 13px);
  background: var(--grad-hero, var(--color-surface));
  border: 1px solid var(--color-border);
  margin-bottom: 14px;
  overflow: hidden;
}

.curr-roadmap-track {
  position: relative;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 10px;
  align-items: start;
  margin-top: 12px;
}

.curr-roadmap-line-bg {
  position: absolute;
  top: 21px;
  left: 8%;
  right: 8%;
  height: 3px;
  background: var(--color-border-strong);
  border-radius: 999px;
  z-index: 0;
}

.curr-roadmap-line-fill {
  height: 100%;
  background: var(--grad-xp, var(--color-primary));
  border-radius: 999px;
  transition: width 520ms cubic-bezier(0.22, 1, 0.36, 1);
  box-shadow: 0 0 10px var(--color-border-glow);
}

.curr-milestone-btn {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  padding: 6px 4px;
  background: transparent;
  border: none;
  cursor: pointer;
  text-align: center;
  transition: transform 180ms ease;
}

.curr-milestone-btn:hover {
  transform: translateY(-2px);
}

.curr-milestone-node {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 800;
  background: var(--color-surface-solid);
  border: 2px solid var(--color-border-strong);
  color: var(--color-text-secondary);
  transition: all 240ms cubic-bezier(0.22, 1, 0.36, 1);
  position: relative;
}

.curr-milestone-btn.has-progress .curr-milestone-node {
  border-color: var(--color-primary);
  color: var(--color-primary);
  background: var(--color-primary-tint);
}

.curr-milestone-btn.is-complete .curr-milestone-node {
  background: var(--color-primary);
  border-color: var(--color-primary);
  color: #FFFFFF;
  box-shadow: 0 0 0 4px var(--color-primary-soft), 0 0 14px var(--color-border-glow);
}

.curr-milestone-btn.is-active .curr-milestone-node {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 4px var(--color-primary-soft), 0 0 16px var(--color-border-glow);
  animation: currNodePulse 2.4s ease-in-out infinite;
}

.curr-milestone-meta {
  font-size: 11px;
  color: var(--color-text-muted);
  line-height: 1.25;
}

.curr-milestone-bar {
  width: 100%;
  max-width: 78px;
  height: 4px;
  border-radius: 999px;
  background: var(--color-border);
  overflow: hidden;
  margin-top: 2px;
}

.curr-milestone-bar > span {
  display: block;
  height: 100%;
  background: var(--color-primary);
  border-radius: 999px;
  transition: width 420ms ease;
}

/* Enhanced grammar timeline glowing spine */
.curr-grammar-list .timeline-item {
  position: relative;
}

.curr-grammar-list .timeline-item.active .timeline-dot {
  background: var(--color-primary);
  box-shadow: 0 0 0 4px var(--color-primary-soft), 0 0 10px var(--color-border-glow);
  transform: scale(1.18);
}

.curr-grammar-list .timeline-item.done .timeline-dot {
  background: var(--color-success);
  box-shadow: 0 0 0 3px var(--color-success-soft);
}

/* --- 2. Conjugation Morphing Transformation Visual --- */
.conj-morph-stage {
  position: relative;
  border-radius: var(--radius-lg, 13px);
  padding: 18px 20px;
  background: var(--color-surface-subtle);
  border: 1px solid var(--color-border);
  margin-bottom: 14px;
  overflow: hidden;
}

.conj-morph-flow {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 10px;
  margin: 12px 0;
}

.conj-block-group {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 6px 8px;
  border-radius: 12px;
  background: var(--color-surface-solid);
  border: 1px solid var(--color-border);
  box-shadow: var(--shadow-xs);
}

.conj-chip {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  padding: 6px 12px;
  border-radius: 9px;
  line-height: 1.2;
}

.conj-chip-label {
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  opacity: 0.8;
  margin-bottom: 2px;
}

.conj-chip-jp {
  font-family: var(--font-jp-serif);
  font-size: 24px;
  font-weight: 700;
  line-height: 1.15;
}

.conj-chip.is-stem {
  background: var(--color-surface-inset);
  color: var(--color-text);
  border: 1px solid var(--color-border);
}

.conj-chip.is-orig-end {
  background: var(--color-amber-soft);
  color: var(--color-amber-text);
  border: 1px dashed var(--color-amber);
}

.conj-chip.is-shift {
  background: var(--color-hanko-soft);
  color: var(--color-hanko-text);
  border: 1px solid var(--color-hanko);
  animation: conjMorphPop 340ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.conj-chip.is-suffix {
  background: var(--color-primary-soft);
  color: var(--color-primary);
  border: 1.5px solid var(--color-primary);
  animation: conjMorphSlide 380ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.conj-morph-arrow {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--color-primary);
  padding: 0 2px;
}

.conj-form-card {
  cursor: pointer;
  text-align: left;
  width: 100%;
  transition: transform 160ms ease, border-color 160ms ease, background-color 160ms ease, box-shadow 160ms ease;
}

.conj-form-card:hover {
  transform: translateY(-2px);
  border-color: var(--color-primary);
}

.conj-form-card.is-selected {
  border-color: var(--color-primary);
  background: var(--color-primary-tint);
  box-shadow: var(--shadow-hover-glow);
}

/* --- 3. Particles Spatial Vector Diagrams --- */
.part-diagram-box {
  position: relative;
  border-radius: var(--radius-lg, 13px);
  background: var(--color-surface-subtle);
  border: 1px solid var(--color-border);
  padding: 14px 16px;
  margin-bottom: 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  overflow: hidden;
}

.part-diagram-box svg {
  width: 100%;
  max-width: 340px;
  height: auto;
  display: block;
}

.part-diagram-caption {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--color-text-muted);
  text-align: center;
}

.part-svg-flow {
  stroke-dasharray: 6 5;
  animation: currDashFlow 1.8s linear infinite;
}

.part-svg-pulse {
  transform-box: fill-box;
  transform-origin: center;
  animation: currSvgPulse 2.2s ease-in-out infinite;
}

.part-svg-float {
  animation: currFloatY 2.6s ease-in-out infinite;
}

/* --- 4. Micro-Reader Genre Banners, Immersive Mode & Popover --- */
.mr-genre-banner {
  position: relative;
  border-radius: var(--radius-md, 10px);
  overflow: hidden;
  border: 1px solid var(--color-border);
  margin-bottom: 14px;
  background: var(--color-surface-subtle);
}

.mr-genre-banner svg {
  width: 100%;
  height: auto;
  max-height: 92px;
  display: block;
}

.mr-progress-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 13px;
  border-radius: var(--radius-md, 10px);
  background: var(--color-surface-subtle);
  border: 1px solid var(--color-border);
  margin-bottom: 12px;
}

.mr-progress-track {
  flex: 1;
  height: 7px;
  border-radius: 999px;
  background: var(--color-border);
  overflow: hidden;
}

.mr-progress-fill {
  height: 100%;
  border-radius: 999px;
  background: var(--grad-xp, var(--color-primary));
  transition: width 360ms cubic-bezier(0.22, 1, 0.36, 1);
}

.mr-immersive-shell {
  max-width: 820px;
  margin: 0 auto;
  animation: currFadeUp 240ms ease both;
}

.mr-immersive-shell .mr-reading-body {
  font-size: 21px !important;
  line-height: 2.45 !important;
  padding: 24px 26px !important;
}

.mr-popover-card {
  border-left: 3.5px solid var(--color-primary);
  padding: 14px 16px;
  border-radius: var(--radius-md, 10px);
  background: var(--color-surface-solid);
  border-top: 1px solid var(--color-border);
  border-right: 1px solid var(--color-border);
  border-bottom: 1px solid var(--color-border);
  box-shadow: var(--shadow-md);
  animation: currPopIn 220ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.mr-token {
  transition: background-color 150ms ease, color 150ms ease, transform 150ms ease, box-shadow 150ms ease;
}

.mr-token:hover {
  box-shadow: 0 2px 8px var(--color-primary-soft);
}

/* --- 5. Onomatopoeia Kinetic Cues & Real Japanese Comparison Cards --- */
.ono-card {
  position: relative;
  overflow: hidden;
  transition: transform 180ms ease, border-color 180ms ease, box-shadow 180ms ease;
}

.ono-card:hover {
  transform: translateY(-2px);
  border-color: var(--color-primary);
  box-shadow: var(--shadow-sm);
}

.ono-kinetic-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  background: var(--color-primary-tint);
  color: var(--color-primary);
  border: 1px solid var(--color-border);
}

.ono-word-stage {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.ono-fx-heartbeat { display: inline-block; animation: onoHeartbeat 1.5s ease-in-out infinite; }
.ono-fx-wiggle    { display: inline-block; animation: onoWiggle 1.8s ease-in-out infinite; }
.ono-fx-sparkle   { display: inline-block; animation: onoSparkle 2.1s ease-in-out infinite; }
.ono-fx-float     { display: inline-block; animation: currFloatY 2.6s ease-in-out infinite; }
.ono-fx-ripple    { display: inline-block; animation: onoRipple 2.0s ease-in-out infinite; }
.ono-fx-step      { display: inline-block; animation: onoStep 1.6s ease-in-out infinite; }

.realjp-compare-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  gap: 10px;
  align-items: stretch;
}

.realjp-col-box {
  padding: 10px 12px;
  border-radius: var(--radius-md, 10px);
  background: var(--color-surface-subtle);
  border: 1px solid var(--color-border);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 4px;
}

.realjp-col-box.is-casual {
  background: var(--color-primary-tint);
  border-color: var(--color-border-glow);
}

.realjp-arrow-mid {
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-primary);
  font-weight: 800;
}

.ling-sub-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.ling-sub-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

/* --- Keyframes --- */
@keyframes currNodePulse {
  0%, 100% { box-shadow: 0 0 0 3px var(--color-primary-soft), 0 0 12px var(--color-border-glow); }
  50%      { box-shadow: 0 0 0 6px var(--color-primary-soft), 0 0 20px var(--color-border-glow); }
}

@keyframes conjMorphPop {
  0%   { opacity: 0; transform: scale(0.76) translateY(6px); }
  100% { opacity: 1; transform: scale(1) translateY(0); }
}

@keyframes conjMorphSlide {
  0%   { opacity: 0; transform: translateX(-10px) scale(0.92); }
  100% { opacity: 1; transform: translateX(0) scale(1); }
}

@keyframes currDashFlow {
  to { stroke-dashoffset: -22; }
}

@keyframes currSvgPulse {
  0%, 100% { transform: scale(1); opacity: 0.92; }
  50%      { transform: scale(1.12); opacity: 1; }
}

@keyframes currFloatY {
  0%, 100% { transform: translateY(0); }
  50%      { transform: translateY(-4px); }
}

@keyframes currFadeUp {
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
}

@keyframes currPopIn {
  from { opacity: 0; transform: translateY(6px) scale(0.98); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}

@keyframes onoHeartbeat {
  0%, 100% { transform: scale(1); }
  18%      { transform: scale(1.16); }
  32%      { transform: scale(0.98); }
  48%      { transform: scale(1.12); }
  66%      { transform: scale(1); }
}

@keyframes onoWiggle {
  0%, 100% { transform: rotate(0deg); }
  20%      { transform: rotate(-6deg); }
  40%      { transform: rotate(6deg); }
  60%      { transform: rotate(-4deg); }
  80%      { transform: rotate(3deg); }
}

@keyframes onoSparkle {
  0%, 100% { transform: scale(1) rotate(0deg); opacity: 0.85; }
  50%      { transform: scale(1.18) rotate(12deg); opacity: 1; }
}

@keyframes onoRipple {
  0%, 100% { transform: translateX(0); }
  33%      { transform: translateX(3px); }
  66%      { transform: translateX(-2px); }
}

@keyframes onoStep {
  0%, 100% { transform: translateY(0); }
  35%      { transform: translateY(-3px); }
  70%      { transform: translateY(1px); }
}

/* Narrow / Responsive Safety (Zero horizontal overflow) */
@media (max-width: 760px) {
  .curr-roadmap-track {
    grid-template-columns: repeat(5, minmax(52px, 1fr));
    gap: 4px;
  }
  .curr-milestone-node {
    width: 28px;
    height: 28px;
    font-size: 11px;
  }
  .realjp-compare-grid {
    grid-template-columns: 1fr;
  }
  .realjp-arrow-mid {
    transform: rotate(90deg);
    padding: 2px 0;
  }
  .conj-chip-jp {
    font-size: 20px;
  }
}
`;

export function injectCurriculumStyles() {
  if (typeof document === 'undefined') return;
  let el = document.getElementById(STYLE_ID);
  if (!el) {
    el = document.createElement('style');
    el.id = STYLE_ID;
    document.head.appendChild(el);
  }
  if (el.textContent !== CURRICULUM_FX_CSS) {
    el.textContent = CURRICULUM_FX_CSS;
  }
}

/* ==========================================================================
   1. Custom SVG Emblems for Curriculum Main Tabs & Linguistics Sub-Tabs
   ========================================================================== */
export function getTabEmblem(tabId, size = 16) {
  const s = `width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"`;
  switch (tabId) {
    case 'grammar':
      return `<svg ${s}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><circle cx="12" cy="8" r="1.5" fill="currentColor"/><path d="M12 9.5v5"/><circle cx="12" cy="15.5" r="1.5"/></svg>`;
    case 'particles':
      return `<svg ${s}><circle cx="6" cy="12" r="3"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.8 10.7L15.6 7.3"/><path d="M8.8 13.3L15.6 16.7"/></svg>`;
    case 'conjugation':
      return `<svg ${s}><rect x="3" y="6" width="7" height="12" rx="2"/><rect x="14" y="6" width="7" height="12" rx="2" stroke-dasharray="3 2"/><path d="M10 12h4"/><path d="M12.5 10l1.5 2-1.5 2"/></svg>`;
    case 'onomatopoeia':
      return `<svg ${s}><path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6z"/><path d="M5 17c1.2-1 2.4-1 3.6 0s2.4 1 3.6 0 2.4-1 3.6 0 2.4 1 3.2.2"/></svg>`;
    case 'expressions':
      return `<svg ${s}><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/><path d="M8.5 12h7"/><path d="M8.5 9h4"/></svg>`;
    case 'reader':
      return `<svg ${s}><path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H10a2 2 0 0 1 2 2v14.5a1.5 1.5 0 0 0-1.5-1.5H4.5A2.5 2.5 0 0 0 2 20.5z"/><path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H14a2 2 0 0 0-2 2v14.5a1.5 1.5 0 0 1 1.5-1.5h6A2.5 2.5 0 0 1 22 20.5z"/></svg>`;
    case 'linguistics':
      return `<svg ${s}><path d="M3 15c2-6 4-6 6 0s4 6 6 0 4-6 6 0"/><circle cx="6" cy="10.5" r="1.5" fill="currentColor"/><circle cx="12" cy="19.5" r="1.5" fill="currentColor"/><circle cx="18" cy="10.5" r="1.5" fill="currentColor"/></svg>`;
    case 'synonyms':
      return `<svg ${s}><path d="M16 3h5v5"/><path d="M4 20L21 3"/><path d="M21 16v5h-5"/><path d="M15 15l6 6"/><path d="M4 4l5 5"/></svg>`;
    case 'pitch':
      return `<svg ${s}><polyline points="3 17 9 8 15 8 21 16"/><circle cx="9" cy="8" r="2" fill="currentColor"/><circle cx="15" cy="8" r="2" fill="currentColor"/></svg>`;
    case 'counters':
      return `<svg ${s}><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><circle cx="17.5" cy="17.5" r="3.5"/></svg>`;
    case 'numbers':
      return `<svg ${s}><path d="M6 4l6 8 6-8"/><path d="M12 12v8"/><path d="M7 14h10"/><path d="M7 17.5h10"/></svg>`;
    case 'real_japanese':
      return `<svg ${s}><path d="M4 6h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4z"/><path d="M13 10h7a2 2 0 0 1 2 2v6l-3-2h-6"/></svg>`;
    default:
      return `<svg ${s}><circle cx="12" cy="12" r="8"/></svg>`;
  }
}

/* ==========================================================================
   2. Animated Spatial & Vector SVG Diagrams for Particles
   ========================================================================== */
export function renderParticleSpatialSvg(particleId) {
  const wrap = (inner, caption) => `
    <div class="part-diagram-box">
      <svg viewBox="0 0 320 116" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption}">
        ${inner}
      </svg>
      <div class="part-diagram-caption">${caption}</div>
    </div>
  `;

  switch (particleId) {
    case 'p-ni':
      return wrap(`
        <rect x="18" y="34" width="66" height="44" rx="10" fill="var(--color-surface-solid)" stroke="var(--color-border-strong)" stroke-width="1.5"/>
        <text x="51" y="60" text-anchor="middle" font-size="13" font-weight="700" fill="var(--color-text)">Aksi / Gerak</text>
        <path d="M92 56 H204" stroke="var(--color-primary)" stroke-width="3" stroke-linecap="round" class="part-svg-flow"/>
        <polygon points="212,56 198,48 198,64" fill="var(--color-primary)"/>
        <circle cx="252" cy="56" r="30" fill="var(--color-primary-soft)" stroke="var(--color-primary)" stroke-width="2" class="part-svg-pulse"/>
        <circle cx="252" cy="56" r="14" fill="var(--color-primary)"/>
        <text x="252" y="61" text-anchor="middle" font-size="14" font-weight="800" fill="#FFFFFF" font-family="var(--font-jp)">に</text>
        <text x="252" y="102" text-anchor="middle" font-size="11" font-weight="700" fill="var(--color-primary)">Titik Target / Waktu / Ada</text>
      `, 'Vektor mengarah & mendarat tepat di titik target (tujuan, jam spesifik, keberadaan statis).');

    case 'p-de':
      return wrap(`
        <rect x="52" y="14" width="216" height="82" rx="14" fill="var(--color-primary-tint)" stroke="var(--color-primary)" stroke-width="2" stroke-dasharray="6 4"/>
        <text x="70" y="34" font-size="11" font-weight="800" fill="var(--color-primary)">ZONA AKSI (で)</text>
        <circle cx="122" cy="60" r="18" fill="var(--color-surface-solid)" stroke="var(--color-primary)" stroke-width="2" class="part-svg-pulse"/>
        <text x="122" y="65" text-anchor="middle" font-size="13" font-weight="700" fill="var(--color-primary)" font-family="var(--font-jp)">動</text>
        <path d="M144 60 H188" stroke="var(--color-amber)" stroke-width="2.5" stroke-linecap="round" class="part-svg-flow"/>
        <rect x="192" y="42" width="58" height="36" rx="8" fill="var(--color-amber-soft)" stroke="var(--color-amber)" stroke-width="1.6"/>
        <text x="221" y="64" text-anchor="middle" font-size="12" font-weight="700" fill="var(--color-amber-text)">Aktivitas</text>
        <text x="160" y="110" text-anchor="middle" font-size="11" font-weight="700" fill="var(--color-text-muted)">Ruang terjadinya kegiatan / alat yang dipakai</text>
      `, 'Kotak panggung tempat aktivitas berlangsung atau sarana/alat yang digunakan.');

    case 'p-e':
      return wrap(`
        <circle cx="72" cy="56" r="24" fill="var(--color-surface-solid)" stroke="var(--color-border-strong)" stroke-width="1.6"/>
        <circle cx="72" cy="56" r="4" fill="var(--color-primary)"/>
        <path d="M72 36 V44 M72 68 V76 M52 56 H60 M84 56 H92" stroke="var(--color-text-muted)" stroke-width="1.5"/>
        <path d="M106 56 L224 34" stroke="var(--color-primary)" stroke-width="3" stroke-linecap="round" class="part-svg-flow"/>
        <polygon points="234,32 218,27 221,42" fill="var(--color-primary)"/>
        <circle cx="264" cy="30" r="18" fill="var(--color-primary-soft)" stroke="var(--color-primary)" stroke-width="1.5" stroke-dasharray="4 3"/>
        <text x="264" y="35" text-anchor="middle" font-size="14" font-weight="800" fill="var(--color-primary)" font-family="var(--font-jp)">へ</text>
        <text x="176" y="96" text-anchor="middle" font-size="11" font-weight="700" fill="var(--color-primary)">Kompas Arah Pergerakan (menuju ke arah…)</text>
      `, 'Menyoroti arah perjalanan seperti kompas, tanpa menekankan titik pendaratan.');

    case 'p-wo':
      return wrap(`
        <rect x="20" y="36" width="68" height="40" rx="10" fill="var(--color-surface-solid)" stroke="var(--color-border-strong)" stroke-width="1.5"/>
        <text x="54" y="60" text-anchor="middle" font-size="12" font-weight="700" fill="var(--color-text)">Pelaku</text>
        <path d="M94 56 H178" stroke="var(--color-hanko)" stroke-width="3.2" stroke-linecap="round" class="part-svg-flow"/>
        <polygon points="188,56 174,47 174,65" fill="var(--color-hanko)"/>
        <rect x="196" y="30" width="98" height="52" rx="12" fill="var(--color-hanko-soft)" stroke="var(--color-hanko)" stroke-width="2" class="part-svg-pulse"/>
        <text x="245" y="53" text-anchor="middle" font-size="14" font-weight="800" fill="var(--color-hanko-text)" font-family="var(--font-jp)">Objek (を)</text>
        <text x="245" y="70" text-anchor="middle" font-size="10.5" fill="var(--color-hanko-text)">Kena Dampak Aksi</text>
      `, 'Dampak aksi langsung dari pelaku mengenai objek transitif (atau ruang yang dilalui).');

    case 'p-karamade':
      return wrap(`
        <line x1="48" y1="54" x2="272" y2="54" stroke="var(--color-border-strong)" stroke-width="4" stroke-linecap="round"/>
        <line x1="64" y1="54" x2="256" y2="54" stroke="var(--color-primary)" stroke-width="4" stroke-linecap="round" class="part-svg-flow"/>
        <circle cx="64" cy="54" r="14" fill="var(--color-primary)"/>
        <text x="64" y="58" text-anchor="middle" font-size="10.5" font-weight="800" fill="#FFFFFF">から</text>
        <text x="64" y="86" text-anchor="middle" font-size="11" font-weight="700" fill="var(--color-primary)">Titik Awal</text>
        <circle cx="256" cy="54" r="14" fill="var(--color-amber)"/>
        <text x="256" y="58" text-anchor="middle" font-size="10.5" font-weight="800" fill="#FFFFFF">まで</text>
        <text x="256" y="86" text-anchor="middle" font-size="11" font-weight="700" fill="var(--color-amber-text)">Batas Akhir</text>
        <text x="160" y="32" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--color-text-secondary)">Rentang Waktu / Jarak</text>
      `, 'Garis rentang dari titik mulai (から) hingga batas akhir (まで).');

    case 'p-wa':
      return wrap(`
        <rect x="22" y="26" width="110" height="58" rx="12" fill="var(--color-primary-soft)" stroke="var(--color-primary)" stroke-width="2"/>
        <text x="77" y="51" text-anchor="middle" font-size="14" font-weight="800" fill="var(--color-primary)" font-family="var(--font-jp)">TOPIK は</text>
        <text x="77" y="70" text-anchor="middle" font-size="10.5" fill="var(--color-primary)">"Mengenai X…"</text>
        <path d="M138 55 H174" stroke="var(--color-primary)" stroke-width="2.5" class="part-svg-flow"/>
        <rect x="180" y="26" width="118" height="58" rx="12" fill="var(--color-surface-solid)" stroke="var(--color-border-strong)" stroke-width="1.5"/>
        <text x="239" y="52" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--color-text)">Penjelasan /</text>
        <text x="239" y="70" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--color-text)">Komentar Baru</text>
      `, 'Memasang bingkai panggung "topik yang dibahas" sebelum memberi penjelasan di belakangnya.');

    case 'p-ga':
      return wrap(`
        <circle cx="110" cy="54" r="32" fill="var(--color-amber-soft)" stroke="var(--color-amber)" stroke-width="2" class="part-svg-pulse"/>
        <text x="110" y="51" text-anchor="middle" font-size="14" font-weight="800" fill="var(--color-amber-text)" font-family="var(--font-jp)">SUBJEK が</text>
        <text x="110" y="68" text-anchor="middle" font-size="10" fill="var(--color-amber-text)">Sorotan Fokus!</text>
        <path d="M148 54 H196" stroke="var(--color-amber)" stroke-width="2.5" class="part-svg-flow"/>
        <rect x="200" y="34" width="96" height="40" rx="10" fill="var(--color-surface-solid)" stroke="var(--color-border-strong)" stroke-width="1.5"/>
        <text x="248" y="58" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--color-text)">Sifat / Bisa / Ada</text>
      `, 'Lampu sorot ke subjek spesifik ("SIAPA / APA-lah yang…") atau objek kemampuan/keadaan.');

    case 'p-no':
      return wrap(`
        <rect x="26" y="32" width="102" height="48" rx="10" fill="var(--color-primary-soft)" stroke="var(--color-primary)" stroke-width="1.8"/>
        <text x="77" y="60" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--color-primary)">Pemilik / Jenis</text>
        <circle cx="160" cy="56" r="16" fill="var(--color-primary)" class="part-svg-pulse"/>
        <text x="160" y="61" text-anchor="middle" font-size="14" font-weight="800" fill="#FFFFFF" font-family="var(--font-jp)">の</text>
        <rect x="192" y="32" width="102" height="48" rx="10" fill="var(--color-surface-solid)" stroke="var(--color-border-strong)" stroke-width="1.8"/>
        <text x="243" y="60" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--color-text)">Kata Benda Inti</text>
      `, 'Tautan penghubung: kata benda di kiri menjelaskan/memiliki kata benda inti di kanan.');

    case 'p-to':
      return wrap(`
        <rect x="44" y="24" width="232" height="64" rx="14" fill="var(--color-primary-tint)" stroke="var(--color-primary)" stroke-width="2"/>
        <rect x="64" y="38" width="66" height="36" rx="8" fill="var(--color-surface-solid)" stroke="var(--color-primary)" stroke-width="1.5"/>
        <text x="97" y="61" text-anchor="middle" font-size="14" font-weight="800" fill="var(--color-text)">A</text>
        <circle cx="160" cy="56" r="14" fill="var(--color-primary)"/>
        <text x="160" y="61" text-anchor="middle" font-size="13" font-weight="800" fill="#FFFFFF" font-family="var(--font-jp)">と</text>
        <rect x="190" y="38" width="66" height="36" rx="8" fill="var(--color-surface-solid)" stroke="var(--color-primary)" stroke-width="1.5"/>
        <text x="223" y="61" text-anchor="middle" font-size="14" font-weight="800" fill="var(--color-text)">B</text>
        <text x="160" y="106" text-anchor="middle" font-size="11" font-weight="700" fill="var(--color-primary)">Daftar Tertutup (A &amp; B saja) / Bersama Partner</text>
      `, 'Mengikat daftar secara utuh & tertutup (hanya A dan B) atau pasangan rekan aktivitas.');

    case 'p-mo':
      return wrap(`
        <circle cx="102" cy="54" r="24" fill="var(--color-surface-solid)" stroke="var(--color-border-strong)" stroke-width="1.8"/>
        <text x="102" y="59" text-anchor="middle" font-size="13" font-weight="700" fill="var(--color-text)">A</text>
        <text x="160" y="60" text-anchor="middle" font-size="20" font-weight="800" fill="var(--color-primary)">+</text>
        <circle cx="218" cy="54" r="26" fill="var(--color-primary-soft)" stroke="var(--color-primary)" stroke-width="2" class="part-svg-pulse"/>
        <text x="218" y="59" text-anchor="middle" font-size="14" font-weight="800" fill="var(--color-primary)" font-family="var(--font-jp)">B も</text>
        <text x="160" y="102" text-anchor="middle" font-size="11" font-weight="700" fill="var(--color-text-muted)">Inklusi Gema: "B juga sama seperti A"</text>
      `, 'Menambahkan entitas baru ke dalam kondisi/aksi yang sama ("juga").');

    case 'p-yatoka':
      return wrap(`
        <rect x="26" y="24" width="268" height="64" rx="14" fill="var(--color-surface-solid)" stroke="var(--color-primary)" stroke-width="1.8" stroke-dasharray="6 4"/>
        <rect x="44" y="38" width="54" height="36" rx="8" fill="var(--color-primary-tint)" stroke="var(--color-primary)" stroke-width="1.5"/>
        <text x="71" y="61" text-anchor="middle" font-size="13" font-weight="800" fill="var(--color-primary)">A</text>
        <text x="116" y="61" text-anchor="middle" font-size="13" font-weight="800" fill="var(--color-primary)" font-family="var(--font-jp)">や</text>
        <rect x="134" y="38" width="54" height="36" rx="8" fill="var(--color-primary-tint)" stroke="var(--color-primary)" stroke-width="1.5"/>
        <text x="161" y="61" text-anchor="middle" font-size="13" font-weight="800" fill="var(--color-primary)">B</text>
        <text x="236" y="61" text-anchor="middle" font-size="14" font-weight="700" fill="var(--color-text-muted)">… など</text>
      `, 'Daftar terbuka: hanya menyebut sebagian contoh (A, B, dan benda lainnya).');

    case 'p-yori':
      return wrap(`
        <rect x="40" y="50" width="76" height="44" rx="8" fill="var(--color-surface-solid)" stroke="var(--color-border-strong)" stroke-width="1.6"/>
        <text x="78" y="76" text-anchor="middle" font-size="12" font-weight="700" fill="var(--color-text-muted)">B (より)</text>
        <path d="M126 70 L188 38" stroke="var(--color-primary)" stroke-width="2.5" class="part-svg-flow"/>
        <polygon points="196,34 181,34 187,46" fill="var(--color-primary)"/>
        <rect x="202" y="18" width="80" height="76" rx="10" fill="var(--color-primary-soft)" stroke="var(--color-primary)" stroke-width="2"/>
        <text x="242" y="60" text-anchor="middle" font-size="14" font-weight="800" fill="var(--color-primary)">A (より上)</text>
      `, 'Perbandingan tingkat: A melampaui titik acuan B ("lebih … daripada B").');

    case 'p-neyo':
      return wrap(`
        <rect x="22" y="28" width="120" height="54" rx="12" fill="var(--color-primary-tint)" stroke="var(--color-primary)" stroke-width="1.8"/>
        <text x="82" y="51" text-anchor="middle" font-size="14" font-weight="800" fill="var(--color-primary)" font-family="var(--font-jp)">〜ね</text>
        <text x="82" y="69" text-anchor="middle" font-size="10.5" fill="var(--color-text-secondary)">Sepakat? ("kan?")</text>
        <rect x="178" y="28" width="120" height="54" rx="12" fill="var(--color-amber-soft)" stroke="var(--color-amber)" stroke-width="1.8"/>
        <text x="238" y="51" text-anchor="middle" font-size="14" font-weight="800" fill="var(--color-amber-text)" font-family="var(--font-jp)">〜よ</text>
        <text x="238" y="69" text-anchor="middle" font-size="10.5" fill="var(--color-amber-text)">Info Baru! ("lho!")</text>
      `, 'Nuansa akhir kalimat: ね menyamakan frekuensi empati, よ mengirim info baru.');

    default:
      return '';
  }
}

/* ==========================================================================
   3. Illustrated SVG Header Banners for Micro-Reader Genres
   ========================================================================== */
export function renderReaderGenreBanner(passage) {
  const cat = String(passage?.category || '').toLowerCase();
  const lvl = String(passage?.level || '');

  let scene = '';
  if (cat.includes('transport') || cat.includes('sehari') || cat.includes('stasiun')) {
    // Morning commuter train & station sunrise
    scene = `
      <defs>
        <linearGradient id="mr-grad-train" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="var(--color-primary)" stop-opacity="0.18"/>
          <stop offset="100%" stop-color="var(--color-amber)" stop-opacity="0.14"/>
        </linearGradient>
      </defs>
      <rect width="640" height="92" fill="url(#mr-grad-train)"/>
      <circle cx="548" cy="28" r="18" fill="var(--color-amber)" fill-opacity="0.28"/>
      <path d="M0 72 H640" stroke="var(--color-primary)" stroke-opacity="0.35" stroke-width="2"/>
      <rect x="42" y="40" width="142" height="28" rx="7" fill="var(--color-surface-solid)" stroke="var(--color-primary)" stroke-width="1.8"/>
      <rect x="54" y="47" width="24" height="12" rx="2" fill="var(--color-primary-soft)"/>
      <rect x="86" y="47" width="24" height="12" rx="2" fill="var(--color-primary-soft)"/>
      <rect x="118" y="47" width="24" height="12" rx="2" fill="var(--color-primary-soft)"/>
      <path d="M192 54 H260" stroke="var(--color-primary)" stroke-width="2" stroke-dasharray="6 4" class="part-svg-flow"/>
      <text x="616" y="76" text-anchor="end" font-size="11" font-weight="700" fill="var(--color-text-muted)">COMMUTE · DAILY LIFE</text>
    `;
  } else if (cat.includes('email') || cat.includes('memo') || lvl === 'Bisnis') {
    // Crisp Business Desk / Envelope & Server Grid
    scene = `
      <defs>
        <linearGradient id="mr-grad-biz" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="var(--color-indigo)" stop-opacity="0.18"/>
          <stop offset="100%" stop-color="var(--color-primary)" stop-opacity="0.14"/>
        </linearGradient>
      </defs>
      <rect width="640" height="92" fill="url(#mr-grad-biz)"/>
      <rect x="38" y="20" width="84" height="52" rx="8" fill="var(--color-surface-solid)" stroke="var(--color-primary)" stroke-width="1.8"/>
      <polyline points="42,25 80,50 118,25" fill="none" stroke="var(--color-primary)" stroke-width="1.8"/>
      <rect x="142" y="28" width="110" height="10" rx="4" fill="var(--color-primary)" fill-opacity="0.22"/>
      <rect x="142" y="46" width="76" height="8" rx="4" fill="var(--color-border-strong)"/>
      <circle cx="566" cy="46" r="24" fill="var(--color-hanko-soft)" stroke="var(--color-hanko)" stroke-width="1.5"/>
      <text x="566" y="51" text-anchor="middle" font-size="14" font-weight="700" fill="var(--color-hanko-text)" font-family="var(--font-jp-serif)">社外</text>
    `;
  } else if (cat.includes('budaya') || cat.includes('persiapan') || cat.includes('kantor') || cat.includes('proyek') || cat.includes('ekonomi')) {
    // Workplace / Strategy Chart & Teamwork nodes
    scene = `
      <defs>
        <linearGradient id="mr-grad-work" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="var(--color-primary)" stop-opacity="0.16"/>
          <stop offset="100%" stop-color="var(--color-info)" stop-opacity="0.12"/>
        </linearGradient>
      </defs>
      <rect width="640" height="92" fill="url(#mr-grad-work)"/>
      <rect x="44" y="48" width="18" height="26" rx="4" fill="var(--color-primary)" fill-opacity="0.35"/>
      <rect x="70" y="34" width="18" height="40" rx="4" fill="var(--color-primary)" fill-opacity="0.6"/>
      <rect x="96" y="22" width="18" height="52" rx="4" fill="var(--color-primary)"/>
      <circle cx="520" cy="46" r="14" fill="var(--color-surface-solid)" stroke="var(--color-primary)" stroke-width="1.8"/>
      <circle cx="576" cy="30" r="10" fill="var(--color-surface-solid)" stroke="var(--color-amber)" stroke-width="1.8"/>
      <circle cx="576" cy="64" r="10" fill="var(--color-surface-solid)" stroke="var(--color-primary)" stroke-width="1.8"/>
      <path d="M534 42 L566 32 M534 50 L566 62" stroke="var(--color-primary)" stroke-width="1.8" stroke-dasharray="4 3"/>
      <text x="132" y="54" font-size="12" font-weight="700" fill="var(--color-text-secondary)">WORKPLACE · INSIGHT</text>
    `;
  } else {
    // Calm Study / Lifestyle Seigaiha Hills
    scene = `
      <defs>
        <linearGradient id="mr-grad-calm" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="var(--color-primary)" stop-opacity="0.15"/>
          <stop offset="100%" stop-color="var(--color-success)" stop-opacity="0.10"/>
        </linearGradient>
      </defs>
      <rect width="640" height="92" fill="url(#mr-grad-calm)"/>
      <path d="M0 78 Q120 34 240 68 T480 58 T640 72 V92 H0 Z" fill="var(--color-primary)" fill-opacity="0.12"/>
      <circle cx="88" cy="42" r="20" fill="var(--color-surface-solid)" stroke="var(--color-primary)" stroke-width="1.8"/>
      <text x="88" y="48" text-anchor="middle" font-size="16" font-weight="700" fill="var(--color-primary)" font-family="var(--font-jp-serif)">読</text>
      <text x="124" y="48" font-size="12" font-weight="700" fill="var(--color-text-secondary)">GRADED MICRO-READER</text>
    `;
  }

  return `<div class="mr-genre-banner" aria-hidden="true"><svg viewBox="0 0 640 92" preserveAspectRatio="xMidYMid meet">${scene}</svg></div>`;
}

/* ==========================================================================
   4. Category SVG Icons & Onomatopoeia Kinetic Cues
   ========================================================================== */
export function getVocabCategoryIcon(category, size = 14) {
  const c = String(category || '').toLowerCase();
  const s = `width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"`;
  if (c === 'emosi') return `<svg ${s}><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z"/></svg>`;
  if (c === 'kerja' || c === 'bisnis') return `<svg ${s}><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>`;
  if (c === 'fisik') return `<svg ${s}><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z"/></svg>`;
  if (c === 'konektor') return `<svg ${s}><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`;
  if (c === 'percakapan') return `<svg ${s}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`;
  if (c === 'nuansa') return `<svg ${s}><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor" fill-opacity="0.22"/></svg>`;
  if (c === 'adverb') return `<svg ${s}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`;
  return `<svg ${s}><circle cx="12" cy="12" r="8"/></svg>`;
}

export function getOnomatopoeiaCue(word = '', category = '') {
  const w = String(word);
  if (/どきどき|ドキドキ|わくわく|ワクワク/.test(w)) {
    return { fxClass: 'ono-fx-heartbeat', label: 'Detak', glyph: '♥' };
  }
  if (/イライラ|びっくり|ばたばた|ぐちゃぐちゃ|がっかり|うんざり|ぼろぼろ/.test(w)) {
    return { fxClass: 'ono-fx-wiggle', label: 'Getar', glyph: '⚡' };
  }
  if (/ぴかぴか|ピカピカ|キラキラ|すっきり|さらさら|ぴったり/.test(w)) {
    return { fxClass: 'ono-fx-sparkle', label: 'Kilau', glyph: '✦' };
  }
  if (/ふわふわ|のんびり|ぼんやり|ほっと|ぐっすり|ぶらぶら|ぼちぼち/.test(w)) {
    return { fxClass: 'ono-fx-float', label: 'Melayang', glyph: '☁' };
  }
  if (/ぺらぺら|ペラペラ|どんどん|だんだん|びしょびしょ|べたべた|ざっと/.test(w)) {
    return { fxClass: 'ono-fx-ripple', label: 'Alir', glyph: '〰' };
  }
  if (category === 'kerja') {
    return { fxClass: 'ono-fx-step', label: 'Ritme', glyph: '▸' };
  }
  return { fxClass: 'ono-fx-sparkle', label: 'Nuansa', glyph: '◈' };
}
