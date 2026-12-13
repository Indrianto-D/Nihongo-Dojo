/**
 * Real-World Japanese Font Manager with On-Demand Lazy Loading.
 * Supports 6 authentic Japanese fonts (Digital, Book/Newspaper, Textbook/Pen,
 * Ballpoint Handwriting, Brush/Signage, Casual/Rounded) + Random Font Mode.
 */

export const KANJI_FONTS = [
  {
    id: 'noto-sans',
    label: 'Noto Sans JP',
    category: 'Digital / UI Modern',
    family: "'Noto Sans JP', 'Hiragino Kaku Gothic ProN', 'Yu Gothic', sans-serif",
    googleQuery: null // Already loaded in index.html
  },
  {
    id: 'shippori-mincho',
    label: 'Shippori Mincho',
    category: 'Buku / Koran / Formal',
    family: "'Shippori Mincho', 'Yu Mincho', Georgia, serif",
    googleQuery: null // Already loaded in index.html
  },
  {
    id: 'klee-one',
    label: 'Klee One',
    category: 'Buku Teks / Pena Rapi',
    family: "'Klee One', 'Noto Sans JP', cursive, sans-serif",
    googleQuery: 'Klee+One:wght@400;600'
  },
  {
    id: 'zen-kurenaido',
    label: 'Zen Kurenaido',
    category: 'Tulisan Tangan Pulpen',
    family: "'Zen Kurenaido', 'Noto Sans JP', sans-serif",
    googleQuery: 'Zen+Kurenaido'
  },
  {
    id: 'yuji-syuku',
    label: 'Yuji Syuku',
    category: 'Kuas / Papan Nama / Restoran',
    family: "'Yuji Syuku', 'Shippori Mincho', serif",
    googleQuery: 'Yuji+Syuku'
  },
  {
    id: 'zen-maru',
    label: 'Zen Maru Gothic',
    category: 'Medsos / Manga / Kasual',
    family: "'Zen Maru Gothic', 'Noto Sans JP', sans-serif",
    googleQuery: 'Zen+Maru+Gothic:wght@400;500;700'
  }
];

const loadedFontIds = new Set(['noto-sans', 'shippori-mincho']);

export function getFontMeta(fontId) {
  return KANJI_FONTS.find((f) => f.id === fontId) || KANJI_FONTS[1];
}

export function ensureFontLoaded(fontId) {
  const meta = getFontMeta(fontId);
  if (!meta.googleQuery || loadedFontIds.has(meta.id)) {
    return Promise.resolve(meta);
  }
  loadedFontIds.add(meta.id);
  return new Promise((resolve) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?family=${meta.googleQuery}&display=swap`;
    link.dataset.kanjiFont = meta.id;
    link.onload = () => resolve(meta);
    link.onerror = () => resolve(meta); // Graceful fallback if offline
    document.head.appendChild(link);
  });
}

export function applyKanjiFont(fontId) {
  const meta = getFontMeta(fontId);
  ensureFontLoaded(meta.id);
  document.documentElement.style.setProperty('--font-kanji-active', meta.family);
  document.documentElement.dataset.kanjiFont = meta.id;
  return meta;
}

export function preloadAllRealFonts() {
  KANJI_FONTS.forEach((f) => ensureFontLoaded(f.id));
}

export function getRandomFont(excludeId = null) {
  const pool = excludeId ? KANJI_FONTS.filter((f) => f.id !== excludeId) : KANJI_FONTS;
  const pick = pool[Math.floor(Math.random() * pool.length)] || KANJI_FONTS[0];
  ensureFontLoaded(pick.id);
  return pick;
}
