/**
 * Crisp 1.6px-stroke inline SVG icons, bespoke Hanko Seal SVG, and Workplace Speaker Avatars.
 * Zero giant emojis or external icon CDN dependencies.
 */

const ICON_PATHS = {
  home: '<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><path d="M9 20v-6h6v6"/>',
  'book-open': '<path d="M2 4h7a4 4 0 0 1 3 1.4A4 4 0 0 1 15 4h7v15h-7a3 3 0 0 0-3 3 3 3 0 0 0-3-3H2z"/><path d="M12 5.4V22"/>',
  zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
  briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><path d="M2 13h20"/>',
  map: '<polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  sidebar: '<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/>',
  eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
  volume: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
  sparkles: '<path d="M12 3l1.9 5.2L19 10l-5.1 1.8L12 17l-1.9-5.2L5 10l5.1-1.8L12 3z"/><path d="M5 19l.7 1.8L7.5 21.5l-1.8.7L5 24l-.7-1.8-1.8-.7 1.8-.7L5 19z"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
  shuffle: '<polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/>',
  heart: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2z"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
  sun: '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>',
  moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
  arrowRight: '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  alertTriangle: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
  pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>',
  keyboard: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M8 12h.01M12 12h.01M16 12h.01M7 16h10"/>',
  messageCircle: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
  bookmark: '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
  bookmarkFilled: '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" fill="currentColor"/>',
  mic: '<path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/>',
  sliders: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',
  table: '<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="9" x2="9" y2="21"/><line x1="15" y1="9" x2="15" y2="21"/>',
  award: '<circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/>',
  menu: '<line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>'
};

export function icon(name, size = 18) {
  const path = ICON_PATHS[name] || ICON_PATHS.home;
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
}

/**
 * Bespoke Vermilion Hanko Seal (判子) SVG stamp with subtle stamp animation.
 */
export function hankoSeal(text = '済', size = 'sm', shape = 'square') {
  const cls = `hanko-seal ${size} ${shape === 'circle' ? 'circle' : ''}`;
  return `<span class="${cls}" aria-label="Stempel ${text}">${text}</span>`;
}

/**
 * Animated Flame SVG for Daily Streaks.
 */
export function svgFlameAnimated(size = 16) {
  return `
    <svg class="streak-flame-svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="flameGrad" x1="12" y1="2" x2="12" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#E5AA6E"/>
          <stop offset="50%" stop-color="#D97343"/>
          <stop offset="100%" stop-color="#C84B31"/>
        </linearGradient>
      </defs>
      <path d="M12.3 2.5c.6 2.8 2.3 4.8 4.2 6.5 1.8 1.6 3 3.5 3 5.8a7.5 7.5 0 1 1-15 0c0-1.9.8-3.7 2-5.1.3 1.3 1.1 2.2 2.2 2.5-.6-2.5.4-6.3 3.6-9.7z" fill="url(#flameGrad)"/>
      <path class="streak-flame-core" d="M12 11.5c1.4 1.6 2.5 3 2.5 4.8a2.5 2.5 0 1 1-5 0c0-1.1.5-2.1 1.4-3.1.2.6.5 1 1.1 1.1-.3-1-.2-1.9 0-2.8z" fill="#FEF9C3" opacity="0.9"/>
    </svg>
  `;
}

/**
 * Non-distracting Japanese SVG backdrop ornaments (Torii silhouette + Sakura branch + Seigaiha wave).
 * Strictly pointer-events: none and low opacity so text stays crisp and high-contrast.
 */
export function svgHeroOrnaments() {
  return `
    <div class="jp-ornament-layer" aria-hidden="true">
      <!-- Minimalist Torii Gate Silhouette (right-bottom) -->
      <svg class="jp-ornament-torii" viewBox="0 0 200 170" fill="none">
        <path d="M14 34C56 46 144 46 186 34L192 20C148 32 52 32 8 20L14 34Z" fill="currentColor"/>
        <rect x="24" y="54" width="152" height="11" rx="2" fill="currentColor"/>
        <rect x="46" y="38" width="14" height="126" rx="2" fill="currentColor"/>
        <rect x="140" y="38" width="14" height="126" rx="2" fill="currentColor"/>
        <rect x="93" y="38" width="14" height="22" rx="1" fill="currentColor"/>
        <rect x="38" y="156" width="30" height="9" rx="2" fill="currentColor"/>
        <rect x="132" y="156" width="30" height="9" rx="2" fill="currentColor"/>
      </svg>
      <!-- Delicate Sakura Branch Accent (top-right corner) -->
      <svg class="jp-ornament-sakura" viewBox="0 0 220 120" fill="none">
        <path d="M220 18C184 26 148 38 112 62C84 80 58 84 24 94" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M150 40C140 24 126 16 106 12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M98 70C92 84 82 96 68 104" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        <g fill="currentColor">
          <circle cx="114" cy="14" r="5"/><circle cx="104" cy="20" r="4"/><circle cx="154" cy="38" r="6"/>
          <circle cx="176" cy="28" r="5"/><circle cx="76" cy="82" r="5.5"/><circle cx="44" cy="90" r="4.5"/>
          <circle cx="132" cy="54" r="4"/>
        </g>
      </svg>
    </div>
  `;
}

/**
 * Oversized Calligraphic Kanji Watermark for key cards (pointer-events: none).
 */
export function svgKanjiWatermark(char = '道') {
  return `<span class="jp-kanji-watermark jp-serif" aria-hidden="true">${char}</span>`;
}

/**
 * Persona reaction avatar for the Lab Percakapan Uchi-Soto Social Gauge.
 * type: 'friend' | 'coworker' | 'boss'
 * mood: 'safe' | 'awkward' | 'rude'
 */
export function svgPersonaAvatar(type = 'friend', mood = 'safe') {
  const palette = {
    safe: { ring: '#0F766E', bg: 'rgba(15, 118, 110, 0.12)', face: '#0F766E' },
    awkward: { ring: '#B46A28', bg: 'rgba(180, 106, 40, 0.12)', face: '#B46A28' },
    rude: { ring: '#C84B31', bg: 'rgba(200, 75, 49, 0.13)', face: '#C84B31' }
  }[mood] || { ring: '#0F766E', bg: 'rgba(15, 118, 110, 0.12)', face: '#0F766E' };

  const mouth =
    mood === 'safe'
      ? '<path d="M15.5 22.5c1.2 1.6 3.8 1.6 5 0" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>'
      : mood === 'awkward'
      ? '<path d="M15.5 23h5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M25 13c.7 1.4 1 2.2 0 3.2" stroke="#3D5A6C" stroke-width="1.5" stroke-linecap="round"/>'
      : '<path d="M15.5 24c1.2-1.5 3.8-1.5 5 0" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M14 16.5l2.5 1.2M22 16.5l-2.5 1.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>';

  const accessory =
    type === 'boss'
      ? '<path d="M11 33c1.6-4.2 4.2-6 7-6s5.4 1.8 7 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M18 27v5.5" stroke="#C84B31" stroke-width="2" stroke-linecap="round"/>'
      : type === 'coworker'
      ? '<path d="M11 33c1.6-4.2 4.2-6 7-6s5.4 1.8 7 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><rect x="16" y="29" width="4" height="3" rx="0.8" fill="#0F766E"/>'
      : '<path d="M11 33c1.6-4.2 4.2-6 7-6s5.4 1.8 7 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>';

  return `
    <svg width="36" height="36" viewBox="0 0 36 36" fill="none" style="color: ${palette.face}; flex-shrink: 0;" aria-hidden="true">
      <rect x="1" y="1" width="34" height="34" rx="10" fill="${palette.bg}" stroke="${palette.ring}" stroke-width="1.5"/>
      <circle cx="18" cy="18.5" r="7.5" stroke="currentColor" stroke-width="1.6"/>
      <circle cx="15.4" cy="18.2" r="1.1" fill="currentColor"/>
      <circle cx="20.6" cy="18.2" r="1.1" fill="currentColor"/>
      ${mouth}
      ${accessory}
    </svg>
  `;
}

/**
 * Distinct crisp SVG avatar for Workplace NPCs in Business Keigo Simulator.
 */
export function npcAvatar(role = '') {
  const r = role.toLowerCase();
  let bg = '#EFF9F7';
  let fg = '#0F766E';
  let tie = '#14B8A6';

  if (r.includes('klien') || r.includes('sama')) {
    bg = '#EEF2FF';
    fg = '#3730A3';
    tie = '#4F46E5';
  } else if (r.includes('direktur') || r.includes('shach')) {
    bg = '#FEF2F2';
    fg = '#991B1B';
    tie = '#D9483B';
  } else if (r.includes('manajer') || r.includes('buch')) {
    bg = '#FEF3C7';
    fg = '#92400E';
    tie = '#D97706';
  }

  return `
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true" style="flex-shrink:0; border-radius: 12px; border: 1px solid var(--color-border);">
      <rect width="40" height="40" rx="11" fill="${bg}"/>
      <circle cx="20" cy="15" r="6" stroke="${fg}" stroke-width="1.75"/>
      <path d="M9 34c1.6-5.5 5.4-8.5 11-8.5s9.4 3 11 8.5" stroke="${fg}" stroke-width="1.75" stroke-linecap="round"/>
      <path d="M20 25.5v6.5m-2-4.5l2 2 2-2" stroke="${tie}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `;
}
