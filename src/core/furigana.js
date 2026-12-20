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
 * Subtle optional Web Speech API (ja-JP) pronunciation helper with speed & shadowing callback.
 * Never required; degrades gracefully if browser doesn't support SpeechSynthesis.
 */
export function speakJapanese(text, opts = {}) {
  const { rate = 0.92, onEnd = null, onError = null } = typeof opts === 'object' && opts !== null ? opts : {};
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    if (typeof onEnd === 'function') setTimeout(onEnd, 400);
    return false;
  }
  try {
    const clean = String(text || '').replace(/<rt>.*?<\/rt>/gi, '').replace(/<[^>]+>/g, '').trim();
    if (!clean) {
      if (typeof onEnd === 'function') setTimeout(onEnd, 200);
      return false;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = 'ja-JP';
    utter.rate = Math.max(0.5, Math.min(1.5, Number(rate) || 0.92));
    const voices = window.speechSynthesis.getVoices() || [];
    const jaVoice = voices.find((v) => String(v.lang || '').toLowerCase().startsWith('ja'));
    if (jaVoice) utter.voice = jaVoice;
    let settled = false;
    const finish = (cb) => {
      if (settled) return;
      settled = true;
      if (typeof cb === 'function') cb();
    };
    if (typeof onEnd === 'function') {
      utter.onend = () => finish(onEnd);
      utter.onerror = () => finish(onError || onEnd);
      // Fallback safeguard in case browser speech engine stalls without firing onend
      setTimeout(() => finish(onEnd), Math.max(1800, clean.length * 260));
    }
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    if (typeof onEnd === 'function') setTimeout(onEnd, 300);
    return false;
  }
}
