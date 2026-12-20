/**
 * Shodō Studio Visuals & Canvas Engine (src/modules/kanji-writing/shodoVisuals.js)
 * - Scoped CSS injection (<style id="kanji-writing-fx-css">)
 * - Theme-aware Hanshi paper, crosshairs, corner framing & ink palettes (Light Sumi / Dark Luminous)
 * - Velocity-based tapered brush renderer (preserves exact 109x109 coords for strokeMatcher.js)
 * - Animated ghost comet, pulsing start-point markers & numbered directional arrows
 * - Match ink-spark/glow VFX, error shake + ghost hint overlay
 * - Celebratory Hanko Calligraphy Grade Stamp (優 / 良 / 可) & Accuracy Breakdown Bar
 */

const STYLE_ID = 'kanji-writing-fx-css';

const SHODO_CSS = `
/* ===== Shodō Studio Scoped Styles (#kanji-writing-fx-css) ===== */
.shodo-paper-frame {
  position: relative;
  width: 100%;
  max-width: 468px;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 12px;
  border-radius: 14px;
  border: 1.5px solid rgba(139, 108, 72, 0.28);
  background:
    radial-gradient(circle at 30% 25%, rgba(255, 253, 248, 0.96) 0%, rgba(247, 241, 229, 0.94) 68%, rgba(238, 229, 212, 0.96) 100%);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.85),
    inset 0 0 28px rgba(139, 108, 72, 0.08),
    0 8px 24px -10px rgba(22, 28, 36, 0.14);
  transition: border-color 220ms ease, box-shadow 220ms ease, background 260ms ease;
  user-select: none;
  -webkit-user-select: none;
}

[data-theme="dark"] .shodo-paper-frame {
  border-color: rgba(148, 163, 184, 0.24);
  background:
    radial-gradient(circle at 32% 24%, rgba(24, 34, 49, 0.96) 0%, rgba(16, 23, 35, 0.97) 68%, rgba(11, 16, 25, 0.98) 100%);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.06),
    inset 0 0 34px rgba(0, 0, 0, 0.45),
    0 12px 30px -12px rgba(0, 0, 0, 0.65);
}

.shodo-paper-frame.shodo-match-pulse {
  border-color: rgba(15, 118, 110, 0.58);
  box-shadow:
    inset 0 0 24px rgba(15, 118, 110, 0.08),
    0 0 0 3px rgba(15, 118, 110, 0.14),
    0 8px 24px -10px rgba(15, 118, 110, 0.2);
}

[data-theme="dark"] .shodo-paper-frame.shodo-match-pulse {
  border-color: rgba(229, 170, 110, 0.55);
  box-shadow:
    inset 0 0 28px rgba(229, 170, 110, 0.09),
    0 0 0 3px rgba(229, 170, 110, 0.16),
    0 12px 30px -12px rgba(0, 0, 0, 0.65);
}

.shodo-paper-frame.shodo-shake {
  animation: shodo-shake 360ms cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
  border-color: rgba(200, 75, 49, 0.68);
  box-shadow:
    inset 0 0 24px rgba(200, 75, 49, 0.12),
    0 0 0 3px rgba(200, 75, 49, 0.18);
}

@keyframes shodo-shake {
  0%, 100% { transform: translate3d(0, 0, 0); }
  18% { transform: translate3d(-6px, 0, 0); }
  36% { transform: translate3d(5px, 0, 0); }
  54% { transform: translate3d(-4px, 0, 0); }
  72% { transform: translate3d(3px, 0, 0); }
  88% { transform: translate3d(-1.5px, 0, 0); }
}

/* Decorative Hanshi Corner Framing Brackets */
.shodo-corner {
  position: absolute;
  width: 14px;
  height: 14px;
  pointer-events: none;
  border-color: rgba(139, 108, 72, 0.42);
  border-style: solid;
  border-width: 0;
}

[data-theme="dark"] .shodo-corner {
  border-color: rgba(229, 170, 110, 0.36);
}

.shodo-corner.tl { top: 6px; left: 6px; border-top-width: 2px; border-left-width: 2px; border-top-left-radius: 4px; }
.shodo-corner.tr { top: 6px; right: 6px; border-top-width: 2px; border-right-width: 2px; border-top-right-radius: 4px; }
.shodo-corner.bl { bottom: 6px; left: 6px; border-bottom-width: 2px; border-left-width: 2px; border-bottom-left-radius: 4px; }
.shodo-corner.br { bottom: 6px; right: 6px; border-bottom-width: 2px; border-right-width: 2px; border-bottom-right-radius: 4px; }

#kanji-draw-canvas {
  display: block;
  border-radius: 8px;
  cursor: crosshair;
  touch-action: none;
}

/* Celebratory Hanko Stamp on the Paper */
.shodo-hanko-stamp {
  position: absolute;
  right: 18px;
  bottom: 18px;
  pointer-events: none;
  z-index: 4;
  transform-origin: center center;
  animation: shodo-hanko-slam 480ms cubic-bezier(0.18, 0.89, 0.32, 1.28) both;
  filter: drop-shadow(0 4px 10px rgba(200, 75, 49, 0.28));
}

[data-theme="dark"] .shodo-hanko-stamp {
  filter: drop-shadow(0 4px 14px rgba(224, 108, 83, 0.42));
}

@keyframes shodo-hanko-slam {
  0% {
    opacity: 0;
    transform: scale(1.75) rotate(-14deg);
  }
  58% {
    opacity: 1;
    transform: scale(0.92) rotate(-5deg);
  }
  80% {
    transform: scale(1.04) rotate(-6.5deg);
  }
  100% {
    opacity: 0.94;
    transform: scale(1) rotate(-6deg);
  }
}

/* Calligraphy Grade & Accuracy Breakdown Card */
.shodo-grade-card {
  width: 100%;
  max-width: 468px;
  margin-top: 12px;
  padding: 12px 14px;
  border-radius: 12px;
  border: 1px solid var(--color-border-strong);
  background: var(--color-surface-subtle);
  animation: shodo-grade-enter 320ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

@keyframes shodo-grade-enter {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}

.shodo-grade-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 8px;
}

.shodo-grade-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.shodo-grade-seal-mini {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 6px;
  border: 2px solid var(--color-hanko);
  color: var(--color-hanko);
  font-family: var(--font-jp-serif);
  font-size: 16px;
  font-weight: 800;
  line-height: 1;
  background: var(--color-hanko-soft);
}

.shodo-acc-bar-track {
  width: 100%;
  height: 8px;
  border-radius: 999px;
  background: var(--color-surface-inset);
  overflow: hidden;
  margin-bottom: 10px;
}

.shodo-acc-bar-fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #0F766E 0%, #14B8A6 65%, #D99552 100%);
  transition: width 520ms cubic-bezier(0.22, 1, 0.36, 1);
}

[data-theme="dark"] .shodo-acc-bar-fill {
  background: linear-gradient(90deg, #1E968B 0%, #4CC9BD 60%, #E5AA6E 100%);
}

.shodo-stroke-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.shodo-stroke-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 7px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  border: 1px solid var(--color-border);
  background: var(--color-surface-solid);
  color: var(--color-text-secondary);
}

.shodo-stroke-chip.tier-high {
  border-color: rgba(15, 118, 110, 0.35);
  color: var(--color-success-text);
  background: var(--color-success-soft);
}

.shodo-stroke-chip.tier-mid {
  border-color: rgba(180, 106, 40, 0.35);
  color: var(--color-amber-text);
  background: var(--color-amber-soft);
}

.shodo-studio-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  max-width: 468px;
  margin-bottom: 8px;
  gap: 8px;
}

.shodo-stroke-dots {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;
}

.shodo-stroke-dot {
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: var(--color-border-strong);
  transition: transform 180ms ease, background-color 180ms ease;
}

.shodo-stroke-dot.done {
  background: var(--color-primary);
}

.shodo-stroke-dot.current {
  background: var(--color-hanko);
  transform: scale(1.3);
}
`;

export function injectShodoStyles() {
  if (typeof document === 'undefined') return;
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = SHODO_CSS;
  document.head.appendChild(style);
}

export function isDarkTheme() {
  if (typeof document === 'undefined') return false;
  return (
    document.documentElement.getAttribute('data-theme') === 'dark' ||
    document.body?.getAttribute('data-theme') === 'dark'
  );
}

export function getShodoPalette() {
  if (isDarkTheme()) {
    return {
      dark: true,
      paperInner: '#131C29',
      paperOuter: '#0D141F',
      gridOuter: 'rgba(148, 163, 184, 0.24)',
      gridCross: 'rgba(148, 163, 184, 0.22)',
      gridDiag: 'rgba(148, 163, 184, 0.08)',
      traceGhost: 'rgba(42, 179, 166, 0.19)',
      completedInk: '#F1F5F9',
      completedShadow: 'rgba(229, 170, 110, 0.34)',
      activeInk: '#F8FAFC',
      activeShadow: 'rgba(229, 170, 110, 0.50)',
      hintPath: 'rgba(229, 170, 110, 0.56)',
      errorPath: 'rgba(240, 118, 92, 0.78)',
      arrowFill: '#E5AA6E',
      cometHead: '#FFF3D6',
      cometGlow: 'rgba(229, 170, 110, 0.85)',
      cometTail: 'rgba(229, 170, 110, 0.52)',
      startBg: '#E06C53',
      startPulse: 'rgba(229, 170, 110, 0.45)',
      startText: '#0B1017',
      matchGlow: 'rgba(229, 170, 110, 0.72)',
      sparkColors: ['#FFF3D6', '#E5AA6E', '#4CC9BD', '#E06C53']
    };
  }
  return {
    dark: false,
    paperInner: '#FFFDF8',
    paperOuter: '#F4ECDD',
    gridOuter: 'rgba(139, 108, 72, 0.26)',
    gridCross: 'rgba(139, 108, 72, 0.24)',
    gridDiag: 'rgba(139, 108, 72, 0.09)',
    traceGhost: 'rgba(15, 118, 110, 0.15)',
    completedInk: '#151A22',
    completedShadow: 'rgba(21, 26, 34, 0.18)',
    activeInk: '#121820',
    activeShadow: 'rgba(15, 118, 110, 0.25)',
    hintPath: 'rgba(200, 75, 49, 0.48)',
    errorPath: 'rgba(200, 75, 49, 0.74)',
    arrowFill: '#C84B31',
    cometHead: '#C84B31',
    cometGlow: 'rgba(200, 75, 49, 0.72)',
    cometTail: 'rgba(217, 119, 6, 0.46)',
    startBg: '#C84B31',
    startPulse: 'rgba(200, 75, 49, 0.36)',
    startText: '#FFFFFF',
    matchGlow: 'rgba(15, 118, 110, 0.62)',
    sparkColors: ['#0F766E', '#14B8A6', '#D97706', '#C84B31']
  };
}

export function getCalligraphyGrade(avgAcc) {
  if (avgAcc >= 90) {
    return { kanji: '優', romaji: 'Yū', label: 'Sangat Presisi', color: '#C84B31' };
  }
  if (avgAcc >= 78) {
    return { kanji: '良', romaji: 'Ryō', label: 'Kaligrafi Baik', color: '#C84B31' };
  }
  return { kanji: '可', romaji: 'Ka', label: 'Cukup Baik', color: '#B46A28' };
}

/**
 * Renders an authentic carved vermilion Hanko Stamp SVG to sit on the Hanshi paper.
 */
export function renderHankoStampSvg(avgAcc) {
  const grade = getCalligraphyGrade(avgAcc);
  return `
    <div class="shodo-hanko-stamp" aria-label="Nilai Kaligrafi ${grade.kanji} (${grade.label})">
      <svg width="66" height="66" viewBox="0 0 66 66" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="4" y="4" width="58" height="58" rx="9" fill="rgba(200, 75, 49, 0.10)" stroke="${grade.color}" stroke-width="3.2"/>
        <rect x="9" y="9" width="48" height="48" rx="5.5" stroke="${grade.color}" stroke-width="1.2" stroke-dasharray="18 2 14 1.5"/>
        <text x="33" y="43" text-anchor="middle" fill="${grade.color}" font-family="'Shippori Mincho', 'Yu Mincho', serif" font-size="31" font-weight="800">${grade.kanji}</text>
      </svg>
    </div>
  `;
}

/**
 * Renders the celebratory Calligraphy Grade & Accuracy Breakdown Bar below the canvas.
 */
export function renderGradeBreakdownHtml(strokeScores, char) {
  if (!Array.isArray(strokeScores) || strokeScores.length === 0) return '';
  const avgAcc = Math.round(strokeScores.reduce((a, b) => a + b, 0) / strokeScores.length);
  const grade = getCalligraphyGrade(avgAcc);

  const chips = strokeScores
    .map((sc, idx) => {
      const tier = sc >= 88 ? 'tier-high' : sc >= 75 ? 'tier-mid' : '';
      return `<span class="shodo-stroke-chip ${tier}">#${idx + 1} <strong>${sc}%</strong></span>`;
    })
    .join('');

  return `
    <div class="shodo-grade-card" role="status" aria-live="polite">
      <div class="shodo-grade-header">
        <div class="shodo-grade-badge">
          <span class="shodo-grade-seal-mini">${grade.kanji}</span>
          <div>
            <div style="font-size: 13px; font-weight: 700;">
              ${grade.label} · <span class="jp-serif">${char}</span>
            </div>
            <div class="text-xs text-muted">Nilai Shodō (${grade.romaji}) · +15 XP</div>
          </div>
        </div>
        <div style="text-align: right;">
          <div style="font-size: 18px; font-weight: 800; color: var(--color-primary); line-height: 1.1;">${avgAcc}%</div>
          <div class="text-xs text-muted">Rata-rata</div>
        </div>
      </div>
      <div class="shodo-acc-bar-track" aria-label="Akurasi rata-rata ${avgAcc}%">
        <div class="shodo-acc-bar-fill" style="width: ${Math.max(8, Math.min(100, avgAcc))}%;"></div>
      </div>
      <div class="shodo-stroke-chips">${chips}</div>
    </div>
  `;
}

/**
 * Interpolates a point & tangent angle along a stroke's 24-sample array for t in [0, 1].
 */
function sampleStrokeAt(samples, t) {
  if (!samples || samples.length === 0) return null;
  if (samples.length === 1) return { x: samples[0].x, y: samples[0].y, angle: 0 };
  const clamped = Math.max(0, Math.min(1, t));
  const scaled = clamped * (samples.length - 1);
  const idx = Math.min(samples.length - 2, Math.floor(scaled));
  const frac = scaled - idx;
  const a = samples[idx];
  const b = samples[idx + 1];
  const x = a.x + (b.x - a.x) * frac;
  const y = a.y + (b.y - a.y) * frac;
  const angle = Math.atan2(b.y - a.y, b.x - a.x);
  return { x, y, angle };
}

/**
 * Creates a 60fps HiDPI Shodō Canvas Controller attached to `canvasEl`.
 * Preserves exact 109x109 coordinates passed to `onStrokeComplete`.
 */
export function createShodoCanvas(canvasEl, options) {
  injectShodoStyles();

  const {
    strokes = [],
    completedCount = 0,
    mode = 'trace',
    showHint = false,
    pendingFx = null,
    onStrokeComplete
  } = options;

  const ctx = canvasEl.getContext('2d');
  let dpr = Math.min(window.devicePixelRatio || 1, 3);
  const avail = canvasEl.parentElement ? Math.max(260, canvasEl.parentElement.clientWidth - 28) : 440;
  let cssSize = Math.min(440, avail);
  let scaleToCss = cssSize / 109;

  function applyCanvasSize(nextCssSize) {
    dpr = Math.min(window.devicePixelRatio || 1, 3);
    cssSize = nextCssSize;
    canvasEl.width = Math.round(cssSize * dpr);
    canvasEl.height = Math.round(cssSize * dpr);
    canvasEl.style.width = `${cssSize}px`;
    canvasEl.style.height = `${cssSize}px`;
    canvasEl.style.touchAction = 'none';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    scaleToCss = cssSize / 109;
  }

  applyCanvasSize(cssSize);

  // Pre-build Path2D objects once for crisp 60fps rendering
  const path2Ds = strokes.map((s) => {
    try {
      return new Path2D(s.d);
    } catch {
      return null;
    }
  });

  // Pointer & velocity-taper brush state
  let isDrawing = false;
  let activePoints109 = []; // Exact 109x109 coords for strokeMatcher.js
  let activeBrushPts = []; // { x, y, r } in CSS px for tapered rendering
  let lastPointerCss = null;
  let lastPointerTime = 0;
  let smoothedVel = 0;

  // Animation & VFX state
  let rafId = null;
  let destroyed = false;

  // Comet guide animation state
  let cometActive = Boolean(showHint);
  let cometStartAt = performance.now();
  let cometLoopsRemaining = showHint ? Infinity : 0;
  const COMET_DURATION_MS = 1150;
  const COMET_PAUSE_MS = 280;

  // Match glow & ink sparks VFX
  let matchGlow = null; // { path2D, startAt, duration }
  let sparks = []; // { x, y, vx, vy, r, color, born, life }

  // Error ghost hint overlay (temporary fade-out in guided/blind mode)
  let errorGhost = null; // { strokeIdx, startAt, duration }

  function spawnMatchFx(strokeIdx) {
    const stroke = strokes[strokeIdx];
    const p2d = path2Ds[strokeIdx];
    if (!stroke || !p2d) return;
    const now = performance.now();
    const pal = getShodoPalette();
    matchGlow = { path2D: p2d, startAt: now, duration: 560 };

    const samples = stroke.samples || [];
    const count = Math.min(16, Math.max(8, Math.round((stroke.length || 30) / 4)));
    for (let i = 0; i < count; i++) {
      const t = count > 1 ? i / (count - 1) : 0.5;
      const pt = sampleStrokeAt(samples, t);
      if (!pt) continue;
      const spreadAngle = Math.random() * Math.PI * 2;
      const speed = 18 + Math.random() * 44;
      sparks.push({
        x: pt.x * scaleToCss,
        y: pt.y * scaleToCss,
        vx: Math.cos(spreadAngle) * speed,
        vy: Math.sin(spreadAngle) * speed - 10,
        r: 1.8 + Math.random() * 2.4,
        color: pal.sparkColors[i % pal.sparkColors.length],
        born: now,
        life: 440 + Math.random() * 260
      });
    }
    ensureLoop();
  }

  function triggerCometDemo(loops = 2) {
    if (!strokes[completedCount]) return;
    cometActive = true;
    cometStartAt = performance.now();
    cometLoopsRemaining = loops;
    ensureLoop();
  }

  function triggerErrorGhost(strokeIdx) {
    const now = performance.now();
    errorGhost = { strokeIdx, startAt: now, duration: 1950 };
    triggerCometDemo(1);
    ensureLoop();
  }

  // Trigger any pending VFX passed from the parent state transition
  if (pendingFx) {
    if (pendingFx.type === 'match' && typeof pendingFx.strokeIdx === 'number') {
      spawnMatchFx(pendingFx.strokeIdx);
    } else if (pendingFx.type === 'error' && typeof pendingFx.strokeIdx === 'number') {
      triggerErrorGhost(pendingFx.strokeIdx);
    } else if (pendingFx.type === 'demo') {
      triggerCometDemo(2);
    }
  }

  function drawHanshiPaper(pal) {
    // Subtle radial paper vignette
    const grad = ctx.createRadialGradient(
      cssSize * 0.35, cssSize * 0.3, cssSize * 0.06,
      cssSize * 0.5, cssSize * 0.5, cssSize * 0.78
    );
    grad.addColorStop(0, pal.paperInner);
    grad.addColorStop(1, pal.paperOuter);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, cssSize, cssSize);

    const pad = Math.round(cssSize * 0.045);
    const inner = cssSize - pad * 2;
    const mid = cssSize / 2;

    ctx.save();
    // Subtle inner Hanshi framing box
    ctx.strokeStyle = pal.gridOuter;
    ctx.lineWidth = 1;
    ctx.strokeRect(pad + 0.5, pad + 0.5, inner - 1, inner - 1);

    // Faint diagonal balance lines (Kome-ji 米字 calligraphy guide)
    ctx.strokeStyle = pal.gridDiag;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 6]);
    ctx.beginPath();
    ctx.moveTo(pad, pad);
    ctx.lineTo(cssSize - pad, cssSize - pad);
    ctx.moveTo(cssSize - pad, pad);
    ctx.lineTo(pad, cssSize - pad);
    ctx.stroke();

    // Primary center crosshairs
    ctx.strokeStyle = pal.gridCross;
    ctx.lineWidth = 1.1;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(mid, pad);
    ctx.lineTo(mid, cssSize - pad);
    ctx.moveTo(pad, mid);
    ctx.lineTo(cssSize - pad, mid);
    ctx.stroke();

    // Subtle center intersection dot
    ctx.setLineDash([]);
    ctx.fillStyle = pal.gridOuter;
    ctx.beginPath();
    ctx.arc(mid, mid, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSvgPath(p2d, color, width, dashed = false, shadowColor = null, shadowBlur = 0) {
    if (!p2d) return;
    ctx.save();
    ctx.scale(scaleToCss, scaleToCss);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (dashed) ctx.setLineDash([2.4, 2.6]);
    if (shadowColor && shadowBlur > 0) {
      ctx.shadowColor = shadowColor;
      ctx.shadowBlur = shadowBlur;
    }
    ctx.stroke(p2d);
    ctx.restore();
  }

  function drawDirectionArrow(x, y, angle, color, size = 7) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(size, 0);
    ctx.lineTo(-size * 0.72, -size * 0.62);
    ctx.lineTo(-size * 0.35, 0);
    ctx.lineTo(-size * 0.72, size * 0.62);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawStartMarker(stroke, strokeNum, pal, now, alpha = 1) {
    const sx = stroke.start.x * scaleToCss;
    const sy = stroke.start.y * scaleToCss;
    const pulsePhase = (now % 1400) / 1400; // 0..1
    const pulseRadius = 10 + pulsePhase * 12;
    const pulseAlpha = (1 - pulsePhase) * 0.75 * alpha;

    ctx.save();
    ctx.globalAlpha = pulseAlpha;
    ctx.strokeStyle = pal.startPulse;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(sx, sy, pulseRadius, 0, Math.PI * 2);
    ctx.stroke();

    // Numbered badge
    ctx.globalAlpha = alpha;
    ctx.fillStyle = pal.startBg;
    ctx.shadowColor = pal.startPulse;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(sx, sy, 10.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.fillStyle = pal.startText;
    ctx.font = '700 11px var(--font-sans, sans-serif)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(strokeNum), sx, sy + 0.5);
    ctx.restore();
  }

  function drawTargetDirectionArrows(stroke, pal, alpha = 1) {
    const samples = stroke.samples;
    if (!samples || samples.length < 3 || (stroke.length || 0) < 12) return;
    ctx.save();
    ctx.globalAlpha = alpha * 0.85;
    // Arrow near 35% and near end (88%) for clear direction reading
    const positions = (stroke.length || 0) > 36 ? [0.35, 0.86] : [0.78];
    for (const pos of positions) {
      const pt = sampleStrokeAt(samples, pos);
      if (pt) {
        drawDirectionArrow(pt.x * scaleToCss, pt.y * scaleToCss, pt.angle, pal.arrowFill, 6.2);
      }
    }
    ctx.restore();
  }

  function drawComet(stroke, pal, now) {
    const samples = stroke.samples;
    if (!samples || samples.length < 2) return false;

    const cycleMs = COMET_DURATION_MS + COMET_PAUSE_MS;
    const elapsed = now - cometStartAt;
    const completedCycles = Math.floor(elapsed / cycleMs);

    if (completedCycles >= cometLoopsRemaining) {
      cometActive = false;
      return false;
    }

    const cycleT = (elapsed % cycleMs) / COMET_DURATION_MS;
    if (cycleT > 1) return true; // Brief pause between loops

    // Smooth ease-in-out cubic
    const t = cycleT < 0.5
      ? 4 * cycleT * cycleT * cycleT
      : 1 - Math.pow(-2 * cycleT + 2, 3) / 2;

    const tailSteps = 14;
    const tailSpan = 0.24;

    ctx.save();
    // Draw glowing tapered tail
    for (let i = tailSteps; i >= 1; i--) {
      const segT = Math.max(0, t - (i / tailSteps) * tailSpan);
      const pt = sampleStrokeAt(samples, segT);
      if (!pt) continue;
      const fade = 1 - i / (tailSteps + 1);
      ctx.fillStyle = pal.cometTail;
      ctx.globalAlpha = fade * 0.65;
      ctx.beginPath();
      ctx.arc(pt.x * scaleToCss, pt.y * scaleToCss, 2.2 + fade * 4.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bright comet head
    const head = sampleStrokeAt(samples, t);
    if (head) {
      const hx = head.x * scaleToCss;
      const hy = head.y * scaleToCss;
      ctx.globalAlpha = 1;
      ctx.shadowColor = pal.cometGlow;
      ctx.shadowBlur = 14;
      ctx.fillStyle = pal.cometHead;
      ctx.beginPath();
      ctx.arc(hx, hy, 5.8, 0, Math.PI * 2);
      ctx.fill();

      // Inner bright core
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#FFFFFF';
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.arc(hx, hy, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return true;
  }

  /**
   * Velocity-based tapered brush rendering (silky ink stroke with thick starts/stops & sleek sweeps).
   */
  function drawTaperedActiveStroke(pal) {
    const pts = activeBrushPts;
    if (pts.length === 0) return;

    ctx.save();
    ctx.fillStyle = pal.activeInk;
    ctx.shadowColor = pal.activeShadow;
    ctx.shadowBlur = pal.dark ? 8 : 3;

    if (pts.length === 1) {
      ctx.beginPath();
      ctx.arc(pts[0].x, pts[0].y, pts[0].r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1];
      const b = pts[i];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      const steps = Math.max(1, Math.ceil(dist / 2.2));
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const x = a.x + dx * t;
        const y = a.y + dy * t;
        const r = a.r + (b.r - a.r) * t;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawMatchAndSparks(pal, now) {
    let stillAnimating = false;

    if (matchGlow) {
      const p = (now - matchGlow.startAt) / matchGlow.duration;
      if (p < 1) {
        stillAnimating = true;
        const alpha = Math.sin(p * Math.PI); // Smooth swell and fade
        ctx.save();
        ctx.globalAlpha = alpha * 0.85;
        drawSvgPath(matchGlow.path2D, pal.matchGlow, 7.6 + alpha * 3, false, pal.matchGlow, 14);
        ctx.restore();
      } else {
        matchGlow = null;
      }
    }

    if (sparks.length > 0) {
      const alive = [];
      ctx.save();
      for (const sp of sparks) {
        const age = now - sp.born;
        if (age >= sp.life) continue;
        stillAnimating = true;
        alive.push(sp);
        const p = age / sp.life;
        const dtSec = age / 1000;
        const x = sp.x + sp.vx * dtSec;
        const y = sp.y + sp.vy * dtSec + 18 * dtSec * dtSec;
        ctx.globalAlpha = (1 - p) * 0.92;
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(x, y, sp.r * (1 - p * 0.45), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      sparks = alive;
    }

    return stillAnimating;
  }

  function renderFrame(now = performance.now()) {
    if (destroyed) return;
    const pal = getShodoPalette();
    ctx.clearRect(0, 0, cssSize, cssSize);

    // 1. Tactile Hanshi calligraphy paper & crosshairs
    drawHanshiPaper(pal);

    // 2. Full kanji ghost underlay in Trace mode
    if (mode === 'trace') {
      for (let i = 0; i < path2Ds.length; i++) {
        drawSvgPath(path2Ds[i], pal.traceGhost, 5.6);
      }
    }

    // 3. Completed strokes in rich Sumi / Luminous ink
    for (let i = 0; i < completedCount && i < path2Ds.length; i++) {
      drawSvgPath(path2Ds[i], pal.completedInk, 5.4, false, pal.completedShadow, pal.dark ? 6 : 2);
    }

    // 4. Match glow & ink sparks VFX
    let needsMoreFrames = drawMatchAndSparks(pal, now);

    // 5. Current target stroke guide (Trace, Hint, or temporary Error Ghost)
    const curr = strokes[completedCount];
    const currPath = path2Ds[completedCount];
    let errorAlpha = 0;
    if (errorGhost && errorGhost.strokeIdx === completedCount) {
      const ep = (now - errorGhost.startAt) / errorGhost.duration;
      if (ep < 1) {
        errorAlpha = ep < 0.7 ? 1 : 1 - (ep - 0.7) / 0.3;
        needsMoreFrames = true;
      } else {
        errorGhost = null;
      }
    }

    const showGuide = Boolean(curr && (mode === 'trace' || showHint || errorAlpha > 0));
    if (showGuide && curr && currPath) {
      const guideAlpha = mode === 'trace' || showHint ? 1 : errorAlpha;
      ctx.save();
      ctx.globalAlpha = guideAlpha;
      drawSvgPath(currPath, errorAlpha > 0 ? pal.errorPath : pal.hintPath, 4.4, true);
      ctx.restore();
      drawTargetDirectionArrows(curr, pal, guideAlpha);
      drawStartMarker(curr, completedCount + 1, pal, now, guideAlpha);
      needsMoreFrames = true; // Keep pulsing start marker alive
    }

    // 6. Animated glowing comet on demand / hint / error
    if (curr && cometActive) {
      const cometStillRunning = drawComet(curr, pal, now);
      if (cometStillRunning) needsMoreFrames = true;
    }

    // 7. Live user tapered brush stroke
    drawTaperedActiveStroke(pal);

    if (needsMoreFrames && !destroyed) {
      rafId = requestAnimationFrame(renderFrame);
    } else {
      rafId = null;
    }
  }

  function ensureLoop() {
    if (destroyed) return;
    if (rafId === null) {
      rafId = requestAnimationFrame(renderFrame);
    }
  }

  function computeBrushRadius(velPxPerMs, pressure = 0.5, isPen = false) {
    // Scale proportionally to canvas size (440px baseline)
    const sizeScale = cssSize / 440;
    const minR = 2.6 * sizeScale;
    const maxR = 7.4 * sizeScale;
    // Fast sweeps -> thinner, slow starts/stops -> thicker
    const velFactor = Math.min(1, velPxPerMs / 1.65);
    let r = maxR - (maxR - minR) * Math.pow(velFactor, 0.78);
    if (isPen && pressure > 0) {
      r *= 0.65 + pressure * 0.7;
    }
    return Math.max(minR * 0.85, Math.min(maxR * 1.15, r));
  }

  function toCoords(e) {
    const rect = canvasEl.getBoundingClientRect();
    const cssX = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const cssY = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
    return {
      cssX,
      cssY,
      pt109: {
        x: Math.max(0, Math.min(109, (cssX / rect.width) * 109)),
        y: Math.max(0, Math.min(109, (cssY / rect.height) * 109))
      }
    };
  }

  function onPointerDown(e) {
    if (completedCount >= strokes.length) return;
    e.preventDefault();
    try { canvasEl.setPointerCapture(e.pointerId); } catch {}
    isDrawing = true;
    const now = performance.now();
    const { cssX, cssY, pt109 } = toCoords(e);
    activePoints109 = [pt109];
    smoothedVel = 0;
    lastPointerCss = { x: cssX, y: cssY };
    lastPointerTime = now;
    const startR = computeBrushRadius(0.08, e.pressure, e.pointerType === 'pen');
    activeBrushPts = [{ x: cssX, y: cssY, r: startR }];
    renderFrame(now);
  }

  function onPointerMove(e) {
    if (!isDrawing) return;
    e.preventDefault();
    const now = performance.now();
    const { cssX, cssY, pt109 } = toCoords(e);
    const dt = Math.max(1, now - lastPointerTime);
    const dist = lastPointerCss ? Math.hypot(cssX - lastPointerCss.x, cssY - lastPointerCss.y) : 0;
    if (dist < 0.75) return; // Filter micro-jitter

    const instVel = dist / dt;
    smoothedVel = smoothedVel * 0.65 + instVel * 0.35;
    const r = computeBrushRadius(smoothedVel, e.pressure, e.pointerType === 'pen');

    activePoints109.push(pt109);
    activeBrushPts.push({ x: cssX, y: cssY, r });
    lastPointerCss = { x: cssX, y: cssY };
    lastPointerTime = now;

    // Render immediately at pointer rate (or sync with rAF if already running)
    if (rafId === null) {
      renderFrame(now);
    }
  }

  function finishStroke(e) {
    if (!isDrawing) return;
    isDrawing = false;
    if (e) {
      try { canvasEl.releasePointerCapture(e.pointerId); } catch {}
    }
    const pts = [...activePoints109];
    activePoints109 = [];
    activeBrushPts = [];
    lastPointerCss = null;
    renderFrame(performance.now());
    if (pts.length >= 2 && typeof onStrokeComplete === 'function') {
      onStrokeComplete(pts);
    }
  }

  canvasEl.addEventListener('pointerdown', onPointerDown);
  canvasEl.addEventListener('pointermove', onPointerMove);
  canvasEl.addEventListener('pointerup', finishStroke);
  canvasEl.addEventListener('pointercancel', finishStroke);

  // Responsive HiDPI ResizeObserver
  let resizeObs = null;
  if (typeof ResizeObserver !== 'undefined' && canvasEl.parentElement) {
    resizeObs = new ResizeObserver(() => {
      requestAnimationFrame(() => {
        if (destroyed || !canvasEl.parentElement) return;
        const nextSize = Math.min(440, Math.max(260, canvasEl.parentElement.clientWidth - 28));
        const nextDpr = Math.min(window.devicePixelRatio || 1, 3);
        if (Math.abs(nextSize - cssSize) > 2 || nextDpr !== dpr) {
          applyCanvasSize(nextSize);
          renderFrame(performance.now());
        }
      });
    });
    resizeObs.observe(canvasEl.parentElement);
  }

  // Live Dark/Light theme observer so ink & paper adapt instantly on toggle
  let themeObs = null;
  if (typeof MutationObserver !== 'undefined') {
    themeObs = new MutationObserver(() => {
      if (!destroyed) renderFrame(performance.now());
    });
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }

  // Initial render
  renderFrame(performance.now());

  return {
    playCometDemo: () => triggerCometDemo(2),
    destroy() {
      destroyed = true;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (resizeObs) {
        resizeObs.disconnect();
        resizeObs = null;
      }
      if (themeObs) {
        themeObs.disconnect();
        themeObs = null;
      }
      canvasEl.removeEventListener('pointerdown', onPointerDown);
      canvasEl.removeEventListener('pointermove', onPointerMove);
      canvasEl.removeEventListener('pointerup', finishStroke);
      canvasEl.removeEventListener('pointercancel', finishStroke);
    }
  };
}
