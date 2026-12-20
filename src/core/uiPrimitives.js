/**
 * Unified UI Primitives & State-Reactive Glow Controller (Luminous Neo-Washi)
 * Single source of truth for reusable, XSS-safe HTML primitives across modules:
 * Card, Button, Badge, Modal, Input, AudioTrigger, FuriganaText, and Ambient State Glow.
 */
import { escapeHtml, renderSafeRuby, speakJapanese } from './furigana.js';
import { icon } from './icons.js';

let glowResetTimer = null;

/**
 * Triggers a subtle state-reactive ambient aurora shift on the shell:
 * - 'correct' -> Hisui Jade pulse
 * - 'wrong'   -> Shu-iro Vermilion pulse
 * - 'study'   -> Calm Aiiro Indigo (default)
 */
export function triggerStateGlow(state = 'study', durationMs = 1100) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (glowResetTimer) {
    clearTimeout(glowResetTimer);
    glowResetTimer = null;
  }
  if (!state || state === 'study') {
    delete root.dataset.ambientState;
    return;
  }
  root.dataset.ambientState = state;
  if (durationMs > 0) {
    glowResetTimer = setTimeout(() => {
      delete root.dataset.ambientState;
      glowResetTimer = null;
    }, durationMs);
  }
}

/**
 * Frosted Neo-Washi Card primitive.
 */
export function uiCard({
  id = '',
  className = '',
  title = '',
  subtitle = '',
  headerRight = '',
  body = '',
  compact = false,
  interactive = false,
  attrs = ''
} = {}) {
  const cls = [
    'card',
    compact ? 'card-compact' : '',
    interactive ? 'card-interactive' : '',
    className
  ]
    .filter(Boolean)
    .join(' ');

  const headerHtml =
    title || headerRight
      ? `<div class="card-header">
           <div>
             ${title ? `<h3 class="card-title">${escapeHtml(title)}</h3>` : ''}
             ${subtitle ? `<p class="card-subtitle">${escapeHtml(subtitle)}</p>` : ''}
           </div>
           ${headerRight ? `<div class="flex items-center gap-2">${headerRight}</div>` : ''}
         </div>`
      : '';

  return `<section ${id ? `id="${escapeHtml(id)}"` : ''} class="${cls}" ${attrs}>${headerHtml}${body}</section>`;
}

/**
 * Tactile Button primitive.
 */
export function uiButton({
  id = '',
  label = '',
  iconName = '',
  iconSize = 15,
  variant = 'default',
  size = '',
  className = '',
  type = 'button',
  title = '',
  attrs = ''
} = {}) {
  const variantCls = variant && variant !== 'default' ? `btn-${variant}` : '';
  const sizeCls = size ? `btn-${size}` : '';
  const cls = ['btn', variantCls, sizeCls, className].filter(Boolean).join(' ');
  const ico = iconName ? icon(iconName, iconSize) : '';
  return `<button type="${escapeHtml(type)}" ${id ? `id="${escapeHtml(id)}"` : ''} class="${cls}" ${
    title ? `title="${escapeHtml(title)}"` : ''
  } ${attrs}>${ico}${label ? `<span>${escapeHtml(label)}</span>` : ''}</button>`;
}

/**
 * Semantic Badge primitive.
 */
export function uiBadge(label, variant = 'neutral', className = '') {
  const cls = ['badge', `badge-${variant}`, className].filter(Boolean).join(' ');
  return `<span class="${cls}">${escapeHtml(label)}</span>`;
}

/**
 * Accessible Text/Search Input primitive.
 */
export function uiInput({
  id = '',
  type = 'text',
  value = '',
  placeholder = '',
  ariaLabel = '',
  className = '',
  attrs = ''
} = {}) {
  const cls = ['input', className].filter(Boolean).join(' ');
  return `<input ${id ? `id="${escapeHtml(id)}"` : ''} type="${escapeHtml(type)}" class="${cls}" value="${escapeHtml(
    value
  )}" placeholder="${escapeHtml(placeholder)}" ${ariaLabel ? `aria-label="${escapeHtml(ariaLabel)}"` : ''} ${attrs} />`;
}

/**
 * Modal Dialog shell primitive.
 */
export function uiModal({ id = '', ariaLabel = 'Dialog', title = '', body = '', footer = '', maxWidth = '560px' } = {}) {
  return `
    <div ${id ? `id="${escapeHtml(id)}"` : ''} class="modal-backdrop" role="dialog" aria-modal="true" aria-label="${escapeHtml(
      ariaLabel
    )}">
      <div class="modal-dialog" style="max-width: ${escapeHtml(maxWidth)};">
        ${
          title
            ? `<div class="modal-header">
                 <h3 class="card-title" style="margin: 0;">${escapeHtml(title)}</h3>
                 <button type="button" class="btn btn-ghost btn-icon btn-sm" data-modal-close aria-label="Tutup">${icon(
                   'x',
                   16
                 )}</button>
               </div>`
            : ''
        }
        <div class="modal-body">${body}</div>
        ${footer ? `<div class="modal-footer">${footer}</div>` : ''}
      </div>
    </div>
  `;
}

/**
 * Web Speech API (ja-JP) AudioTrigger button primitive.
 * Wire delegated clicks via bindAudioTriggers(root).
 */
export function uiAudioTrigger({ text = '', label = '', rate = 1, title = 'Dengarkan pelafalan (ja-JP)', size = 'sm' } = {}) {
  const cls = ['btn', size ? `btn-${size}` : '', 'btn-ghost', 'audio-trigger-btn'].filter(Boolean).join(' ');
  return `<button type="button" class="${cls}" data-speak-jp="${escapeHtml(text)}" data-speak-rate="${Number(rate) || 1}" title="${escapeHtml(
    title
  )}" aria-label="${escapeHtml(title)}">${icon('volume', 15)}${label ? `<span>${escapeHtml(label)}</span>` : ''}</button>`;
}

export function bindAudioTriggers(root = document) {
  if (!root || root.__audioTriggersBound) return;
  root.__audioTriggersBound = true;
  root.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-speak-jp]');
    if (!btn) return;
    e.stopPropagation();
    const text = btn.dataset.speakJp || '';
    const rate = parseFloat(btn.dataset.speakRate || '1') || 1;
    if (text) speakJapanese(text, rate);
  });
}

/**
 * Safe FuriganaText primitive with guaranteed generous ruby line-height.
 */
export function uiFuriganaText(htmlWithRuby, { serif = false, className = '' } = {}) {
  const cls = ['jp', serif ? 'jp-serif' : '', className].filter(Boolean).join(' ');
  return `<span class="${cls}">${renderSafeRuby(htmlWithRuby)}</span>`;
}
