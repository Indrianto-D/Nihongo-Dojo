/**
 * Dashboard Command Center Visuals & Scoped FX Styles
 * Houses bespoke SVG Dojo Rank Emblems, Streak Lanterns, Quick-Launch Bento Illustrations,
 * Mini-Spark Charts, and scoped CSS injected via <style id="dashboard-fx-css">.
 */
import { escapeHtml } from '../../core/furigana.js';

const STYLE_ID = 'dashboard-fx-css';

/**
 * Belt & Crest visual palette per Dojo Rank (aligned with RANKS in gamification.js).
 */
export function getRankVisualMeta(level = 1) {
  if (level >= 30) {
    return {
      tier: 'meijin',
      beltName: 'Sabuk Hitam Emas',
      primary: '#D97706',
      secondary: '#F59E0B',
      obiFill: '#111827',
      obiStroke: '#FBBF24',
      glow: 'rgba(245, 158, 11, 0.35)',
      stripes: 5
    };
  }
  if (level >= 22) {
    return {
      tier: 'tatsujin',
      beltName: 'Sabuk Hitam',
      primary: '#0F766E',
      secondary: '#2AB3A6',
      obiFill: '#1E293B',
      obiStroke: '#2AB3A6',
      glow: 'rgba(42, 179, 166, 0.34)',
      stripes: 4
    };
  }
  if (level >= 15) {
    return {
      tier: 'jokyu',
      beltName: 'Sabuk Merah',
      primary: '#C84B31',
      secondary: '#E06C53',
      obiFill: '#C84B31',
      obiStroke: '#F2A08E',
      glow: 'rgba(200, 75, 49, 0.30)',
      stripes: 3
    };
  }
  if (level >= 10) {
    return {
      tier: 'chukyu',
      beltName: 'Sabuk Emas',
      primary: '#B46A28',
      secondary: '#D99552',
      obiFill: '#B46A28',
      obiStroke: '#F0C699',
      glow: 'rgba(180, 106, 40, 0.28)',
      stripes: 3
    };
  }
  if (level >= 6) {
    return {
      tier: 'shokyu',
      beltName: 'Sabuk Biru',
      primary: '#2563EB',
      secondary: '#60A5FA',
      obiFill: '#2D4554',
      obiStroke: '#7DA0B5',
      glow: 'rgba(61, 90, 108, 0.28)',
      stripes: 2
    };
  }
  if (level >= 3) {
    return {
      tier: 'nyumon',
      beltName: 'Sabuk Hijau',
      primary: '#0F766E',
      secondary: '#15998E',
      obiFill: '#0F766E',
      obiStroke: '#6AD8CE',
      glow: 'rgba(15, 118, 110, 0.28)',
      stripes: 1
    };
  }
  return {
    tier: 'shoshinsha',
    beltName: 'Sabuk Putih',
    primary: '#0F766E',
    secondary: '#15998E',
    obiFill: '#94A3B8',
    obiStroke: '#CBD5E1',
    glow: 'rgba(15, 118, 110, 0.22)',
    stripes: 0
  };
}

/**
 * Animated SVG Dojo Rank Emblem with circular XP progress ring & Obi Belt crest.
 */
export function svgDojoRankEmblem(levelInfo) {
  const level = levelInfo?.level || 1;
  const pct = Math.max(0, Math.min(100, Number(levelInfo?.progressPct || 0)));
  const rankJp = levelInfo?.rank?.jp || '初心者';
  const meta = getRankVisualMeta(level);

  const radius = 44;
  const circumference = +(2 * Math.PI * radius).toFixed(2);
  const dashOffset = +(circumference * (1 - pct / 100)).toFixed(2);
  const gradId = `dash-xp-grad-${meta.tier}`;

  // Belt stripes along the bottom obi ribbon
  const stripeMarks = Array.from({ length: meta.stripes }, (_, i) => {
    const x = 67 + i * 4;
    return `<rect x="${x}" y="77.5" width="2.2" height="7" rx="1" fill="${meta.obiStroke}" opacity="0.95"/>`;
  }).join('');

  return `
    <div class="dash-rank-emblem" style="--rank-glow: ${meta.glow}; --ring-circ: ${circumference}; --ring-offset: ${dashOffset};" title="Level ${level} · ${escapeHtml(meta.beltName)} (${pct}%)">
      <svg class="dash-rank-svg" viewBox="0 0 108 108" width="96" height="96" aria-hidden="true">
        <defs>
          <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${meta.secondary}"/>
            <stop offset="100%" stop-color="${meta.primary}"/>
          </linearGradient>
        </defs>

        <!-- Soft Ambient Crest Halo -->
        <circle cx="54" cy="54" r="49" fill="none" stroke="${meta.primary}" stroke-opacity="0.12" stroke-width="1.5" stroke-dasharray="3 5" class="dash-rank-orbit"/>

        <!-- XP Ring Track -->
        <circle cx="54" cy="54" r="${radius}" fill="var(--color-surface-solid)" fill-opacity="0.72" stroke="var(--color-border-strong)" stroke-width="6"/>

        <!-- Animated XP Ring Progress -->
        <circle
          class="dash-xp-ring-fill"
          cx="54"
          cy="54"
          r="${radius}"
          fill="none"
          stroke="url(#${gradId})"
          stroke-width="6.5"
          stroke-linecap="round"
          stroke-dasharray="${circumference}"
          stroke-dashoffset="${dashOffset}"
          transform="rotate(-90 54 54)"
        />

        <!-- Inner Kamon Octagon Crest -->
        <circle cx="54" cy="54" r="35" fill="none" stroke="${meta.primary}" stroke-opacity="0.22" stroke-width="1"/>
        <circle cx="54" cy="54" r="31" fill="${meta.primary}" fill-opacity="0.06"/>

        <!-- Rank Kanji -->
        <text
          x="54"
          y="53"
          text-anchor="middle"
          dominant-baseline="central"
          class="jp-serif"
          font-size="${rankJp.length >= 3 ? '15' : '19'}"
          font-weight="700"
          fill="var(--color-text)"
          letter-spacing="0.04em"
        >${escapeHtml(rankJp)}</text>

        <!-- Martial Arts Obi Belt Ribbon across lower crest -->
        <g class="dash-obi-ribbon">
          <path d="M22 77 Q54 83 86 77 L84 85 Q54 91 24 85 Z" fill="${meta.obiFill}" stroke="${meta.obiStroke}" stroke-width="1.2"/>
          <!-- Center Obi Knot -->
          <rect x="46" y="75.5" width="16" height="11" rx="3.5" fill="${meta.obiFill}" stroke="${meta.obiStroke}" stroke-width="1.3"/>
          <path d="M49 85 L43 96 L48 94 L52 86 Z" fill="${meta.obiFill}" stroke="${meta.obiStroke}" stroke-width="0.9"/>
          <path d="M59 85 L65 96 L60 94 L56 86 Z" fill="${meta.obiFill}" stroke="${meta.obiStroke}" stroke-width="0.9"/>
          ${stripeMarks}
        </g>
      </svg>
      <span class="dash-rank-lvl-pill">Lv.${level}</span>
    </div>
  `;
}

/**
 * Lively animated Streak Lantern / Flame SVG whose glow & flame intensity scales with streak.
 */
export function svgStreakLantern(streak = 0, vacationMode = false) {
  const days = Math.max(0, Number(streak) || 0);
  let tier = 0;
  let label = 'Mulai Streak';
  if (days >= 30) {
    tier = 3;
    label = 'Api Master';
  } else if (days >= 7) {
    tier = 2;
    label = 'Membara';
  } else if (days >= 1) {
    tier = 1;
    label = 'Menyala';
  }

  const outerColor = tier === 3 ? '#F59E0B' : tier === 2 ? '#EA580C' : tier === 1 ? '#D97706' : '#94A3B8';
  const innerColor = tier === 3 ? '#FEF08A' : tier === 2 ? '#FDE047' : tier === 1 ? '#FDBA74' : '#CBD5E1';
  const glowOpacity = tier === 3 ? '0.45' : tier === 2 ? '0.32' : tier === 1 ? '0.20' : '0';

  return `
    <div class="dash-streak-widget dash-streak-tier-${tier}" title="${days > 0 ? `Streak aktif ${days} hari berturut-turut` : 'Selesaikan 1 latihan hari ini untuk menyalakan lentera streak'}">
      <div class="dash-lantern-wrap">
        <svg class="dash-lantern-svg" viewBox="0 0 64 68" width="46" height="50" aria-hidden="true">
          <defs>
            <radialGradient id="dash-flame-halo-${tier}" cx="50%" cy="55%" r="50%">
              <stop offset="0%" stop-color="${outerColor}" stop-opacity="${glowOpacity}"/>
              <stop offset="100%" stop-color="${outerColor}" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="dash-flame-grad-${tier}" x1="50%" y1="100%" x2="50%" y2="0%">
              <stop offset="0%" stop-color="${outerColor}"/>
              <stop offset="100%" stop-color="${innerColor}"/>
            </linearGradient>
          </defs>

          <!-- Radiant Glow Aura (scales with streak tier) -->
          ${tier > 0 ? `<circle class="dash-lantern-aura" cx="32" cy="37" r="${tier === 3 ? 28 : tier === 2 ? 25 : 21}" fill="url(#dash-flame-halo-${tier})"/>` : ''}

          <!-- Japanese Chōchin Lantern Frame -->
          <path d="M26 7 H38" stroke="var(--color-text-muted)" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M32 7 V13" stroke="var(--color-text-muted)" stroke-width="2"/>
          <rect x="23" y="13" width="18" height="4.5" rx="2" fill="var(--color-text-secondary)"/>
          <rect x="24" y="55.5" width="16" height="4.5" rx="2" fill="var(--color-text-secondary)"/>

          <!-- Lantern Paper Body -->
          <path
            d="M23 17.5 C12 22 12 51 24 55.5 H40 C52 51 52 22 41 17.5 Z"
            fill="${tier > 0 ? outerColor : 'var(--color-surface-inset)'}"
            fill-opacity="${tier > 0 ? '0.13' : '0.75'}"
            stroke="${tier > 0 ? outerColor : 'var(--color-border-strong)'}"
            stroke-width="1.6"
          />
          <!-- Lantern Rib Lines -->
          <path d="M16.5 29 Q32 32 47.5 29" fill="none" stroke="${tier > 0 ? outerColor : 'var(--color-border)'}" stroke-opacity="0.35" stroke-width="1"/>
          <path d="M16.5 43 Q32 46 47.5 43" fill="none" stroke="${tier > 0 ? outerColor : 'var(--color-border)'}" stroke-opacity="0.35" stroke-width="1"/>

          <!-- Inner Flame -->
          ${
            tier > 0
              ? `
                <g class="dash-flame-outer">
                  <path d="M32 ${tier === 3 ? 20 : tier === 2 ? 22 : 25} C38 30 41 36 40 42 C39.3 46.8 36 50 32 50 C28 50 24.7 46.8 24 42 C23 36 26 30 32 ${tier === 3 ? 20 : tier === 2 ? 22 : 25} Z" fill="url(#dash-flame-grad-${tier})"/>
                </g>
                <g class="dash-flame-inner">
                  <path d="M32 31 C35.2 36 36.5 40 35.8 44 C35.3 46.8 33.8 48.5 32 48.5 C30.2 48.5 28.7 46.8 28.2 44 C27.5 40 28.8 36 32 31 Z" fill="${innerColor}"/>
                </g>
              `
              : `
                <!-- Dormant Wick Ember -->
                <path d="M32 34 C34.5 38 35.2 41 34.8 44 C34.4 46.2 33.2 47.5 32 47.5 C30.8 47.5 29.6 46.2 29.2 44 C28.8 41 29.5 38 32 34 Z" fill="var(--color-text-muted)" opacity="0.4"/>
              `
          }

          <!-- Rising Sparks for Tier 2+ -->
          ${
            tier >= 2
              ? `
                <circle class="dash-spark dash-spark-1" cx="22" cy="24" r="1.7" fill="${innerColor}"/>
                <circle class="dash-spark dash-spark-2" cx="43" cy="21" r="1.5" fill="${outerColor}"/>
              `
              : ''
          }
          ${
            tier >= 3
              ? `<circle class="dash-spark dash-spark-3" cx="32" cy="14" r="1.9" fill="${innerColor}"/>`
              : ''
          }
        </svg>
      </div>
      <div class="dash-streak-copy">
        <div class="dash-streak-num">${days}<span>hari</span></div>
        <div class="dash-streak-label">
          ${vacationMode ? '<span class="dash-freeze-chip">Freeze</span>' : escapeHtml(label)}
        </div>
      </div>
    </div>
  `;
}

/**
 * Compact Animated Daily XP Goal Ring (shown in Hero Command Panel).
 */
export function svgDailyGoalRing(dailyXp = 0, dailyXpGoal = 100) {
  const goal = Math.max(10, Number(dailyXpGoal) || 100);
  const current = Math.max(0, Number(dailyXp) || 0);
  const pct = Math.min(100, Math.round((current / goal) * 100));
  const r = 20;
  const circ = +(2 * Math.PI * r).toFixed(2);
  const offset = +(circ * (1 - pct / 100)).toFixed(2);
  const done = current >= goal;

  return `
    <div class="dash-daily-ring" style="--daily-circ: ${circ}; --daily-offset: ${offset};" title="Target harian: ${current}/${goal} XP">
      <svg viewBox="0 0 50 50" width="46" height="46" aria-hidden="true">
        <circle cx="25" cy="25" r="${r}" fill="none" stroke="var(--color-border-strong)" stroke-width="4.5"/>
        <circle
          class="dash-daily-ring-fill"
          cx="25"
          cy="25"
          r="${r}"
          fill="none"
          stroke="${done ? 'var(--color-hanko)' : 'var(--color-primary)'}"
          stroke-width="4.5"
          stroke-linecap="round"
          stroke-dasharray="${circ}"
          stroke-dashoffset="${offset}"
          transform="rotate(-90 25 25)"
        />
        <text x="25" y="25.5" text-anchor="middle" dominant-baseline="central" font-size="11" font-weight="800" fill="var(--color-text)">${pct}%</text>
      </svg>
      <div class="dash-daily-copy">
        <div class="dash-daily-val"><strong>${current}</strong> / ${goal} XP</div>
        <div class="dash-daily-sub">${done ? 'Target Harian Tercapai' : 'Target Harian'}</div>
      </div>
    </div>
  `;
}

/**
 * Bespoke Minimal SVG Illustrations for the 4 Quick-Launch Action Cards.
 */
export function svgActionIllustration(kind) {
  switch (kind) {
    case 'review':
      return `
        <svg class="dash-action-illus" viewBox="0 0 52 52" width="42" height="42" aria-hidden="true">
          <rect x="13" y="9" width="28" height="34" rx="6" fill="var(--color-primary-soft)" stroke="var(--color-primary)" stroke-opacity="0.35" stroke-width="1.4" transform="rotate(6 27 26)"/>
          <rect x="10" y="10" width="28" height="34" rx="6" fill="var(--color-surface-solid)" stroke="var(--color-primary)" stroke-width="1.6"/>
          <text x="24" y="27" text-anchor="middle" dominant-baseline="central" class="jp-serif" font-size="16" font-weight="700" fill="var(--color-primary)">漢</text>
          <path d="M16 37 H32" stroke="var(--color-primary)" stroke-opacity="0.45" stroke-width="2" stroke-linecap="round"/>
          <circle cx="40" cy="12" r="3" fill="var(--color-hanko)"/>
        </svg>
      `;
    case 'quick':
      return `
        <svg class="dash-action-illus" viewBox="0 0 52 52" width="42" height="42" aria-hidden="true">
          <circle cx="26" cy="28" r="16" fill="var(--color-amber-soft)" stroke="var(--color-amber)" stroke-width="1.6"/>
          <path d="M22 9 H30 M26 9 V12" stroke="var(--color-amber)" stroke-width="2" stroke-linecap="round"/>
          <path d="M38 15 L41 12" stroke="var(--color-amber)" stroke-width="2" stroke-linecap="round"/>
          <path d="M27.5 19 L21 29 H26.5 L24.5 37 L32 27 H26.5 Z" fill="var(--color-amber)"/>
        </svg>
      `;
    case 'weakest':
      return `
        <svg class="dash-action-illus" viewBox="0 0 52 52" width="42" height="42" aria-hidden="true">
          <circle cx="26" cy="26" r="17" fill="var(--color-hanko-soft)" stroke="var(--color-hanko)" stroke-opacity="0.35" stroke-width="1.5"/>
          <circle cx="26" cy="26" r="11" fill="none" stroke="var(--color-hanko)" stroke-opacity="0.6" stroke-width="1.5"/>
          <circle cx="26" cy="26" r="4.5" fill="var(--color-hanko)"/>
          <path d="M36 16 L28 24" stroke="var(--color-text)" stroke-width="1.8" stroke-linecap="round"/>
          <path d="M35 12 L40 12 L40 17" fill="none" stroke="var(--color-text)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `;
    case 'roadmap':
    default:
      return `
        <svg class="dash-action-illus" viewBox="0 0 52 52" width="42" height="42" aria-hidden="true">
          <path d="M10 17 H42 M13 23 H39" stroke="var(--color-primary)" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M18 17 V41 M34 17 V41" stroke="var(--color-primary)" stroke-width="2" stroke-linecap="round"/>
          <path d="M26 17 V23" stroke="var(--color-primary)" stroke-width="2"/>
          <path d="M12 41 H40" stroke="var(--color-border-strong)" stroke-width="1.5" stroke-linecap="round"/>
          <path d="M23 39 Q26 32 29 39" fill="none" stroke="var(--color-hanko)" stroke-width="2" stroke-linecap="round"/>
          <circle cx="26" cy="30" r="2.2" fill="var(--color-hanko)"/>
        </svg>
      `;
  }
}

/**
 * Compact 7-day animated SVG bar sparkline for the Activity Heatmap card.
 */
export function svgWeeklySparkBars(heatmapDays = []) {
  const last7 = heatmapDays.slice(-7);
  const maxXp = Math.max(50, ...last7.map((d) => d.xp || 0));
  const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

  const bars = last7
    .map((d, idx) => {
      const dt = new Date(`${d.date}T00:00:00`);
      const dayLabel = dayNames[dt.getDay()] || '';
      const h = d.xp > 0 ? Math.max(12, Math.round((d.xp / maxXp) * 44)) : 4;
      const y = 48 - h;
      const x = idx * 24 + 6;
      const fill =
        d.level >= 4
          ? 'var(--heat-4)'
          : d.level === 3
            ? 'var(--heat-3)'
            : d.level === 2
              ? 'var(--heat-2)'
              : d.level === 1
                ? 'var(--heat-1)'
                : 'var(--heat-0)';

      return `
        <g class="dash-spark-bar-group" data-tip-date="${escapeHtml(d.date)}" data-tip-xp="${d.xp}" data-tip-level="${d.level}">
          <rect x="${x - 3}" y="0" width="18" height="50" fill="transparent"/>
          <rect
            class="dash-spark-bar"
            style="--bar-delay: ${idx * 45}ms;"
            x="${x}"
            y="${y}"
            width="12"
            height="${h}"
            rx="3.5"
            fill="${fill}"
          />
          <text x="${x + 6}" y="61" text-anchor="middle" font-size="9" font-weight="600" fill="var(--color-text-muted)">${dayLabel}</text>
        </g>
      `;
    })
    .join('');

  return `
    <div class="dash-spark-wrap">
      <div class="flex items-center justify-between text-xs text-muted mb-1">
        <span>7 Hari Terakhir</span>
        <strong>${last7.reduce((s, d) => s + (d.xp || 0), 0)} XP</strong>
      </div>
      <svg class="dash-spark-svg" viewBox="0 0 174 66" width="100%" height="66" role="img" aria-label="Grafik XP 7 hari terakhir">
        <line x1="2" y1="48" x2="172" y2="48" stroke="var(--color-border)" stroke-width="1"/>
        ${bars}
      </svg>
    </div>
  `;
}

/**
 * Tiny animated SVG radial arc for Track Mastery header summary.
 */
export function svgMiniRadialPct(pct = 0, size = 40) {
  const clamped = Math.max(0, Math.min(100, Math.round(pct)));
  const r = 15;
  const circ = +(2 * Math.PI * r).toFixed(2);
  const offset = +(circ * (1 - clamped / 100)).toFixed(2);
  return `
    <svg class="dash-mini-radial" viewBox="0 0 40 40" width="${size}" height="${size}" style="--mini-circ: ${circ}; --mini-offset: ${offset};" aria-hidden="true">
      <circle cx="20" cy="20" r="${r}" fill="none" stroke="var(--color-border-strong)" stroke-width="4"/>
      <circle
        class="dash-mini-radial-fill"
        cx="20"
        cy="20"
        r="${r}"
        fill="none"
        stroke="var(--color-primary)"
        stroke-width="4"
        stroke-linecap="round"
        stroke-dasharray="${circ}"
        stroke-dashoffset="${offset}"
        transform="rotate(-90 20 20)"
      />
      <text x="20" y="20.5" text-anchor="middle" dominant-baseline="central" font-size="9.5" font-weight="800" fill="var(--color-text)">${clamped}%</text>
    </svg>
  `;
}

/**
 * Injects scoped CSS for the Living Dojo Command Center into <head>.
 */
export function ensureDashboardStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
/* ==========================================================================
   Dashboard Living Dojo Command Center — Scoped Styles (#dashboard-fx-css)
   ========================================================================== */

.dash-cc {
  position: relative;
}

/* --- Hero Command Center --- */
.dash-hero-grid {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
}

.dash-hero-identity {
  display: flex;
  align-items: center;
  gap: 18px;
  flex: 1 1 320px;
  min-width: 0;
}

.dash-hero-meta {
  min-width: 0;
  flex: 1;
}

.dash-hero-kicker {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-wrap: wrap;
  font-size: 12px;
  color: var(--color-text-muted);
  margin-bottom: 4px;
}

.dash-belt-tag {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: var(--radius-full);
  background: var(--color-primary-tint);
  border: 1px solid var(--color-primary-soft);
  color: var(--color-primary);
  font-size: 11px;
  font-weight: 700;
}

.dash-hero-xp-bar {
  margin-top: 10px;
  max-width: 340px;
}

.dash-hero-xp-track {
  height: 7px;
  border-radius: var(--radius-full);
  background: var(--color-surface-inset);
  overflow: hidden;
  border: 1px solid var(--color-border-subtle);
}

.dash-hero-xp-fill {
  height: 100%;
  border-radius: var(--radius-full);
  background: var(--grad-xp);
  transform-origin: left center;
  animation: dashBarGrow 680ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.dash-hero-right {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

/* --- Dojo Rank Emblem --- */
.dash-rank-emblem {
  position: relative;
  width: 96px;
  height: 96px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  filter: drop-shadow(0 6px 14px var(--rank-glow, rgba(15, 118, 110, 0.22)));
  transition: transform var(--transition-base);
}

.dash-rank-emblem:hover {
  transform: scale(1.04);
}

.dash-rank-orbit {
  transform-origin: 54px 54px;
  animation: dashSlowOrbit 32s linear infinite;
}

.dash-xp-ring-fill {
  animation: dashRingDraw 900ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.dash-rank-lvl-pill {
  position: absolute;
  bottom: -4px;
  left: 50%;
  transform: translateX(-50%);
  padding: 1px 8px;
  border-radius: var(--radius-full);
  background: var(--grad-primary);
  color: #FFFFFF;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.03em;
  box-shadow: var(--shadow-xs);
  white-space: nowrap;
}

/* --- Streak Lantern Widget --- */
.dash-streak-widget {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 13px 8px 9px;
  border-radius: var(--radius-lg);
  background: var(--color-surface-subtle);
  border: 1px solid var(--color-border);
  transition: border-color var(--transition-fast), box-shadow var(--transition-fast), transform var(--transition-fast);
}

.dash-streak-widget:hover {
  transform: translateY(-1px);
  border-color: var(--color-amber);
}

.dash-streak-tier-2,
.dash-streak-tier-3 {
  border-color: rgba(217, 119, 6, 0.35);
  background: linear-gradient(135deg, var(--color-amber-soft), var(--color-surface-subtle));
}

.dash-lantern-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.dash-lantern-aura {
  transform-origin: 32px 37px;
  animation: dashAuraPulse 2.6s ease-in-out infinite;
}

.dash-flame-outer {
  transform-origin: 32px 49px;
  animation: dashFlameDance 1.9s ease-in-out infinite;
}

.dash-flame-inner {
  transform-origin: 32px 48px;
  animation: dashFlameCore 1.3s ease-in-out infinite alternate;
}

.dash-spark {
  opacity: 0;
  animation: dashSparkRise 2.2s ease-out infinite;
}
.dash-spark-2 { animation-delay: 0.7s; }
.dash-spark-3 { animation-delay: 1.3s; }

.dash-streak-num {
  font-size: 19px;
  font-weight: 800;
  line-height: 1.1;
  color: var(--color-text);
  display: flex;
  align-items: baseline;
  gap: 3px;
}

.dash-streak-num span {
  font-size: 11px;
  font-weight: 600;
  color: var(--color-text-muted);
}

.dash-streak-label {
  font-size: 11px;
  font-weight: 600;
  color: var(--color-amber-text);
  margin-top: 1px;
}

.dash-streak-tier-0 .dash-streak-label {
  color: var(--color-text-muted);
}

.dash-freeze-chip {
  display: inline-block;
  padding: 1px 6px;
  border-radius: var(--radius-full);
  background: var(--color-info-soft);
  color: var(--color-info-text);
  font-size: 10px;
  font-weight: 700;
}

/* --- Daily Goal Ring --- */
.dash-daily-ring {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 8px 13px 8px 10px;
  border-radius: var(--radius-lg);
  background: var(--color-surface-subtle);
  border: 1px solid var(--color-border);
}

.dash-daily-ring-fill {
  animation: dashDailyDraw 850ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.dash-daily-val {
  font-size: 13px;
  color: var(--color-text-secondary);
  line-height: 1.2;
}

.dash-daily-val strong {
  color: var(--color-text);
  font-weight: 800;
}

.dash-daily-sub {
  font-size: 11px;
  color: var(--color-text-muted);
  margin-top: 2px;
}

/* --- 4-Card Quick-Launch Command Bento --- */
.dash-cmd-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

@media (max-width: 1180px) {
  .dash-cmd-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .dash-cmd-grid {
    grid-template-columns: 1fr;
  }
}

.dash-cmd-card {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 10px;
  padding: 14px 15px;
  border-radius: var(--radius-lg);
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  backdrop-filter: blur(var(--card-blur));
  -webkit-backdrop-filter: blur(var(--card-blur));
  text-align: left;
  cursor: pointer;
  box-shadow: var(--shadow-sm);
  overflow: hidden;
  transition: transform var(--transition-fast), border-color var(--transition-fast), box-shadow var(--transition-fast), background-color var(--transition-fast);
}

.dash-cmd-card::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, var(--color-primary-tint) 0%, transparent 65%);
  opacity: 0;
  transition: opacity var(--transition-fast);
  pointer-events: none;
}

.dash-cmd-card:hover {
  transform: translateY(-3px);
  border-color: var(--color-border-glow);
  box-shadow: var(--shadow-hover-glow);
}

.dash-cmd-card:hover::after {
  opacity: 1;
}

.dash-cmd-card:hover .dash-action-illus {
  transform: translateY(-2px) scale(1.06);
}

.dash-cmd-card.is-primary {
  border-color: var(--color-border-glow);
  background: linear-gradient(145deg, var(--color-primary-tint) 0%, var(--color-surface) 70%);
}

.dash-cmd-card.is-alert {
  border-color: rgba(200, 75, 49, 0.34);
}

.dash-cmd-top {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}

.dash-action-illus {
  flex-shrink: 0;
  transition: transform var(--transition-spring);
}

.dash-cmd-body {
  position: relative;
  z-index: 1;
}

.dash-cmd-title {
  font-size: 13.5px;
  font-weight: 800;
  color: var(--color-text);
  line-height: 1.25;
}

.dash-cmd-sub {
  font-size: 11.5px;
  color: var(--color-text-muted);
  margin-top: 3px;
  line-height: 1.35;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.dash-cmd-foot {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 11.5px;
  font-weight: 700;
  color: var(--color-primary);
  padding-top: 6px;
  border-top: 1px solid var(--color-border-subtle);
}

.dash-cmd-arrow {
  transition: transform var(--transition-fast);
}

.dash-cmd-card:hover .dash-cmd-arrow {
  transform: translateX(3px);
}

/* Live Pulse Badge */
.dash-pulse-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2.5px 8px;
  border-radius: var(--radius-full);
  font-size: 10.5px;
  font-weight: 700;
  white-space: nowrap;
  background: var(--color-primary-soft);
  color: var(--color-primary);
}

.dash-pulse-badge.alert {
  background: var(--color-hanko-soft);
  color: var(--color-hanko-text);
}

.dash-pulse-badge.amber {
  background: var(--color-amber-soft);
  color: var(--color-amber-text);
}

.dash-pulse-dot {
  width: 6.5px;
  height: 6.5px;
  border-radius: 50%;
  background: currentColor;
  position: relative;
  flex-shrink: 0;
}

.dash-pulse-dot::after {
  content: "";
  position: absolute;
  inset: -3px;
  border-radius: 50%;
  border: 1.5px solid currentColor;
  opacity: 0;
  animation: dashPulsePing 1.8s cubic-bezier(0, 0, 0.2, 1) infinite;
}

/* --- Animated Mastery Bars & Interactive Rows --- */
.dash-mastery-row {
  position: relative;
  padding: 10px 12px;
  border-radius: var(--radius-md);
  border: 1px solid var(--color-border);
  background: var(--color-surface-subtle);
  cursor: pointer;
  transition: transform var(--transition-fast), border-color var(--transition-fast), background-color var(--transition-fast), box-shadow var(--transition-fast);
}

.dash-mastery-row:hover {
  transform: translateX(3px);
  border-color: var(--color-border-glow);
  background: var(--color-surface-hover);
  box-shadow: var(--shadow-xs);
}

.dash-bar-anim {
  transform-origin: left center;
  animation: dashBarGrow 650ms cubic-bezier(0.22, 1, 0.36, 1) both;
  animation-delay: var(--bar-delay, 0ms);
}

.dash-mini-radial-fill {
  animation: dashMiniDraw 750ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

/* --- Heatmap & Floating Rich Tooltip --- */
.dash-heatmap-shell {
  position: relative;
}

.dash-heatmap-cell {
  animation: dashCellPop 320ms cubic-bezier(0.22, 1, 0.36, 1) both;
  animation-delay: var(--cell-delay, 0ms);
  cursor: pointer;
}

.dash-spark-wrap {
  padding: 9px 12px;
  border-radius: var(--radius-md);
  background: var(--color-surface-subtle);
  border: 1px solid var(--color-border);
}

.dash-spark-bar {
  transform-origin: center 48px;
  animation: dashBarRise 520ms cubic-bezier(0.22, 1, 0.36, 1) both;
  animation-delay: var(--bar-delay, 0ms);
  transition: opacity var(--transition-fast), transform var(--transition-fast);
}

.dash-spark-bar-group {
  cursor: pointer;
}

.dash-spark-bar-group:hover .dash-spark-bar {
  opacity: 0.85;
  transform: scaleY(1.06);
}

.dash-tooltip {
  position: fixed;
  z-index: var(--z-tooltip, 300);
  pointer-events: none;
  padding: 7px 11px;
  border-radius: var(--radius-md);
  background: var(--color-ink);
  color: var(--color-text-inverse);
  font-size: 11.5px;
  line-height: 1.35;
  box-shadow: var(--shadow-lg);
  opacity: 0;
  transform: translate(-50%, -100%) translateY(-6px) scale(0.96);
  transition: opacity 120ms ease, transform 120ms ease;
  white-space: nowrap;
}

[data-theme="dark"] .dash-tooltip {
  background: #1E293B;
  color: #F8FAFC;
  border: 1px solid rgba(203, 213, 225, 0.22);
}

.dash-tooltip.visible {
  opacity: 1;
  transform: translate(-50%, -100%) translateY(-10px) scale(1);
}

.dash-tooltip-xp {
  font-weight: 800;
  color: #4CC9BD;
}

/* --- Snapshot Metric Tiles --- */
.dash-stat-tile {
  padding: 11px 13px;
  border-radius: var(--radius-md);
  background: var(--color-surface-subtle);
  border: 1px solid var(--color-border);
  transition: border-color var(--transition-fast), transform var(--transition-fast);
}

.dash-stat-tile:hover {
  border-color: var(--color-border-glow);
  transform: translateY(-1px);
}

/* --- Keyframes --- */
@keyframes dashRingDraw {
  from { stroke-dashoffset: var(--ring-circ, 276.46); }
  to { stroke-dashoffset: var(--ring-offset, 0); }
}

@keyframes dashDailyDraw {
  from { stroke-dashoffset: var(--daily-circ, 125.66); }
  to { stroke-dashoffset: var(--daily-offset, 0); }
}

@keyframes dashMiniDraw {
  from { stroke-dashoffset: var(--mini-circ, 94.25); }
  to { stroke-dashoffset: var(--mini-offset, 0); }
}

@keyframes dashBarGrow {
  from { transform: scaleX(0); }
  to { transform: scaleX(1); }
}

@keyframes dashBarRise {
  from { transform: scaleY(0); }
  to { transform: scaleY(1); }
}

@keyframes dashCellPop {
  from { opacity: 0; transform: scale(0.65); }
  to { opacity: 1; transform: scale(1); }
}

@keyframes dashSlowOrbit {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes dashAuraPulse {
  0%, 100% { transform: scale(0.95); opacity: 0.72; }
  50% { transform: scale(1.08); opacity: 1; }
}

@keyframes dashFlameDance {
  0%, 100% { transform: scaleY(1) skewX(0deg); }
  35% { transform: scaleY(1.06) skewX(-2.5deg); }
  70% { transform: scaleY(0.96) skewX(2.5deg); }
}

@keyframes dashFlameCore {
  from { transform: scale(0.94, 0.96); }
  to { transform: scale(1.05, 1.07); }
}

@keyframes dashSparkRise {
  0% { opacity: 0; transform: translateY(8px) scale(0.6); }
  35% { opacity: 0.95; }
  100% { opacity: 0; transform: translateY(-10px) scale(0.3); }
}

@keyframes dashPulsePing {
  0% { transform: scale(0.9); opacity: 0.85; }
  75%, 100% { transform: scale(2.1); opacity: 0; }
}
`;
  document.head.appendChild(style);
}
