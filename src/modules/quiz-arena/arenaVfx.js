/**
 * Shared Arcade VFX Helper & Scoped CSS Manager for quiz-arena.
 * Strictly isolated inside src/modules/quiz-arena/ via <style id="quiz-arena-fx-css">.
 * Uses GPU-accelerated CSS transforms/opacity, respects prefers-reduced-motion,
 * and cleans up all transient timers & DOM nodes on exit.
 */

const STYLE_ID = 'quiz-arena-fx-css';
const activeTimeouts = new Set();

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function trackTimeout(fn, ms) {
  const id = setTimeout(() => {
    activeTimeouts.delete(id);
    fn();
  }, ms);
  activeTimeouts.add(id);
  return id;
}

export function cleanupAllVfx() {
  for (const id of activeTimeouts) {
    clearTimeout(id);
  }
  activeTimeouts.clear();
  document.querySelectorAll('.qa-float-popup, .qa-particle, .qa-banner-overlay').forEach((el) => el.remove());
}

export function getComboAuraClass(combo) {
  if (combo >= 10) return 'qa-fever-3';
  if (combo >= 5) return 'qa-fever-2';
  if (combo >= 3) return 'qa-fever-1';
  return '';
}

export function spawnFloatPopup(anchorEl, text, kind = 'score') {
  if (!anchorEl) return;
  const rect = anchorEl.getBoundingClientRect();
  const el = document.createElement('div');
  el.className = `qa-float-popup qa-pop-${kind}`;
  el.textContent = text;
  el.style.left = `${Math.round(rect.left + rect.width / 2)}px`;
  el.style.top = `${Math.round(rect.top + Math.min(28, rect.height * 0.35))}px`;
  document.body.appendChild(el);
  trackTimeout(() => el.remove(), prefersReducedMotion() ? 450 : 920);
}

export function spawnParticleBurst(anchorEl, color = 'var(--color-primary)', count = 14) {
  if (!anchorEl || prefersReducedMotion()) return;
  const rect = anchorEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('span');
    p.className = 'qa-particle';
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
    const dist = 34 + Math.random() * 52;
    p.style.left = `${cx}px`;
    p.style.top = `${cy}px`;
    p.style.background = color;
    p.style.setProperty('--qa-dx', `${Math.round(Math.cos(angle) * dist)}px`);
    p.style.setProperty('--qa-dy', `${Math.round(Math.sin(angle) * dist)}px`);
    document.body.appendChild(p);
    trackTimeout(() => p.remove(), 650);
  }
}

export function triggerMicroShake(el) {
  if (!el || prefersReducedMotion()) return;
  el.classList.remove('qa-shake');
  void el.offsetWidth;
  el.classList.add('qa-shake');
  trackTimeout(() => el.classList.remove('qa-shake'), 380);
}

export function showTransitionBanner(hostEl, title, sub = '') {
  if (!hostEl) return;
  const banner = document.createElement('div');
  banner.className = 'qa-banner-overlay';
  banner.innerHTML = `
    <div class="qa-banner-pill">
      <div class="qa-banner-title">${title}</div>
      ${sub ? `<div class="qa-banner-sub">${sub}</div>` : ''}
    </div>
  `;
  hostEl.style.position = hostEl.style.position || 'relative';
  hostEl.appendChild(banner);
  trackTimeout(() => banner.remove(), prefersReducedMotion() ? 700 : 1250);
}

export function injectArenaStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    /* Scoped Arcade Lobby Cards & Parallax SVG Layers */
    .qa-hub-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 16px;
    }

    .qa-game-card {
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      padding: 15px 16px 16px;
      overflow: hidden;
      transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms ease, box-shadow 220ms ease;
    }

    .qa-game-card::before {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      padding: 1px;
      background: linear-gradient(135deg, var(--color-primary-soft), transparent 55%, var(--color-hanko-soft));
      -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
      -webkit-mask-composite: xor;
      mask-composite: exclude;
      opacity: 0;
      pointer-events: none;
      transition: opacity 220ms ease;
    }

    .qa-game-card:hover {
      transform: translateY(-4px);
      border-color: var(--color-primary);
      box-shadow: 0 14px 28px -10px rgba(15, 118, 110, 0.28);
    }

    .qa-game-card:hover::before {
      opacity: 1;
    }

    .qa-card-stage {
      position: relative;
      border-radius: var(--radius-md);
      background: var(--color-surface-subtle);
      border: 1px solid var(--color-border);
      padding: 6px;
      margin-bottom: 12px;
      overflow: hidden;
    }

    .qa-card-svg {
      display: block;
      width: 100%;
      height: 92px;
    }

    .qa-layer-bg, .qa-layer-mid, .qa-layer-fg {
      transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1);
      transform-origin: center;
    }

    .qa-game-card:hover .qa-layer-bg { transform: scale(1.03); }
    .qa-game-card:hover .qa-layer-mid { transform: translateY(-2px); }
    .qa-game-card:hover .qa-layer-fg { transform: translateY(-4px) scale(1.04); }

    .qa-rank-pill {
      position: absolute;
      top: 7px;
      right: 7px;
      padding: 2px 7px;
      border-radius: 6px;
      font-size: 10.5px;
      font-weight: 800;
      background: var(--color-surface-solid);
      border: 1px solid var(--color-border-strong);
      color: var(--color-primary);
    }

    .qa-spark {
      animation: qaSparkPulse 1.8s ease-in-out infinite;
      transform-origin: center;
    }

    /* Dynamic Combo / Fever Mode Auras */
    .qa-fever-1 {
      border-color: var(--color-primary) !important;
      box-shadow: 0 0 0 2px var(--color-primary-soft), 0 0 20px -4px rgba(15, 118, 110, 0.35) !important;
    }

    .qa-fever-2 {
      border-color: var(--color-amber) !important;
      box-shadow: 0 0 0 2px var(--color-amber-soft), 0 0 24px -4px rgba(180, 106, 40, 0.45) !important;
    }

    .qa-fever-3 {
      border-color: var(--color-hanko) !important;
      box-shadow: 0 0 0 3px var(--color-hanko-soft), 0 0 30px -2px rgba(200, 75, 49, 0.52) !important;
    }

    /* Floating Score / Damage Popups */
    .qa-float-popup {
      position: fixed;
      z-index: 300;
      pointer-events: none;
      font-weight: 800;
      font-size: 16px;
      letter-spacing: 0.02em;
      transform: translate(-50%, 0);
      animation: qaFloatUp 900ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
      text-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
    }

    .qa-pop-score { color: var(--color-primary); }
    .qa-pop-crit { color: var(--color-amber-bright); font-size: 19px; }
    .qa-pop-combo { color: var(--color-primary-light); font-size: 18px; }
    .qa-pop-miss { color: var(--color-hanko); font-size: 17px; }

    /* Celebratory Particle Burst */
    .qa-particle {
      position: fixed;
      z-index: 295;
      width: 7px;
      height: 7px;
      border-radius: 50%;
      pointer-events: none;
      animation: qaBurst 620ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    /* Micro Screen-Shake */
    .qa-shake {
      animation: qaShake 360ms ease;
    }

    /* Transition Banner ("WAVE 2", "RUSH HOUR!", "FORGED!", "KO!") */
    .qa-banner-overlay {
      position: absolute;
      inset: 0;
      z-index: 40;
      display: flex;
      align-items: center;
      justify-content: center;
      pointer-events: none;
      animation: qaBannerFade 1200ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    .qa-banner-pill {
      padding: 12px 26px;
      border-radius: 12px;
      background: rgba(11, 16, 23, 0.88);
      border: 1.5px solid var(--color-primary);
      text-align: center;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.38);
    }

    .qa-banner-title {
      font-family: var(--font-jp-serif);
      font-size: 22px;
      font-weight: 800;
      color: #FFFFFF;
      letter-spacing: 0.06em;
    }

    .qa-banner-sub {
      font-size: 11.5px;
      color: #6AD8CE;
      margin-top: 2px;
    }

    /* Per-Game Specialized Visual FX */
    /* 1. Kanji Forge Furnace & Hammer Strike */
    .qa-forge-furnace {
      position: relative;
      background: radial-gradient(80% 70% at 50% 100%, rgba(200, 75, 49, 0.16) 0%, transparent 72%);
      border-radius: var(--radius-md);
      padding: 14px;
      border: 1px solid var(--color-border);
    }

    .qa-forge-heat-bar {
      height: 6px;
      border-radius: 999px;
      background: var(--color-surface-inset);
      overflow: hidden;
    }

    .qa-forge-heat-fill {
      height: 100%;
      background: linear-gradient(90deg, var(--color-primary), var(--color-amber), var(--color-hanko));
      transition: width 320ms ease;
    }

    .qa-hammer-slam {
      animation: qaStampSlam 340ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    /* 2. Konbini Shift Tray Slide & Mood Animation */
    .qa-tray-slide {
      animation: qaSlideInRight 280ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .qa-cash-flash {
      animation: qaCashFlash 420ms ease;
    }

    .qa-mood-angry {
      animation: qaShake 420ms ease infinite;
    }

    /* 3. Kanji Impostor Spotlight Sweep & EXPOSED Stamp */
    .qa-spotlight-stage {
      position: relative;
      overflow: hidden;
      padding: 12px;
      border-radius: var(--radius-md);
      background: var(--color-surface-subtle);
    }

    .qa-spotlight-stage::after {
      content: "";
      position: absolute;
      inset: 0;
      background: linear-gradient(110deg, transparent 32%, rgba(42, 179, 166, 0.11) 50%, transparent 68%);
      transform: translateX(-100%);
      animation: qaSpotlightSweep 4.5s ease-in-out infinite;
      pointer-events: none;
    }

    .qa-stamp-slam {
      display: inline-block;
      padding: 3px 10px;
      border: 2px solid var(--color-hanko);
      border-radius: 6px;
      color: var(--color-hanko);
      font-weight: 800;
      font-size: 12px;
      letter-spacing: 0.08em;
      transform: rotate(-6deg);
      animation: qaStampSlam 320ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    /* 4. Particle Detective Evidence Board */
    .qa-evidence-board {
      position: relative;
      background-image: radial-gradient(var(--color-border-strong) 1px, transparent 1px);
      background-size: 16px 16px;
      border: 1px dashed var(--color-border-strong);
      border-radius: var(--radius-md);
      padding: 18px 16px;
    }

    .qa-evidence-token {
      position: relative;
      transition: transform 150ms ease, border-color 150ms ease, box-shadow 150ms ease;
    }

    .qa-evidence-token:hover:not(:disabled) {
      transform: translateY(-2px);
      border-color: var(--color-primary) !important;
      box-shadow: 0 4px 12px rgba(15, 118, 110, 0.22);
    }

    /* 5. Shiritori VS Tug-of-War & Fighter Lunge */
    .qa-vs-bar-track {
      height: 10px;
      border-radius: 999px;
      background: var(--color-hanko-soft);
      border: 1px solid var(--color-border-strong);
      overflow: hidden;
    }

    .qa-vs-bar-fill {
      height: 100%;
      background: var(--grad-xp);
      transition: width 360ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .qa-lunge-right { animation: qaLungeRight 340ms ease; }
    .qa-lunge-left { animation: qaLungeLeft 340ms ease; }

    /* Keyframes (GPU-accelerated transforms & opacity) */
    @keyframes qaSparkPulse {
      0%, 100% { opacity: 0.45; transform: scale(0.85); }
      50% { opacity: 1; transform: scale(1.25); }
    }
    @keyframes qaFloatUp {
      0% { opacity: 0; transform: translate(-50%, 8px) scale(0.85); }
      20% { opacity: 1; transform: translate(-50%, -6px) scale(1.08); }
      100% { opacity: 0; transform: translate(-50%, -44px) scale(0.95); }
    }
    @keyframes qaBurst {
      0% { opacity: 1; transform: translate(0, 0) scale(1); }
      100% { opacity: 0; transform: translate(var(--qa-dx), var(--qa-dy)) scale(0.2); }
    }
    @keyframes qaShake {
      0%, 100% { transform: translateX(0); }
      20% { transform: translateX(-6px); }
      40% { transform: translateX(6px); }
      60% { transform: translateX(-4px); }
      80% { transform: translateX(3px); }
    }
    @keyframes qaBannerFade {
      0% { opacity: 0; transform: scale(0.88); }
      18% { opacity: 1; transform: scale(1.02); }
      78% { opacity: 1; transform: scale(1); }
      100% { opacity: 0; transform: scale(1.05); }
    }
    @keyframes qaStampSlam {
      0% { opacity: 0; transform: scale(1.7) rotate(-14deg); }
      70% { opacity: 1; transform: scale(0.92) rotate(-5deg); }
      100% { opacity: 1; transform: scale(1) rotate(-6deg); }
    }
    @keyframes qaSlideInRight {
      from { opacity: 0; transform: translateX(16px); }
      to { opacity: 1; transform: translateX(0); }
    }
    @keyframes qaCashFlash {
      0% { transform: scale(0.98); opacity: 0.72; }
      45% { transform: scale(1.02); opacity: 1; }
      100% { transform: scale(1); opacity: 1; }
    }
    @keyframes qaSpotlightSweep {
      0%, 60% { transform: translateX(-110%); }
      100% { transform: translateX(120%); }
    }
    @keyframes qaLungeRight {
      0%, 100% { transform: translateX(0); }
      40% { transform: translateX(14px) scale(1.08); }
    }
    @keyframes qaLungeLeft {
      0%, 100% { transform: translateX(0); }
      40% { transform: translateX(-14px) scale(1.08); }
    }

    @media (prefers-reduced-motion: reduce) {
      .qa-game-card, .qa-layer-bg, .qa-layer-mid, .qa-layer-fg,
      .qa-spark, .qa-float-popup, .qa-particle, .qa-shake,
      .qa-banner-overlay, .qa-hammer-slam, .qa-tray-slide,
      .qa-cash-flash, .qa-mood-angry, .qa-spotlight-stage::after,
      .qa-stamp-slam, .qa-lunge-right, .qa-lunge-left {
        animation: none !important;
        transition: none !important;
      }
    }
  `;
  document.head.appendChild(style);
}

export function removeArenaStyles() {
  cleanupAllVfx();
  document.getElementById(STYLE_ID)?.remove();
}
