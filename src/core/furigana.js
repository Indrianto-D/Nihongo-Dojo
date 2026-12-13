/**
 * Native <ruby> Furigana Renderer, Global Mode Controller & Graceful Web Speech Helper.
 */
import { sanitizeRubyHtml } from './sanitize.js';

export const FURIGANA_MODES = ['always', 'hover', 'off'];

export const FURIGANA_LABELS = {
  always: 'Selalu',
  hover: 'Hover',
  off: 'Sembunyi'
};

export function applyFuriganaMode(mode) {
  const valid = FURIGANA_MODES.includes(mode) ? mode : 'hover';
  document.body.dataset.furigana = valid;
  return valid;
}

export function nextFuriganaMode(current) {
  const idx = FURIGANA_MODES.indexOf(current);
  return FURIGANA_MODES[(idx + 1) % FURIGANA_MODES.length];
}

export function bindRubyTapReveal() {
  document.addEventListener('click', (e) => {
    if (document.body.dataset.furigana !== 'hover') return;
    const ruby = e.target.closest('ruby');
    if (ruby) {
      ruby.classList.toggle('ruby-revealed');
    }
  });
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Safely renders HTML permitting strictly <ruby>, <rt>, <rp>, <mark>, <strong>, <em>, <span>, <br>.
 */
export function renderSafeRuby(htmlString) {
  return sanitizeRubyHtml(htmlString);
}

export function makeRuby(kanjiText, reading) {
  if (!reading) return escapeHtml(kanjiText);
  return `<ruby>${escapeHtml(kanjiText)}<rt>${escapeHtml(reading)}</rt></ruby>`;
}

export function hasJapaneseVoice() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  try {
    const voices = window.speechSynthesis.getVoices() || [];
    if (voices.length === 0) return true; // Voices may load lazily in Chromium; SpeechSynthesis still attempts ja-JP
    return voices.some((v) => String(v.lang || '').toLowerCase().startsWith('ja'));
  } catch {
    return false;
  }
}

/**
 * Subtle optional Web Speech API (ja-JP) pronunciation button helper.
 * Never required; degrades gracefully if browser doesn't support SpeechSynthesis.
 */
export function speakJapanese(text) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  try {
    const clean = String(text || '').replace(/<rt>.*?<\/rt>/gi, '').replace(/<[^>]+>/g, '').trim();
    if (!clean) return false;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = 'ja-JP';
    utter.rate = 0.92;
    const voices = window.speechSynthesis.getVoices() || [];
    const jaVoice = voices.find((v) => String(v.lang || '').toLowerCase().startsWith('ja'));
    if (jaVoice) utter.voice = jaVoice;
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    return false;
  }
}
