/**
 * Module: Studio Tulis & Ketik — Pure Distraction-Free Practice Studio (kanji-writing)
 * - Tab 1: Tulis Kanji (High-DPI PointerEvent Canvas + KanjiVG Stroke Validation, 3 Modes: Jiplak/Panduan/Ingatan)
 * - Tab 2: Ketik Kalimat (Full-Sentence Monkeytype-Style Studio over 48 sentences:
 *          Mode 1 Kana-Flow Built-in Romaji IME ribbon + Mode 2 Native OS IME composition)
 * - Games (Shodō Rush & Kanji Defense) now live in Arena & Games (quiz-arena) with a clean CTA link.
 */
import { escapeHtml, renderSafeRuby } from '../../core/furigana.js';
import { hankoSeal, icon } from '../../core/icons.js';
import { getKanjiStrokes } from '../../core/kanjiStrokeService.js';
import { evaluateUserStroke } from '../../core/strokeMatcher.js';
import { katakanaToHiragana, romajiToHiragana } from '../../core/romajiIme.js';
import {
  createShodoCanvas,
  injectShodoStyles,
  renderGradeBreakdownHtml,
  renderHankoStampSvg
} from './shodoVisuals.js';

function getKanjiDisplayMeaning(k, lang = 'id') {
  const id = (k.meanings_id || []).join(', ');
  const en = (k.meanings_en || []).slice(0, 3).join(', ');
  if (lang === 'en') return en || id || '—';
  if (lang === 'both') return id && en ? `${id} (${en})` : (id || en || '—');
  return id || en || '—';
}

function extractKanjiChars(str) {
  const matches = String(str || '').match(/[\u4e00-\u9faf]/g) || [];
  return [...new Set(matches)];
}

export default {
  id: 'kanji-writing',
  title: 'Studio Tulis & Ketik',
  icon: 'pen',

  async mount(container, appContext) {
    injectShodoStyles();
    const { store, dataLoader, navigate, showToast, routeParams = {} } = appContext;
    const [kanjiPayload, sentences] = await Promise.all([
      dataLoader.loadKanji(),
      dataLoader.loadTypingSentences()
    ]);

    const allKanji = kanjiPayload.items || [];
    const kanjiByChar = new Map(allKanji.map((k) => [k.char, k]));
    const CORE_WRITING_CHARS = [...'一二三人大日月水火木山川口目手学先生会社確報連相道'];
    const WRITE_PAGE_SIZE = 25;
    const initialChar = routeParams.char && kanjiByChar.has(routeParams.char)
      ? routeParams.char
      : CORE_WRITING_CHARS[0];

    const state = {
      tab: routeParams.tab === 'type' ? 'type' : 'write', // 'write' | 'type'

      // Tab 1: Handwriting Studio
      writeChar: initialChar,
      writeMode: 'trace', // 'trace' | 'guided' | 'blind'
      writeFilter: routeParams.filter || 'CORE', // 'CORE' | 'SRS' | 'LEECH' | 'ALL' | 'N5'..'N1' | 'SD-1'..'SMP-SMA' | 'BUSINESS'
      writeSearch: '',
      writePage: 1,
      pickerOpen: Boolean(routeParams.filter), // Distraction-free by default; auto-open if jumped with SRS/LEECH filter
      writeStrokes: [],
      writeLoading: false,
      currentStrokeIdx: 0,
      failedAttemptsOnStroke: 0,
      showHint: false,
      lastFeedback: null,
      kanjiFinished: false,
      strokeScores: [],
      pendingFx: null,
      frameAnim: '',

      // Tab 2: Full-Sentence Typing Studio
      imeMode: 'kana-flow', // 'kana-flow' | 'native-ime'
      levelFilter: 'ALL',
      regFilter: 'ALL',
      sentenceIdx: 0,
      rawInput: '',
      isComposing: false,
      typoFlash: false,
      sessionStartedAt: null,
      totalCharsTyped: 0,
      totalCorrectChars: 0,
      sentencesDone: 0,
      lastSentenceResult: null
    };

    function getFilteredWriteKanji() {
      const q = state.writeSearch.trim().toLowerCase();
      const srsMap = store.getState().srs || {};
      let pool;
      if (state.writeFilter === 'CORE' && !q) {
        pool = CORE_WRITING_CHARS.map((c) => kanjiByChar.get(c)).filter(Boolean);
      } else if (state.writeFilter === 'SRS') {
        pool = allKanji.filter((k) => Boolean(srsMap[k.char]));
      } else if (state.writeFilter === 'LEECH') {
        pool = allKanji.filter((k) => srsMap[k.char] && (srsMap[k.char].lapses || 0) >= 3);
      } else if (state.writeFilter === 'BUSINESS') {
        pool = allKanji.filter((k) => (k.tags || []).includes('business'));
      } else if (state.writeFilter.startsWith('SD-') || state.writeFilter === 'SMP-SMA') {
        pool = allKanji.filter((k) => k.school_tier === state.writeFilter);
      } else if (['N5', 'N4', 'N3', 'N2', 'N1'].includes(state.writeFilter)) {
        pool = allKanji.filter((k) => k.jlpt === state.writeFilter);
      } else {
        pool = allKanji;
      }

      if (!q) return pool;
      return pool.filter((k) => {
        const hay = [
          k.char,
          k.jlpt,
          k.school_tier,
          ...(k.onyomi || []),
          ...(k.kunyomi || []),
          ...(k.meanings_id || []),
          ...(k.meanings_en || [])
        ].join(' ').toLowerCase();
        return hay.includes(q);
      });
    }

    function getFilteredSentences() {
      return (sentences || []).filter((s) => {
        if (state.levelFilter !== 'ALL' && s.level !== state.levelFilter) return false;
        if (state.regFilter !== 'ALL' && s.register !== state.regFilter) return false;
        return true;
      });
    }

    let activeCanvasCtrl = null;
    let frameAnimTimer = null;

    function destroyCanvasCtrl() {
      if (activeCanvasCtrl) {
        activeCanvasCtrl.destroy();
        activeCanvasCtrl = null;
      }
      if (frameAnimTimer) {
        clearTimeout(frameAnimTimer);
        frameAnimTimer = null;
      }
    }

    function setupDrawingCanvas(canvasEl, { strokes, completedCount, mode, showHint, pendingFx, onStrokeComplete }) {
      if (!canvasEl) return;
      destroyCanvasCtrl();
      activeCanvasCtrl = createShodoCanvas(canvasEl, {
        strokes,
        completedCount,
        mode,
        showHint,
        pendingFx,
        onStrokeComplete
      });
    }

    async function loadWritingKanji(char) {
      state.writeChar = char;
      state.writeLoading = true;
      state.currentStrokeIdx = 0;
      state.failedAttemptsOnStroke = 0;
      state.showHint = false;
      state.lastFeedback = null;
      state.kanjiFinished = false;
      state.strokeScores = [];
      state.pendingFx = null;
      state.frameAnim = '';
      render();

      const data = await getKanjiStrokes(char);
      if (state.writeChar !== char) return;
      state.writeLoading = false;
      state.writeStrokes = data.strokes || [];
      render();
    }

    function handleStudioStroke(points109) {
      const target = state.writeStrokes[state.currentStrokeIdx];
      if (!target) return;
      const res = evaluateUserStroke(points109, target, state.writeMode === 'blind' ? 'lenient' : 'normal');
      if (res.ok) {
        const matchedIdx = state.currentStrokeIdx;
        state.strokeScores.push(res.score);
        state.currentStrokeIdx += 1;
        state.failedAttemptsOnStroke = 0;
        state.showHint = false;
        state.lastFeedback = { ok: true, text: `${res.reason} (Akurasi ${res.score}%)` };
        state.pendingFx = { type: 'match', strokeIdx: matchedIdx, score: res.score };
        state.frameAnim = 'shodo-match-pulse';

        if (state.currentStrokeIdx >= state.writeStrokes.length) {
          state.kanjiFinished = true;
          const avg = Math.round(state.strokeScores.reduce((a, b) => a + b, 0) / Math.max(1, state.strokeScores.length));
          store.awardXp(15, `Tulis Kanji ${state.writeChar} (${avg}%)`);
          store.recordTypingProgress({ writtenDelta: 1 });
        }
      } else {
        state.failedAttemptsOnStroke += 1;
        if (state.writeMode === 'guided' && state.failedAttemptsOnStroke >= 2) state.showHint = true;
        state.lastFeedback = { ok: false, text: res.reason };
        state.pendingFx = { type: 'error', strokeIdx: state.currentStrokeIdx };
        state.frameAnim = 'shodo-shake';
      }
      render();
    }

    function getWriteFilterLabel(count) {
      const map = {
        CORE: 'Kanji Inti Offline',
        SRS: 'Kanji SRS Saya',
        LEECH: 'Kanji Sering Salah',
        ALL: 'Semua Jōyō Kanji',
        BUSINESS: 'Kanji Bisnis & Hōrensō',
        'SMP-SMA': 'SMP & SMA'
      };
      if (state.writeSearch.trim()) return `Hasil Pencarian (${count})`;
      if (map[state.writeFilter]) return `${map[state.writeFilter]} (${count})`;
      if (state.writeFilter.startsWith('SD-')) return `SD Kelas ${state.writeFilter.slice(3)} (${count})`;
      return `JLPT ${state.writeFilter} (${count})`;
    }

    function renderWriteTab() {
      const lang = store.getState().preferences.meaningLanguage || 'id';
      const kanji = kanjiByChar.get(state.writeChar) || { char: state.writeChar, school_tier: 'SD-1', jlpt: 'N5', onyomi: [], kunyomi: [], meanings_id: [], meanings_en: [] };
      const avgAcc = state.strokeScores.length ? Math.round(state.strokeScores.reduce((a, b) => a + b, 0) / state.strokeScores.length) : 0;
      const wList = getFilteredWriteKanji();
      const totalPages = Math.max(1, Math.ceil(wList.length / WRITE_PAGE_SIZE));
      if (state.writePage > totalPages) state.writePage = totalPages;
      const wStart = (state.writePage - 1) * WRITE_PAGE_SIZE;
      const wItems = wList.slice(wStart, wStart + WRITE_PAGE_SIZE);
      const activeDatasetLabel = getWriteFilterLabel(wList.length);

      return `
        <div class="writing-studio-shell ${state.pickerOpen ? 'picker-open' : ''}">
          ${
            state.pickerOpen
              ? `<aside class="card card-compact">
                   <div class="flex items-center justify-between gap-2 mb-2">
                     <div>
                       <strong style="font-size: 13px;">Daftar Kanji</strong>
                       <div class="text-xs text-muted">${escapeHtml(activeDatasetLabel)}</div>
                     </div>
                     <button id="btn-toggle-picker" class="btn btn-sm btn-ghost" title="Lipat daftar kanji">Lipat ✕</button>
                   </div>
                   <div class="flex flex-col gap-2 mb-2">
                     <select id="write-kanji-filter" class="select" aria-label="Filter Paket Kanji Tulis">
                       <option value="CORE" ${state.writeFilter === 'CORE' ? 'selected' : ''}>Kanji Inti Offline (${CORE_WRITING_CHARS.length})</option>
                       <option value="SRS" ${state.writeFilter === 'SRS' ? 'selected' : ''}>Kanji SRS Saya (${Object.keys(store.getState().srs || {}).length})</option>
                       <option value="LEECH" ${state.writeFilter === 'LEECH' ? 'selected' : ''}>Sering Salah / Leech (${Object.values(store.getState().srs || {}).filter((c) => (c.lapses || 0) >= 3).length})</option>
                       <option value="ALL" ${state.writeFilter === 'ALL' ? 'selected' : ''}>Semua Jōyō Kanji (${allKanji.length.toLocaleString('id-ID')})</option>
                       <optgroup label="Sertifikasi JLPT">
                         <option value="N5" ${state.writeFilter === 'N5' ? 'selected' : ''}>JLPT N5</option>
                         <option value="N4" ${state.writeFilter === 'N4' ? 'selected' : ''}>JLPT N4</option>
                         <option value="N3" ${state.writeFilter === 'N3' ? 'selected' : ''}>JLPT N3</option>
                         <option value="N2" ${state.writeFilter === 'N2' ? 'selected' : ''}>JLPT N2</option>
                         <option value="N1" ${state.writeFilter === 'N1' ? 'selected' : ''}>JLPT N1</option>
                       </optgroup>
                       <optgroup label="Sekolah Jepang (SD–SMA)">
                         <option value="SD-1" ${state.writeFilter === 'SD-1' ? 'selected' : ''}>SD Kelas 1</option>
                         <option value="SD-2" ${state.writeFilter === 'SD-2' ? 'selected' : ''}>SD Kelas 2</option>
                         <option value="SD-3" ${state.writeFilter === 'SD-3' ? 'selected' : ''}>SD Kelas 3</option>
                         <option value="SD-4" ${state.writeFilter === 'SD-4' ? 'selected' : ''}>SD Kelas 4</option>
                         <option value="SD-5" ${state.writeFilter === 'SD-5' ? 'selected' : ''}>SD Kelas 5</option>
                         <option value="SD-6" ${state.writeFilter === 'SD-6' ? 'selected' : ''}>SD Kelas 6</option>
                         <option value="SMP-SMA" ${state.writeFilter === 'SMP-SMA' ? 'selected' : ''}>SMP & SMA</option>
                       </optgroup>
                       <option value="BUSINESS" ${state.writeFilter === 'BUSINESS' ? 'selected' : ''}>Kanji Bisnis & Hōrensō</option>
                     </select>
                     <input id="write-kanji-search" type="search" class="input" style="padding: 6px 9px; font-size: 12px;" placeholder="Cari kanji atau arti..." value="${escapeHtml(state.writeSearch)}" />
                   </div>
                   ${
                     wItems.length === 0
                       ? `<div class="text-xs text-muted" style="padding: 16px; text-align: center;">Tidak ada kanji yang cocok.</div>`
                       : `<div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px;">
                            ${wItems.map(
                              (item) => `
                              <button class="kanji-tile ${item.char === state.writeChar ? 'selected' : ''}" data-pick-write="${escapeHtml(item.char)}" style="padding: 6px 4px;" title="${escapeHtml(getKanjiDisplayMeaning(item, lang))}">
                                <span class="kanji-tile-char" style="font-size: 22px;">${escapeHtml(item.char)}</span>
                              </button>
                            `
                            ).join('')}
                          </div>
                          ${
                            totalPages > 1
                              ? `<div class="flex items-center justify-between mt-3" style="padding-top: 8px; border-top: 1px solid var(--color-border);">
                                   <button id="btn-write-prev" class="btn btn-sm" ${state.writePage <= 1 ? 'disabled' : ''}>←</button>
                                   <span class="text-xs text-muted">Hal. <strong>${state.writePage}</strong>/${totalPages}</span>
                                   <button id="btn-write-next" class="btn btn-sm" ${state.writePage >= totalPages ? 'disabled' : ''}>→</button>
                                 </div>`
                              : ''
                          }`
                   }
                 </aside>`
              : ''
          }

          <!-- Distraction-Free Main Canvas Stage -->
          <section class="card card-compact" style="display: flex; flex-direction: column; align-items: center;">
            <div class="flex items-center justify-between w-full flex-wrap gap-2 mb-3" style="padding-bottom: 10px; border-bottom: 1px solid var(--color-border);">
              <div class="flex items-center gap-3 flex-wrap">
                <button id="btn-toggle-picker" class="btn btn-sm ${state.pickerOpen ? 'btn-soft' : ''}">
                  ${icon('layers', 14)} ${state.pickerOpen ? 'Tutup Daftar' : `Pilih Kanji · ${escapeHtml(activeDatasetLabel)}`}
                </button>
                <div class="flex items-center flex-wrap gap-2">
                  <span class="jp-serif" style="display: inline-flex; align-items: center; justify-content: center; min-width: 34px; height: 34px; padding: 0 8px; border-radius: 9px; background: var(--color-primary-tint); border: 1px solid var(--color-border-glow); font-size: 20px; font-weight: 700; color: var(--color-text); line-height: 1;">
                    ${state.writeMode === 'blind' ? '？' : escapeHtml(kanji.char)}
                  </span>
                  <strong style="font-size: 14px;">${escapeHtml(getKanjiDisplayMeaning(kanji, lang))}</strong>
                  <span class="text-xs text-muted jp">
                    ${escapeHtml(kanji.school_tier)} · ${escapeHtml(kanji.jlpt)} · On: ${(kanji.onyomi || []).slice(0, 2).join(' / ') || '—'} · Kun: ${(kanji.kunyomi || []).slice(0, 2).join(' / ') || '—'}
                  </span>
                </div>
              </div>

              <div class="flex items-center gap-2">
                <div class="tabs">
                  <button class="tab-btn ${state.writeMode === 'trace' ? 'active' : ''}" data-write-mode="trace" style="padding: 4px 9px; font-size: 12px;">Jiplak</button>
                  <button class="tab-btn ${state.writeMode === 'guided' ? 'active' : ''}" data-write-mode="guided" style="padding: 4px 9px; font-size: 12px;">Panduan</button>
                  <button class="tab-btn ${state.writeMode === 'blind' ? 'active' : ''}" data-write-mode="blind" style="padding: 4px 9px; font-size: 12px;">Ingatan</button>
                </div>
                ${state.kanjiFinished ? hankoSeal(avgAcc >= 85 ? '優' : '良', 'sm', 'circle') : ''}
              </div>
            </div>

            <div class="shodo-studio-meta">
              <div class="flex items-center gap-2">
                <strong style="font-size: 13.5px;">Kanvas Shodō</strong>
                ${
                  state.writeStrokes.length > 0 && state.writeStrokes.length <= 24
                    ? `<div class="shodo-stroke-dots" aria-hidden="true">
                         ${state.writeStrokes
                           .map((_, i) => `<span class="shodo-stroke-dot ${i < state.currentStrokeIdx ? 'done' : i === state.currentStrokeIdx ? 'current' : ''}"></span>`)
                           .join('')}
                       </div>`
                    : ''
                }
              </div>
              <span class="text-xs font-bold" style="color: var(--color-primary);">Goresan ${Math.min(state.currentStrokeIdx, state.writeStrokes.length)} / ${state.writeStrokes.length}</span>
            </div>

            ${
              state.writeLoading
                ? `<div class="empty-state">Memuat urutan goresan...</div>`
                : state.writeStrokes.length === 0
                  ? `<div class="empty-state" style="padding: 24px 16px;">Data urutan goresan untuk <strong>${escapeHtml(state.writeChar)}</strong> memerlukan koneksi internet (atau pilih paket <strong>Kanji Inti Offline</strong>).</div>`
                  : `<div id="shodo-paper-frame" class="shodo-paper-frame ${state.frameAnim}">
                       <span class="shodo-corner tl" aria-hidden="true"></span>
                       <span class="shodo-corner tr" aria-hidden="true"></span>
                       <span class="shodo-corner bl" aria-hidden="true"></span>
                       <span class="shodo-corner br" aria-hidden="true"></span>
                       <canvas id="kanji-draw-canvas" aria-label="Kanvas latihan menulis kanji"></canvas>
                       ${state.kanjiFinished ? renderHankoStampSvg(avgAcc) : ''}
                     </div>`
            }

            ${
              state.kanjiFinished
                ? renderGradeBreakdownHtml(state.strokeScores, escapeHtml(state.writeChar))
                : state.lastFeedback
                  ? `<div class="callout ${state.lastFeedback.ok ? 'success' : 'amber'} mt-3 w-full" style="max-width: 468px; text-align: center; padding: 8px 12px;">
                       ${escapeHtml(state.lastFeedback.text)}
                     </div>`
                  : `<div class="text-xs text-muted mt-2">Tarik goresan sesuai urutan & arah standar Jepang.</div>`
            }

            <div class="flex items-center justify-center gap-2 mt-3 flex-wrap">
              <button id="btn-canvas-undo" class="btn btn-sm" ${state.currentStrokeIdx <= 0 ? 'disabled' : ''}>Undo</button>
              <button id="btn-canvas-clear" class="btn btn-sm">Bersihkan</button>
              <button id="btn-canvas-demo" class="btn btn-sm" ${state.kanjiFinished || state.writeStrokes.length === 0 ? 'disabled' : ''}>${icon('sparkles', 13)} Demo Arah</button>
              <button id="btn-canvas-hint" class="btn btn-soft btn-sm" ${state.kanjiFinished || state.writeStrokes.length === 0 ? 'disabled' : ''}>Petunjuk Arah</button>
              <button id="btn-canvas-next" class="btn btn-primary btn-sm">Kanji Berikutnya →</button>
            </div>
          </section>
        </div>
      `;
    }

    function renderTypingTab() {
      const pool = getFilteredSentences();
      const s = pool[state.sentenceIdx % Math.max(1, pool.length)] || null;
      const elapsedMin = state.sessionStartedAt ? Math.max(0.05, (Date.now() - state.sessionStartedAt) / 60000) : 0;
      const cpm = elapsedMin > 0 ? Math.round(state.totalCorrectChars / elapsedMin) : 0;
      const wpm = Math.round(cpm / 4);
      const acc = state.totalCharsTyped > 0 ? Math.min(100, Math.round((state.totalCorrectChars / state.totalCharsTyped) * 100)) : 100;

      // Build character-by-character ribbon for Kana-Flow
      let ribbonHtml = '';
      if (s) {
        const target = katakanaToHiragana(s.kana_reading);
        const liveConverted = katakanaToHiragana(romajiToHiragana(state.rawInput, false));
        let matchedLen = 0;
        while (matchedLen < target.length && matchedLen < liveConverted.length && target[matchedLen] === liveConverted[matchedLen]) {
          matchedLen++;
        }
        const hasMismatch = liveConverted.length > matchedLen && !/^[a-z\-']+$/.test(liveConverted.slice(matchedLen));

        ribbonHtml = [...target]
          .map((ch, i) => {
            if (i < matchedLen) {
              return `<span style="color: var(--color-success); font-weight: 700;">${escapeHtml(ch)}</span>`;
            }
            if (i === matchedLen) {
              return `<span style="color: ${hasMismatch ? 'var(--color-danger)' : 'var(--color-primary)'}; background: ${hasMismatch ? 'var(--color-danger-soft)' : 'var(--color-primary-soft)'}; border-bottom: 2.5px solid ${hasMismatch ? 'var(--color-danger)' : 'var(--color-primary)'}; border-radius: 3px; padding: 0 2px; font-weight: 800;">${escapeHtml(ch)}</span>`;
            }
            return `<span style="color: var(--color-text-muted); opacity: 0.72;">${escapeHtml(ch)}</span>`;
          })
          .join('');
      }

      const sentenceKanji = s ? extractKanjiChars(s.kanji_plain).filter((c) => kanjiByChar.has(c)) : [];

      return `
        <!-- Filters & Mode Switcher -->
        <div class="filter-toolbar">
          <div class="flex items-center gap-2 flex-wrap">
            <select id="type-level-filter" class="select" style="width: auto; min-width: 118px;">
              <option value="ALL" ${state.levelFilter === 'ALL' ? 'selected' : ''}>Semua Level</option>
              <option value="N5" ${state.levelFilter === 'N5' ? 'selected' : ''}>JLPT N5</option>
              <option value="N4" ${state.levelFilter === 'N4' ? 'selected' : ''}>JLPT N4</option>
              <option value="N3" ${state.levelFilter === 'N3' ? 'selected' : ''}>JLPT N3</option>
              <option value="N2" ${state.levelFilter === 'N2' ? 'selected' : ''}>JLPT N2</option>
              <option value="N1" ${state.levelFilter === 'N1' ? 'selected' : ''}>JLPT N1</option>
            </select>
            <select id="type-reg-filter" class="select" style="width: auto; min-width: 125px;">
              <option value="ALL" ${state.regFilter === 'ALL' ? 'selected' : ''}>Formal & Kasual</option>
              <option value="formal" ${state.regFilter === 'formal' ? 'selected' : ''}>Formal / Bisnis</option>
              <option value="casual" ${state.regFilter === 'casual' ? 'selected' : ''}>Santai / Kasual</option>
            </select>
            <span class="badge">${pool.length} kalimat</span>
          </div>
          <div class="tabs">
            <button class="tab-btn ${state.imeMode === 'kana-flow' ? 'active' : ''}" data-ime-mode="kana-flow">Mode 1: Kana-Flow (Romaji)</button>
            <button class="tab-btn ${state.imeMode === 'native-ime' ? 'active' : ''}" data-ime-mode="native-ime">Mode 2: Native OS IME (Kanji)</button>
          </div>
        </div>

        <!-- Live Metrics -->
        <div class="grid-4 mb-4">
          <div class="card card-compact" style="text-align: center;">
            <div class="text-xs text-muted">Kecepatan</div>
            <div style="font-size: 20px; font-weight: 800; color: var(--color-primary);">${wpm} WPM <span class="text-xs text-muted">(${cpm} CPM)</span></div>
          </div>
          <div class="card card-compact" style="text-align: center;">
            <div class="text-xs text-muted">Akurasi</div>
            <div style="font-size: 20px; font-weight: 800; color: var(--color-success);">${acc}%</div>
          </div>
          <div class="card card-compact" style="text-align: center;">
            <div class="text-xs text-muted">Kalimat Selesai</div>
            <div style="font-size: 20px; font-weight: 800;">${state.sentencesDone} kalimat</div>
          </div>
          <div class="card card-compact" style="text-align: center;">
            <div class="text-xs text-muted">Rekor WPM</div>
            <div style="font-size: 20px; font-weight: 800; color: var(--color-amber);">${store.getState().typingStats?.bestWpm || 0} WPM</div>
          </div>
        </div>

        ${
          !s
            ? `<div class="card empty-state">Tidak ada kalimat untuk filter ini.</div>`
            : `<div class="card" style="padding: 26px 28px;">
                 <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
                   <div class="flex items-center gap-2">
                     <span class="badge badge-jlpt-${escapeHtml(s.level)}">${escapeHtml(s.level)}</span>
                     <span class="badge ${s.register === 'casual' ? 'badge-amber' : 'badge-primary'}">${s.register === 'casual' ? 'Kasual' : 'Formal / Bisnis'}</span>
                   </div>
                   <button id="btn-skip-sentence" class="btn btn-sm btn-ghost">Lewati Kalimat →</button>
                 </div>

                 <!-- Full Sentence with Native <ruby> -->
                 <div class="jp" style="font-size: 26px; font-weight: 700; text-align: center; margin: 10px 0 6px;">
                   ${renderSafeRuby(s.kanji_ruby)}
                 </div>
                 <div class="text-sm text-muted" style="text-align: center; margin-bottom: 18px;">
                   "${escapeHtml(s.meaning_id)}"
                 </div>

                 ${
                   state.imeMode === 'kana-flow'
                     ? `<div id="typing-ribbon" class="card-inset jp" style="font-size: 22px; letter-spacing: 0.06em; text-align: center; padding: 14px 18px; margin-bottom: 14px; line-height: 1.7;">
                          ${ribbonHtml}
                        </div>`
                     : `<div class="card-inset text-xs text-muted mb-3" style="text-align: center;">
                          Aktifkan <strong>Windows Japanese IME</strong> Anda, ketik kalimat penuh (Kanji + Kana) lalu tekan <kbd class="kbd">Enter</kbd>.
                        </div>`
                 }

                 <input
                   id="sentence-typing-input"
                   class="input jp"
                   style="font-size: 18px; text-align: center; padding: 12px 16px;"
                   type="text"
                   placeholder="${state.imeMode === 'kana-flow' ? 'Ketik Romaji terus menerus (mis. mainichikanjiworenshuushimasu)...' : 'Ketik dengan OS Japanese IME lalu tekan Enter...'}"
                   value="${escapeHtml(state.rawInput)}"
                   autocomplete="off"
                   spellcheck="false"
                 />

                 ${
                   state.lastSentenceResult
                     ? `<div class="callout success mt-3 text-xs" style="text-align: center;">
                          ${escapeHtml(state.lastSentenceResult)}
                        </div>`
                     : ''
                 }

                 ${
                   sentenceKanji.length > 0
                     ? `<div class="flex items-center justify-between flex-wrap gap-2 mt-4" style="border-top: 1px solid var(--color-border); padding-top: 12px;">
                          <span class="text-xs text-muted">Latih tulis Kanji dari kalimat ini:</span>
                          <div class="flex items-center gap-1 flex-wrap">
                            ${sentenceKanji
                              .slice(0, 8)
                              .map((ch) => `<button class="btn btn-sm btn-soft jp-serif" data-jump-write-kanji="${ch}" style="padding: 3px 9px; font-size: 14px;">${ch}</button>`)
                              .join('')}
                          </div>
                        </div>`
                     : ''
                 }
               </div>`
        }
      `;
    }

    function render() {
      destroyCanvasCtrl();
      container.innerHTML = `
        <div class="page-header" style="margin-bottom: 12px;">
          <div>
            <h1 class="page-title">Studio Tulis & Ketik</h1>
            <p class="page-subtitle">Latihan urutan goresan & mengetik kalimat.</p>
          </div>
          <div class="page-actions">
            <div class="tabs" role="tablist">
              <button class="tab-btn ${state.tab === 'write' ? 'active' : ''}" data-studio-tab="write">${icon('pen', 14)} Tulis Kanji</button>
              <button class="tab-btn ${state.tab === 'type' ? 'active' : ''}" data-studio-tab="type">${icon('keyboard', 14)} Ketik Kalimat (${sentences.length})</button>
            </div>
          </div>
        </div>

        ${state.tab === 'write' ? renderWriteTab() : renderTypingTab()}
      `;

      container.querySelectorAll('[data-studio-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.tab = btn.dataset.studioTab;
          render();
        });
      });

      container.querySelector('#btn-go-arena-games')?.addEventListener('click', () => {
        navigate('quiz-arena', { tab: 'shodo' });
      });

      if (state.tab === 'write') {
        container.querySelectorAll('#btn-toggle-picker').forEach((btn) => {
          btn.addEventListener('click', () => {
            state.pickerOpen = !state.pickerOpen;
            render();
          });
        });
        container.querySelector('#write-kanji-filter')?.addEventListener('change', (e) => {
          state.writeFilter = e.target.value;
          state.writePage = 1;
          render();
        });
        const writeSearchEl = container.querySelector('#write-kanji-search');
        if (writeSearchEl) {
          writeSearchEl.addEventListener('input', (e) => {
            state.writeSearch = e.target.value;
            state.writePage = 1;
            const pos = e.target.selectionStart;
            render();
            const nextEl = container.querySelector('#write-kanji-search');
            if (nextEl) { nextEl.focus(); nextEl.setSelectionRange(pos, pos); }
          });
        }
        container.querySelector('#btn-write-prev')?.addEventListener('click', () => {
          if (state.writePage > 1) { state.writePage -= 1; render(); }
        });
        container.querySelector('#btn-write-next')?.addEventListener('click', () => {
          state.writePage += 1;
          render();
        });
        container.querySelectorAll('[data-write-mode]').forEach((btn) => {
          btn.addEventListener('click', () => { state.writeMode = btn.dataset.writeMode; state.showHint = false; render(); });
        });
        container.querySelectorAll('[data-pick-write]').forEach((btn) => {
          btn.addEventListener('click', () => loadWritingKanji(btn.dataset.pickWrite));
        });
        container.querySelector('#btn-canvas-undo')?.addEventListener('click', () => {
          if (state.currentStrokeIdx > 0) {
            state.currentStrokeIdx -= 1;
            state.strokeScores.pop();
            state.kanjiFinished = false;
            state.pendingFx = null;
            state.frameAnim = '';
            render();
          }
        });
        container.querySelector('#btn-canvas-clear')?.addEventListener('click', () => {
          state.currentStrokeIdx = 0;
          state.strokeScores = [];
          state.failedAttemptsOnStroke = 0;
          state.showHint = false;
          state.lastFeedback = null;
          state.kanjiFinished = false;
          state.pendingFx = null;
          state.frameAnim = '';
          render();
        });
        container.querySelector('#btn-canvas-demo')?.addEventListener('click', () => {
          if (activeCanvasCtrl) activeCanvasCtrl.playCometDemo();
        });
        container.querySelector('#btn-canvas-hint')?.addEventListener('click', () => {
          state.showHint = true;
          state.pendingFx = { type: 'demo' };
          render();
        });
        container.querySelector('#btn-canvas-next')?.addEventListener('click', () => {
          const wList = getFilteredWriteKanji();
          const idx = wList.findIndex((k) => k.char === state.writeChar);
          const next = wList[(idx + 1) % Math.max(1, wList.length)]?.char || CORE_WRITING_CHARS[0];
          loadWritingKanji(next);
        });

        const canvas = container.querySelector('#kanji-draw-canvas');
        if (canvas && state.writeStrokes.length > 0) {
          const fx = state.pendingFx;
          state.pendingFx = null;
          setupDrawingCanvas(canvas, {
            strokes: state.writeStrokes,
            completedCount: state.currentStrokeIdx,
            mode: state.writeMode,
            showHint: state.showHint,
            pendingFx: fx,
            onStrokeComplete: handleStudioStroke
          });
        }

        if (state.frameAnim) {
          const animClass = state.frameAnim;
          state.frameAnim = '';
          const frameEl = container.querySelector('#shodo-paper-frame');
          if (frameEl) {
            frameAnimTimer = setTimeout(() => {
              frameEl.classList.remove(animClass);
            }, 420);
          }
        }
      } else {
        container.querySelector('#type-level-filter')?.addEventListener('change', (e) => { state.levelFilter = e.target.value; state.sentenceIdx = 0; state.rawInput = ''; render(); });
        container.querySelector('#type-reg-filter')?.addEventListener('change', (e) => { state.regFilter = e.target.value; state.sentenceIdx = 0; state.rawInput = ''; render(); });
        container.querySelectorAll('[data-ime-mode]').forEach((btn) => btn.addEventListener('click', () => { state.imeMode = btn.dataset.imeMode; state.rawInput = ''; render(); }));
        container.querySelector('#btn-skip-sentence')?.addEventListener('click', () => { state.sentenceIdx += 1; state.rawInput = ''; render(); });
        container.querySelectorAll('[data-jump-write-kanji]').forEach((btn) => {
          btn.addEventListener('click', () => {
            state.tab = 'write';
            loadWritingKanji(btn.dataset.jumpWriteKanji);
          });
        });

        const inp = container.querySelector('#sentence-typing-input');
        const pool = getFilteredSentences();
        const s = pool[state.sentenceIdx % Math.max(1, pool.length)];

        if (inp && s) {
          inp.focus();
          inp.addEventListener('compositionstart', () => { state.isComposing = true; });
          inp.addEventListener('compositionend', () => { state.isComposing = false; });

          const completeSentence = (charCount) => {
            state.sentencesDone += 1;
            state.totalCorrectChars += charCount;
            const mins = state.sessionStartedAt ? Math.max(0.05, (Date.now() - state.sessionStartedAt) / 60000) : 0.2;
            const liveWpm = Math.round((state.totalCorrectChars / mins) / 4);
            state.lastSentenceResult = `Kalimat selesai! (${s.kanji_plain}) · ${liveWpm} WPM (+12 XP)`;
            state.rawInput = '';
            state.sentenceIdx += 1;
            store.awardXp(12, 'Ketik Kalimat Penuh');
            store.recordTypingProgress({ sentencesDelta: 1, wpm: liveWpm });
            store.progressQuest('quiz_correct', 1);
            render();
          };

          inp.addEventListener('input', (e) => {
            if (!state.sessionStartedAt) state.sessionStartedAt = Date.now();
            state.rawInput = e.target.value;
            state.totalCharsTyped += 1;

            if (state.imeMode === 'kana-flow') {
              const target = katakanaToHiragana(s.kana_reading);
              const flushed = katakanaToHiragana(romajiToHiragana(state.rawInput, true)).replace(/[\s。！？、]/g, '');
              if (flushed === target) {
                completeSentence(target.length);
                return;
              }
              // Live update ribbon without losing focus
              const pos = inp.selectionStart;
              render();
              const nextInp = container.querySelector('#sentence-typing-input');
              if (nextInp) { nextInp.focus(); nextInp.setSelectionRange(pos, pos); }
            }
          });

          inp.addEventListener('keydown', (e) => {
            if (state.imeMode === 'native-ime' && e.key === 'Enter' && !state.isComposing) {
              e.preventDefault();
              const cleanVal = state.rawInput.trim().replace(/[。！？\s]/g, '');
              const cleanPlain = s.kanji_plain.replace(/[。！？\s]/g, '');
              const cleanKana = s.kana_reading.replace(/[。！？\s]/g, '');
              if (cleanVal === cleanPlain || cleanVal === cleanKana) {
                completeSentence(cleanPlain.length);
              } else {
                showToast('Belum persis cocok — cek kembali Kanji/Kana kalimatnya.', 'default');
              }
            }
          });
        }
      }
    }

    this._cleanupObserver = destroyCanvasCtrl;
    await loadWritingKanji(state.writeChar);
  },

  unmount() {
    if (typeof this._cleanupObserver === 'function') {
      this._cleanupObserver();
      this._cleanupObserver = null;
    }
  },

  getSummaryStats(store) {
    const ts = store.getState().typingStats || {};
    return { label: 'Kalimat & Kanji', value: `${ts.sentencesCompleted || 0} kal.`, progress: Math.min(100, (ts.sentencesCompleted || 0) * 5) };
  }
};
