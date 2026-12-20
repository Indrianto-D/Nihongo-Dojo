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
import {
  injectKanjiDojoFxStyles,
  renderJlptProgressRings,
  renderLookalikesView,
  renderMnemonicStoryCard,
  renderRadicalBreakdownDiagram,
  triggerHankoStamp
} from './kanjiVisuals.js';

const PAGE_SIZE = 96;
let strokeAnimTimer = null;

// High-yield Keisei-moji Phonetic Families (音符): 1 shared component -> same On'yomi across siblings
const PHONETIC_SERIES = [
  { key: '青', on: 'セイ', chars: ['青', '晴', '清', '静', '精', '請'] },
  { key: '寺', on: 'ジ / シ', chars: ['寺', '時', '持', '待', '特', '詩', '侍'] },
  { key: '工', on: 'コウ', chars: ['工', '空', '功', '紅', '江', '項', '攻'] },
  { key: '交', on: 'コウ', chars: ['交', '校', '効', '較', '絞'] },
  { key: '反', on: 'ハン', chars: ['反', '板', '飯', '販', '坂', '版'] },
  { key: '方', on: 'ホウ', chars: ['方', '放', '防', '訪', '妨', '芳'] },
  { key: '包', on: 'ホウ', chars: ['包', '抱', '泡', '砲', '飽'] },
  { key: '生', on: 'セイ', chars: ['生', '性', '星', '姓'] },
  { key: '可', on: 'カ', chars: ['可', '河', '何', '荷', '歌'] },
  { key: '五', on: 'ゴ', chars: ['五', '語', '悟'] },
  { key: '令', on: 'レイ', chars: ['令', '冷', '齢', '領', '零'] },
  { key: '亡', on: 'ボウ', chars: ['亡', '忘', '忙', '望'] },
  { key: '分', on: 'フン', chars: ['分', '粉', '紛', '雰'] },
  { key: '官', on: 'カン', chars: ['官', '館', '管'] },
  { key: '義', on: 'ギ', chars: ['義', '議', '儀'] },
  { key: '票', on: 'ヒョウ', chars: ['票', '標', '漂'] },
  { key: '毎', on: 'マイ / カイ', chars: ['毎', '海', '梅'] },
  { key: '化', on: 'カ', chars: ['化', '花', '貨', '靴'] },
  { key: '相', on: 'ソウ', chars: ['相', '想', '箱'] },
  { key: '皮', on: 'ヒ', chars: ['皮', '波', '破', '被', '彼'] }
];

function findPhoneticFamily(char) {
  return PHONETIC_SERIES.find((fam) => fam.chars.includes(char)) || null;
}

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
    injectKanjiDojoFxStyles();
    const { store, dataLoader, shortcuts, showToast, navigate, routeParams = {} } = appContext;

    const [payload, kanjiMnemonics, kanjiLookalikes] = await Promise.all([
      dataLoader.loadKanji(),
      dataLoader.loadKanjiMnemonics(),
      dataLoader.loadKanjiLookalikes()
    ]);
    const allKanji = payload.items || [];
    const kanjiByChar = new Map(allKanji.map((k) => [k.char, k]));
    const kanjiHaystackByChar = new Map(
      allKanji.map((k) => [
        k.char,
        [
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
          .toLowerCase()
      ])
    );
    let filterCacheKey = '';
    let filterCacheResult = allKanji;

    // Quick lookup from any kanji char -> its lookalike twins
    const lookalikesByChar = new Map();
    for (const pair of kanjiLookalikes || []) {
      const chars = (pair.items || []).map((i) => i.char);
      for (const c of chars) {
        if (!lookalikesByChar.has(c)) lookalikesByChar.set(c, []);
        for (const other of chars) {
          if (other !== c && !lookalikesByChar.get(c).includes(other)) {
            lookalikesByChar.get(c).push(other);
          }
        }
      }
    }

    const MNEMONIC_TYPE_LABELS = {
      piktograf: 'Piktograf · Bentuk Gambar',
      ideograf: 'Ideograf · Simbol Konsep',
      gabungan: 'Gabungan Bagian'
    };

    function getKanjiTrickInfo(kanji) {
      if (!kanji) return null;
      const curated = kanjiMnemonics && kanjiMnemonics[kanji.char];
      if (curated && curated.trick) {
        return {
          curated: true,
          rawType: curated.type || 'gabungan',
          typeLabel: MNEMONIC_TYPE_LABELS[curated.type] || 'Pola Visual',
          parts: Array.isArray(curated.parts) ? curated.parts : [],
          trick: curated.trick
        };
      }
      // Smart structural & contextual memory cue for remaining 2,000+ Joyo kanji
      const ex = kanji.examples && kanji.examples[0];
      const primaryMeaning = (kanji.meanings_id && kanji.meanings_id[0]) || (kanji.meanings_en && kanji.meanings_en[0]) || '';
      const readingHook = (kanji.onyomi && kanji.onyomi[0]) || (kanji.kunyomi && kanji.kunyomi[0]) || '';
      const strokeCue = kanji.strokes <= 5
        ? 'Kanji ringkas (≤5 goresan): hafalkan bentuk utuhnya lewat 2–3 kali latihan tulis.'
        : kanji.strokes <= 10
          ? 'Pecah menjadi bagian kiri–kanan atau atas–bawah saat melihat animasi goresan.'
          : 'Kanji kompleks (>10 goresan): kenali radikal utamanya lalu kaitkan dengan kata majemuknya.';
      const compoundCue = ex
        ? ` Kaitkan dengan kata "${ex.word}" (${ex.meaning_id || primaryMeaning}).`
        : readingHook
          ? ` Kaitkan bacaan "${readingHook}" dengan arti "${primaryMeaning}".`
          : '';
      const fam = findPhoneticFamily(kanji.char);
      return {
        curated: false,
        rawType: fam ? 'gabungan' : 'ideograf',
        typeLabel: `Strategi Pola · ${kanji.strokes} Goresan`,
        parts: fam ? [fam.key] : [kanji.char],
        trick: `${strokeCue}${compoundCue}`
      };
    }

    const initialTrack = store.getState().preferences.activeTrack || 'jlpt';
    const state = {
      view: routeParams.mode === 'srs' ? 'srs' : routeParams.mode === 'lookalikes' ? 'lookalikes' : 'explorer',
      search: '',
      schoolTier: routeParams.school_tier || 'ALL',
      jlpt: routeParams.jlpt || 'ALL',
      businessOnly: Boolean(routeParams.businessOnly || (initialTrack === 'business' && !routeParams.char && !routeParams.school_tier && !routeParams.jlpt)),
      statusFilter: 'ALL',
      page: 1,
      gridScale: 1, // 0 = compact, 1 = normal, 2 = large
      selectedChar: routeParams.char || (allKanji[0] ? allKanji[0].char : null),
      mobileInspectorOpen: Boolean(routeParams.char),
      heroFlipped: false,
      activeRadIdx: 0,

      // Lookalikes ("Spot the Difference") state
      lkSearch: '',
      lkLevel: 'ALL',
      lkQuizMode: false,
      lkRevealed: new Set(),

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
        return `<div class="text-xs text-muted" style="padding: 20px 0; text-align: center;">Memuat urutan goresan...</div>`;
      }
      if (!state.strokeData || !state.strokeData.strokes.length) {
        return `<div class="text-xs text-muted" style="padding: 14px 0; text-align: center;">Data goresan belum tersedia secara offline untuk karakter ini.</div>`;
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
        <div class="flex items-center gap-3 flex-wrap">
          <div style="width: 122px; height: 122px; border-radius: 8px; background: var(--color-surface); border: 1px solid var(--color-border-strong); position: relative; flex-shrink: 0; overflow: hidden;">
            <svg viewBox="0 0 109 109" width="122" height="122" aria-label="Urutan goresan Kanji ${escapeHtml(state.selectedChar)}">
              <line x1="54.5" y1="6" x2="54.5" y2="103" stroke="var(--color-border-strong)" stroke-dasharray="3 3" stroke-width="0.8" opacity="0.5"/>
              <line x1="6" y1="54.5" x2="103" y2="54.5" stroke="var(--color-border-strong)" stroke-dasharray="3 3" stroke-width="0.8" opacity="0.5"/>
              ${ghostPaths}
              ${activePaths}
              ${arrowsHtml}
              ${numbersHtml}
            </svg>
          </div>
          <div style="flex: 1; min-width: 165px;">
            <div class="flex items-center justify-between mb-2">
              <span class="text-xs font-bold">Goresan ${shownCount} / ${strokes.length}</span>
              <span class="text-xs text-muted">Merah = aktif</span>
            </div>
            <div class="flex items-center gap-1 flex-wrap mb-2">
              <button id="btn-stroke-play" class="btn btn-primary btn-sm">${state.strokePlaying ? 'Jeda' : 'Putar Animasi'}</button>
              <button id="btn-stroke-prev" class="btn btn-sm" title="Goresan sebelumnya" ${shownCount <= 1 ? 'disabled' : ''}>←</button>
              <button id="btn-stroke-next" class="btn btn-sm" title="Goresan berikutnya" ${shownCount >= strokes.length ? 'disabled' : ''}>→</button>
            </div>
            <div class="flex items-center gap-1 flex-wrap">
              <button id="btn-stroke-nums" class="btn btn-sm ${state.showStrokeNumbers ? 'btn-soft' : 'btn-ghost'}" style="padding: 3px 8px; font-size: 11px;">Nomor</button>
              <button id="btn-stroke-arrows" class="btn btn-sm ${state.showStrokeArrows ? 'btn-soft' : 'btn-ghost'}" style="padding: 3px 8px; font-size: 11px;">Arah</button>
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
      const srsSig = state.statusFilter === 'ALL' ? '' : Object.keys(srsMap).length;
      const cacheKey = `${state.schoolTier}|${state.jlpt}|${state.businessOnly ? 1 : 0}|${state.statusFilter}|${q}|${srsSig}`;
      if (state.statusFilter === 'ALL' && cacheKey === filterCacheKey) {
        return filterCacheResult;
      }

      const result = allKanji.filter((k) => {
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
          const hay = kanjiHaystackByChar.get(k.char) || '';
          if (!hay.includes(q)) return false;
        }

        return true;
      });

      if (state.statusFilter === 'ALL') {
        filterCacheKey = cacheKey;
        filterCacheResult = result;
      }
      return result;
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
      const prevStatus = getCardStatus(existing);
      const isFirstReview = !existing.lastReviewedAt;
      const updated = reviewCard(existing, rating);
      const nextStatus = getCardStatus(updated);
      store.upsertSrsCard(char, updated);
      if (isFirstReview) store.recordNewCardStudied();

      if (nextStatus === 'mastered' && prevStatus !== 'mastered') {
        triggerHankoStamp('極', 'Dikuasai!');
      } else if (rating === 4) {
        triggerHankoStamp('良', 'Sangat Baik!');
      }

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
        triggerHankoStamp('完了', 'Sesi Selesai!');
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
        return `<div class="kanji-inspector-host"><div class="card sticky-panel kanji-inspector-panel empty-state">Pilih salah satu kanji di panel kiri untuk melihat detail bacaan, urutan goresan, dan kontrol SRS.</div></div>`;
      }

      const prefs = store.getState().preferences;
      const langMode = prefs.meaningLanguage || 'id';
      const meaning = formatKanjiMeaning(kanji, langMode);
      const card = store.getState().srs[kanji.char];
      const status = getCardStatus(card);
      const isLeech = Boolean(card && (card.lapses || 0) >= 3);
      const savedMnemonic = (store.getState().mnemonics || {})[kanji.char] || '';
      const trickInfo = getKanjiTrickInfo(kanji);
      const stageIdx = getSrsStageIndex(status);
      const stages = ['Baru', 'Antre', 'Belajar', 'Dikuasai'];

      const filteredList = getFilteredKanji();
      const selIdx = filteredList.findIndex((k) => k.char === kanji.char);
      const hasPrev = selIdx > 0;
      const hasNext = selIdx >= 0 && selIdx + 1 < filteredList.length;

      return `
        <div id="kanji-inspector-host" class="kanji-inspector-host ${state.mobileInspectorOpen ? 'mobile-open' : ''}">
        <aside class="card sticky-panel kanji-inspector-panel" aria-label="Inspektor Detail Kanji">
          <!-- Mobile Bottom-Sheet Header Bar (visible <= 1080px) -->
          <div class="kanji-mobile-sheet-bar">
            <div class="flex items-center gap-1">
              <button id="btn-sheet-prev" class="btn btn-sm" ${!hasPrev ? 'disabled' : ''} title="Kanji sebelumnya">← Sblm</button>
              <button id="btn-sheet-next" class="btn btn-sm" ${!hasNext ? 'disabled' : ''} title="Kanji berikutnya">Brkt →</button>
            </div>
            <strong class="text-xs text-muted">Detail Kanji <span class="jp" style="color: var(--color-primary); font-size: 14px;">${escapeHtml(kanji.char)}</span></strong>
            <button id="btn-sheet-close" class="btn btn-sm btn-ghost" aria-label="Tutup detail kanji">Tutup ✕</button>
          </div>

          <!-- Visual Genkōyōshi Kanji Inspection Card -->
          <div class="kd-genko-card">
            <div class="flex items-start justify-between gap-3">
              <div class="flex items-center gap-3">
                <div id="kd-genko-hero" class="kd-genko-hero-wrap ${state.heroFlipped ? 'flipped' : ''}" title="Arahkan atau klik untuk balik kartu" aria-label="Kanji ${escapeHtml(kanji.char)}">
                  <div class="kd-genko-flipper">
                    <div class="kd-genko-face kd-genko-front">
                      <span class="kd-genko-char">${escapeHtml(kanji.char)}</span>
                    </div>
                    <div class="kd-genko-face kd-genko-back">
                      <span class="badge badge-jlpt-${escapeHtml(kanji.jlpt)}" style="font-size: 10px;">${escapeHtml(kanji.jlpt)}</span>
                      <div class="font-bold text-xs mt-1" style="color: var(--color-primary);">${kanji.strokes} goresan</div>
                      <div class="jp text-xs text-muted mt-1" style="font-size: 10.5px;">${escapeHtml((kanji.onyomi?.[0] || kanji.kunyomi?.[0] || '—'))}</div>
                    </div>
                  </div>
                </div>
                <div style="min-width: 0;">
                  <div class="text-xs text-muted mb-1">
                    ${escapeHtml(kanji.school_tier)} · JLPT ${escapeHtml(kanji.jlpt)} · ${kanji.strokes} goresan${(kanji.tags || []).includes('business') ? ' · Bisnis' : ''}
                    ${isLeech ? ' · <strong style="color: var(--color-hanko);">Sering Salah</strong>' : ''}
                  </div>
                  <div style="font-size: 17px; font-weight: 800; color: var(--color-text); line-height: 1.25;">${escapeHtml(meaning.primary)}</div>
                  ${meaning.secondary ? `<div class="text-xs text-muted mt-1">${escapeHtml(meaning.secondary)}</div>` : ''}
                  ${
                    (lookalikesByChar.get(kanji.char) || []).length > 0
                      ? `<div class="flex items-center gap-1 flex-wrap mt-2">
                           <span class="text-xs text-muted">Mirip:</span>
                           ${(lookalikesByChar.get(kanji.char) || [])
                             .map(
                               (twin) => `<button class="btn btn-ghost btn-sm jp-serif" data-kanji-char="${escapeHtml(twin)}" style="padding: 1px 7px; min-height: 24px; font-size: 14px; border: 1px dashed var(--color-hanko); color: var(--color-hanko);" title="Bandingkan dengan ${escapeHtml(twin)}">${escapeHtml(twin)}</button>`
                             )
                             .join('')}
                         </div>`
                      : ''
                  }
                </div>
              </div>
              <div class="flex items-center gap-1">
                <button class="btn btn-ghost btn-icon" id="btn-speak-kanji" title="Dengarkan pelafalan">
                  ${icon('volume', 16)}
                </button>
                ${status === 'mastered' ? hankoSeal('済', 'sm', 'circle') : ''}
              </div>
            </div>
          </div>

          <!-- Direct Action Bar: Practice Writing + SRS + External Native Lookup -->
          <div class="flex items-center gap-2 flex-wrap mt-3">
            <button class="btn btn-primary btn-sm" id="btn-open-writing">
              ${icon('pen', 13)} Latih Menulis Kanji Ini
            </button>
            ${
              card
                ? `<button class="btn btn-soft btn-sm" id="btn-practice-single">Ulang Kartu</button>
                   <button class="btn btn-ghost btn-sm" id="btn-remove-srs" style="color: var(--color-hanko);">Hapus SRS</button>`
                : `<button class="btn btn-soft btn-sm" id="btn-add-srs">+ Tambah ke SRS</button>
                   <button class="btn btn-sm" id="btn-add-and-practice">Tambah & Ulang</button>`
            }
            <a class="btn btn-ghost btn-sm" style="padding: 4px 8px; font-size: 11.5px;" href="https://forvo.com/word/${encodeURIComponent(kanji.char)}/#ja" target="_blank" rel="noopener noreferrer" title="Dengar rekaman penutur asli di Forvo">Forvo ↗</a>
            <a class="btn btn-ghost btn-sm" style="padding: 4px 8px; font-size: 11.5px;" href="https://jisho.org/search/${encodeURIComponent(kanji.char)}%20%23kanji" target="_blank" rel="noopener noreferrer" title="Lihat detail lengkap di Jisho.org">Jisho ↗</a>
          </div>

          <!-- Color-Coded Onyomi vs Kunyomi Visual Chips -->
          <div class="grid-2 mt-3" style="gap: 8px;">
            <div class="card-inset" style="padding: 9px 10px;">
              <div class="text-xs font-bold" style="color: var(--color-primary);">ON'YOMI · 音読み</div>
              <div class="kd-reading-chips">
                ${
                  kanji.onyomi?.length
                    ? kanji.onyomi.map((r) => `<span class="kd-reading-chip on jp">${escapeHtml(r)}</span>`).join('')
                    : '<span class="text-xs text-muted">—</span>'
                }
              </div>
            </div>
            <div class="card-inset" style="padding: 9px 10px;">
              <div class="text-xs font-bold" style="color: var(--color-amber-text, #B45309);">KUN'YOMI · 訓読み</div>
              <div class="kd-reading-chips">
                ${
                  kanji.kunyomi?.length
                    ? kanji.kunyomi.map((r) => `<span class="kd-reading-chip kun jp">${escapeHtml(r)}</span>`).join('')
                    : '<span class="text-xs text-muted">—</span>'
                }
              </div>
            </div>
          </div>

          <!-- Interactive Radical Breakdown Diagram -->
          ${renderRadicalBreakdownDiagram(kanji.char, trickInfo?.parts || [kanji.char], state.activeRadIdx)}

          <!-- Stroke Order & Direction Viewer (Positioned high so always visible in viewport) -->
          <div class="card-inset mt-3" style="padding: 10px 12px;">
            <div class="flex items-center justify-between mb-2">
              <strong style="font-size: 12.5px;">Urutan & Arah Goresan</strong>
              <span class="text-xs text-muted">${card ? `Interval: ${formatInterval(card.interval)}` : 'Belum di SRS'}</span>
            </div>
            <div id="stroke-viewer-slot">
              ${renderStrokeSvgHtml()}
            </div>
          </div>

          <!-- Phonetic Family Series (音符 / Keisei-moji Siblings) -->
          ${(() => {
            const fam = findPhoneticFamily(kanji.char);
            if (!fam) return '';
            const siblings = fam.chars.filter((c) => kanjiByChar.has(c));
            if (siblings.length < 2) return '';
            return `
              <div class="card-inset mt-3" style="padding: 10px 12px;">
                <div class="flex items-center justify-between gap-2 mb-2 flex-wrap">
                  <strong style="font-size: 12.5px;">Keluarga Bunyi Kanji (音符: <span class="jp-serif" style="color: var(--color-primary);">${escapeHtml(fam.key)}</span>)</strong>
                  <span class="text-xs text-muted">On'yomi serumpun: <strong>${escapeHtml(fam.on)}</strong></span>
                </div>
                <div class="flex items-center gap-1 flex-wrap">
                  ${siblings
                    .map(
                      (c) => `
                      <button
                        class="btn btn-sm jp-serif ${c === kanji.char ? 'btn-primary' : ''}"
                        data-kanji-char="${escapeHtml(c)}"
                        style="padding: 3px 9px; font-size: 16px;"
                        title="${escapeHtml(getShortTileMeaning(kanjiByChar.get(c), langMode))}"
                      >${escapeHtml(c)}</button>
                    `
                    )
                    .join('')}
                </div>
              </div>
            `;
          })()}

          <!-- Illustrated Mnemonic Story Card -->
          ${renderMnemonicStoryCard(kanji.char, trickInfo)}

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
                         <div style="padding: 8px 10px; border-radius: 8px; border: 1px solid var(--color-border); background: var(--color-surface);">
                           <div class="flex items-center justify-between gap-2">
                             <span class="jp" style="font-size: 15px; font-weight: 600;">${renderSafeRuby(ex.ruby || ex.word)}</span>
                             <div class="flex items-center gap-2">
                               <span class="text-xs font-bold" style="color: var(--color-primary);">${escapeHtml(ex.meaning_id || '')}</span>
                               <button class="btn btn-ghost btn-icon" style="width: 24px; height: 24px; padding: 2px;" data-speak-ex="${idx}" title="Ucapkan kalimat">
                                 ${icon('volume', 13)}
                               </button>
                             </div>
                           </div>
                           ${
                             ex.sentence_ruby
                               ? `<div class="jp mt-1" style="font-size: 13.5px;">${renderSafeRuby(ex.sentence_ruby)}</div>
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

          <!-- Visual 4-Stage SRS Progression -->
          <div class="card-inset mt-3" style="padding: 10px 12px;">
            <div class="flex items-center justify-between mb-2">
              <strong style="font-size: 12.5px;">Tahap Penguasaan Kartu</strong>
              <span class="text-xs text-muted">${stages[stageIdx]}</span>
            </div>
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px;">
              ${stages
                .map(
                  (label, i) => `
                  <div style="text-align: center;">
                    <div style="height: 4px; border-radius: 99px; background: ${i <= stageIdx && card ? 'var(--color-primary)' : 'var(--color-border-strong)'}; opacity: ${i <= stageIdx && card ? '1' : '0.3'};"></div>
                    <div class="text-xs mt-1" style="font-size: 10.5px; color: ${i === stageIdx && card ? 'var(--color-text)' : 'var(--color-text-muted)'}; font-weight: ${i === stageIdx && card ? '700' : '500'};">${label}</div>
                  </div>
                `
                )
                .join('')}
            </div>
          </div>

          <!-- Personal Mnemonics Note -->
          <div class="card-inset mt-3" style="padding: 10px 12px;">
            <div class="flex items-center justify-between mb-1">
              <label for="kanji-mnemonic-input" style="font-size: 12.5px; font-weight: 700;">Catatan Pribadi</label>
              <span id="mnemonic-save-badge" class="text-xs text-muted">${savedMnemonic ? 'Tersimpan ✓' : 'Auto-simpan'}</span>
            </div>
            <textarea id="kanji-mnemonic-input" class="textarea" rows="2" style="min-height: 52px; font-size: 12.5px;" placeholder="Tulis trik ingatan pribadi untuk kanji ${escapeHtml(kanji.char)}...">${escapeHtml(savedMnemonic)}</textarea>
          </div>
        </aside>
        </div>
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

      const gridPresets = [
        { min: '62px', font: '24px', label: 'Padat' },
        { min: '76px', font: '30px', label: 'Sedang' },
        { min: '96px', font: '38px', label: 'Besar' }
      ];
      const activeGrid = gridPresets[state.gridScale] || gridPresets[1];

      return `
        <!-- Animated JLPT N5-N1 SRS Progress Rings -->
        ${renderJlptProgressRings(allKanji, srsMap, state.jlpt)}

        <!-- Compact Single-Row Search & Filter Bar -->
        <div class="filter-toolbar" style="gap: 6px; padding: 7px 10px;">
          <div style="flex: 1.3; min-width: 170px;">
            <input id="kanji-search" class="input" style="padding: 6px 10px; font-size: 12.5px;" type="text" placeholder="Cari kanji, bacaan, arti..." value="${escapeHtml(state.search)}" />
          </div>
          <select id="filter-school" class="select" style="width: auto; min-width: 126px;" aria-label="Filter Tingkat Sekolah">
            <option value="ALL" ${state.schoolTier === 'ALL' ? 'selected' : ''}>Semua SD–SMA</option>
            <option value="SD-1" ${state.schoolTier === 'SD-1' ? 'selected' : ''}>SD Kelas 1</option>
            <option value="SD-2" ${state.schoolTier === 'SD-2' ? 'selected' : ''}>SD Kelas 2</option>
            <option value="SD-3" ${state.schoolTier === 'SD-3' ? 'selected' : ''}>SD Kelas 3</option>
            <option value="SD-4" ${state.schoolTier === 'SD-4' ? 'selected' : ''}>SD Kelas 4</option>
            <option value="SD-5" ${state.schoolTier === 'SD-5' ? 'selected' : ''}>SD Kelas 5</option>
            <option value="SD-6" ${state.schoolTier === 'SD-6' ? 'selected' : ''}>SD Kelas 6</option>
            <option value="SMP-SMA" ${state.schoolTier === 'SMP-SMA' ? 'selected' : ''}>SMP & SMA</option>
          </select>
          <select id="filter-jlpt" class="select" style="width: auto; min-width: 108px;" aria-label="Filter JLPT">
            <option value="ALL" ${state.jlpt === 'ALL' ? 'selected' : ''}>Semua JLPT</option>
            <option value="N5" ${state.jlpt === 'N5' ? 'selected' : ''}>JLPT N5</option>
            <option value="N4" ${state.jlpt === 'N4' ? 'selected' : ''}>JLPT N4</option>
            <option value="N3" ${state.jlpt === 'N3' ? 'selected' : ''}>JLPT N3</option>
            <option value="N2" ${state.jlpt === 'N2' ? 'selected' : ''}>JLPT N2</option>
            <option value="N1" ${state.jlpt === 'N1' ? 'selected' : ''}>JLPT N1</option>
          </select>
          <select id="filter-status" class="select" style="width: auto; min-width: 128px;" aria-label="Filter Status Kartu">
            <option value="ALL" ${state.statusFilter === 'ALL' ? 'selected' : ''}>Semua Status</option>
            <option value="untracked" ${state.statusFilter === 'untracked' ? 'selected' : ''}>Belum di SRS</option>
            <option value="due" ${state.statusFilter === 'due' ? 'selected' : ''}>Siap Diulang</option>
            <option value="learning" ${state.statusFilter === 'learning' ? 'selected' : ''}>Dipelajari</option>
            <option value="mastered" ${state.statusFilter === 'mastered' ? 'selected' : ''}>Dikuasai</option>
            <option value="leech" ${state.statusFilter === 'leech' ? 'selected' : ''}>Sering Salah</option>
          </select>
          <button id="btn-toggle-biz" class="btn btn-sm ${state.businessOnly ? 'btn-primary' : ''}">Bisnis</button>
          <button id="btn-reset-filters" class="btn btn-sm btn-ghost">Reset</button>
        </div>

        <div class="split-pane">
          <div class="card card-compact">
            <div class="flex items-center justify-between mb-3 flex-wrap gap-2">
              <span class="text-xs text-muted">
                <strong>${filtered.length.toLocaleString('id-ID')}</strong> dari ${allKanji.length.toLocaleString('id-ID')} kanji
              </span>
              <div class="flex items-center gap-2 flex-wrap">
                <div class="flex items-center gap-1" aria-label="Ukuran Grid Kanji">
                  <span class="text-xs text-muted">Ukuran grid:</span>
                  <button id="btn-grid-smaller" class="btn btn-sm" style="padding: 3px 8px;" title="Perkecil ukuran kotak kanji (${activeGrid.label})" aria-label="Perkecil ukuran grid" ${state.gridScale <= 0 ? 'disabled' : ''}>−</button>
                  <button id="btn-grid-larger" class="btn btn-sm" style="padding: 3px 8px;" title="Perbesar ukuran kotak kanji (${activeGrid.label})" aria-label="Perbesar ukuran grid" ${state.gridScale >= 2 ? 'disabled' : ''}>+</button>
                </div>
                <button id="btn-add-batch-srs" class="btn btn-sm btn-soft">+ Tambah 10 ke SRS</button>
              </div>
            </div>

            ${
              pageItems.length === 0
                ? `<div class="empty-state">Tidak ada kanji yang cocok dengan filter saat ini.</div>`
                : `<div class="kanji-grid" style="--kanji-tile-min: ${activeGrid.min}; --kanji-tile-font: ${activeGrid.font};">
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
            <h2 class="page-title">Sesi Review Selesai</h2>
            <p class="page-subtitle">Jadwal pengulangan berikutnya sudah diatur otomatis sesuai tingkat penguasaan Anda.</p>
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
                  ? 'Tambahkan 10 kanji pertama ke dek Anda agar jadwal pengulangan otomatis aktif.'
                  : `Semua ${trackedTotal} kartu Anda sudah diulang hari ini.`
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
                    : (() => {
                        const t = getKanjiTrickInfo(kanji);
                        return t && t.curated
                          ? `<div class="callout amber mt-3" style="padding: 8px 12px;">
                               <strong class="text-xs">Trik Menghafal (${escapeHtml(t.typeLabel)}):</strong>
                               <div class="text-sm mt-1">${escapeHtml(t.trick)}</div>
                             </div>`
                          : '';
                      })()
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
        <div class="page-header" style="margin-bottom: 12px;">
          <div>
            <h1 class="page-title">Kanji Dojo & Flashcards</h1>
            <p class="page-subtitle">
              ${payload.total.toLocaleString('id-ID')} Jōyō Kanji · ${trackedCount} kartu aktif.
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
              <button class="tab-btn ${state.view === 'lookalikes' ? 'active' : ''}" data-tab="lookalikes">
                ${icon('eye', 14)} Kembaran (${(kanjiLookalikes || []).length})
              </button>
              <button class="tab-btn ${state.view === 'srs' ? 'active' : ''}" data-tab="srs">
                ${icon('sparkles', 14)} Flashcard SRS
                <span class="badge ${dueCount > 0 ? 'badge-amber' : ''}">${dueCount}</span>
              </button>
            </div>
          </div>
        </div>

        <div id="kanji-view-body">
          ${
            state.view === 'explorer'
              ? renderExplorer()
              : state.view === 'lookalikes'
              ? renderLookalikesView(kanjiLookalikes, state, kanjiByChar)
              : renderSrsView()
          }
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
          } else if (btn.dataset.tab === 'lookalikes') {
            stopStrokeAnim();
            state.view = 'lookalikes';
            render();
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
      } else if (state.view === 'lookalikes') {
        bindLookalikesEvents();
      } else {
        bindSrsEvents();
      }
    }

    function bindLookalikesEvents() {
      const searchEl = container.querySelector('#kd-lk-search');
      if (searchEl) {
        searchEl.addEventListener('input', (e) => {
          state.lkSearch = e.target.value;
          const pos = e.target.selectionStart;
          render();
          const el = container.querySelector('#kd-lk-search');
          if (el) { el.focus(); el.setSelectionRange(pos, pos); }
        });
      }

      container.querySelectorAll('[data-lk-level]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.lkLevel = btn.dataset.lkLevel;
          render();
        });
      });

      container.querySelector('#btn-lk-quiz-toggle')?.addEventListener('click', () => {
        state.lkQuizMode = !state.lkQuizMode;
        state.lkRevealed.clear();
        render();
      });

      container.querySelectorAll('[data-lk-reveal]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const id = btn.dataset.lkReveal;
          if (state.lkRevealed.has(id)) state.lkRevealed.delete(id);
          else state.lkRevealed.add(id);
          render();
        });
      });

      container.querySelectorAll('[data-lk-inspect]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const pairId = btn.dataset.lkPair;
          if (state.lkQuizMode && pairId && !state.lkRevealed.has(pairId)) {
            state.lkRevealed.add(pairId);
            render();
            return;
          }
          const ch = btn.dataset.lkInspect;
          if (ch && kanjiByChar.has(ch)) {
            state.selectedChar = ch;
            state.activeRadIdx = 0;
            state.heroFlipped = false;
            state.view = 'explorer';
            state.mobileInspectorOpen = true;
            render();
          }
        });
      });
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

      container.querySelector('#btn-grid-smaller')?.addEventListener('click', () => {
        if (state.gridScale > 0) {
          state.gridScale -= 1;
          render();
        }
      });

      container.querySelector('#btn-grid-larger')?.addEventListener('click', () => {
        if (state.gridScale < 2) {
          state.gridScale += 1;
          render();
        }
      });

      container.querySelector('#btn-add-batch-srs')?.addEventListener('click', () => {
        if (addBatchToSrs(10) > 0) render();
      });

      container.querySelectorAll('[data-jlpt-ring]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const lv = btn.dataset.jlptRing;
          state.jlpt = state.jlpt === lv ? 'ALL' : lv;
          state.page = 1;
          render();
        });
      });

      container.querySelector('#kd-genko-hero')?.addEventListener('click', () => {
        state.heroFlipped = !state.heroFlipped;
        render();
      });

      container.querySelectorAll('[data-rad-idx]').forEach((btn) => {
        const activate = () => {
          const nextIdx = Number(btn.dataset.radIdx);
          if (state.activeRadIdx !== nextIdx) {
            state.activeRadIdx = nextIdx;
            render();
          }
        };
        btn.addEventListener('click', activate);
        btn.addEventListener('mouseenter', activate);
      });

      container.querySelectorAll('[data-kanji-char]').forEach((tile) => {
        tile.addEventListener('click', () => {
          state.selectedChar = tile.dataset.kanjiChar;
          state.activeRadIdx = 0;
          state.heroFlipped = false;
          state.mobileInspectorOpen = true;
          render();
        });
      });

      // Mobile Bottom-Sheet Inspector controls (Prev / Next / Close / Backdrop tap)
      container.querySelector('#btn-sheet-close')?.addEventListener('click', () => {
        state.mobileInspectorOpen = false;
        render();
      });
      container.querySelector('#kanji-inspector-host')?.addEventListener('click', (e) => {
        if (e.target.id === 'kanji-inspector-host') {
          state.mobileInspectorOpen = false;
          render();
        }
      });
      container.querySelector('#btn-sheet-prev')?.addEventListener('click', () => {
        const list = getFilteredKanji();
        const idx = list.findIndex((k) => k.char === state.selectedChar);
        if (idx > 0) {
          state.selectedChar = list[idx - 1].char;
          state.mobileInspectorOpen = true;
          render();
        }
      });
      container.querySelector('#btn-sheet-next')?.addEventListener('click', () => {
        const list = getFilteredKanji();
        const idx = list.findIndex((k) => k.char === state.selectedChar);
        if (idx >= 0 && idx + 1 < list.length) {
          state.selectedChar = list[idx + 1].char;
          state.mobileInspectorOpen = true;
          render();
        }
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

        container.querySelector('#btn-open-writing')?.addEventListener('click', () => {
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
