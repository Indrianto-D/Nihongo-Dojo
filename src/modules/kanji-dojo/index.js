/**
 * Module: Kanji Dojo & SM-2 SRS Flashcards (kanji-dojo)
 * - Meaning Language switcher (ID | EN | ID+EN) with clean EN fallback badge
 * - Real-World 6-Font Kanji Switcher + optional Random Font Mode in SRS Flashcards
 * - Interactive KanjiVG Stroke Order & Direction Viewer (Play/Pause, Step Prev/Next, Numbers & Arrows)
 * - 3D perspective flip flashcards with tactile keycap feedback & SM-2 scheduling
 */
import { createCard, formatInterval, getCardStatus, getDueCards, previewIntervals, reviewCard } from '../../core/srs.js';
import { escapeHtml, renderSafeRuby, speakJapanese } from '../../core/furigana.js';
import { hankoSeal, icon } from '../../core/icons.js';
import { applyKanjiFont, getFontMeta, getRandomFont, KANJI_FONTS, preloadAllRealFonts } from '../../core/fontManager.js';
import { getKanjiStrokes } from '../../core/kanjiStrokeService.js';

const PAGE_SIZE = 96;
let strokeAnimTimer = null;

function stopStrokeAnim() {
  if (strokeAnimTimer !== null) {
    clearInterval(strokeAnimTimer);
    strokeAnimTimer = null;
  }
}

function formatKanjiMeaning(kanji, langMode = 'id') {
  const hasId = kanji.meanings_id && kanji.meanings_id.length > 0;
  const hasEn = kanji.meanings_en && kanji.meanings_en.length > 0;
  const idText = hasId ? kanji.meanings_id.join(', ') : '';
  const enText = hasEn ? kanji.meanings_en.slice(0, 4).join(', ') : '';

  if (langMode === 'en') {
    return { primary: enText || idText || '—', secondary: '', isEnFallback: false };
  }
  if (langMode === 'both') {
    return {
      primary: idText || enText || '—',
      secondary: idText && enText ? `EN: ${enText}` : '',
      isEnFallback: !hasId && hasEn
    };
  }
  // 'id' default
  return {
    primary: idText || enText || '—',
    secondary: '',
    isEnFallback: !hasId && hasEn
  };
}

function getShortTileMeaning(kanji, langMode = 'id') {
  if (langMode === 'en') return (kanji.meanings_en && kanji.meanings_en[0]) || (kanji.meanings_id && kanji.meanings_id[0]) || '';
  if (kanji.meanings_id && kanji.meanings_id.length > 0) return kanji.meanings_id[0];
  return (kanji.meanings_en && kanji.meanings_en[0]) || '';
}

function getSrsStageIndex(status) {
  if (status === 'mastered') return 3;
  if (status === 'learning') return 2;
  if (status === 'due') return 1;
  return 0;
}

export default {
  id: 'kanji-dojo',
  title: 'Kanji Dojo',
  icon: 'book-open',

  async mount(container, appContext) {
    stopStrokeAnim();
    const { store, dataLoader, shortcuts, showToast, navigate, routeParams = {} } = appContext;

    const payload = await dataLoader.loadKanji();
    const allKanji = payload.items || [];
    const kanjiByChar = new Map(allKanji.map((k) => [k.char, k]));

    const initialTrack = store.getState().preferences.activeTrack || 'jlpt';
    const state = {
      view: routeParams.mode === 'srs' ? 'srs' : 'explorer',
      search: '',
      schoolTier: routeParams.school_tier || 'ALL',
      jlpt: routeParams.jlpt || 'ALL',
      businessOnly: Boolean(routeParams.businessOnly || (initialTrack === 'business' && !routeParams.char && !routeParams.school_tier && !routeParams.jlpt)),
      statusFilter: 'ALL',
      page: 1,
      selectedChar: routeParams.char || (allKanji[0] ? allKanji[0].char : null),

      // Stroke Order Viewer state
      strokeData: null,
      strokeLoading: false,
      strokeStep: 999,
      strokePlaying: false,
      showStrokeNumbers: true,
      showStrokeArrows: true,

      // SRS Session State
      sessionQueue: [],
      sessionIndex: 0,
      flipped: false,
      activeCardFont: null,
      sessionStats: { reviewed: 0, again: 0, goodOrEasy: 0, xpEarned: 0 },
      sessionFinished: false
    };

    function flashKeyButton(selector) {
      const btn = container.querySelector(selector);
      if (!btn) return;
      btn.classList.add('key-pressed');
      setTimeout(() => btn.classList.remove('key-pressed'), 130);
    }

    async function loadStrokesForSelected(char) {
      stopStrokeAnim();
      state.strokePlaying = false;
      state.strokeLoading = true;
      state.strokeData = null;
      const reqChar = char;
      const data = await getKanjiStrokes(char);
      if (state.selectedChar !== reqChar) return;
      state.strokeLoading = false;
      state.strokeData = data;
      state.strokeStep = data.strokes.length;
      renderStrokeBoxOnly();
    }

    function playStrokeAnimation() {
      if (!state.strokeData || !state.strokeData.strokes.length) return;
      stopStrokeAnim();
      state.strokePlaying = true;
      state.strokeStep = 0;
      renderStrokeBoxOnly();

      strokeAnimTimer = setInterval(() => {
        if (!state.strokeData) {
          stopStrokeAnim();
          return;
        }
        state.strokeStep += 1;
        if (state.strokeStep >= state.strokeData.strokes.length) {
          state.strokeStep = state.strokeData.strokes.length;
          state.strokePlaying = false;
          stopStrokeAnim();
        }
        renderStrokeBoxOnly();
      }, 650);
    }

    function renderStrokeSvgHtml() {
      if (state.strokeLoading) {
        return `<div class="text-xs text-muted" style="padding: 28px 0; text-align: center;">Memuat urutan goresan KanjiVG...</div>`;
      }
      if (!state.strokeData || !state.strokeData.strokes.length) {
        return `<div class="text-xs text-muted" style="padding: 18px 0; text-align: center;">Data goresan belum tersedia secara offline untuk karakter ini.</div>`;
      }

      const strokes = state.strokeData.strokes;
      const shownCount = Math.max(0, Math.min(strokes.length, state.strokeStep));

      const ghostPaths = strokes
        .map((s) => `<path d="${s.d}" fill="none" stroke="var(--color-border-strong)" stroke-opacity="0.32" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`)
        .join('');

      const activePaths = strokes
        .slice(0, shownCount)
        .map((s, idx) => {
          const isCurrent = idx === shownCount - 1;
          const color = isCurrent ? 'var(--color-hanko)' : 'var(--color-ink)';
          return `<path d="${s.d}" fill="none" stroke="${color}" stroke-width="${isCurrent ? 4.6 : 3.8}" stroke-linecap="round" stroke-linejoin="round"/>`;
        })
        .join('');

      const arrowsHtml = state.showStrokeArrows
        ? strokes
            .slice(0, shownCount)
            .map((s, idx) => {
              const isCurrent = idx === shownCount - 1;
              if (!isCurrent && shownCount < strokes.length) return '';
              const rad = (s.angleDeg * Math.PI) / 180;
              const ax = s.start.x + Math.cos(rad) * 10;
              const ay = s.start.y + Math.sin(rad) * 10;
              return `
                <line x1="${s.start.x.toFixed(1)}" y1="${s.start.y.toFixed(1)}" x2="${ax.toFixed(1)}" y2="${ay.toFixed(1)}"
                  stroke="${isCurrent ? 'var(--color-hanko)' : 'var(--color-primary)'}" stroke-width="2" stroke-linecap="round" opacity="${isCurrent ? 0.95 : 0.65}" />
              `;
            })
            .join('')
        : '';

      const numbersHtml = state.showStrokeNumbers
        ? strokes
            .slice(0, shownCount)
            .map((s, idx) => {
              const isCurrent = idx === shownCount - 1;
              return `
                <g>
                  <circle cx="${s.start.x.toFixed(1)}" cy="${s.start.y.toFixed(1)}" r="5.2" fill="${isCurrent ? 'var(--color-hanko)' : 'var(--color-primary)'}"/>
                  <text x="${s.start.x.toFixed(1)}" y="${(s.start.y + 2.2).toFixed(1)}" text-anchor="middle" font-size="6.4" font-weight="700" fill="#FFFFFF">${idx + 1}</text>
                </g>
              `;
            })
            .join('')
        : '';

      return `
        <div class="flex items-center gap-4 flex-wrap">
          <div style="width: 136px; height: 136px; border-radius: 12px; background: var(--color-surface); border: 1px solid var(--color-border-strong); position: relative; flex-shrink: 0; overflow: hidden;">
            <svg viewBox="0 0 109 109" width="136" height="136" aria-label="Urutan goresan Kanji ${escapeHtml(state.selectedChar)}">
              <line x1="54.5" y1="6" x2="54.5" y2="103" stroke="var(--color-border-strong)" stroke-dasharray="3 3" stroke-width="0.8" opacity="0.5"/>
              <line x1="6" y1="54.5" x2="103" y2="54.5" stroke="var(--color-border-strong)" stroke-dasharray="3 3" stroke-width="0.8" opacity="0.5"/>
              ${ghostPaths}
              ${activePaths}
              ${arrowsHtml}
              ${numbersHtml}
            </svg>
          </div>
          <div style="flex: 1; min-width: 170px;">
            <div class="flex items-center justify-between mb-2">
              <span class="text-xs font-bold">Goresan ${shownCount} / ${strokes.length}</span>
              <span class="badge" style="font-size: 10px;">KanjiVG</span>
            </div>
            <div class="flex items-center gap-1 flex-wrap mb-2">
              <button id="btn-stroke-play" class="btn btn-primary btn-sm">${state.strokePlaying ? 'Jeda' : 'Putar Animasi'}</button>
              <button id="btn-stroke-prev" class="btn btn-sm" ${shownCount <= 1 ? 'disabled' : ''}>←</button>
              <button id="btn-stroke-next" class="btn btn-sm" ${shownCount >= strokes.length ? 'disabled' : ''}>→</button>
            </div>
            <div class="flex items-center gap-2 flex-wrap">
              <button id="btn-stroke-nums" class="btn btn-sm ${state.showStrokeNumbers ? 'btn-soft' : 'btn-ghost'}" style="padding: 3px 8px; font-size: 11px;">Nomor</button>
              <button id="btn-stroke-arrows" class="btn btn-sm ${state.showStrokeArrows ? 'btn-soft' : 'btn-ghost'}" style="padding: 3px 8px; font-size: 11px;">Arah</button>
              <button id="btn-open-writing" class="btn btn-sm btn-soft" style="padding: 3px 8px; font-size: 11px;">Latih Tulis →</button>
            </div>
          </div>
        </div>
      `;
    }

    function renderStrokeBoxOnly() {
      const slot = container.querySelector('#stroke-viewer-slot');
      if (!slot) return;
      slot.innerHTML = renderStrokeSvgHtml();
      bindStrokeViewerControls();
    }

    function bindStrokeViewerControls() {
      container.querySelector('#btn-stroke-play')?.addEventListener('click', () => {
        if (state.strokePlaying) {
          stopStrokeAnim();
          state.strokePlaying = false;
          renderStrokeBoxOnly();
        } else {
          playStrokeAnimation();
        }
      });

      container.querySelector('#btn-stroke-prev')?.addEventListener('click', () => {
        stopStrokeAnim();
        state.strokePlaying = false;
        state.strokeStep = Math.max(1, state.strokeStep - 1);
        renderStrokeBoxOnly();
      });

      container.querySelector('#btn-stroke-next')?.addEventListener('click', () => {
        stopStrokeAnim();
        state.strokePlaying = false;
        const max = state.strokeData?.strokes?.length || 1;
        state.strokeStep = Math.min(max, state.strokeStep + 1);
        renderStrokeBoxOnly();
      });

      container.querySelector('#btn-stroke-nums')?.addEventListener('click', () => {
        state.showStrokeNumbers = !state.showStrokeNumbers;
        renderStrokeBoxOnly();
      });

      container.querySelector('#btn-stroke-arrows')?.addEventListener('click', () => {
        state.showStrokeArrows = !state.showStrokeArrows;
        renderStrokeBoxOnly();
      });

      container.querySelector('#btn-open-writing')?.addEventListener('click', () => {
        if (state.selectedChar) {
          navigate('kanji-writing', { char: state.selectedChar });
        }
      });
    }

    function getFilteredKanji() {
      const srsMap = store.getState().srs || {};
      const q = state.search.trim().toLowerCase();

      return allKanji.filter((k) => {
        if (state.schoolTier !== 'ALL' && k.school_tier !== state.schoolTier) return false;
        if (state.jlpt !== 'ALL' && k.jlpt !== state.jlpt) return false;
        if (state.businessOnly && !(k.tags || []).includes('business')) return false;

        if (state.statusFilter !== 'ALL') {
          const card = srsMap[k.char];
          if (state.statusFilter === 'leech') {
            if (!card || (card.lapses || 0) < 3) return false;
          } else {
            const st = getCardStatus(card);
            if (st !== state.statusFilter) return false;
          }
        }

        if (q) {
          const hay = [
            k.char,
            k.school_tier,
            k.jlpt,
            ...(k.onyomi || []),
            ...(k.kunyomi || []),
            ...(k.meanings_id || []),
            ...(k.meanings_en || []),
            ...(k.tags || [])
          ]
            .join(' ')
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }

        return true;
      });
    }

    function pickCardFont() {
      const prefs = store.getState().preferences;
      if (prefs.randomFontMode) {
        preloadAllRealFonts();
        return getRandomFont(state.activeCardFont?.id);
      }
      return getFontMeta(prefs.kanjiFont || 'shippori-mincho');
    }

    function startSrsSession(customChars = null) {
      stopStrokeAnim();
      const s = store.getState();
      const srsMap = s.srs || {};
      const cap = Math.max(5, Number(s.preferences.dailyNewCardCap) || 15);
      const newDoneToday = Number(s.dailyNewTracker?.count || 0);
      const newAllowance = Math.max(0, cap - newDoneToday);

      let queue;
      if (Array.isArray(customChars) && customChars.length > 0) {
        queue = customChars.filter((c) => kanjiByChar.has(c));
      } else {
        let newAddedInQueue = 0;
        queue = getDueCards(srsMap)
          .filter((c) => {
            if ((c.repetitions || 0) === 0 && !c.lastReviewedAt) {
              if (newAddedInQueue >= newAllowance) return false;
              newAddedInQueue += 1;
            }
            return true;
          })
          .map((c) => c.id)
          .filter((c) => kanjiByChar.has(c));
      }

      state.view = 'srs';
      state.sessionQueue = queue;
      state.sessionIndex = 0;
      state.flipped = false;
      state.activeCardFont = pickCardFont();
      state.sessionFinished = false;
      state.sessionStats = { reviewed: 0, again: 0, goodOrEasy: 0, xpEarned: 0 };
      render();
    }

    function addBatchToSrs(count = 10) {
      const s = store.getState();
      const srsMap = s.srs || {};
      const cap = Math.max(5, Number(s.preferences.dailyNewCardCap) || 15);
      const remaining = Math.max(0, cap - Number(s.dailyNewTracker?.count || 0));
      const allowedCount = Math.min(count, Math.max(1, remaining));
      const filtered = getFilteredKanji();
      const candidates = filtered.filter((k) => !srsMap[k.char]).slice(0, allowedCount);
      if (candidates.length === 0) {
        showToast('Semua kanji di filter ini sudah ada di antrean SRS.');
        return 0;
      }
      store.update((draft) => {
        for (const k of candidates) {
          draft.srs[k.char] = createCard(k.char);
        }
      });
      showToast(`${candidates.length} kanji ditambahkan ke antrean SRS (Batas harian: ${cap}/hari).`);
      return candidates.length;
    }

    function handleRate(rating) {
      if (state.view !== 'srs' || state.sessionFinished || !state.flipped) return;
      const char = state.sessionQueue[state.sessionIndex];
      if (!char) return;

      const existing = store.getState().srs[char] || createCard(char);
      const isFirstReview = !existing.lastReviewedAt;
      const updated = reviewCard(existing, rating);
      store.upsertSrsCard(char, updated);
      if (isFirstReview) store.recordNewCardStudied();

      const xpGain = rating === 1 ? 5 : 10;
      store.awardXp(xpGain, `SRS Kanji ${char}`);
      store.progressQuest('srs_review', 1);

      state.sessionStats.reviewed += 1;
      state.sessionStats.xpEarned += xpGain;
      if (rating === 1) {
        state.sessionStats.again += 1;
        state.sessionQueue.push(char);
      } else if (rating >= 3) {
        state.sessionStats.goodOrEasy += 1;
      }

      state.flipped = false;
      if (state.sessionIndex + 1 < state.sessionQueue.length) {
        state.sessionIndex += 1;
        state.activeCardFont = pickCardFont();
      } else {
        state.sessionFinished = true;
        if (state.sessionStats.reviewed >= 3) {
          store.awardXp(20, 'Bonus Sesi SRS Selesai');
          state.sessionStats.xpEarned += 20;
        }
      }
      render();
    }

    shortcuts.on('space', () => {
      if (state.view !== 'srs' || state.sessionFinished || state.sessionQueue.length === 0) return false;
      flashKeyButton('#btn-flip-card');
      state.flipped = !state.flipped;
      render();
      return true;
    });

    ['1', '2', '3', '4'].forEach((num) => {
      shortcuts.on(num, () => {
        if (state.view === 'srs' && state.flipped && !state.sessionFinished) {
          flashKeyButton(`[data-rate="${num}"]`);
          setTimeout(() => handleRate(Number(num)), 70);
          return true;
        }
        return false;
      });
    });

    shortcuts.on('arrowright', () => {
      if (state.view !== 'explorer') return false;
      const list = getFilteredKanji();
      const idx = list.findIndex((k) => k.char === state.selectedChar);
      if (idx >= 0 && idx + 1 < list.length) {
        state.selectedChar = list[idx + 1].char;
        render();
        return true;
      }
      return false;
    });

    shortcuts.on('arrowleft', () => {
      if (state.view !== 'explorer') return false;
      const list = getFilteredKanji();
      const idx = list.findIndex((k) => k.char === state.selectedChar);
      if (idx > 0) {
        state.selectedChar = list[idx - 1].char;
        render();
        return true;
      }
      return false;
    });

    function renderInspector(kanji) {
      if (!kanji) {
        return `<div class="card sticky-panel empty-state">Pilih salah satu kanji di panel kiri untuk melihat detail bacaan, urutan goresan, dan kontrol SRS.</div>`;
      }

      const prefs = store.getState().preferences;
      const langMode = prefs.meaningLanguage || 'id';
      const meaning = formatKanjiMeaning(kanji, langMode);
      const card = store.getState().srs[kanji.char];
      const status = getCardStatus(card);
      const isLeech = Boolean(card && (card.lapses || 0) >= 3);
      const savedMnemonic = (store.getState().mnemonics || {})[kanji.char] || '';
      const stageIdx = getSrsStageIndex(status);
      const stages = ['Baru', 'Antre', 'Belajar', 'Dikuasai'];

      return `
        <aside class="card sticky-panel" aria-label="Inspektor Detail Kanji">
          <div class="flex items-start justify-between gap-3">
            <div class="flex items-center gap-4">
              <div class="kanji-hero-box" aria-label="Kanji ${escapeHtml(kanji.char)}">
                ${escapeHtml(kanji.char)}
              </div>
              <div>
                <div class="flex items-center gap-1 flex-wrap mb-2">
                  <span class="badge badge-primary">${escapeHtml(kanji.school_tier)}</span>
                  <span class="badge badge-jlpt-${escapeHtml(kanji.jlpt)}">JLPT ${escapeHtml(kanji.jlpt)}</span>
                  <span class="badge">${kanji.strokes} goresan</span>
                  ${(kanji.tags || []).includes('business') ? '<span class="badge badge-amber">Bisnis</span>' : ''}
                  ${isLeech ? '<span class="badge badge-hanko" title="Salah >= 3 kali di SRS">Sering Salah (Leech)</span>' : ''}
                  ${meaning.isEnFallback ? '<span class="badge badge-info" title="Arti Bahasa Indonesia belum tersedia, menampilkan Bahasa Inggris">EN Fallback</span>' : ''}
                </div>
                <div style="font-size: 16.5px; font-weight: 800; color: var(--color-text); line-height: 1.25;">${escapeHtml(meaning.primary)}</div>
                ${meaning.secondary ? `<div class="text-xs text-muted mt-1">${escapeHtml(meaning.secondary)}</div>` : ''}
              </div>
            </div>
            <div class="flex flex-col items-center gap-2">
              <button class="btn btn-ghost btn-icon" id="btn-speak-kanji" title="Dengarkan pelafalan (opsional)">
                ${icon('volume', 17)}
              </button>
              ${status === 'mastered' ? hankoSeal('済', 'sm', 'circle') : ''}
            </div>
          </div>

          <!-- Readings Pair -->
          <div class="grid-2 mt-3" style="gap: 10px;">
            <div class="card-inset" style="padding: 9px 12px;">
              <div class="text-xs text-muted font-bold">ON'YOMI · 音読み</div>
              <div class="flex flex-wrap gap-1 mt-1">
                ${
                  kanji.onyomi?.length
                    ? kanji.onyomi.map((r) => `<span class="badge badge-primary jp" style="line-height: 1.4;">${escapeHtml(r)}</span>`).join('')
                    : '<span class="text-xs text-muted">—</span>'
                }
              </div>
            </div>
            <div class="card-inset" style="padding: 9px 12px;">
              <div class="text-xs text-muted font-bold">KUN'YOMI · 訓読み</div>
              <div class="flex flex-wrap gap-1 mt-1">
                ${
                  kanji.kunyomi?.length
                    ? kanji.kunyomi.map((r) => `<span class="badge jp" style="line-height: 1.4;">${escapeHtml(r)}</span>`).join('')
                    : '<span class="text-xs text-muted">—</span>'
                }
              </div>
            </div>
          </div>

          <!-- Interactive KanjiVG Stroke Order & Direction Viewer -->
          <div class="card-inset mt-3" style="padding: 12px 14px;">
            <div class="flex items-center justify-between mb-2">
              <strong style="font-size: 12.5px;">Urutan & Arah Goresan (Stroke Order)</strong>
              <span class="text-xs text-muted">Merah = goresan aktif</span>
            </div>
            <div id="stroke-viewer-slot">
              ${renderStrokeSvgHtml()}
            </div>
          </div>

          <!-- Examples with Clean <ruby> Furigana -->
          ${
            kanji.examples?.length
              ? `<div class="mt-3">
                   <div class="flex items-center justify-between mb-2">
                     <strong style="font-size: 12.5px;">Contoh Kosakata & Kalimat</strong>
                     <span class="text-xs text-muted">Tekan <kbd class="kbd">F</kbd> untuk Furigana</span>
                   </div>
                   <div class="flex flex-col gap-2">
                     ${kanji.examples
                       .map(
                         (ex, idx) => `
                         <div style="padding: 9px 12px; border-radius: 10px; border: 1px solid var(--color-border); background: var(--color-surface);">
                           <div class="flex items-center justify-between gap-2">
                             <span class="jp" style="font-size: 16px; font-weight: 600;">${renderSafeRuby(ex.ruby || ex.word)}</span>
                             <div class="flex items-center gap-2">
                               <span class="text-xs font-bold" style="color: var(--color-primary);">${escapeHtml(ex.meaning_id || '')}</span>
                               <button class="btn btn-ghost btn-icon" style="width: 24px; height: 24px; padding: 2px;" data-speak-ex="${idx}" title="Ucapkan kalimat">
                                 ${icon('volume', 13)}
                               </button>
                             </div>
                           </div>
                           ${
                             ex.sentence_ruby
                               ? `<div class="jp mt-1" style="font-size: 14px;">${renderSafeRuby(ex.sentence_ruby)}</div>
                                  <div class="text-xs text-muted">${escapeHtml(ex.sentence_id || '')}</div>`
                               : ''
                           }
                         </div>
                       `
                       )
                       .join('')}
                   </div>
                 </div>`
              : ''
          }

          <!-- Visual 4-Stage SRS Progression & Controls -->
          <div class="card-inset mt-3">
            <div class="flex items-center justify-between mb-2">
              <strong style="font-size: 12.5px;">Tahap Penguasaan SRS (SM-2)</strong>
              <span class="text-xs text-muted">${card ? `Interval: ${formatInterval(card.interval)}` : 'Belum masuk dek'}</span>
            </div>
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-bottom: 10px;">
              ${stages
                .map(
                  (label, i) => `
                  <div style="text-align: center;">
                    <div style="height: 5px; border-radius: 99px; background: ${i <= stageIdx && card ? (stageIdx === 3 ? 'var(--color-success)' : 'var(--color-primary)') : 'var(--color-border-strong)'}; opacity: ${i <= stageIdx && card ? '1' : '0.35'};"></div>
                    <div class="text-xs mt-1" style="font-size: 10.5px; color: ${i === stageIdx && card ? 'var(--color-text)' : 'var(--color-text-muted)'}; font-weight: ${i === stageIdx && card ? '700' : '500'};">${label}</div>
                  </div>
                `
                )
                .join('')}
            </div>

            <div class="flex items-center gap-2 flex-wrap">
              ${
                card
                  ? `<button class="btn btn-primary btn-sm" id="btn-practice-single">Latih Kartu Ini</button>
                     <button class="btn btn-danger btn-sm" id="btn-remove-srs">Hapus dari SRS</button>`
                  : `<button class="btn btn-primary btn-sm" id="btn-add-srs">+ Tambah ke SRS</button>
                     <button class="btn btn-soft btn-sm" id="btn-add-and-practice">Tambah & Latih</button>`
              }
              <button class="btn btn-soft btn-sm" id="btn-leech-write">Latih Tulis Kanji Ini</button>
            </div>
          </div>

          <!-- Personal Mnemonics Note -->
          <div class="card-inset mt-3">
            <div class="flex items-center justify-between mb-1">
              <label for="kanji-mnemonic-input" style="font-size: 12.5px; font-weight: 700;">Catatan / Mnemonik Pribadi</label>
              <span id="mnemonic-save-badge" class="text-xs text-muted">${savedMnemonic ? 'Tersimpan ✓' : 'Auto-simpan'}</span>
            </div>
            <textarea id="kanji-mnemonic-input" class="textarea" rows="2" style="min-height: 58px; font-size: 12.5px;" placeholder="Tulis trik ingatan atau cerita visual pribadi untuk kanji ${escapeHtml(kanji.char)}...">${escapeHtml(savedMnemonic)}</textarea>
          </div>
        </aside>
      `;
    }

    function renderExplorer() {
      const prefs = store.getState().preferences;
      const langMode = prefs.meaningLanguage || 'id';
      const filtered = getFilteredKanji();
      const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
      if (state.page > totalPages) state.page = totalPages;
      const start = (state.page - 1) * PAGE_SIZE;
      const pageItems = filtered.slice(start, start + PAGE_SIZE);

      if (!state.selectedChar || !kanjiByChar.has(state.selectedChar)) {
        state.selectedChar = pageItems[0]?.char || allKanji[0]?.char || null;
      }
      const selectedKanji = kanjiByChar.get(state.selectedChar) || null;
      const srsMap = store.getState().srs || {};

      return `
        <!-- Unified Filter Toolbar -->
        <div class="filter-toolbar">
          <div style="flex: 1.4; min-width: 190px;">
            <input id="kanji-search" class="input" type="text" placeholder="Cari kanji, bacaan, atau arti..." value="${escapeHtml(state.search)}" />
          </div>
          <select id="filter-school" class="select" style="width: auto; min-width: 138px;" aria-label="Filter Tingkat Sekolah">
            <option value="ALL" ${state.schoolTier === 'ALL' ? 'selected' : ''}>Semua SD–SMA</option>
            <option value="SD-1" ${state.schoolTier === 'SD-1' ? 'selected' : ''}>SD Kelas 1</option>
            <option value="SD-2" ${state.schoolTier === 'SD-2' ? 'selected' : ''}>SD Kelas 2</option>
            <option value="SD-3" ${state.schoolTier === 'SD-3' ? 'selected' : ''}>SD Kelas 3</option>
            <option value="SD-4" ${state.schoolTier === 'SD-4' ? 'selected' : ''}>SD Kelas 4</option>
            <option value="SD-5" ${state.schoolTier === 'SD-5' ? 'selected' : ''}>SD Kelas 5</option>
            <option value="SD-6" ${state.schoolTier === 'SD-6' ? 'selected' : ''}>SD Kelas 6</option>
            <option value="SMP-SMA" ${state.schoolTier === 'SMP-SMA' ? 'selected' : ''}>SMP & SMA</option>
          </select>
          <select id="filter-jlpt" class="select" style="width: auto; min-width: 112px;" aria-label="Filter JLPT">
            <option value="ALL" ${state.jlpt === 'ALL' ? 'selected' : ''}>Semua JLPT</option>
            <option value="N5" ${state.jlpt === 'N5' ? 'selected' : ''}>JLPT N5</option>
            <option value="N4" ${state.jlpt === 'N4' ? 'selected' : ''}>JLPT N4</option>
            <option value="N3" ${state.jlpt === 'N3' ? 'selected' : ''}>JLPT N3</option>
            <option value="N2" ${state.jlpt === 'N2' ? 'selected' : ''}>JLPT N2</option>
            <option value="N1" ${state.jlpt === 'N1' ? 'selected' : ''}>JLPT N1</option>
          </select>
          <select id="filter-status" class="select" style="width: auto; min-width: 140px;" aria-label="Filter Status SRS">
            <option value="ALL" ${state.statusFilter === 'ALL' ? 'selected' : ''}>Semua Status</option>
            <option value="untracked" ${state.statusFilter === 'untracked' ? 'selected' : ''}>Belum di SRS</option>
            <option value="due" ${state.statusFilter === 'due' ? 'selected' : ''}>Jatuh Tempo</option>
            <option value="learning" ${state.statusFilter === 'learning' ? 'selected' : ''}>Dipelajari</option>
            <option value="mastered" ${state.statusFilter === 'mastered' ? 'selected' : ''}>Dikuasai</option>
            <option value="leech" ${state.statusFilter === 'leech' ? 'selected' : ''}>Sering Salah (Leech)</option>
          </select>
          <button id="btn-toggle-biz" class="btn btn-sm ${state.businessOnly ? 'btn-primary' : ''}">
            ${icon('briefcase', 14)} Bisnis
          </button>
          <button id="btn-reset-filters" class="btn btn-sm btn-ghost">Reset</button>
        </div>

        <div class="split-pane">
          <div class="card card-compact">
            <div class="flex items-center justify-between mb-3 flex-wrap gap-2">
              <span class="text-xs text-muted">
                Menampilkan <strong>${filtered.length.toLocaleString('id-ID')}</strong> dari ${allKanji.length.toLocaleString('id-ID')} kanji · <kbd class="kbd">←</kbd> <kbd class="kbd">→</kbd>
              </span>
              <button id="btn-add-batch-srs" class="btn btn-sm btn-soft">+ Tambah 10 Kanji ke SRS</button>
            </div>

            ${
              pageItems.length === 0
                ? `<div class="empty-state">Tidak ada kanji yang cocok dengan filter saat ini.</div>`
                : `<div class="kanji-grid">
                    ${pageItems
                      .map((k) => {
                        const st = getCardStatus(srsMap[k.char]);
                        const dot = st !== 'untracked' ? `<span class="kanji-tile-dot ${st}" title="Status: ${st}"></span>` : '';
                        return `
                          <button class="kanji-tile ${k.char === state.selectedChar ? 'selected' : ''}" data-kanji-char="${escapeHtml(k.char)}">
                            ${dot}
                            <span class="kanji-tile-char">${escapeHtml(k.char)}</span>
                            <span class="kanji-tile-meaning">${escapeHtml(getShortTileMeaning(k, langMode))}</span>
                          </button>
                        `;
                      })
                      .join('')}
                  </div>`
            }

            ${
              totalPages > 1
                ? `<div class="flex items-center justify-between mt-4" style="padding-top: 12px; border-top: 1px solid var(--color-border);">
                    <button id="btn-prev-page" class="btn btn-sm" ${state.page <= 1 ? 'disabled' : ''}>← Sebelumnya</button>
                    <span class="text-xs text-muted">Halaman <strong>${state.page}</strong> dari ${totalPages}</span>
                    <button id="btn-next-page" class="btn btn-sm" ${state.page >= totalPages ? 'disabled' : ''}>Berikutnya →</button>
                  </div>`
                : ''
            }
          </div>

          ${renderInspector(selectedKanji)}
        </div>
      `;
    }

    function renderSrsView() {
      const prefs = store.getState().preferences;
      const langMode = prefs.meaningLanguage || 'id';

      if (state.sessionFinished) {
        const s = state.sessionStats;
        return `
          <div class="card" style="max-width: 620px; margin: 20px auto; text-align: center; padding: 36px;">
            <div class="flex justify-center mb-3">${hankoSeal('完了', 'lg')}</div>
            <h2 class="page-title">Sesi SRS Selesai!</h2>
            <p class="page-subtitle">Jadwal pengulangan berikutnya sudah dihitung otomatis dengan algoritma SM-2.</p>
            <div class="grid-3 mt-5 mb-5" style="gap: 12px;">
              <div class="card-inset">
                <div class="text-xs text-muted">Kartu Direview</div>
                <div style="font-size: 24px; font-weight: 800;">${s.reviewed}</div>
              </div>
              <div class="card-inset">
                <div class="text-xs text-muted">Lancar (Baik/Mudah)</div>
                <div style="font-size: 24px; font-weight: 800; color: var(--color-success);">${s.goodOrEasy}</div>
              </div>
              <div class="card-inset">
                <div class="text-xs text-muted">XP Diperoleh</div>
                <div style="font-size: 24px; font-weight: 800; color: var(--color-amber);">+${s.xpEarned}</div>
              </div>
            </div>
            <div class="flex items-center justify-center gap-3">
              <button id="btn-srs-add-more" class="btn btn-primary">+ Tambah 10 Kanji & Mulai Lagi</button>
              <button id="btn-back-explorer" class="btn">Kembali ke Penjelajah</button>
            </div>
          </div>
        `;
      }

      if (state.sessionQueue.length === 0) {
        const trackedTotal = Object.keys(store.getState().srs || {}).length;
        return `
          <div class="card" style="max-width: 600px; margin: 20px auto; text-align: center; padding: 38px 32px;">
            <div style="width: 56px; height: 56px; border-radius: 16px; background: var(--color-primary-tint); color: var(--color-primary); display: inline-flex; align-items: center; justify-content: center; margin-bottom: 14px;">
              ${icon('layers', 26)}
            </div>
            <h2 class="card-title" style="justify-content: center; font-size: 18px;">Antrean Review SRS Kosong</h2>
            <p class="text-muted mt-2 mb-5" style="max-width: 440px; margin-left: auto; margin-right: auto;">
              ${
                trackedTotal === 0
                  ? 'Tambahkan 10 kanji pertama ke dek SRS Anda agar algoritma SM-2 menjadwalkan latihan memori jangka panjang secara otomatis.'
                  : `Semua ${trackedTotal} kartu SRS Anda sudah direview hari ini dan belum jatuh tempo.`
              }
            </p>
            <div class="flex items-center justify-center gap-3 flex-wrap">
              <button id="btn-quick-seed-srs" class="btn btn-primary">+ Tambah 10 Kanji & Mulai Review</button>
              <button id="btn-practice-preview" class="btn btn-soft">Latihan Bebas (10 Kanji)</button>
              <button id="btn-back-explorer" class="btn">Buka Penjelajah</button>
            </div>
          </div>
        `;
      }

      const currentChar = state.sessionQueue[state.sessionIndex];
      const kanji = kanjiByChar.get(currentChar);
      const meaning = formatKanjiMeaning(kanji, langMode);
      const card = store.getState().srs[currentChar] || createCard(currentChar);
      const intervals = previewIntervals(card);
      const progressPct = Math.round(((state.sessionIndex + (state.flipped ? 0.5 : 0)) / state.sessionQueue.length) * 100);
      const cardFont = state.activeCardFont || getFontMeta(prefs.kanjiFont);

      return `
        <div style="max-width: 700px; margin: 0 auto;">
          <div class="flex items-center justify-between mb-2 flex-wrap gap-2">
            <span class="text-sm font-bold">Kartu ${state.sessionIndex + 1} dari ${state.sessionQueue.length}</span>
            <div class="flex items-center gap-2 flex-wrap">
              <button id="btn-toggle-random-font" class="btn btn-sm ${prefs.randomFontMode ? 'btn-primary' : ''}" title="Acak 6 font Jepang dunia nyata pada setiap kartu">
                ${icon('shuffle', 13)} Mode Font Acak ${prefs.randomFontMode ? 'ON' : 'OFF'}
              </button>
              <span class="badge">${escapeHtml(cardFont.label)}</span>
              <span class="badge badge-jlpt-${escapeHtml(kanji.jlpt)}">JLPT ${escapeHtml(kanji.jlpt)}</span>
              <span class="badge badge-amber">+${state.sessionStats.xpEarned} XP</span>
            </div>
          </div>
          <div class="progress-track mb-5">
            <div class="progress-fill" style="width: ${progressPct}%;"></div>
          </div>

          <!-- 3D Perspective Flashcard -->
          <div class="flashcard-stage">
            <div id="srs-flashcard" class="flashcard-inner ${state.flipped ? 'flipped' : ''}" style="cursor: pointer;">
              <div class="flashcard-face flashcard-front">
                <span class="badge mb-4">${kanji.strokes} goresan · ${escapeHtml(cardFont.category)}</span>
                <div style="font-family: ${cardFont.family}; font-size: 108px; line-height: 1.15; color: var(--color-text);">${escapeHtml(kanji.char)}</div>
                <p class="text-muted text-sm mt-5">Klik kartu atau tekan <kbd class="kbd">Space</kbd> untuk membuka jawaban</p>
              </div>

              <div class="flashcard-face flashcard-back">
                <div class="flex items-center justify-between gap-3" style="border-bottom: 1px solid var(--color-border); padding-bottom: 12px;">
                  <div class="flex items-center gap-3">
                    <span style="font-family: ${cardFont.family}; font-size: 50px; color: var(--color-primary);">${escapeHtml(kanji.char)}</span>
                    <div>
                      <div style="font-size: 18px; font-weight: 800;">${escapeHtml(meaning.primary)}</div>
                      ${meaning.secondary ? `<div class="text-xs text-muted">${escapeHtml(meaning.secondary)}</div>` : ''}
                    </div>
                  </div>
                  <button class="btn btn-ghost btn-icon" id="btn-srs-speak" title="Ucapkan">${icon('volume', 17)}</button>
                </div>

                <div class="grid-2 mt-3" style="gap: 10px;">
                  <div class="card-inset" style="padding: 9px 12px;">
                    <div class="text-xs text-muted font-bold">ON'YOMI</div>
                    <div class="jp" style="font-size: 15px;">${escapeHtml((kanji.onyomi || []).join(' · ') || '—')}</div>
                  </div>
                  <div class="card-inset" style="padding: 9px 12px;">
                    <div class="text-xs text-muted font-bold">KUN'YOMI</div>
                    <div class="jp" style="font-size: 15px;">${escapeHtml((kanji.kunyomi || []).join(' · ') || '—')}</div>
                  </div>
                </div>

                ${
                  (store.getState().mnemonics || {})[kanji.char]
                    ? `<div class="callout amber mt-3" style="padding: 8px 12px;">
                         <strong class="text-xs">Catatan Mnemonik Anda:</strong>
                         <div class="text-sm mt-1">${escapeHtml((store.getState().mnemonics || {})[kanji.char])}</div>
                       </div>`
                    : ''
                }
                ${(card.lapses || 0) >= 3 ? `<div class="mt-2"><span class="badge badge-hanko">Sering Salah (Leech · ${card.lapses}× salah)</span></div>` : ''}

                ${
                  kanji.examples?.length
                    ? `<div class="mt-3 flex flex-col gap-2">
                        ${kanji.examples
                          .slice(0, 2)
                          .map(
                            (ex) => `
                            <div style="padding: 9px 12px; border-radius: 9px; border: 1px solid var(--color-border);">
                              <div class="flex justify-between">
                                <span class="jp font-bold">${renderSafeRuby(ex.ruby || ex.word)}</span>
                                <span class="text-xs text-muted">${escapeHtml(ex.meaning_id || '')}</span>
                              </div>
                              ${ex.sentence_ruby ? `<div class="jp text-sm mt-1">${renderSafeRuby(ex.sentence_ruby)}</div>` : ''}
                            </div>
                          `
                          )
                          .join('')}
                      </div>`
                    : ''
                }
              </div>
            </div>
          </div>

          <div class="mt-5">
            ${
              !state.flipped
                ? `<div class="flex justify-center">
                     <button id="btn-flip-card" class="btn btn-primary btn-lg" style="min-width: 260px;">
                       Tampilkan Jawaban <kbd class="kbd" style="margin-left: 6px;">Space</kbd>
                     </button>
                   </div>`
                : `<div class="grid-4" style="gap: 10px;">
                     <button class="btn btn-danger flex-col" data-rate="1" style="padding: 12px 10px;">
                       <span><kbd class="kbd">1</kbd> Ulang</span>
                       <span class="text-xs" style="opacity: 0.85;">${intervals[1]}</span>
                     </button>
                     <button class="btn flex-col" data-rate="2" style="padding: 12px 10px; border-color: rgba(217, 119, 6, 0.35); color: var(--color-amber-text); background: var(--color-amber-soft);">
                       <span><kbd class="kbd">2</kbd> Sulit</span>
                       <span class="text-xs">${intervals[2]}</span>
                     </button>
                     <button class="btn flex-col" data-rate="3" style="padding: 12px 10px; border-color: var(--color-primary-soft); color: var(--color-primary); background: var(--color-primary-tint);">
                       <span><kbd class="kbd">3</kbd> Baik</span>
                       <span class="text-xs">${intervals[3]}</span>
                     </button>
                     <button class="btn btn-success flex-col" data-rate="4" style="padding: 12px 10px;">
                       <span><kbd class="kbd">4</kbd> Mudah</span>
                       <span class="text-xs" style="opacity: 0.9;">${intervals[4]}</span>
                     </button>
                   </div>`
            }
          </div>
        </div>
      `;
    }

    function render() {
      const prefs = store.getState().preferences;
      const langMode = prefs.meaningLanguage || 'id';
      const fontId = prefs.kanjiFont || 'shippori-mincho';
      const dueCount = getDueCards(store.getState().srs || {}).length;
      const trackedCount = Object.keys(store.getState().srs || {}).length;

      container.innerHTML = `
        <div class="page-header">
          <div>
            <h1 class="page-title">Kanji Dojo & SRS Flashcards</h1>
            <p class="page-subtitle">
              ${payload.total.toLocaleString('id-ID')} Jōyō Kanji · ${payload.enrichedCount} arti Indonesia · ${trackedCount} kartu di SRS.
            </p>
          </div>
          <div class="page-actions">
            <!-- Quick Meaning Language Switcher -->
            <div class="tabs" title="Bahasa Arti Kanji">
              <button class="tab-btn ${langMode === 'id' ? 'active' : ''}" data-kd-lang="id" style="padding: 5px 9px;">ID</button>
              <button class="tab-btn ${langMode === 'en' ? 'active' : ''}" data-kd-lang="en" style="padding: 5px 9px;">EN</button>
              <button class="tab-btn ${langMode === 'both' ? 'active' : ''}" data-kd-lang="both" style="padding: 5px 9px;">ID+EN</button>
            </div>

            <!-- Real-World Font Switcher Pill -->
            <select id="kd-font-select" class="select" style="width: auto; min-width: 155px; padding: 6px 10px; font-size: 12px;" title="Ganti gaya font Jepang dunia nyata">
              ${KANJI_FONTS.map(
                (f) => `<option value="${f.id}" ${fontId === f.id ? 'selected' : ''}>Font: ${escapeHtml(f.label)}</option>`
              ).join('')}
            </select>

            <div class="tabs" role="tablist">
              <button class="tab-btn ${state.view === 'explorer' ? 'active' : ''}" data-tab="explorer">
                ${icon('book-open', 14)} Penjelajah
              </button>
              <button class="tab-btn ${state.view === 'srs' ? 'active' : ''}" data-tab="srs">
                ${icon('sparkles', 14)} Flashcard SRS
                <span class="badge ${dueCount > 0 ? 'badge-amber' : ''}">${dueCount}</span>
              </button>
            </div>
          </div>
        </div>

        <div id="kanji-view-body">
          ${state.view === 'explorer' ? renderExplorer() : renderSrsView()}
        </div>
      `;

      // Global Kanji Dojo Header controls
      container.querySelectorAll('[data-kd-lang]').forEach((btn) => {
        btn.addEventListener('click', () => {
          store.setPreference('meaningLanguage', btn.dataset.kdLang);
          render();
        });
      });

      container.querySelector('#kd-font-select')?.addEventListener('change', (e) => {
        const nextFont = e.target.value;
        applyKanjiFont(nextFont);
        store.setPreference('kanjiFont', nextFont);
        state.activeCardFont = getFontMeta(nextFont);
        showToast(`Font Kanji: ${getFontMeta(nextFont).label}`);
        render();
      });

      container.querySelectorAll('[data-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (btn.dataset.tab === 'srs') {
            startSrsSession();
          } else {
            state.view = 'explorer';
            render();
          }
        });
      });

      if (state.view === 'explorer') {
        bindExplorerEvents();
        if (state.selectedChar && (!state.strokeData || state.strokeData.char !== state.selectedChar)) {
          loadStrokesForSelected(state.selectedChar);
        } else {
          bindStrokeViewerControls();
        }
      } else {
        bindSrsEvents();
      }
    }

    function bindExplorerEvents() {
      const searchEl = container.querySelector('#kanji-search');
      if (searchEl) {
        searchEl.addEventListener('input', (e) => {
          state.search = e.target.value;
          state.page = 1;
          const pos = e.target.selectionStart;
          render();
          const newInput = container.querySelector('#kanji-search');
          if (newInput) {
            newInput.focus();
            newInput.setSelectionRange(pos, pos);
          }
        });
      }

      container.querySelector('#filter-school')?.addEventListener('change', (e) => {
        state.schoolTier = e.target.value;
        state.page = 1;
        render();
      });

      container.querySelector('#filter-jlpt')?.addEventListener('change', (e) => {
        state.jlpt = e.target.value;
        state.page = 1;
        render();
      });

      container.querySelector('#filter-status')?.addEventListener('change', (e) => {
        state.statusFilter = e.target.value;
        state.page = 1;
        render();
      });

      container.querySelector('#btn-toggle-biz')?.addEventListener('click', () => {
        state.businessOnly = !state.businessOnly;
        state.page = 1;
        render();
      });

      container.querySelector('#btn-reset-filters')?.addEventListener('click', () => {
        state.search = '';
        state.schoolTier = 'ALL';
        state.jlpt = 'ALL';
        state.businessOnly = false;
        state.statusFilter = 'ALL';
        state.page = 1;
        render();
      });

      container.querySelector('#btn-add-batch-srs')?.addEventListener('click', () => {
        if (addBatchToSrs(10) > 0) render();
      });

      container.querySelectorAll('[data-kanji-char]').forEach((tile) => {
        tile.addEventListener('click', () => {
          state.selectedChar = tile.dataset.kanjiChar;
          render();
        });
      });

      container.querySelector('#btn-prev-page')?.addEventListener('click', () => {
        if (state.page > 1) {
          state.page -= 1;
          render();
        }
      });

      container.querySelector('#btn-next-page')?.addEventListener('click', () => {
        state.page += 1;
        render();
      });

      const current = kanjiByChar.get(state.selectedChar);
      if (current) {
        container.querySelector('#btn-speak-kanji')?.addEventListener('click', () => {
          const sample = current.examples?.[0]?.word || current.char;
          speakJapanese(sample);
        });

        container.querySelectorAll('[data-speak-ex]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const ex = current.examples?.[Number(btn.dataset.speakEx)];
            if (ex) speakJapanese(ex.sentence_ruby || ex.word);
          });
        });

        container.querySelector('#btn-add-srs')?.addEventListener('click', () => {
          store.upsertSrsCard(current.char, createCard(current.char));
          showToast(`Kanji ${current.char} ditambahkan ke SRS.`);
          render();
        });

        container.querySelector('#btn-add-and-practice')?.addEventListener('click', () => {
          store.upsertSrsCard(current.char, createCard(current.char));
          startSrsSession([current.char]);
        });

        container.querySelector('#btn-practice-single')?.addEventListener('click', () => {
          startSrsSession([current.char]);
        });

        container.querySelector('#btn-remove-srs')?.addEventListener('click', () => {
          store.removeSrsCard(current.char);
          showToast(`Kanji ${current.char} dihapus dari SRS.`);
          render();
        });

        container.querySelector('#btn-leech-write')?.addEventListener('click', () => {
          navigate('kanji-writing', { char: current.char });
        });

        const mnemEl = container.querySelector('#kanji-mnemonic-input');
        const mnemBadge = container.querySelector('#mnemonic-save-badge');
        if (mnemEl) {
          mnemEl.addEventListener('input', () => {
            store.setMnemonic(current.char, mnemEl.value);
            if (mnemBadge) mnemBadge.textContent = mnemEl.value.trim() ? 'Tersimpan ✓' : 'Auto-simpan';
          });
        }
      }
    }

    function bindSrsEvents() {
      container.querySelector('#btn-toggle-random-font')?.addEventListener('click', () => {
        const nextVal = !store.getState().preferences.randomFontMode;
        store.setPreference('randomFontMode', nextVal);
        state.activeCardFont = pickCardFont();
        showToast(nextVal ? 'Mode Font Acak aktif! Setiap kartu memakai font dunia nyata berbeda.' : 'Mode Font Acak dimatikan.');
        render();
      });

      container.querySelector('#btn-back-explorer')?.addEventListener('click', () => {
        state.view = 'explorer';
        render();
      });

      container.querySelector('#btn-quick-seed-srs')?.addEventListener('click', () => {
        addBatchToSrs(10);
        startSrsSession();
      });

      container.querySelector('#btn-srs-add-more')?.addEventListener('click', () => {
        addBatchToSrs(10);
        startSrsSession();
      });

      container.querySelector('#btn-practice-preview')?.addEventListener('click', () => {
        const previewChars = getFilteredKanji().slice(0, 10).map((k) => k.char);
        startSrsSession(previewChars);
      });

      container.querySelector('#btn-flip-card')?.addEventListener('click', () => {
        state.flipped = true;
        render();
      });

      container.querySelector('#srs-flashcard')?.addEventListener('click', (e) => {
        if (e.target.closest('#btn-srs-speak')) return;
        state.flipped = !state.flipped;
        render();
      });

      container.querySelector('#btn-srs-speak')?.addEventListener('click', (e) => {
        e.stopPropagation();
        const ch = state.sessionQueue[state.sessionIndex];
        const k = kanjiByChar.get(ch);
        if (k) speakJapanese(k.examples?.[0]?.word || k.char);
      });

      container.querySelectorAll('[data-rate]').forEach((btn) => {
        btn.addEventListener('click', () => handleRate(Number(btn.dataset.rate)));
      });
    }

    if (state.view === 'srs') {
      startSrsSession();
    } else {
      render();
    }
  },

  unmount() {
    stopStrokeAnim();
  },

  getSummaryStats(store) {
    const srs = store.getState().srs || {};
    const due = getDueCards(srs).length;
    return {
      label: 'Kanji SRS',
      value: `${Object.keys(srs).length} (${due} due)`,
      progress: Math.min(100, Object.keys(srs).length * 2)
    };
  }
};
