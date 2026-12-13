/**
 * KanjiVG Stroke Order & Direction Engine
 * - Converts any Kanji to 5-digit lowercase hex Unicode
 * - Checks Memory Cache -> LocalStorage Cache -> Bundled Offline Fallback -> Live KanjiVG GitHub SVG
 * - Extracts ordered SVG <path> strings + start anchor points & direction vectors on 109x109 grid
 */

const CACHE_KEY = 'nihongo_dojo_kvg_v1';
const KVG_BASE = 'https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/';

const memoryCache = new Map();
let fallbackPromise = null;

function loadLocalCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveToLocalCache(char, paths) {
  try {
    const map = loadLocalCache();
    const keys = Object.keys(map);
    // Keep localStorage lean (max 120 cached kanji SVGs)
    if (keys.length >= 120) {
      delete map[keys[0]];
    }
    map[char] = paths;
    localStorage.setItem(CACHE_KEY, JSON.stringify(map));
  } catch {
    // Ignore quota errors gracefully
  }
}

async function loadFallbackMap() {
  if (!fallbackPromise) {
    fallbackPromise = fetch('./data/kanjivg_fallback.json')
      .then((r) => (r.ok ? r.json() : {}))
      .catch(() => ({}));
  }
  return fallbackPromise;
}

export function charToKanjiVgHex(char) {
  if (!char) return '';
  return char.codePointAt(0).toString(16).padStart(5, '0').toLowerCase();
}

function parseKanjiVgSvg(svgText) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgText, 'image/svg+xml');
  const pathNodes = doc.querySelectorAll('path[d]');
  const paths = [];
  pathNodes.forEach((node) => {
    const d = node.getAttribute('d');
    if (d && d.trim()) paths.push(d.trim());
  });
  return paths;
}

/**
 * Computes geometry (start point, end point, direction angle, length, resampled points)
 * for an array of SVG path 'd' strings using an offscreen SVGPathElement.
 */
export function analyzeStrokePaths(paths, sampleCount = 24) {
  const svgNS = 'http://www.w3.org/2000/svg';
  const tempSvg = document.createElementNS(svgNS, 'svg');
  tempSvg.setAttribute('viewBox', '0 0 109 109');
  tempSvg.style.position = 'fixed';
  tempSvg.style.width = '0';
  tempSvg.style.height = '0';
  tempSvg.style.opacity = '0';
  tempSvg.style.pointerEvents = 'none';
  document.body.appendChild(tempSvg);

  const analyzed = [];
  try {
    paths.forEach((d, idx) => {
      const p = document.createElementNS(svgNS, 'path');
      p.setAttribute('d', d);
      tempSvg.appendChild(p);
      const len = p.getTotalLength();
      const start = p.getPointAtLength(0);
      const nearStart = p.getPointAtLength(Math.min(len, Math.max(4, len * 0.22)));
      const end = p.getPointAtLength(len);
      const angleDeg = (Math.atan2(nearStart.y - start.y, nearStart.x - start.x) * 180) / Math.PI;

      const samples = [];
      for (let i = 0; i < sampleCount; i++) {
        const pt = p.getPointAtLength((i / (sampleCount - 1)) * len);
        samples.push({ x: pt.x, y: pt.y });
      }

      analyzed.push({
        index: idx,
        d,
        length: len,
        start: { x: start.x, y: start.y },
        end: { x: end.x, y: end.y },
        angleDeg,
        samples
      });
    });
  } finally {
    tempSvg.remove();
  }

  return analyzed;
}

/**
 * Fetches ordered KanjiVG stroke data for a single Kanji character.
 * Returns { char, source: 'cache'|'fallback'|'kanjivg'|'unavailable', strokes: [...] }
 */
export async function getKanjiStrokes(char) {
  if (!char) return { char: '', source: 'unavailable', strokes: [] };

  if (memoryCache.has(char)) {
    return memoryCache.get(char);
  }

  // 1. LocalStorage cache
  const localMap = loadLocalCache();
  if (Array.isArray(localMap[char]) && localMap[char].length > 0) {
    const res = { char, source: 'cache', strokes: analyzeStrokePaths(localMap[char]) };
    memoryCache.set(char, res);
    return res;
  }

  // 2. Bundled offline fallback (instant, zero network wait for core kanji!)
  const fallbackMap = await loadFallbackMap();
  if (Array.isArray(fallbackMap[char]) && fallbackMap[char].length > 0) {
    const res = { char, source: 'fallback', strokes: analyzeStrokePaths(fallbackMap[char]) };
    memoryCache.set(char, res);
    return res;
  }

  // 3. Live KanjiVG fetch from GitHub Raw
  const hex = charToKanjiVgHex(char);
  try {
    const resp = await fetch(`${KVG_BASE}${hex}.svg`);
    if (resp.ok) {
      const svgText = await resp.text();
      const paths = parseKanjiVgSvg(svgText);
      if (paths.length > 0) {
        saveToLocalCache(char, paths);
        const res = { char, source: 'kanjivg', strokes: analyzeStrokePaths(paths) };
        memoryCache.set(char, res);
        return res;
      }
    }
  } catch {
    // Offline or blocked network — degrade gracefully
  }

  return { char, source: 'unavailable', strokes: [] };
}
