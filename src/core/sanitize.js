/**
 * HTML Sanitizer for Dynamic <ruby> & AI Roleplay Responses (T21.3)
 * Uses DOMParser (with safe escape fallback) to strip scripts, iframes, styles,
 * event attributes (on*), and javascript: URLs.
 * Strictly permits ONLY: ruby, rt, rp, mark, strong, em, span, br.
 */

const ALLOWED_TAGS = new Set(['RUBY', 'RT', 'RP', 'MARK', 'STRONG', 'EM', 'SPAN', 'BR']);

function escapePlain(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function walkAndSanitize(node) {
  if (!node) return '';
  if (node.nodeType === Node.TEXT_NODE) {
    return escapePlain(node.textContent || '');
  }
  if (node.nodeType !== Node.ELEMENT_NODE) {
    return '';
  }

  const tag = node.tagName.toUpperCase();
  if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'IFRAME' || tag === 'OBJECT' || tag === 'EMBED') {
    return '';
  }

  let inner = '';
  for (const child of node.childNodes) {
    inner += walkAndSanitize(child);
  }

  if (!ALLOWED_TAGS.has(tag)) {
    return inner;
  }

  const lower = tag.toLowerCase();
  if (lower === 'br') return '<br>';
  return `<${lower}>${inner}</${lower}>`;
}

export function sanitizeRubyHtml(htmlString) {
  const raw = String(htmlString ?? '');
  if (!raw) return '';

  if (typeof DOMParser !== 'undefined') {
    try {
      const doc = new DOMParser().parseFromString(`<div>${raw}</div>`, 'text/html');
      const root = doc.body.firstElementChild;
      if (root) {
        let out = '';
        for (const child of root.childNodes) {
          out += walkAndSanitize(child);
        }
        return out;
      }
    } catch {
      // Fallback below
    }
  }

  return escapePlain(raw)
    .replace(/&lt;ruby&gt;/gi, '<ruby>')
    .replace(/&lt;\/ruby&gt;/gi, '</ruby>')
    .replace(/&lt;rt&gt;/gi, '<rt>')
    .replace(/&lt;\/rt&gt;/gi, '</rt>')
    .replace(/&lt;rp&gt;/gi, '<rp>')
    .replace(/&lt;\/rp&gt;/gi, '</rp>')
    .replace(/&lt;mark&gt;/gi, '<mark>')
    .replace(/&lt;\/mark&gt;/gi, '</mark>')
    .replace(/&lt;strong&gt;/gi, '<strong>')
    .replace(/&lt;\/strong&gt;/gi, '</strong>')
    .replace(/&lt;em&gt;/gi, '<em>')
    .replace(/&lt;\/em&gt;/gi, '</em>')
    .replace(/&lt;span&gt;/gi, '<span>')
    .replace(/&lt;\/span&gt;/gi, '</span>')
    .replace(/&lt;br\s*\/?&gt;/gi, '<br>');
}
