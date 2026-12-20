/**
 * Module: Arena & Games (quiz-arena)
 * Unified 4-Tab Hub:
 *  1. Kuis Arcade (Reading, Meaning, Grammar, Register Spotter + Combo & Random Font)
 *  2. Ujian JLPT (15 / 35 / 60 Soal — Moji-Goi, Bunpō ★, Dokkai, sectional cutoff 足切り)
 *  3. Shodō Rush (Canvas 2D Visual Calligraphy Duel — Normal & Blind / Tanpa Hint Mode)
 *  4. Kanji Defense (Canvas 2D 60fps Night Dojo Courtyard — multi-reading Romaji/Kana, shortcut lock, Hint Mode)
 *  5. Kanji Impostor (Pemburu Kembaran 3x3 -> 4x4 -> 5x5)
 * Strictly cancels all timers, RAF loops, key redirects & shortcut pauses on tab switch and unmount().
 */
import { escapeHtml, renderSafeRuby } from '../../core/furigana.js';
import { hankoSeal, icon } from '../../core/icons.js';
import { getRandomFont, preloadAllRealFonts } from '../../core/fontManager.js';
import {
  extractKanjiReadings,
  katakanaToHiragana,
  romajiToHiragana
} from '../../core/romajiIme.js';
import { createShodoRushEngine } from './shodoRushCanvas.js';
import { createKanjiDefenseEngine, DEFENSE_DIFFICULTIES } from './kanjiDefenseCanvas.js';
import { createKanjiImpostorController } from './kanjiImpostor.js';
import { createKanjiForgeController } from './kanjiForgeGame.js';
import { createKonbiniShiftController } from './konbiniShiftGame.js';
import { createShiritoriDuelController } from './shiritoriDuelGame.js';
import { createParticleDetectiveController } from './particleDetectiveGame.js';
import { getGameEmblemSvg } from './arenaArt.js';
import { cleanupAllVfx, getComboAuraClass, injectArenaStyles, removeArenaStyles, spawnFloatPopup, spawnParticleBurst, triggerMicroShake } from './arenaVfx.js';
import { playSfx } from '../../core/sfx.js';

let activeTimerId = null;
let shodoEngine = null;
let defenseEngine = null;
let impostorCtrl = null;
let forgeCtrl = null;
let konbiniCtrl = null;
let shiritoriCtrl = null;
let detectiveCtrl = null;
let defenseKeyListener = null;
let activeShortcutsRef = null;

function stopTimer() {
  if (activeTimerId !== null) {
    clearInterval(activeTimerId);
    activeTimerId = null;
  }
}

function stopDefenseKeyRedirect() {
  if (defenseKeyListener) {
    window.removeEventListener('keydown', defenseKeyListener);
    defenseKeyListener = null;
  }
  if (activeShortcutsRef) {
    activeShortcutsRef.setPaused(false);
  }
}

function stopGames() {
  if (shodoEngine) {
    shodoEngine.destroy();
    shodoEngine = null;
  }
  if (defenseEngine) {
    defenseEngine.destroy();
    defenseEngine = null;
  }
  if (impostorCtrl) impostorCtrl.stop();
  if (forgeCtrl) forgeCtrl.stop();
  if (konbiniCtrl) konbiniCtrl.stop();
  if (shiritoriCtrl) shiritoriCtrl.stop();
  if (detectiveCtrl) detectiveCtrl.stop();
  stopDefenseKeyRedirect();
}

function stopAllLoops() {
  stopTimer();
  stopGames();
  cleanupAllVfx();
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const EXAM_PRESETS = [
  { id: 'mini', label: 'Mini Sprint', total: 15, minutes: 10, split: { moji: 6, bunpo: 5, dokkai: 4 } },
  { id: 'standard', label: 'Simulasi Standar', total: 35, minutes: 25, split: { moji: 15, bunpo: 12, dokkai: 8 } },
  { id: 'full', label: 'Ujian Penuh (Full Mock)', total: 60, minutes: 50, split: { moji: 28, bunpo: 20, dokkai: 12 } }
];

const STAR_ORDER_BANK = [
  {
    jlpt: 'N5',
    stem: '<ruby>毎日<rt>まいにち</rt></ruby> ＿＿ ＿＿ ★ ＿＿ <ruby>行<rt>い</rt></ruby>きます。',
    parts: ['電車', 'で', '会社', 'へ'],
    starIdx: 2,
    explanation: 'Urutan tepat: 電車 で [会社★] へ 行きます (Pergi ke kantor naik kereta).'
  },
  {
    jlpt: 'N4',
    stem: '<ruby>会議<rt>かいぎ</rt></ruby>の ＿＿ ＿＿ ★ ＿＿ おきます。',
    parts: ['前', 'に', '資料を', '準備して'],
    starIdx: 2,
    explanation: 'Urutan tepat: 会議の前 に [資料を★] 準備しておきます.'
  },
  {
    jlpt: 'N3',
    stem: '<ruby>皆様<rt>みなさま</rt></ruby>の ＿＿ ＿＿ ★ ＿＿ できました。',
    parts: ['ご協力', 'の', 'おかげで', '達成'],
    starIdx: 2,
    explanation: 'Urutan tepat: 皆様のご協力 の [おかげで★] 達成できました.'
  },
  {
    jlpt: 'N2',
    stem: '<ruby>詳細<rt>しょうさい</rt></ruby>が ＿＿ ＿＿ ★ ＿＿ いたします。',
    parts: ['分かり', '次第', 'すぐに', 'ご連絡'],
    starIdx: 2,
    explanation: 'Urutan tepat: 詳細が 分かり 次第 [すぐに★] ご連絡いたします.'
  },
  {
    jlpt: 'N1',
    stem: '<ruby>台風<rt>たいふう</rt></ruby>の ＿＿ ＿＿ ★ ＿＿ された。',
    parts: ['影響で', '操業', '停止を', '余儀なく'],
    starIdx: 2,
    explanation: 'Urutan tepat: 台風の影響で 操業 [停止を★] 余儀なくされた.'
  }
];

function getKanjiReading(k) {
  const list = [...(k.onyomi || []), ...(k.kunyomi || [])].filter(Boolean);
  return list[0] ? list[0].replace(/\./g, '') : '';
}

function getKanjiReadingHiragana(k) {
  const raw = getKanjiReading(k);
  return katakanaToHiragana(raw).replace(/[^ぁ-んー]/g, '');
}

function getKanjiMeaning(k, lang = 'id') {
  const id = k.meanings_id && k.meanings_id.length > 0 ? k.meanings_id.slice(0, 2).join(' / ') : '';
  const en = k.meanings_en && k.meanings_en.length > 0 ? k.meanings_en.slice(0, 2).join(' / ') : '';
  if (lang === 'en') return en || id;
  return id || en;
}

function buildReadingQuestion(target, pool, fontFamily = 'var(--font-kanji-active)') {
  const correct = getKanjiReading(target);
  if (!correct) return null;
  const distractors = [];
  for (const item of shuffle(pool)) {
    if (distractors.length >= 3) break;
    if (item.char === target.char) continue;
    const r = getKanjiReading(item);
    if (r && r !== correct && !distractors.includes(r)) distractors.push(r);
  }
  if (distractors.length < 3) return null;
  const options = shuffle([correct, ...distractors]);
  return {
    section: 'moji',
    sectionLabel: 'Seksi 1 · Moji-Goi (Bacaan)',
    promptHtml: `<div style="font-family: ${fontFamily}; font-size: 72px; line-height: 1.15; color: var(--color-text);">${escapeHtml(target.char)}</div>
                 <div class="text-sm text-muted mt-2">Pilih bacaan (On'yomi / Kun'yomi) yang tepat (${escapeHtml(target.school_tier)} · ${escapeHtml(target.jlpt)}):</div>`,
    options,
    answerIndex: options.indexOf(correct),
    explanation: `Kanji ${target.char} (${getKanjiMeaning(target)}) dibaca: On [${(target.onyomi || []).join(', ') || '-'}] / Kun [${(target.kunyomi || []).join(', ') || '-'}].`
  };
}

function buildOrthographyQuestion(target, pool) {
  const reading = getKanjiReading(target);
  const meaning = getKanjiMeaning(target);
  if (!reading || !meaning) return null;
  const distractors = [];
  for (const item of shuffle(pool)) {
    if (distractors.length >= 3) break;
    if (item.char === target.char) continue;
    if (!distractors.includes(item.char)) distractors.push(item.char);
  }
  if (distractors.length < 3) return null;
  const options = shuffle([target.char, ...distractors]);
  return {
    section: 'moji',
    sectionLabel: 'Seksi 1 · Moji-Goi (Ortografi)',
    promptHtml: `<div class="badge badge-primary mb-2">Pilih Kanji yang Tepat</div>
                 <div class="jp" style="font-size: 32px; font-weight: 700; color: var(--color-primary);">${escapeHtml(reading)}</div>
                 <div class="text-sm font-bold mt-1">Arti: "${escapeHtml(meaning)}"</div>`,
    options,
    answerIndex: options.indexOf(target.char),
    explanation: `Kanji yang tepat untuk bacaan "${reading}" (${meaning}) adalah ${target.char}.`
  };
}

function buildMeaningQuestion(target, pool, fontFamily = 'var(--font-kanji-active)') {
  const correct = getKanjiMeaning(target);
  if (!correct) return null;
  const distractors = [];
  for (const item of shuffle(pool)) {
    if (distractors.length >= 3) break;
    if (item.char === target.char) continue;
    const m = getKanjiMeaning(item);
    if (m && m !== correct && !distractors.includes(m)) distractors.push(m);
  }
  if (distractors.length < 3) return null;
  const options = shuffle([correct, ...distractors]);
  return {
    section: 'moji',
    sectionLabel: 'Seksi 1 · Moji-Goi (Kosakata)',
    promptHtml: `<div style="font-family: ${fontFamily}; font-size: 72px; line-height: 1.15; color: var(--color-text);">${escapeHtml(target.char)}</div>
                 <div class="text-xs text-muted mt-1 jp">Bacaan: ${escapeHtml((target.onyomi || []).concat(target.kunyomi || []).slice(0, 3).join(' · '))}</div>
                 <div class="text-sm text-muted mt-2">Apa arti yang tepat untuk kanji di atas?</div>`,
    options,
    answerIndex: options.indexOf(correct),
    explanation: `Kanji ${target.char} berarti "${correct}" (${target.school_tier} · ${target.jlpt}).`
  };
}

function buildGrammarQuestion(g) {
  if (!g || !g.mini_quiz) return null;
  const opts = g.mini_quiz.options || [];
  const correctText = opts[g.mini_quiz.answer_index];
  const shuffledOpts = shuffle(opts);
  return {
    section: 'bunpo',
    sectionLabel: 'Seksi 2 · Bunpō (Tata Bahasa)',
    promptHtml: `<div class="badge badge-jlpt-${escapeHtml(g.jlpt)} mb-2">JLPT ${escapeHtml(g.jlpt)} · Pola ${escapeHtml(g.pattern)}</div>
                 <div class="jp" style="font-size: 20px; font-weight: 600; margin-top: 8px;">${renderSafeRuby(g.mini_quiz.question_ruby)}</div>
                 <div class="text-sm text-muted mt-2">Pilih bentuk tata bahasa yang paling tepat:</div>`,
    options: shuffledOpts,
    answerIndex: shuffledOpts.indexOf(correctText),
    explanation: `${g.pattern} (${g.meaning_id}): ${g.mini_quiz.explanation_id}`
  };
}

function buildRegisterSpotterQuestion(specItem) {
  if (!specItem || !specItem.casual || !specItem.teineigo || !specItem.keigo) return null;
  const targetIsKeigo = Math.random() < 0.55;
  const correct = targetIsKeigo ? specItem.keigo.plain : specItem.casual.plain;
  const options = shuffle([specItem.casual.plain, specItem.teineigo.plain, specItem.keigo.plain]);
  return {
    section: 'register',
    sectionLabel: 'Register Spotter (Keigo ↔ Kasual)',
    promptHtml: `<div class="badge ${targetIsKeigo ? 'badge-primary' : 'badge-amber'} mb-2">${targetIsKeigo ? 'Target: Atasan / Klien (Keigo Bisnis)' : 'Target: Teman Dekat (Kasual / Santai)'}</div>
                 <div style="font-size: 19px; font-weight: 700; margin-top: 8px;">Maksud: "${escapeHtml(specItem.intent_id)}"</div>
                 <div class="text-sm text-muted mt-2">Pilih ungkapan dengan tingkat kesopanan yang paling tepat:</div>`,
    options,
    answerIndex: options.indexOf(correct),
    explanation: `${specItem.intent_id}: Kasual [${specItem.casual.plain}] · Teineigo [${specItem.teineigo.plain}] · Keigo [${specItem.keigo.plain}].`
  };
}

function buildStarOrderQuestion(item) {
  const correct = item.parts[item.starIdx];
  const options = shuffle([...item.parts]);
  return {
    section: 'bunpo',
    sectionLabel: 'Seksi 2 · Bunpō (Susun Kalimat ★)',
    promptHtml: `<div class="badge badge-amber mb-2">Soal Susun Kalimat (★) · JLPT ${escapeHtml(item.jlpt)}</div>
                 <div class="jp" style="font-size: 20px; font-weight: 600; margin-top: 8px;">${renderSafeRuby(item.stem)}</div>
                 <div class="text-sm text-muted mt-2">Susun 4 potongan berikut agar menjadi kalimat alami, lalu pilih potongan yang tepat berada di posisi <strong>★</strong>:</div>`,
    options,
    answerIndex: options.indexOf(correct),
    explanation: item.explanation
  };
}

function buildDokkaiQuestion(passage, q) {
  const correctText = q.options[q.answer_index];
  const options = shuffle([...q.options]);
  return {
    section: 'dokkai',
    sectionLabel: 'Seksi 3 · Dokkai (Pemahaman Bacaan)',
    passageTitle: passage.title_id,
    passageRuby: passage.passage_ruby,
    promptHtml: `<div class="text-left" style="text-align: left;">
                   <div class="card-inset mb-3" style="padding: 13px 15px;">
                     <div class="text-xs font-bold text-muted mb-1">BACAAN · ${escapeHtml(passage.title_id)} (JLPT ${escapeHtml(passage.jlpt)})</div>
                     <div class="jp" style="font-size: 15.5px;">${renderSafeRuby(passage.passage_ruby)}</div>
                   </div>
                   <div class="jp" style="font-size: 17px; font-weight: 700;">${renderSafeRuby(q.question_ruby)}</div>
                 </div>`,
    options,
    answerIndex: options.indexOf(correctText),
    explanation: q.explanation_id
  };
}

function getComboMultiplier(combo) {
  if (combo >= 8) return 5;
  if (combo >= 5) return 3;
  if (combo >= 3) return 2;
  return 1;
}

function formatClock(sec) {
  const s = Math.max(0, sec);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export default {
  id: 'quiz-arena',
  title: 'Arena & Games',
  icon: 'zap',

  async mount(container, appContext) {
    stopAllLoops();
    injectArenaStyles();
    const { store, dataLoader, shortcuts, showToast, routeParams } = appContext;
    activeShortcutsRef = shortcuts;
    shortcuts.setPaused(false);

    const [kanjiPayload, grammarList, readingPassages, spectrumList, lookalikesList] = await Promise.all([
      dataLoader.loadKanji(),
      dataLoader.loadGrammar(),
      dataLoader.loadReadingPassages(),
      dataLoader.loadRegisterSpectrum(),
      dataLoader.loadKanjiLookalikes()
    ]);
    const allKanji = kanjiPayload.items || [];

    const initialTrack = store.getState().preferences.activeTrack || 'jlpt';
    const allowedTabs = ['hub', 'arcade', 'clinic', 'mock', 'shodo', 'defense', 'impostor', 'forge', 'konbini', 'shiritori', 'detective'];
    const initialTab = routeParams?.tab && allowedTabs.includes(routeParams.tab) ? routeParams.tab : 'hub';

    const state = {
      tab: initialTab,
      configModalGame: null, // null | 'arcade' | 'mock' | 'shodo' | 'defense' | 'forge' | 'shiritori'
      sfxEnabled: store.getState().preferences.sfxEnabled !== false,
      forgeLevel: 'ALL',
      shiritoriLevel: 'ALL',
      clinicQuestions: [],
      clinicIdx: 0,
      clinicAnswered: null,
      clinicCleared: 0,
      clinicFinished: false,

      // Tab 1: Arcade
      arcadeType: 'mixed',
      arcadeFilter: initialTrack === 'business' ? 'BUSINESS' : initialTrack === 'school' ? 'SD-1' : 'N5',
      arcadeCount: 10,
      arcadeRandomFont: Boolean(store.getState().preferences.randomFontMode),
      arcadeStatus: 'setup',
      arcadeQuestions: [],
      arcadeIdx: 0,
      arcadeAnswered: null,
      arcadeLastWrong: false,
      arcadeHearts: 3,
      arcadeCombo: 0,
      arcadeMaxCombo: 0,
      arcadeCorrect: 0,
      arcadeXp: 0,
      arcadeMistakes: [],

      // Tab 2: JLPT Mock
      mockLevel: 'N5',
      mockPresetId: 'mini',
      mockStatus: 'setup',
      mockQuestions: [],
      mockAnswers: {},
      mockIdx: 0,
      mockTotalSeconds: 10 * 60,
      mockSecondsLeft: 10 * 60,

      // Tab 3: Shodō Rush (Canvas 2D)
      shodoFilter: 'N5',
      shodoDuration: 60,
      shodoBlindMode: false,
      shodoStatus: 'setup', // 'setup' | 'playing' | 'result'
      shodoResult: null,

      // Tab 4: Kanji Defense (Canvas 2D)
      defenseFilter: 'N5',
      defenseDifficulty: 'easy',
      defenseRandomFont: false,
      defenseHintMode: true,
      defenseStatus: 'setup', // 'setup' | 'playing' | 'result'
      defenseResult: null
    };

    const returnToHub = () => {
      stopAllLoops();
      state.tab = 'hub';
      render();
    };

    impostorCtrl = createKanjiImpostorController({
      lookalikes: lookalikesList || [],
      store,
      onRender: () => render()
    });
    forgeCtrl = createKanjiForgeController({ store, onRender: () => render(), onExit: returnToHub });
    konbiniCtrl = createKonbiniShiftController({ store, onRender: () => render(), onExit: returnToHub });
    shiritoriCtrl = createShiritoriDuelController({ store, shortcuts, onRender: () => render(), onExit: returnToHub });
    detectiveCtrl = createParticleDetectiveController({ store, onRender: () => render(), onExit: returnToHub });

    function filterKanjiPool(filterKey) {
      if (filterKey === 'ALL') return allKanji;
      if (filterKey === 'BUSINESS') return allKanji.filter((k) => (k.tags || []).includes('business'));
      if (filterKey.startsWith('SD-') || filterKey === 'SMP-SMA') {
        return allKanji.filter((k) => k.school_tier === filterKey);
      }
      if (['N5', 'N4', 'N3', 'N2', 'N1'].includes(filterKey)) {
        return allKanji.filter((k) => k.jlpt === filterKey);
      }
      return allKanji;
    }

    function toggleSfx() {
      state.sfxEnabled = !state.sfxEnabled;
      store.setPreference('sfxEnabled', state.sfxEnabled);
      if (shodoEngine) shodoEngine.setSfx(state.sfxEnabled);
      if (defenseEngine) defenseEngine.setSfx(state.sfxEnabled);
      const btn = container.querySelector('#btn-toggle-sfx');
      if (btn) btn.textContent = state.sfxEnabled ? 'SFX: ON' : 'SFX: OFF';
    }

    // --- TAB 1: ARCADE ---
    function startArcade() {
      if (state.arcadeRandomFont) preloadAllRealFonts();
      let pool = filterKanjiPool(state.arcadeFilter);
      if (pool.length < 6) pool = allKanji;

      let gPool = ['N5', 'N4', 'N3', 'N2', 'N1'].includes(state.arcadeFilter)
        ? grammarList.filter((g) => g.jlpt === state.arcadeFilter)
        : grammarList;
      if (gPool.length === 0) gPool = grammarList;

      const questions = [];
      const shuffledKanji = shuffle(pool);
      const shuffledGrammar = shuffle(gPool);
      const shuffledSpec = shuffle(spectrumList || []);
      let kCursor = 0;
      let gCursor = 0;
      let sCursor = 0;

      for (let i = 0; i < state.arcadeCount; i++) {
        let mode = state.arcadeType;
        if (mode === 'mixed') {
          const modes = ['reading', 'meaning', 'grammar', 'register'];
          mode = modes[i % modes.length];
        }
        const fontFam = state.arcadeRandomFont ? getRandomFont().family : 'var(--font-kanji-active)';
        let q = null;
        if (mode === 'register' && shuffledSpec.length > 0) {
          q = buildRegisterSpotterQuestion(shuffledSpec[sCursor % shuffledSpec.length]);
          sCursor++;
        } else if (mode === 'grammar' && shuffledGrammar.length > 0) {
          q = buildGrammarQuestion(shuffledGrammar[gCursor % shuffledGrammar.length]);
          gCursor++;
        } else if (mode === 'reading') {
          q = buildReadingQuestion(shuffledKanji[kCursor % shuffledKanji.length], pool.length >= 10 ? pool : allKanji, fontFam);
          kCursor++;
        } else {
          q = buildMeaningQuestion(shuffledKanji[kCursor % shuffledKanji.length], pool.length >= 10 ? pool : allKanji, fontFam);
          kCursor++;
        }
        if (q) questions.push(q);
      }

      state.arcadeQuestions = questions;
      state.arcadeIdx = 0;
      state.arcadeAnswered = null;
      state.arcadeLastWrong = false;
      state.arcadeHearts = 3;
      state.arcadeCombo = 0;
      state.arcadeMaxCombo = 0;
      state.arcadeCorrect = 0;
      state.arcadeXp = 0;
      state.arcadeMistakes = [];
      state.arcadeStatus = 'playing';
      render();
    }

    function answerArcade(optIdx) {
      if (state.arcadeStatus !== 'playing' || state.arcadeAnswered !== null) return;
      const q = state.arcadeQuestions[state.arcadeIdx];
      if (!q || optIdx < 0 || optIdx >= q.options.length) return;

      state.arcadeAnswered = optIdx;
      const isCorrect = optIdx === q.answerIndex;
      state.arcadeLastWrong = !isCorrect;

      if (isCorrect) {
        state.arcadeCorrect += 1;
        state.arcadeCombo += 1;
        state.arcadeMaxCombo = Math.max(state.arcadeMaxCombo, state.arcadeCombo);
        const mult = getComboMultiplier(state.arcadeCombo);
        const xpGain = 8 * mult;
        state.arcadeXp += xpGain;
        store.awardXp(xpGain, mult > 1 ? `Combo x${mult}!` : 'Quiz Benar');
        store.progressQuest('quiz_correct', 1);
        playSfx(mult > 1 ? 'hanko' : 'chime', state.sfxEnabled);
      } else {
        state.arcadeCombo = 0;
        state.arcadeHearts = Math.max(0, state.arcadeHearts - 1);
        playSfx('hit', state.sfxEnabled);
        state.arcadeMistakes.push({
          question: q,
          chosen: q.options[optIdx],
          correct: q.options[q.answerIndex]
        });
        store.recordMistake({
          sectionLabel: q.sectionLabel || 'Kuis Cepat',
          promptHtml: q.promptHtml,
          options: q.options,
          answerIndex: q.answerIndex,
          explanation: q.explanation
        });
      }
      render();
      const stageEl = container.querySelector('#arcade-stage-card');
      if (isCorrect) {
        const mult = getComboMultiplier(state.arcadeCombo);
        spawnFloatPopup(stageEl, mult > 1 ? `COMBO x${mult}! +${8 * mult} XP` : '+8 XP', mult > 1 ? 'crit' : 'score');
        spawnParticleBurst(stageEl, '#2AB3A6', 12);
      } else {
        triggerMicroShake(stageEl);
        spawnFloatPopup(stageEl, 'MISS!', 'miss');
      }
    }

    function nextArcadeQuestion() {
      if (state.arcadeStatus !== 'playing' || state.arcadeAnswered === null) return;
      if (state.arcadeHearts <= 0 || state.arcadeIdx + 1 >= state.arcadeQuestions.length) {
        state.arcadeStatus = 'finished';
        store.recordQuizResult({
          mode: 'arcade',
          filter: state.arcadeFilter,
          correct: state.arcadeCorrect,
          total: state.arcadeQuestions.length,
          maxCombo: state.arcadeMaxCombo,
          xp: state.arcadeXp
        });
      } else {
        state.arcadeIdx += 1;
        state.arcadeAnswered = null;
        state.arcadeLastWrong = false;
      }
      render();
    }

    // --- TAB 2: JLPT MOCK EXAM ---
    function startMockExam() {
      stopTimer();
      const preset = EXAM_PRESETS.find((p) => p.id === state.mockPresetId) || EXAM_PRESETS[0];
      const lvl = state.mockLevel;

      const lvlKanji = shuffle(allKanji.filter((k) => k.jlpt === lvl));
      const kPool = lvlKanji.length >= preset.split.moji ? lvlKanji : shuffle([...lvlKanji, ...allKanji]);
      const questions = [];

      for (let i = 0; i < preset.split.moji; i++) {
        const target = kPool[i % kPool.length];
        const subType = i % 3;
        let q = null;
        if (subType === 0) q = buildReadingQuestion(target, kPool);
        else if (subType === 1) q = buildOrthographyQuestion(target, kPool);
        else q = buildMeaningQuestion(target, kPool);
        if (q) questions.push(q);
      }

      const lvlGrammar = grammarList.filter((g) => g.jlpt === lvl);
      const gOrdered = shuffle([...lvlGrammar, ...grammarList.filter((g) => g.jlpt !== lvl)]);
      const starForLvl = STAR_ORDER_BANK.filter((s) => s.jlpt === lvl).concat(STAR_ORDER_BANK.filter((s) => s.jlpt !== lvl));

      for (let i = 0; i < preset.split.bunpo; i++) {
        if (i % 4 === 3 && starForLvl.length > 0) {
          questions.push(buildStarOrderQuestion(starForLvl[Math.floor(i / 4) % starForLvl.length]));
        } else {
          const g = gOrdered[i % gOrdered.length];
          const q = buildGrammarQuestion(g);
          if (q) questions.push(q);
        }
      }

      const lvlPassages = readingPassages.filter((p) => p.jlpt === lvl).concat(readingPassages.filter((p) => p.jlpt !== lvl));
      const dokkaiPool = [];
      for (const p of lvlPassages) {
        for (const q of p.questions || []) {
          dokkaiPool.push(buildDokkaiQuestion(p, q));
        }
      }
      for (let i = 0; i < preset.split.dokkai && dokkaiPool.length > 0; i++) {
        questions.push(dokkaiPool[i % dokkaiPool.length]);
      }

      state.mockQuestions = questions;
      state.mockAnswers = {};
      state.mockIdx = 0;
      state.mockTotalSeconds = preset.minutes * 60;
      state.mockSecondsLeft = preset.minutes * 60;
      state.mockStatus = 'exam';

      activeTimerId = setInterval(() => {
        state.mockSecondsLeft -= 1;
        const clockEl = container.querySelector('#mock-timer-clock');
        if (clockEl) {
          clockEl.textContent = formatClock(state.mockSecondsLeft);
          if (state.mockSecondsLeft <= 60) clockEl.style.color = 'var(--color-danger)';
        }
        if (state.mockSecondsLeft <= 0) submitMockExam(true);
      }, 1000);

      render();
    }

    function submitMockExam(timedOut = false) {
      stopTimer();
      if (state.mockStatus !== 'exam') return;
      state.mockStatus = 'result';

      let correct = 0;
      const secStats = { moji: { c: 0, t: 0 }, bunpo: { c: 0, t: 0 }, dokkai: { c: 0, t: 0 } };
      state.mockQuestions.forEach((q, idx) => {
        if (secStats[q.section]) secStats[q.section].t += 1;
        if (state.mockAnswers[idx] === q.answerIndex) {
          correct += 1;
          if (secStats[q.section]) secStats[q.section].c += 1;
        } else {
          store.recordMistake({
            sectionLabel: q.sectionLabel || `JLPT ${state.mockLevel}`,
            promptHtml: q.promptHtml,
            options: q.options,
            answerIndex: q.answerIndex,
            explanation: q.explanation
          });
        }
      });

      const pct = state.mockQuestions.length ? Math.round((correct / state.mockQuestions.length) * 100) : 0;
      const failedSectional = Object.values(secStats).some((s) => s.t > 0 && (s.c / s.t) < 0.35);
      const passed = pct >= 60 && !failedSectional;
      const xpAward = Math.max(20, correct * 6 + (passed ? 50 : 0));

      store.awardXp(xpAward, `Mock JLPT ${state.mockLevel} (${pct}%)`);
      if (correct > 0) store.progressQuest('quiz_correct', Math.min(8, correct));
      store.recordQuizResult({
        mode: 'jlpt-mock',
        level: state.mockLevel,
        preset: state.mockPresetId,
        correct,
        total: state.mockQuestions.length,
        pct,
        passed
      });

      if (timedOut) showToast('Waktu ujian habis! Jawaban otomatis dikumpulkan.');
      render();
    }

    // --- TAB 3: SHODŌ RUSH (CANVAS 2D) ---
    function startShodoRush() {
      stopAllLoops();
      state.shodoStatus = 'playing';
      state.shodoResult = null;
      render();

      const canvas = container.querySelector('#shodo-canvas');
      if (!canvas) return;
      let pool = filterKanjiPool(state.shodoFilter);
      if (pool.length < 5) pool = allKanji.slice(0, 40);

      shodoEngine = createShodoRushEngine({
        canvas,
        pool,
        durationSec: state.shodoDuration,
        blindMode: state.shodoBlindMode,
        sfxEnabled: state.sfxEnabled,
        onHudUpdate: (hud) => {
          const elTimer = container.querySelector('#shodo-hud-timer');
          const elScore = container.querySelector('#shodo-hud-score');
          const elCombo = container.querySelector('#shodo-hud-combo');
          const elCount = container.querySelector('#shodo-hud-count');
          const elInfo = container.querySelector('#shodo-kanji-info');
          if (elTimer) {
            elTimer.textContent = `${hud.timeLeft}s`;
            elTimer.style.color = hud.timeLeft <= 10 ? 'var(--color-danger)' : 'var(--color-primary)';
          }
          if (elScore) elScore.textContent = String(hud.score);
          if (elCombo) elCombo.textContent = `${hud.combo}x`;
          if (elCount) elCount.textContent = `${hud.completedKanji} kanji`;
          if (elInfo && hud.kanji) {
            elInfo.innerHTML = `
              <div class="flex items-center justify-between gap-2">
                <strong style="font-size: 16px;">${escapeHtml(getKanjiMeaning(hud.kanji))}</strong>
                <span class="badge ${hud.blindMode ? 'badge-hanko' : 'badge-primary'}">
                  ${hud.blindMode ? `Blind · ${hud.totalStrokes} Goresan` : `Goresan ${Math.min(hud.strokeIdx + 1, hud.totalStrokes)}/${hud.totalStrokes}`}
                </span>
              </div>
              <div class="text-xs text-muted mt-1 jp">
                Bacaan: ${escapeHtml(getKanjiReading(hud.kanji) || '-')} · ${escapeHtml(hud.kanji.jlpt)}
                ${hud.blindMode ? ' · <strong>Tanpa Panduan (1.5× XP)</strong>' : ''}
              </div>
            `;
          }
        },
        onGameOver: (res) => {
          shodoEngine = null;
          state.shodoStatus = 'result';
          state.shodoResult = res;
          store.updateHighScore('shodoRush', res.score);
          const xp = Math.max(15, Math.round((res.score / 8) * (res.blindMode ? 1.5 : 1)));
          store.awardXp(xp, `Shodō Rush Rank ${res.rank}${res.blindMode ? ' (Blind 1.5×)' : ''}`);
          if (res.completedKanji > 0) store.progressQuest('quiz_correct', Math.min(8, res.completedKanji));
          render();
        }
      });
    }

    // --- TAB 4: KANJI DEFENSE (CANVAS 2D 60FPS) ---
    function startKanjiDefense() {
      stopAllLoops();
      if (state.defenseRandomFont) preloadAllRealFonts();
      state.defenseStatus = 'playing';
      state.defenseResult = null;
      render();

      const canvas = container.querySelector('#defense-canvas');
      if (!canvas) return;
      let pool = filterKanjiPool(state.defenseFilter);
      if (pool.length < 10) pool = allKanji.slice(0, 60);

      const wordPool = pool
        .map((k) => ({
          display: k.char,
          readings: extractKanjiReadings(k),
          meaning: getKanjiMeaning(k)
        }))
        .filter((w) => w.readings.length > 0 && w.readings[0].length <= 6);

      // Pause global single-key shortcuts while typing in Kanji Defense
      shortcuts.setPaused(true);

      defenseEngine = createKanjiDefenseEngine({
        canvas,
        wordPool: wordPool.length >= 8 ? wordPool : [{ display: '日', readings: ['にち', 'ひ', 'び'], meaning: 'Hari' }, { display: '人', readings: ['ひと', 'じん', 'にん'], meaning: 'Orang' }],
        difficulty: state.defenseDifficulty,
        randomFontChaos: state.defenseRandomFont,
        hintMode: state.defenseHintMode,
        sfxEnabled: state.sfxEnabled,
        onHudUpdate: (hud) => {
          const elWave = container.querySelector('#def-hud-wave');
          const elScore = container.querySelector('#def-hud-score');
          const elCombo = container.querySelector('#def-hud-combo');
          const elKills = container.querySelector('#def-hud-kills');
          const elMult = container.querySelector('#def-hud-mult');
          const btnPause = container.querySelector('#btn-def-pause');
          if (elWave) elWave.textContent = `WAVE ${hud.wave}`;
          if (elScore) elScore.textContent = String(hud.score);
          if (elCombo) elCombo.textContent = `${hud.combo}x`;
          if (elKills) elKills.textContent = String(hud.defeated);
          if (elMult) elMult.textContent = `${hud.liveMultiplier}× Skor`;
          if (btnPause) btnPause.textContent = hud.paused ? 'Lanjutkan (Esc)' : 'Jeda (Esc)';
        },
        onGameOver: (res) => {
          defenseEngine = null;
          stopDefenseKeyRedirect();
          state.defenseStatus = 'result';
          state.defenseResult = res;
          store.updateHighScore('kanjiDefense', res.score);
          const xp = Math.max(15, Math.round(res.score / 10));
          store.awardXp(xp, `Kanji Defense Wave ${res.wave}`);
          if (res.defeated > 0) store.progressQuest('quiz_correct', Math.min(8, res.defeated));
          render();
        }
      });

      const inputEl = container.querySelector('#def-romaji-input');
      if (inputEl) inputEl.focus();

      defenseKeyListener = (e) => {
        if (state.tab !== 'defense' || state.defenseStatus !== 'playing') return;
        if (e.ctrlKey || e.metaKey || e.altKey || e.key === 'Escape') return;
        const activeInput = container.querySelector('#def-romaji-input');
        if (activeInput && document.activeElement !== activeInput && e.key.length === 1) {
          activeInput.focus();
        }
      };
      window.addEventListener('keydown', defenseKeyListener);
    }

    // --- KEYBOARD SHORTCUTS ---
    ['1', '2', '3', '4'].forEach((num) => {
      shortcuts.on(num, () => {
        const idx = Number(num) - 1;
        if (state.tab === 'arcade' && state.arcadeStatus === 'playing') {
          if (state.arcadeAnswered === null) {
            answerArcade(idx);
            return true;
          }
        } else if (state.tab === 'mock' && state.mockStatus === 'exam') {
          const q = state.mockQuestions[state.mockIdx];
          if (q && idx < q.options.length) {
            state.mockAnswers[state.mockIdx] = idx;
            render();
            return true;
          }
        }
        return false;
      });
    });

    shortcuts.on('enter', () => {
      if (state.tab === 'arcade' && state.arcadeStatus === 'playing' && state.arcadeAnswered !== null) {
        nextArcadeQuestion();
        return true;
      }
      return false;
    });

    shortcuts.on('space', () => {
      if (state.tab === 'arcade' && state.arcadeStatus === 'playing' && state.arcadeAnswered !== null) {
        nextArcadeQuestion();
        return true;
      }
      return false;
    });

    shortcuts.on('escape', () => {
      if (state.tab === 'defense' && state.defenseStatus === 'playing' && defenseEngine) {
        defenseEngine.togglePause();
        return true;
      }
      return false;
    });

    shortcuts.on('arrowright', () => {
      if (state.tab === 'mock' && state.mockStatus === 'exam' && state.mockIdx + 1 < state.mockQuestions.length) {
        state.mockIdx += 1;
        render();
        return true;
      }
      return false;
    });

    shortcuts.on('arrowleft', () => {
      if (state.tab === 'mock' && state.mockStatus === 'exam' && state.mockIdx > 0) {
        state.mockIdx -= 1;
        render();
        return true;
      }
      return false;
    });

    // --- RENDERERS ---
    function renderRecentHistory() {
      const history = [...(store.getState().quizHistory || [])].reverse().slice(0, 4);
      if (history.length === 0) {
        return `<div class="card-inset text-xs text-muted">Belum ada sesi tercatat. Mulai latihan pertama Anda di sini.</div>`;
      }
      return `
        <div class="flex flex-col gap-2">
          ${history
            .map((h) => {
              const isMock = h.mode === 'jlpt-mock';
              return `
                <div class="card-inset flex items-center justify-between gap-2" style="padding: 9px 12px;">
                  <div>
                    <strong style="font-size: 12.5px;">${isMock ? `Mock JLPT ${escapeHtml(h.level)} (${h.total} soal)` : `Arcade · ${escapeHtml(h.filter)}`}</strong>
                    <div class="text-xs text-muted">${h.correct}/${h.total} benar ${h.maxCombo ? `· Max Combo ${h.maxCombo}x` : ''}</div>
                  </div>
                  <span class="badge ${isMock ? (h.passed ? 'badge-success' : 'badge-hanko') : 'badge-amber'}">
                    ${isMock ? (h.passed ? `${h.pct}% Lulus` : `${h.pct}%`) : `+${h.xp || 0} XP`}
                  </span>
                </div>
              `;
            })
            .join('')}
        </div>
      `;
    }

    function renderFilterOptions(selected) {
      return `
        <optgroup label="Sertifikasi JLPT">
          <option value="N5" ${selected === 'N5' ? 'selected' : ''}>JLPT N5</option>
          <option value="N4" ${selected === 'N4' ? 'selected' : ''}>JLPT N4</option>
          <option value="N3" ${selected === 'N3' ? 'selected' : ''}>JLPT N3</option>
          <option value="N2" ${selected === 'N2' ? 'selected' : ''}>JLPT N2</option>
          <option value="N1" ${selected === 'N1' ? 'selected' : ''}>JLPT N1</option>
        </optgroup>
        <optgroup label="Sekolah Jepang (SD–SMA)">
          <option value="SD-1" ${selected === 'SD-1' ? 'selected' : ''}>SD Kelas 1</option>
          <option value="SD-2" ${selected === 'SD-2' ? 'selected' : ''}>SD Kelas 2</option>
          <option value="SD-3" ${selected === 'SD-3' ? 'selected' : ''}>SD Kelas 3</option>
          <option value="SD-4" ${selected === 'SD-4' ? 'selected' : ''}>SD Kelas 4</option>
          <option value="SD-5" ${selected === 'SD-5' ? 'selected' : ''}>SD Kelas 5</option>
          <option value="SD-6" ${selected === 'SD-6' ? 'selected' : ''}>SD Kelas 6</option>
          <option value="SMP-SMA" ${selected === 'SMP-SMA' ? 'selected' : ''}>SMP & SMA</option>
        </optgroup>
        <optgroup label="Lainnya">
          <option value="BUSINESS" ${selected === 'BUSINESS' ? 'selected' : ''}>Kanji Bisnis & Hōrensō</option>
          <option value="ALL" ${selected === 'ALL' ? 'selected' : ''}>Semua 2.136 Jōyō Kanji</option>
        </optgroup>
      `;
    }

    function renderArcade() {
      if (state.arcadeStatus === 'setup') {
        return `
          <div class="split-pane">
            <div class="card">
              <h2 class="card-title mb-4">${icon('zap', 17)} Konfigurasi Latihan Arcade</h2>
              <div class="flex flex-col gap-4">
                <div>
                  <label class="text-xs font-bold text-muted" for="arcade-type">JENIS SOAL</label>
                  <select id="arcade-type" class="select mt-1">
                    <option value="mixed" ${state.arcadeType === 'mixed' ? 'selected' : ''}>Campuran (Bacaan + Arti + Tata Bahasa + Register)</option>
                    <option value="reading" ${state.arcadeType === 'reading' ? 'selected' : ''}>Bacaan Kanji (On'yomi / Kun'yomi)</option>
                    <option value="meaning" ${state.arcadeType === 'meaning' ? 'selected' : ''}>Arti Kanji (Bahasa Indonesia / Inggris)</option>
                    <option value="grammar" ${state.arcadeType === 'grammar' ? 'selected' : ''}>Tata Bahasa Kontekstual (Cloze)</option>
                    <option value="register" ${state.arcadeType === 'register' ? 'selected' : ''}>Register Spotter (Keigo Bisnis vs Kasual)</option>
                  </select>
                </div>

                <div class="grid-2" style="gap: 12px;">
                  <div>
                    <label class="text-xs font-bold text-muted" for="arcade-filter">TARGET LEVEL / JALUR</label>
                    <select id="arcade-filter" class="select mt-1">${renderFilterOptions(state.arcadeFilter)}</select>
                  </div>

                  <div>
                    <label class="text-xs font-bold text-muted" for="arcade-count">JUMLAH SOAL</label>
                    <select id="arcade-count" class="select mt-1">
                      <option value="8" ${state.arcadeCount === 8 ? 'selected' : ''}>8 Soal (Cepat)</option>
                      <option value="10" ${state.arcadeCount === 10 ? 'selected' : ''}>10 Soal (Standar)</option>
                      <option value="15" ${state.arcadeCount === 15 ? 'selected' : ''}>15 Soal (Tantangan)</option>
                    </select>
                  </div>
                </div>

                <label class="flex items-center gap-2 text-sm" style="cursor: pointer;">
                  <input id="arcade-random-font" type="checkbox" ${state.arcadeRandomFont ? 'checked' : ''} />
                  <span><strong>Mode Font Acak (Tantangan Dunia Nyata)</strong> — acak 6 font Jepang tiap soal</span>
                </label>

                <button id="btn-start-arcade" class="btn btn-primary btn-lg mt-1">Mulai Latihan Arcade →</button>
              </div>
            </div>

            <div class="flex flex-col gap-4">
              <div class="card card-compact">
                <h2 class="card-title mb-3">Aturan Skor, Nyawa & Pintasan</h2>
                <div class="flex flex-col gap-2 text-sm">
                  <div class="card-inset flex items-start gap-3">
                    <span style="color: var(--color-danger); margin-top: 2px;">${icon('heart', 17)}</span>
                    <div><strong>3 Nyawa:</strong> Jawaban salah mengurangi 1 hati.</div>
                  </div>
                  <div class="card-inset flex items-start gap-3">
                    <span style="color: var(--color-amber); margin-top: 2px;">${icon('flame', 17)}</span>
                    <div><strong>Pengali Kombo:</strong> 3x = <strong>x2</strong>, 5x = <strong>x3</strong>, 8x+ = <strong>x5 XP</strong>.</div>
                  </div>
                  <div class="card-inset flex items-center justify-between gap-2 text-xs text-muted">
                    <span>Pintasan Keyboard</span>
                    <span><kbd class="kbd">1–4</kbd> Jawab · <kbd class="kbd">Enter</kbd> / <kbd class="kbd">Space</kbd> Lanjut</span>
                  </div>
                </div>
              </div>
              <div class="card card-compact">
                <h2 class="card-title mb-3">Riwayat Sesi Terakhir</h2>
                ${renderRecentHistory()}
              </div>
            </div>
          </div>
        `;
      }

      if (state.arcadeStatus === 'finished') {
        const total = state.arcadeQuestions.length;
        const acc = total ? Math.round((state.arcadeCorrect / total) * 100) : 0;
        const defeated = state.arcadeHearts <= 0;
        return `
          <div class="card" style="max-width: 760px; margin: 0 auto;">
            <div style="text-align: center; padding: 10px 0 18px;">
              <div class="flex justify-center mb-3">${defeated ? hankoSeal('再戦', 'lg') : hankoSeal('皆伝', 'lg')}</div>
              <h2 class="page-title">${defeated ? 'Nyawa Habis — Tetap Semangat!' : 'Sesi Arcade Selesai!'}</h2>
              <p class="page-subtitle">Akurasi ${acc}% · Kombo Tertinggi x${getComboMultiplier(state.arcadeMaxCombo)}</p>
            </div>
            <div class="grid-4 mb-5">
              <div class="card-inset" style="text-align: center;"><div class="text-xs text-muted">Benar</div><div style="font-size: 22px; font-weight: 800; color: var(--color-success);">${state.arcadeCorrect}/${total}</div></div>
              <div class="card-inset" style="text-align: center;"><div class="text-xs text-muted">Akurasi</div><div style="font-size: 22px; font-weight: 800;">${acc}%</div></div>
              <div class="card-inset" style="text-align: center;"><div class="text-xs text-muted">Max Combo</div><div style="font-size: 22px; font-weight: 800; color: var(--color-amber);">${state.arcadeMaxCombo}x</div></div>
              <div class="card-inset" style="text-align: center;"><div class="text-xs text-muted">XP</div><div style="font-size: 22px; font-weight: 800; color: var(--color-primary);">+${state.arcadeXp}</div></div>
            </div>
            ${
              state.arcadeMistakes.length > 0
                ? `<div class="mb-5">
                     <h3 class="card-title mb-3">Evaluasi Kesalahan (${state.arcadeMistakes.length})</h3>
                     <div class="flex flex-col gap-2">
                       ${state.arcadeMistakes
                         .map(
                           (m) => `
                           <div class="card-inset">
                             <div class="flex items-center gap-2 mb-1">
                               <span class="badge badge-danger">Anda: ${escapeHtml(m.chosen)}</span>
                               <span class="badge badge-success">Benar: ${escapeHtml(m.correct)}</span>
                             </div>
                             <div class="text-sm text-muted">${escapeHtml(m.question.explanation)}</div>
                           </div>
                         `
                         )
                         .join('')}
                     </div>
                   </div>`
                : `<div class="callout success mb-5">Sempurna! Tidak ada satu pun kesalahan pada sesi ini.</div>`
            }
            <div class="flex items-center justify-center gap-3">
              <button id="btn-arcade-replay" class="btn btn-primary">Main Lagi</button>
              <button id="btn-arcade-setup" class="btn">Ubah Pengaturan</button>
            </div>
          </div>
        `;
      }

      const q = state.arcadeQuestions[state.arcadeIdx];
      const mult = getComboMultiplier(state.arcadeCombo);
      const pct = Math.round(((state.arcadeIdx + (state.arcadeAnswered !== null ? 1 : 0)) / state.arcadeQuestions.length) * 100);

      return `
        <div style="max-width: 780px; margin: 0 auto;">
          <div class="card card-compact mb-4 flex items-center justify-between flex-wrap gap-3">
            <div class="flex items-center gap-2">
              <span class="badge badge-primary">Soal ${state.arcadeIdx + 1}/${state.arcadeQuestions.length}</span>
              <span class="badge">${escapeHtml(q.sectionLabel)}</span>
            </div>
            <div class="flex items-center gap-4">
              <div class="flex items-center gap-1 ${state.arcadeLastWrong ? 'animate-shake' : ''}" aria-label="Sisa HP ${state.arcadeHearts} dari 3">
                ${[1, 2, 3].map((h) => `<span style="color: ${h <= state.arcadeHearts ? 'var(--color-danger)' : 'var(--color-border-strong)'}; display: inline-flex;">${icon('heart', 18)}</span>`).join('')}
              </div>
              <span class="badge badge-amber ${state.arcadeCombo >= 2 ? 'animate-combo' : ''}">Combo ${state.arcadeCombo} · <strong>x${mult}</strong></span>
              <span class="badge badge-success">+${state.arcadeXp} XP</span>
              <button id="btn-arcade-quit" class="btn btn-sm btn-ghost">Keluar</button>
            </div>
          </div>
          <div class="progress-track mb-5"><div class="progress-fill" style="width: ${pct}%;"></div></div>
          <div id="arcade-stage-card" class="card ${getComboAuraClass(state.arcadeCombo)}">
            <div style="text-align: center; padding: 14px 10px 24px;">${q.promptHtml}</div>
            <div class="choice-grid">
              ${q.options
                .map((opt, idx) => {
                  let cls = 'choice-btn';
                  if (state.arcadeAnswered !== null) {
                    if (idx === q.answerIndex) cls += ' correct';
                    else if (idx === state.arcadeAnswered) cls += ' wrong';
                  }
                  return `
                    <button class="${cls}" data-arcade-opt="${idx}" ${state.arcadeAnswered !== null ? 'disabled' : ''}>
                      <kbd class="kbd">${idx + 1}</kbd>
                      <span class="jp" style="font-size: 16px; font-weight: 600;">${escapeHtml(opt)}</span>
                    </button>
                  `;
                })
                .join('')}
            </div>
            ${
              state.arcadeAnswered !== null
                ? `<div class="mt-4">
                     <div class="callout ${state.arcadeAnswered === q.answerIndex ? 'success' : 'danger'}">
                       <strong>${state.arcadeAnswered === q.answerIndex ? 'Tepat Sekali!' : 'Kurang Tepat.'}</strong>
                       ${escapeHtml(q.explanation)}
                     </div>
                     <div class="flex justify-end mt-4">
                       <button id="btn-arcade-next" class="btn btn-primary">
                         ${state.arcadeHearts <= 0 || state.arcadeIdx + 1 >= state.arcadeQuestions.length ? 'Lihat Hasil Akhir' : 'Soal Berikutnya'}
                         <kbd class="kbd" style="margin-left: 4px;">Enter</kbd>
                       </button>
                     </div>
                   </div>`
                : ''
            }
          </div>
        </div>
      `;
    }

    function renderMockExam() {
      const activePreset = EXAM_PRESETS.find((p) => p.id === state.mockPresetId) || EXAM_PRESETS[0];

      if (state.mockStatus === 'setup') {
        const levels = [
          { id: 'N5', title: 'Dasar Pemula', desc: '~100 Kanji & Bacaan Dasar' },
          { id: 'N4', title: 'Dasar Lanjutan', desc: '~300 Kanji & Keigo Awal' },
          { id: 'N3', title: 'Menengah', desc: '~650 Kanji & Konteks Kerja' },
          { id: 'N2', title: 'Menengah Atas', desc: '~1.000 Kanji & Bisnis Formal' },
          { id: 'N1', title: 'Mahir', desc: '2.000+ Kanji & Analisis Resmi' }
        ];
        return `
          <div class="split-pane">
            <div class="card">
              <h2 class="card-title mb-3">${icon('clock', 17)} Pilih Level & Durasi Simulasi JLPT</h2>

              <div class="text-xs font-bold text-muted mb-2">1. PILIH LEVEL SERTIFIKASI</div>
              <div class="flex flex-col gap-2 mb-4">
                ${levels
                  .map(
                    (lv) => `
                    <button class="choice-btn ${state.mockLevel === lv.id ? 'selected' : ''}" data-mock-level="${lv.id}" style="padding: 10px 13px;">
                      <span class="badge badge-jlpt-${lv.id}" style="min-width: 42px; justify-content: center;">${lv.id}</span>
                      <div style="flex: 1;"><strong>${escapeHtml(lv.title)}</strong> <span class="text-xs text-muted" style="margin-left: 6px;">${escapeHtml(lv.desc)}</span></div>
                    </button>
                  `
                  )
                  .join('')}
              </div>

              <div class="text-xs font-bold text-muted mb-2">2. PILIH PANJANG UJIAN (PRESET)</div>
              <div class="grid-3 mb-4" style="gap: 10px;">
                ${EXAM_PRESETS.map(
                  (p) => `
                  <button class="choice-btn flex-col ${state.mockPresetId === p.id ? 'selected' : ''}" data-mock-preset="${p.id}" style="align-items: flex-start; gap: 4px; padding: 11px 12px;">
                    <strong style="font-size: 13px;">${escapeHtml(p.label)}</strong>
                    <span class="text-xs text-muted">${p.total} soal · ${p.minutes} mnt</span>
                  </button>
                `
                ).join('')}
              </div>

              <button id="btn-start-mock" class="btn btn-primary btn-lg w-full">
                Mulai ${escapeHtml(activePreset.label)} JLPT ${state.mockLevel} (${activePreset.total} Soal · ${activePreset.minutes} Menit) →
              </button>
            </div>

            <div class="flex flex-col gap-4">
              <div class="exam-paper">
                <div class="flex items-center justify-between mb-3">
                  <div>
                    <div class="text-xs font-bold text-muted" style="letter-spacing: 0.06em;">STRUKTUR RESMI JLPT (TANPA LISTENING)</div>
                    <h2 class="card-title mt-1 jp-serif" style="font-size: 17px;">日本語能力試験 · ${state.mockLevel} (${activePreset.total} Soal)</h2>
                  </div>
                  ${hankoSeal('試験', 'sm')}
                </div>
                <div class="card-inset text-sm mb-3">
                  <strong>Syarat Lulus: Total ≥ 60% & Setiap Seksi ≥ 35% (足切り)</strong>
                  <ul style="margin: 8px 0 0; padding-left: 18px; color: var(--color-text-secondary);">
                    <li><strong>Seksi 1 · Moji-Goi (${activePreset.split.moji} soal):</strong> Bacaan Kanji, Ortografi & Kosakata</li>
                    <li><strong>Seksi 2 · Bunpō (${activePreset.split.bunpo} soal):</strong> Tata Bahasa & Susun Kalimat ★</li>
                    <li><strong>Seksi 3 · Dokkai (${activePreset.split.dokkai} soal):</strong> Pemahaman Bacaan Kontekstual</li>
                  </ul>
                </div>
              </div>
              <div class="card card-compact">
                <h2 class="card-title mb-3">Riwayat Ujian Terakhir</h2>
                ${renderRecentHistory()}
              </div>
            </div>
          </div>
        `;
      }

      if (state.mockStatus === 'result') {
        const total = state.mockQuestions.length;
        let correct = 0;
        const sections = {
          moji: { label: 'Seksi 1 · Moji-Goi', correct: 0, total: 0 },
          bunpo: { label: 'Seksi 2 · Bunpō (★)', correct: 0, total: 0 },
          dokkai: { label: 'Seksi 3 · Dokkai', correct: 0, total: 0 }
        };

        state.mockQuestions.forEach((q, idx) => {
          if (sections[q.section]) sections[q.section].total += 1;
          if (state.mockAnswers[idx] === q.answerIndex) {
            correct += 1;
            if (sections[q.section]) sections[q.section].correct += 1;
          }
        });

        const pct = total ? Math.round((correct / total) * 100) : 0;
        const failedSections = Object.values(sections).filter((s) => s.total > 0 && (s.correct / s.total) < 0.35);
        const passed = pct >= 60 && failedSections.length === 0;
        const elapsed = state.mockTotalSeconds - Math.max(0, state.mockSecondsLeft);

        return `
          <div class="flex flex-col gap-5">
            <div class="exam-paper" style="border-top-color: ${passed ? 'var(--color-success)' : 'var(--color-hanko)'};">
              <div class="flex items-center justify-between flex-wrap gap-4" style="border-bottom: 1px solid var(--color-border); padding-bottom: 16px;">
                <div>
                  <span class="badge ${passed ? 'badge-success' : 'badge-hanko'}" style="font-size: 12px; padding: 4px 12px;">
                    ${passed ? 'LULUS SERTIFIKASI (合格)' : 'BELUM LULUS (再挑戦)'}
                  </span>
                  <h2 class="page-title mt-2" style="font-size: 25px;">Skor Mock JLPT ${state.mockLevel}: ${pct}% (${correct}/${total})</h2>
                  <p class="page-subtitle">Waktu pengerjaan: ${formatClock(elapsed)} · Ambang total ≥ 60% & per seksi ≥ 35%</p>
                </div>
                ${hankoSeal(passed ? '合格' : '再挑戦', 'lg')}
              </div>

              ${
                pct >= 60 && failedSections.length > 0
                  ? `<div class="callout danger mt-4">
                       <strong>Peringatan Ambang Seksi JLPT (足切り):</strong> Meskipun skor total Anda ${pct}%, Anda belum memenuhi batas minimum 35% pada:
                       <strong>${failedSections.map((f) => f.label).join(', ')}</strong>. Pada ujian JLPT asli, gagal di satu seksi menggugurkan kelulusan.
                     </div>`
                  : ''
              }

              <div class="grid-3 mt-4">
                ${Object.values(sections)
                  .map((s) => {
                    const spct = s.total ? Math.round((s.correct / s.total) * 100) : 0;
                    const secFail = s.total > 0 && spct < 35;
                    return `
                      <div class="card-inset" style="${secFail ? 'border-color: rgba(220,38,38,0.4);' : ''}">
                        <div class="flex justify-between text-xs font-bold mb-2">
                          <span>${s.label}</span>
                          <span style="color: ${secFail ? 'var(--color-danger)' : 'inherit'};">${s.correct}/${s.total} (${spct}%)</span>
                        </div>
                        <div class="progress-track">
                          <div class="progress-fill ${spct >= 65 ? 'success' : 'amber'}" style="width: ${spct}%;"></div>
                        </div>
                      </div>
                    `;
                  })
                  .join('')}
              </div>

              <div class="flex justify-end gap-3 mt-5">
                <button id="btn-mock-back" class="btn">Pilih Level / Durasi Lain</button>
                <button id="btn-mock-retry" class="btn btn-primary">Ulangi Mock ${state.mockLevel}</button>
              </div>
            </div>

            <div class="card">
              <h3 class="card-title mb-3">Lembar Pembahasan (${total} Soal)</h3>
              <div class="flex flex-col gap-2" style="max-height: 440px; overflow-y: auto;">
                ${state.mockQuestions
                  .map((q, idx) => {
                    const userOpt = state.mockAnswers[idx];
                    const ok = userOpt === q.answerIndex;
                    return `
                      <div class="card-inset" style="border-color: ${ok ? 'var(--color-border)' : 'rgba(220,38,38,0.3)'};">
                        <div class="flex items-center justify-between gap-2 mb-1">
                          <span class="font-bold text-sm">No. ${idx + 1} · ${q.sectionLabel}</span>
                          <span class="badge ${ok ? 'badge-success' : 'badge-danger'}">${ok ? 'Benar ✓' : `Salah (Anda: ${userOpt !== undefined ? q.options[userOpt] : 'Kosong'})`}</span>
                        </div>
                        <div class="text-xs text-muted">Jawaban Benar: <strong>${escapeHtml(q.options[q.answerIndex])}</strong> — ${escapeHtml(q.explanation)}</div>
                      </div>
                    `;
                  })
                  .join('')}
              </div>
            </div>
          </div>
        `;
      }

      const q = state.mockQuestions[state.mockIdx];
      const answeredCount = Object.keys(state.mockAnswers).length;
      const chosenOpt = state.mockAnswers[state.mockIdx];
      const firstMojiIdx = state.mockQuestions.findIndex((x) => x.section === 'moji');
      const firstBunpoIdx = state.mockQuestions.findIndex((x) => x.section === 'bunpo');
      const firstDokkaiIdx = state.mockQuestions.findIndex((x) => x.section === 'dokkai');

      return `
        <div class="split-pane">
          <div class="exam-paper">
            <div class="flex items-center justify-between flex-wrap gap-2 mb-4">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="badge badge-jlpt-${state.mockLevel}">JLPT ${state.mockLevel}</span>
                <span class="badge badge-primary">Soal ${state.mockIdx + 1} / ${state.mockQuestions.length}</span>
                <span class="badge">${escapeHtml(q.sectionLabel)}</span>
              </div>
              <div class="flex items-center gap-1">
                ${firstMojiIdx >= 0 ? `<button class="btn btn-sm ${q.section === 'moji' ? 'btn-soft' : 'btn-ghost'}" data-mock-jump="${firstMojiIdx}">Seksi 1: Moji-Goi</button>` : ''}
                ${firstBunpoIdx >= 0 ? `<button class="btn btn-sm ${q.section === 'bunpo' ? 'btn-soft' : 'btn-ghost'}" data-mock-jump="${firstBunpoIdx}">Seksi 2: Bunpō</button>` : ''}
                ${firstDokkaiIdx >= 0 ? `<button class="btn btn-sm ${q.section === 'dokkai' ? 'btn-soft' : 'btn-ghost'}" data-mock-jump="${firstDokkaiIdx}">Seksi 3: Dokkai</button>` : ''}
              </div>
            </div>

            <div style="text-align: center; padding: 12px 6px 22px;">${q.promptHtml}</div>

            <div class="choice-grid">
              ${q.options
                .map(
                  (opt, idx) => `
                  <button class="choice-btn ${chosenOpt === idx ? 'selected' : ''}" data-mock-opt="${idx}">
                    <kbd class="kbd">${idx + 1}</kbd>
                    <span class="jp" style="font-size: 15.5px; font-weight: 600;">${escapeHtml(opt)}</span>
                  </button>
                `
                )
                .join('')}
            </div>

            <div class="flex items-center justify-between mt-5" style="border-top: 1px solid var(--color-border); padding-top: 14px;">
              <button id="btn-mock-prev" class="btn" ${state.mockIdx <= 0 ? 'disabled' : ''}>← Sebelumnya</button>
              <button id="btn-mock-next" class="btn btn-primary" ${state.mockIdx + 1 >= state.mockQuestions.length ? 'disabled' : ''}>Berikutnya →</button>
            </div>
          </div>

          <aside class="card sticky-panel">
            <div class="flex items-center justify-between mb-2">
              <strong style="font-size: 13.5px;">Sisa Waktu Ujian</strong>
              <span id="mock-timer-clock" style="font-family: var(--font-mono); font-size: 20px; font-weight: 800; color: ${state.mockSecondsLeft <= 60 ? 'var(--color-danger)' : 'var(--color-primary)'};">
                ${formatClock(state.mockSecondsLeft)}
              </span>
            </div>
            <div class="text-xs text-muted mb-3">Terjawab: <strong>${answeredCount}</strong> / ${state.mockQuestions.length} soal</div>

            <div style="display: grid; grid-template-columns: repeat(6, 1fr); gap: 6px; max-height: 290px; overflow-y: auto; margin-bottom: 16px; padding: 2px;">
              ${state.mockQuestions
                .map((_, idx) => {
                  const isAnswered = state.mockAnswers[idx] !== undefined;
                  const isCurr = idx === state.mockIdx;
                  return `
                    <button
                      class="btn btn-sm ${isAnswered ? 'btn-primary' : ''}"
                      data-mock-jump="${idx}"
                      style="justify-content: center; padding: 5px 2px; ${isCurr ? 'outline: 2.5px solid var(--color-amber); outline-offset: 1px;' : ''}"
                    >
                      ${idx + 1}
                    </button>
                  `;
                })
                .join('')}
            </div>

            <button id="btn-submit-mock" class="btn btn-success w-full btn-lg">Kumpulkan Ujian (${answeredCount}/${state.mockQuestions.length})</button>
            <button id="btn-cancel-mock" class="btn btn-ghost w-full btn-sm mt-2">Batalkan Ujian</button>
          </aside>
        </div>
      `;
    }

    function renderShodoRush() {
      const high = store.getState().highScores?.shodoRush || 0;

      if (state.shodoStatus === 'setup') {
        return `
          <div class="split-pane">
            <div class="card">
              <div class="flex items-center justify-between mb-3">
                <h2 class="card-title">${icon('pen', 17)} Shodō Rush — Duel Kaligrafi Washi</h2>
                <span class="badge badge-amber">Skor Terbaik: ${high}</span>
              </div>
              <p class="text-sm text-muted mb-4">
                Tulis Kanji langsung di atas gulungan kertas <em>Washi</em> sesuai urutan & arah goresan standar Jepang. Akurasi ≥ 85% memberi bonus <strong>+3 detik</strong> dan stempel Hanko <strong>極</strong>!
              </p>

              <div class="grid-2 mb-3" style="gap: 12px;">
                <div>
                  <label class="text-xs font-bold text-muted" for="shodo-filter">PILIH PAKET KANJI</label>
                  <select id="shodo-filter" class="select mt-1">${renderFilterOptions(state.shodoFilter)}</select>
                </div>
                <div>
                  <label class="text-xs font-bold text-muted" for="shodo-duration">DURASI SPRINT</label>
                  <select id="shodo-duration" class="select mt-1">
                    <option value="45" ${state.shodoDuration === 45 ? 'selected' : ''}>45 Detik (Kilat)</option>
                    <option value="60" ${state.shodoDuration === 60 ? 'selected' : ''}>60 Detik (Standar)</option>
                    <option value="90" ${state.shodoDuration === 90 ? 'selected' : ''}>90 Detik (Maraton)</option>
                  </select>
                </div>
              </div>

              <div class="mb-4">
                <div class="text-xs font-bold text-muted mb-2">MODE BANTUAN</div>
                <div class="grid-2" style="gap: 10px;">
                  <button class="choice-btn ${!state.shodoBlindMode ? 'selected' : ''}" data-shodo-mode="normal" style="padding: 10px 12px;">
                    <div>
                      <strong style="font-size: 13px;">Normal (Dengan Panduan)</strong>
                      <div class="text-xs text-muted">Menampilkan bayangan goresan & titik awal</div>
                    </div>
                  </button>
                  <button class="choice-btn ${state.shodoBlindMode ? 'selected' : ''}" data-shodo-mode="blind" style="padding: 10px 12px;">
                    <div>
                      <strong style="font-size: 13px;">Tanpa Hint (Blind · 1.5× XP)</strong>
                      <div class="text-xs text-muted">Tanpa bayangan! Stempel 無双</div>
                    </div>
                  </button>
                </div>
              </div>

              <button id="btn-start-shodo" class="btn btn-primary btn-lg w-full">Buka Gulungan & Mulai Shodō Rush →</button>
            </div>

            <div class="card card-compact">
              <div class="flex items-center justify-between mb-3">
                <h2 class="card-title">Fitur Visual Canvas 2D</h2>
                ${hankoSeal('極', 'sm')}
              </div>
              <div class="flex flex-col gap-2 text-sm">
                <div class="card-inset"><strong>Kuas Tinta Sumi Adaptif:</strong> Ketebalan tinta merespons kecepatan goresan jari/mouse + percikan tinta halus.</div>
                <div class="card-inset"><strong>Stempel Hanko (極 / 良 / 可):</strong> Stempel merah menyala otomatis saat Kanji selesai dengan partikel tinta.</div>
                <div class="card-inset"><strong>Aura Kombo & Efek Suara:</strong> Kombo 3x+ memunculkan aura tepi gulungan & efek suara kuas Web Audio (bisa di-mute).</div>
              </div>
            </div>
          </div>
        `;
      }

      if (state.shodoStatus === 'result' && state.shodoResult) {
        const r = state.shodoResult;
        const hankoText = r.blindMode ? (r.rank === 'S' ? '無双' : '極') : (r.rank === 'S' ? '極' : r.rank === 'A' ? '良' : '可');
        return `
          <div class="card" style="max-width: 720px; margin: 0 auto; text-align: center;">
            <div class="flex justify-center mb-3">${hankoSeal(hankoText, 'lg')}</div>
            <h2 class="page-title">Shodō Rush Selesai — Rank ${r.rank}!</h2>
            <p class="page-subtitle mb-5">Skor Terbaik Anda: <strong>${store.getState().highScores?.shodoRush || r.score}</strong></p>

            <div class="grid-4 mb-5">
              <div class="card-inset"><div class="text-xs text-muted">Skor Akhir</div><div style="font-size: 22px; font-weight: 800; color: var(--color-primary);">${r.score}</div></div>
              <div class="card-inset"><div class="text-xs text-muted">Kanji Selesai</div><div style="font-size: 22px; font-weight: 800;">${r.completedKanji}</div></div>
              <div class="card-inset"><div class="text-xs text-muted">Akurasi</div><div style="font-size: 22px; font-weight: 800; color: var(--color-success);">${r.avgAcc}%</div></div>
              <div class="card-inset"><div class="text-xs text-muted">Max Combo</div><div style="font-size: 22px; font-weight: 800; color: var(--color-amber);">${r.maxCombo}x</div></div>
            </div>

            <div class="flex justify-center gap-3">
              <button id="btn-start-shodo" class="btn btn-primary">Main Lagi</button>
              <button id="btn-shodo-setup" class="btn">Ubah Paket Kanji</button>
            </div>
          </div>
        `;
      }

      return `
        <div class="split-pane" style="align-items: start;">
          <div class="card" style="display: flex; flex-direction: column; align-items: center;">
            <div class="w-full flex items-center justify-between flex-wrap gap-2 mb-3">
              <div class="flex items-center gap-2">
                <span class="badge badge-primary" style="font-size: 13px;">Waktu: <strong id="shodo-hud-timer">${state.shodoDuration}s</strong></span>
                <span class="badge badge-amber">Skor: <strong id="shodo-hud-score">0</strong></span>
                <span class="badge badge-success">Combo: <strong id="shodo-hud-combo">0x</strong></span>
                <span class="badge" id="shodo-hud-count">0 kanji</span>
              </div>
              <div class="flex items-center gap-2">
                <button id="btn-toggle-sfx" class="btn btn-sm btn-ghost">${state.sfxEnabled ? 'SFX: ON' : 'SFX: OFF'}</button>
                <button id="btn-shodo-skip" class="btn btn-sm">Lewati</button>
                <button id="btn-shodo-quit" class="btn btn-sm btn-ghost">Keluar</button>
              </div>
            </div>

            <canvas
              id="shodo-canvas"
              style="width: 100%; max-width: 440px; height: 460px; border-radius: 12px; touch-action: none; cursor: crosshair; box-shadow: var(--shadow-md);"
            ></canvas>
          </div>

          <aside class="card sticky-panel">
            <div class="text-xs font-bold text-muted mb-2">TARGET KANJI AKTIF</div>
            <div id="shodo-kanji-info" class="card-inset mb-4">Memuat urutan goresan…</div>
            <div class="callout info text-xs">
              <strong>Tips Touchscreen & Mouse:</strong> Ikuti titik merah berdenyut sebagai titik awal goresan. Goresan mulus dengan akurasi ≥ 85% menambah <strong>+3 detik</strong>!
            </div>
          </aside>
        </div>
      `;
    }

    function renderKanjiDefense() {
      const high = store.getState().highScores?.kanjiDefense || 0;

      if (state.defenseStatus === 'setup') {
        return `
          <div class="split-pane">
            <div class="card">
              <div class="flex items-center justify-between mb-3">
                <h2 class="card-title">${icon('shield', 17)} Kanji Defense — Pertahanan Dojo Malam</h2>
                <span class="badge badge-amber">Skor Terbaik: ${high}</span>
              </div>
              <p class="text-sm text-muted mb-4">
                Lentera kertas (<em>Chōchin</em>) & Gulungan Bos (<em>Makimono</em>) turun menuju gerbang Torii! Ketik bacaan Romaji dengan keyboard laptop Anda (otomatis berubah jadi Hiragana) untuk melancarkan tebasan katana sebelum mengenai gerbang.
              </p>

              <div class="grid-2 mb-3" style="gap: 12px;">
                <div>
                  <label class="text-xs font-bold text-muted" for="defense-filter">LEVEL KANJI / JALUR</label>
                  <select id="defense-filter" class="select mt-1">${renderFilterOptions(state.defenseFilter)}</select>
                </div>
                <div>
                  <label class="text-xs font-bold text-muted" for="defense-difficulty">TINGKAT KESULITAN & SKOR</label>
                  <select id="defense-difficulty" class="select mt-1">
                    ${Object.values(DEFENSE_DIFFICULTIES)
                      .map(
                        (d) => `<option value="${d.id}" ${state.defenseDifficulty === d.id ? 'selected' : ''}>${escapeHtml(d.label)} · ${d.scoreMult}× Poin</option>`
                      )
                      .join('')}
                  </select>
                </div>
              </div>
              <div class="callout info text-xs mb-3">
                <strong>Skala Progresif:</strong> Semakin lama bertahan & semakin tinggi Wave, kecepatan lentera dan <strong>Multiplier Poin</strong> terus meningkat! Bos di level Pemula menggunakan kata pendek 2-kanji (日本, 先生, 会社).
              </div>

              <label class="flex items-center gap-2 text-sm mb-2" style="cursor: pointer;">
                <input id="defense-hint-mode" type="checkbox" ${state.defenseHintMode ? 'checked' : ''} />
                <span><strong>Hint Mode Pemula</strong> — tampilkan bacaan saat lentera turun melewati 50%</span>
              </label>

              <label class="flex items-center gap-2 text-sm mb-4" style="cursor: pointer;">
                <input id="defense-random-font" type="checkbox" ${state.defenseRandomFont ? 'checked' : ''} />
                <span><strong>Random Font Chaos</strong> — tiap lentera menggunakan font Jepang dunia nyata acak</span>
              </label>

              <button id="btn-start-defense" class="btn btn-primary btn-lg w-full">Masuk Halaman Dojo & Mulai Defense →</button>
            </div>

            <div class="card card-compact">
              <h2 class="card-title mb-3">Kontrol & Mekanik Arcade 60fps</h2>
              <div class="flex flex-col gap-2 text-sm">
                <div class="card-inset"><strong>Auto Lock-On Reticle:</strong> Begitu mengetik huruf awal bacaan, bidikan Teal otomatis mengunci lentera terdekat yang cocok.</div>
                <div class="card-inset"><strong>Boss Scroll (巻物):</strong> Muncul tiap beberapa lentera dengan kosakata bisnis/4-kanji (報連相, お疲れ様, dll) bernilai 3× poin!</div>
                <div class="card-inset"><strong>Jeda Cepat:</strong> Tekan <kbd class="kbd">Esc</kbd> kapan saja untuk menjeda permainan.</div>
              </div>
            </div>
          </div>
        `;
      }

      if (state.defenseStatus === 'result' && state.defenseResult) {
        const r = state.defenseResult;
        return `
          <div class="card" style="max-width: 720px; margin: 0 auto; text-align: center;">
            <div class="flex justify-center mb-3">${hankoSeal(r.wave >= 3 ? '武神' : '健闘', 'lg')}</div>
            <h2 class="page-title">Pertahanan Selesai — Wave ${r.wave}!</h2>
            <p class="page-subtitle mb-5">Skor Terbaik Anda: <strong>${store.getState().highScores?.kanjiDefense || r.score}</strong></p>

            <div class="grid-4 mb-5">
              <div class="card-inset"><div class="text-xs text-muted">Skor Akhir</div><div style="font-size: 22px; font-weight: 800; color: var(--color-primary);">${r.score}</div></div>
              <div class="card-inset"><div class="text-xs text-muted">Wave</div><div style="font-size: 22px; font-weight: 800;">${r.wave}</div></div>
              <div class="card-inset"><div class="text-xs text-muted">Lentera Hancur</div><div style="font-size: 22px; font-weight: 800; color: var(--color-success);">${r.defeated}</div></div>
              <div class="card-inset"><div class="text-xs text-muted">Max Combo</div><div style="font-size: 22px; font-weight: 800; color: var(--color-amber);">${r.maxCombo}x</div></div>
            </div>

            <div class="flex justify-center gap-3">
              <button id="btn-start-defense" class="btn btn-primary">Main Lagi</button>
              <button id="btn-def-setup" class="btn">Ubah Level</button>
            </div>
          </div>
        `;
      }

      return `
        <div class="card" style="max-width: 920px; margin: 0 auto;">
          <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="badge badge-primary" id="def-hud-wave">WAVE 1</span>
              <span class="badge badge-amber">Skor: <strong id="def-hud-score">0</strong></span>
              <span class="badge badge-success">Combo: <strong id="def-hud-combo">0x</strong></span>
              <span class="badge">Hancur: <strong id="def-hud-kills">0</strong></span>
              <span class="badge badge-info" id="def-hud-mult">${DEFENSE_DIFFICULTIES[state.defenseDifficulty]?.scoreMult || 1}× Skor</span>
            </div>
            <div class="flex items-center gap-2">
              <button id="btn-toggle-sfx" class="btn btn-sm btn-ghost">${state.sfxEnabled ? 'SFX: ON' : 'SFX: OFF'}</button>
              <button id="btn-def-pause" class="btn btn-sm">Jeda (Esc)</button>
              <button id="btn-def-quit" class="btn btn-sm btn-ghost">Keluar</button>
            </div>
          </div>

          <canvas
            id="defense-canvas"
            style="width: 100%; height: 430px; border-radius: 12px; display: block; box-shadow: var(--shadow-md);"
          ></canvas>

          <div class="mt-3 flex items-center gap-3 flex-wrap">
            <div style="flex: 1; min-width: 220px;">
              <input
                id="def-romaji-input"
                type="text"
                class="input"
                autocomplete="off"
                autocorrect="off"
                autocapitalize="off"
                spellcheck="false"
                enterkeyhint="send"
                placeholder="Ketik bacaan Romaji / Kana (Enter untuk reset)…"
                style="font-size: 16px; font-weight: 600;"
              />
            </div>
            <div class="card-inset flex items-center gap-2" style="padding: 9px 14px; min-width: 150px;">
              <span class="text-xs text-muted">Kana:</span>
              <strong id="def-kana-preview" class="jp" style="font-size: 16px; color: var(--color-primary);">—</strong>
            </div>
          </div>
        </div>
      `;
    }

    function startMistakeClinic() {
      const bank = store.getState().mistakeBank || [];
      if (bank.length === 0) {
        showToast('Bank kesalahan kosong! Semua soal sudah tuntas.');
        state.tab = 'hub';
        render();
        return;
      }
      state.clinicQuestions = [...bank].slice(0, 12);
      state.clinicIdx = 0;
      state.clinicAnswered = null;
      state.clinicCleared = 0;
      state.clinicFinished = false;
      state.tab = 'clinic';
      render();
    }

    function renderClinic() {
      if (state.clinicFinished || state.clinicQuestions.length === 0) {
        return `
          <div class="card" style="max-width: 640px; margin: 0 auto; text-align: center;">
            <div class="flex justify-center mb-3">${hankoSeal('克服', 'lg')}</div>
            <h2 class="page-title">Sesi Klinik Kesalahan Selesai</h2>
            <p class="page-subtitle mb-4">${state.clinicCleared} dari ${state.clinicQuestions.length} soal berhasil diatasi dan dihapus dari daftar kelemahan.</p>
            <div class="flex justify-center gap-2">
              ${(store.getState().mistakeBank || []).length > 0 ? `<button id="btn-clinic-replay" class="btn btn-primary">Latih Sisa (${(store.getState().mistakeBank || []).length})</button>` : ''}
              <button id="btn-clinic-exit" class="btn">Kembali ke Hub</button>
            </div>
          </div>
        `;
      }

      const q = state.clinicQuestions[state.clinicIdx];
      const pct = Math.round(((state.clinicIdx + (state.clinicAnswered !== null ? 1 : 0)) / state.clinicQuestions.length) * 100);
      return `
        <div style="max-width: 760px; margin: 0 auto;">
          <div class="card card-compact mb-3 flex items-center justify-between flex-wrap gap-2">
            <div class="flex items-center gap-2 text-xs">
              <strong>Klinik Kesalahan (${state.clinicIdx + 1}/${state.clinicQuestions.length})</strong>
              <span class="text-muted">${escapeHtml(q.sectionLabel)}</span>
            </div>
            <button id="btn-clinic-exit" class="btn btn-sm btn-ghost">Keluar</button>
          </div>
          <div class="progress-track mb-4"><div class="progress-fill" style="width: ${pct}%;"></div></div>
          <div class="card">
            <div style="text-align: center; padding: 12px 8px 20px;">${q.promptHtml}</div>
            <div class="choice-grid">
              ${q.options
                .map((opt, idx) => {
                  let cls = 'choice-btn';
                  if (state.clinicAnswered !== null) {
                    if (idx === q.answerIndex) cls += ' correct';
                    else if (idx === state.clinicAnswered) cls += ' wrong';
                  }
                  return `
                    <button class="${cls}" data-clinic-opt="${idx}" ${state.clinicAnswered !== null ? 'disabled' : ''}>
                      <kbd class="kbd">${idx + 1}</kbd>
                      <span class="jp" style="font-size: 16px; font-weight: 600;">${escapeHtml(opt)}</span>
                    </button>
                  `;
                })
                .join('')}
            </div>
            ${
              state.clinicAnswered !== null
                ? `<div class="mt-4">
                     <div class="callout ${state.clinicAnswered === q.answerIndex ? 'success' : 'danger'}">
                       <strong>${state.clinicAnswered === q.answerIndex ? 'Berhasil diatasi! Dihapus dari Bank Kesalahan.' : 'Masih keliru — tetap disimpan untuk diulang.'}</strong>
                       ${escapeHtml(q.explanation)}
                     </div>
                     <div class="flex justify-end mt-3">
                       <button id="btn-clinic-next" class="btn btn-primary">${state.clinicIdx + 1 >= state.clinicQuestions.length ? 'Lihat Ringkasan' : 'Soal Berikutnya →'}</button>
                     </div>
                   </div>`
                : ''
            }
          </div>
        </div>
      `;
    }

    function renderGameHub() {
      const hs = store.getState().highScores || {};
      const mistakeCount = (store.getState().mistakeBank || []).length;
      const games = [
        {
          id: 'forge',
          title: 'Kanji Forge',
          subtitle: 'Rakit 2–3 radikal di tungku tempa menjadi Kanji sesuai arti yang diminta.',
          rank: hs.kanjiForge ? `TOP ${hs.kanjiForge}` : 'RADIKAL',
          hasConfig: true
        },
        {
          id: 'konbini',
          title: 'Shift Konbini & Izakaya',
          subtitle: 'Layani pelanggan sebelum kesabaran habis dengan register tepat (Keigo / Kasual / Slang).',
          rank: hs.konbiniShift ? `TOP ${hs.konbiniShift}` : 'SIMULASI',
          hasConfig: false
        },
        {
          id: 'defense',
          title: 'Typing Defense',
          subtitle: 'Tembak jatuh meteor Kanji dengan mengetik bacaan Romaji → Kana sebelum menyentuh gerbang.',
          rank: hs.kanjiDefense ? `TOP ${hs.kanjiDefense}` : `LV ${state.defenseFilter}`,
          hasConfig: true
        },
        {
          id: 'shiritori',
          title: 'Shiritori Duel',
          subtitle: 'Duel sambung kata bergaya VS melawan bot. Hati-hati akhiran 「ん」!',
          rank: hs.shiritoriDuel ? `TOP ${hs.shiritoriDuel}` : 'VS BOT',
          hasConfig: true
        },
        {
          id: 'detective',
          title: 'Detektif Partikel',
          subtitle: 'Bedah papan bukti chat & email kerja untuk memperbaiki kesalahan partikel.',
          rank: hs.particleDetective ? `TOP ${hs.particleDetective}` : 'ANALISIS',
          hasConfig: false
        },
        {
          id: 'shodo',
          title: 'Shodō Rush',
          subtitle: 'Duel kaligrafi cepat di gulungan washi dengan validasi urutan goresan & stempel Hanko.',
          rank: hs.shodoRush ? `TOP ${hs.shodoRush}` : `${state.shodoDuration}D`,
          hasConfig: true
        },
        {
          id: 'impostor',
          title: 'Kanji Impostor',
          subtitle: 'Sorot barisan tersangka & tangkap 1 kanji penyusup di tengah kembarannya (3×3 → 5×5).',
          rank: hs.kanjiImpostor ? `TOP ${hs.kanjiImpostor}` : 'OBSERVASI',
          hasConfig: false
        },
        {
          id: 'arcade',
          title: 'Kuis Cepat',
          subtitle: 'Campuran bacaan, arti, tata bahasa & register dengan 3 nyawa dan pengali kombo.',
          rank: `${state.arcadeCount} SOAL`,
          hasConfig: true
        },
        {
          id: 'mock',
          title: 'Simulasi Ujian JLPT',
          subtitle: 'Moji-Goi, Bunpō ★, dan Dokkai dengan timer resmi serta evaluasi kelulusan.',
          rank: `JLPT ${state.mockLevel}`,
          hasConfig: true
        }
      ];

      return `
        ${
          mistakeCount > 0
            ? `<div class="card card-compact mb-4 flex items-center justify-between flex-wrap gap-3" style="border-left: 3px solid var(--color-hanko);">
                 <div>
                   <strong style="font-size: 14px;">Klinik Kesalahan · ${mistakeCount} soal menunggu diulang</strong>
                   <div class="text-xs text-muted">Jawab benar sekali untuk menghapus soal dari daftar kelemahan Anda.</div>
                 </div>
                 <button class="btn btn-primary btn-sm" data-quick-play="clinic">Latih Ulang Kesalahan →</button>
               </div>`
            : ''
        }
        <div class="qa-hub-grid mb-4">
          ${games
            .map(
              (g) => `
              <div class="qa-game-card">
                <div>
                  <div class="qa-card-stage">
                    ${getGameEmblemSvg(g.id)}
                    <span class="qa-rank-pill">${escapeHtml(g.rank)}</span>
                  </div>
                  <h2 style="margin: 0; font-size: 15.5px; font-weight: 700; color: var(--color-text);">${escapeHtml(g.title)}</h2>
                  <p class="text-xs text-muted mt-1 mb-3" style="line-height: 1.5;">${escapeHtml(g.subtitle)}</p>
                </div>
                <div class="flex items-center gap-2">
                  <button class="btn btn-primary btn-sm" style="flex: 1;" data-quick-play="${g.id}">Main Cepat</button>
                  ${g.hasConfig ? `<button class="btn btn-sm" data-open-config="${g.id}">Atur</button>` : ''}
                </div>
              </div>
            `
            )
            .join('')}
        </div>

        <div class="grid-2" style="gap: 14px;">
          <section class="card card-compact">
            <h3 class="card-title mb-2">Pintasan Keyboard Arena</h3>
            <div class="flex flex-wrap gap-3 text-xs text-muted">
              <span><kbd class="kbd">1–4</kbd> Pilih opsi</span>
              <span><kbd class="kbd">Enter</kbd> / <kbd class="kbd">Space</kbd> Soal berikutnya</span>
              <span><kbd class="kbd">Esc</kbd> Jeda game</span>
              <span><kbd class="kbd">←</kbd> <kbd class="kbd">→</kbd> Navigasi soal ujian</span>
            </div>
          </section>
          <section class="card card-compact">
            <h3 class="card-title mb-2">Riwayat Sesi Terakhir</h3>
            ${renderRecentHistory()}
          </section>
        </div>

        ${renderConfigModal()}
      `;
    }

    function renderConfigModal() {
      const g = state.configModalGame;
      if (!g) return '';
      let title = 'Pengaturan Permainan';
      let fieldsHtml = '';

      if (g === 'forge') {
        title = 'Pengaturan Kanji Forge';
        fieldsHtml = `
          <div>
            <label class="text-xs font-bold text-muted" for="cfg-forge-level">LEVEL JLPT</label>
            <select id="cfg-forge-level" class="select mt-1">
              <option value="ALL" ${state.forgeLevel === 'ALL' ? 'selected' : ''}>Semua Level (N5–N2)</option>
              <option value="N5" ${state.forgeLevel === 'N5' ? 'selected' : ''}>JLPT N5</option>
              <option value="N4" ${state.forgeLevel === 'N4' ? 'selected' : ''}>JLPT N4</option>
              <option value="N3" ${state.forgeLevel === 'N3' ? 'selected' : ''}>JLPT N3</option>
              <option value="N2" ${state.forgeLevel === 'N2' ? 'selected' : ''}>JLPT N2</option>
            </select>
          </div>
        `;
      } else if (g === 'shiritori') {
        title = 'Pengaturan Shiritori Duel';
        fieldsHtml = `
          <div>
            <label class="text-xs font-bold text-muted" for="cfg-shiri-level">LEVEL KOSAKATA BOT</label>
            <select id="cfg-shiri-level" class="select mt-1">
              <option value="ALL" ${state.shiritoriLevel === 'ALL' ? 'selected' : ''}>Semua Level (N5–N3)</option>
              <option value="N5" ${state.shiritoriLevel === 'N5' ? 'selected' : ''}>JLPT N5 (Dasar)</option>
              <option value="N4-N3" ${state.shiritoriLevel === 'N4-N3' ? 'selected' : ''}>JLPT N4–N3 (Menengah)</option>
            </select>
          </div>
        `;
      } else if (g === 'defense') {
        title = 'Pengaturan Typing Defense';
        fieldsHtml = `
          <div class="grid-2" style="gap: 10px;">
            <div>
              <label class="text-xs font-bold text-muted" for="defense-filter">LEVEL KANJI</label>
              <select id="defense-filter" class="select mt-1">${renderFilterOptions(state.defenseFilter)}</select>
            </div>
            <div>
              <label class="text-xs font-bold text-muted" for="defense-difficulty">KESULITAN</label>
              <select id="defense-difficulty" class="select mt-1">
                ${Object.values(DEFENSE_DIFFICULTIES).map((d) => `<option value="${d.id}" ${state.defenseDifficulty === d.id ? 'selected' : ''}>${escapeHtml(d.label)} (${d.scoreMult}×)</option>`).join('')}
              </select>
            </div>
          </div>
          <label class="flex items-center gap-2 text-xs mt-2" style="cursor: pointer;">
            <input id="defense-hint-mode" type="checkbox" ${state.defenseHintMode ? 'checked' : ''} />
            <span>Tampilkan petunjuk bacaan saat lentera turun 50%</span>
          </label>
          <label class="flex items-center gap-2 text-xs mt-1" style="cursor: pointer;">
            <input id="defense-random-font" type="checkbox" ${state.defenseRandomFont ? 'checked' : ''} />
            <span>Mode Font Acak</span>
          </label>
        `;
      } else if (g === 'shodo') {
        title = 'Pengaturan Shodō Rush';
        fieldsHtml = `
          <div class="grid-2" style="gap: 10px;">
            <div>
              <label class="text-xs font-bold text-muted" for="shodo-filter">PAKET KANJI</label>
              <select id="shodo-filter" class="select mt-1">${renderFilterOptions(state.shodoFilter)}</select>
            </div>
            <div>
              <label class="text-xs font-bold text-muted" for="shodo-duration">DURASI</label>
              <select id="shodo-duration" class="select mt-1">
                <option value="45" ${state.shodoDuration === 45 ? 'selected' : ''}>45 Detik</option>
                <option value="60" ${state.shodoDuration === 60 ? 'selected' : ''}>60 Detik</option>
                <option value="90" ${state.shodoDuration === 90 ? 'selected' : ''}>90 Detik</option>
              </select>
            </div>
          </div>
          <label class="flex items-center gap-2 text-xs mt-2" style="cursor: pointer;">
            <input id="cfg-shodo-blind" type="checkbox" ${state.shodoBlindMode ? 'checked' : ''} />
            <span>Mode Tanpa Panduan (1.5× XP)</span>
          </label>
        `;
      } else if (g === 'arcade') {
        title = 'Pengaturan Kuis Cepat';
        fieldsHtml = `
          <div>
            <label class="text-xs font-bold text-muted" for="arcade-type">JENIS SOAL</label>
            <select id="arcade-type" class="select mt-1">
              <option value="mixed" ${state.arcadeType === 'mixed' ? 'selected' : ''}>Campuran</option>
              <option value="reading" ${state.arcadeType === 'reading' ? 'selected' : ''}>Bacaan Kanji</option>
              <option value="meaning" ${state.arcadeType === 'meaning' ? 'selected' : ''}>Arti Kanji</option>
              <option value="grammar" ${state.arcadeType === 'grammar' ? 'selected' : ''}>Tata Bahasa</option>
              <option value="register" ${state.arcadeType === 'register' ? 'selected' : ''}>Register Kesopanan</option>
            </select>
          </div>
          <div class="grid-2 mt-2" style="gap: 10px;">
            <div>
              <label class="text-xs font-bold text-muted" for="arcade-filter">LEVEL</label>
              <select id="arcade-filter" class="select mt-1">${renderFilterOptions(state.arcadeFilter)}</select>
            </div>
            <div>
              <label class="text-xs font-bold text-muted" for="arcade-count">JUMLAH SOAL</label>
              <select id="arcade-count" class="select mt-1">
                <option value="8" ${state.arcadeCount === 8 ? 'selected' : ''}>8 Soal</option>
                <option value="10" ${state.arcadeCount === 10 ? 'selected' : ''}>10 Soal</option>
                <option value="15" ${state.arcadeCount === 15 ? 'selected' : ''}>15 Soal</option>
              </select>
            </div>
          </div>
          <label class="flex items-center gap-2 text-xs mt-2" style="cursor: pointer;">
            <input id="arcade-random-font" type="checkbox" ${state.arcadeRandomFont ? 'checked' : ''} />
            <span>Mode Font Acak</span>
          </label>
        `;
      } else if (g === 'mock') {
        title = 'Pengaturan Simulasi JLPT';
        fieldsHtml = `
          <div class="grid-2" style="gap: 10px;">
            <div>
              <label class="text-xs font-bold text-muted" for="cfg-mock-level">LEVEL JLPT</label>
              <select id="cfg-mock-level" class="select mt-1">
                ${['N5', 'N4', 'N3', 'N2', 'N1'].map((l) => `<option value="${l}" ${state.mockLevel === l ? 'selected' : ''}>JLPT ${l}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="text-xs font-bold text-muted" for="cfg-mock-preset">JUMLAH SOAL</label>
              <select id="cfg-mock-preset" class="select mt-1">
                ${EXAM_PRESETS.map((p) => `<option value="${p.id}" ${state.mockPresetId === p.id ? 'selected' : ''}>${escapeHtml(p.label)} (${p.total} soal)</option>`).join('')}
              </select>
            </div>
          </div>
        `;
      }

      return `
        <div id="arena-cfg-backdrop" class="modal-backdrop" role="dialog" aria-modal="true" aria-label="${escapeHtml(title)}">
          <div class="modal-dialog" style="max-width: 480px; padding: 20px 22px;">
            <div class="flex items-center justify-between mb-3">
              <h3 class="card-title" style="font-size: 16px;">${escapeHtml(title)}</h3>
              <button id="btn-close-cfg" class="btn btn-ghost btn-icon">${icon('x', 16)}</button>
            </div>
            <div class="flex flex-col gap-2 mb-4">${fieldsHtml}</div>
            <div class="flex justify-end gap-2">
              <button id="btn-cancel-cfg" class="btn btn-sm">Tutup</button>
              <button id="btn-launch-cfg" class="btn btn-primary btn-sm" data-quick-play="${escapeHtml(g)}">Mulai Permainan →</button>
            </div>
          </div>
        </div>
      `;
    }

    function launchGame(gameId) {
      state.configModalGame = null;
      stopAllLoops();
      state.tab = gameId;
      if (gameId === 'clinic') {
        startMistakeClinic();
        return;
      }
      if (gameId === 'forge') {
        forgeCtrl.start(state.forgeLevel);
        return;
      }
      if (gameId === 'konbini') {
        konbiniCtrl.start();
        return;
      }
      if (gameId === 'shiritori') {
        shiritoriCtrl.start(state.shiritoriLevel);
        return;
      }
      if (gameId === 'detective') {
        detectiveCtrl.start();
        return;
      }
      if (gameId === 'defense') {
        startKanjiDefense();
        return;
      }
      if (gameId === 'shodo') {
        startShodoRush();
        return;
      }
      if (gameId === 'arcade') {
        startArcade();
        return;
      }
      if (gameId === 'mock') {
        startMockExam();
        return;
      }
      render();
    }

    function render() {
      let bodyHtml = '';
      if (state.tab === 'hub') bodyHtml = renderGameHub();
      else if (state.tab === 'clinic') bodyHtml = renderClinic();
      else if (state.tab === 'arcade') bodyHtml = renderArcade();
      else if (state.tab === 'mock') bodyHtml = renderMockExam();
      else if (state.tab === 'shodo') bodyHtml = renderShodoRush();
      else if (state.tab === 'defense') bodyHtml = renderKanjiDefense();
      else if (state.tab === 'forge') bodyHtml = forgeCtrl.renderHtml();
      else if (state.tab === 'konbini') bodyHtml = konbiniCtrl.renderHtml();
      else if (state.tab === 'shiritori') bodyHtml = shiritoriCtrl.renderHtml();
      else if (state.tab === 'detective') bodyHtml = detectiveCtrl.renderHtml();
      else bodyHtml = impostorCtrl.renderHtml();

      container.innerHTML = `
        <div class="page-header" style="margin-bottom: 14px;">
          <div>
            <h1 class="page-title">Arena & Games <span class="jp-serif" style="font-size: 16px; color: var(--color-primary); font-weight: 600; margin-left: 6px;">道場試合</span></h1>
          </div>
          <div class="page-actions">
            ${
              state.tab !== 'hub'
                ? `<button id="btn-back-hub" class="btn btn-sm">← Kembali ke Hub Permainan</button>`
                : ''
            }
          </div>
        </div>
        <div id="quiz-body">${bodyHtml}</div>
      `;

      container.querySelector('#btn-back-hub')?.addEventListener('click', returnToHub);

      // Hub Quick Play & Config Modal bindings
      container.querySelectorAll('[data-quick-play]').forEach((btn) => {
        btn.addEventListener('click', () => launchGame(btn.dataset.quickPlay));
      });
      container.querySelectorAll('[data-open-config]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.configModalGame = btn.dataset.openConfig;
          render();
        });
      });
      container.querySelector('#btn-close-cfg')?.addEventListener('click', () => { state.configModalGame = null; render(); });
      container.querySelector('#btn-cancel-cfg')?.addEventListener('click', () => { state.configModalGame = null; render(); });
      container.querySelector('#arena-cfg-backdrop')?.addEventListener('click', (e) => {
        if (e.target.id === 'arena-cfg-backdrop') { state.configModalGame = null; render(); }
      });
      container.querySelector('#cfg-forge-level')?.addEventListener('change', (e) => (state.forgeLevel = e.target.value));
      container.querySelector('#cfg-shiri-level')?.addEventListener('change', (e) => (state.shiritoriLevel = e.target.value));
      container.querySelector('#cfg-shodo-blind')?.addEventListener('change', (e) => (state.shodoBlindMode = e.target.checked));
      container.querySelector('#cfg-mock-level')?.addEventListener('change', (e) => (state.mockLevel = e.target.value));
      container.querySelector('#cfg-mock-preset')?.addEventListener('change', (e) => (state.mockPresetId = e.target.value));

      // Clinic bindings
      container.querySelector('#btn-clinic-exit')?.addEventListener('click', returnToHub);
      container.querySelector('#btn-clinic-replay')?.addEventListener('click', startMistakeClinic);
      container.querySelectorAll('[data-clinic-opt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (state.clinicAnswered !== null) return;
          const idx = Number(btn.dataset.clinicOpt);
          const q = state.clinicQuestions[state.clinicIdx];
          state.clinicAnswered = idx;
          if (q && idx === q.answerIndex) {
            state.clinicCleared += 1;
            store.resolveMistake(q.id);
            store.awardXp(10, 'Klinik Kesalahan');
          }
          render();
        });
      });
      container.querySelector('#btn-clinic-next')?.addEventListener('click', () => {
        if (state.clinicIdx + 1 >= state.clinicQuestions.length) state.clinicFinished = true;
        else {
          state.clinicIdx += 1;
          state.clinicAnswered = null;
        }
        render();
      });

      // Active game controller bindings
      if (state.tab === 'forge') forgeCtrl.bind(container);
      if (state.tab === 'konbini') konbiniCtrl.bind(container);
      if (state.tab === 'shiritori') shiritoriCtrl.bind(container);
      if (state.tab === 'detective') detectiveCtrl.bind(container);

      // Shared SFX button
      container.querySelector('#btn-toggle-sfx')?.addEventListener('click', toggleSfx);

      // Tab 1 bindings
      container.querySelector('#arcade-type')?.addEventListener('change', (e) => (state.arcadeType = e.target.value));
      container.querySelector('#arcade-filter')?.addEventListener('change', (e) => (state.arcadeFilter = e.target.value));
      container.querySelector('#arcade-count')?.addEventListener('change', (e) => (state.arcadeCount = Number(e.target.value)));
      container.querySelector('#arcade-random-font')?.addEventListener('change', (e) => (state.arcadeRandomFont = e.target.checked));
      container.querySelector('#btn-start-arcade')?.addEventListener('click', startArcade);
      container.querySelector('#btn-arcade-replay')?.addEventListener('click', startArcade);
      container.querySelector('#btn-arcade-setup')?.addEventListener('click', () => { state.arcadeStatus = 'setup'; render(); });
      container.querySelector('#btn-arcade-quit')?.addEventListener('click', () => { state.arcadeStatus = 'setup'; render(); });
      container.querySelectorAll('[data-arcade-opt]').forEach((btn) => btn.addEventListener('click', () => answerArcade(Number(btn.dataset.arcadeOpt))));
      container.querySelector('#btn-arcade-next')?.addEventListener('click', nextArcadeQuestion);

      // Tab 2 bindings
      container.querySelectorAll('[data-mock-level]').forEach((btn) => btn.addEventListener('click', () => { state.mockLevel = btn.dataset.mockLevel; render(); }));
      container.querySelectorAll('[data-mock-preset]').forEach((btn) => btn.addEventListener('click', () => { state.mockPresetId = btn.dataset.mockPreset; render(); }));
      container.querySelector('#btn-start-mock')?.addEventListener('click', startMockExam);
      container.querySelector('#btn-mock-retry')?.addEventListener('click', startMockExam);
      container.querySelector('#btn-mock-back')?.addEventListener('click', () => { state.mockStatus = 'setup'; render(); });
      container.querySelectorAll('[data-mock-opt]').forEach((btn) => btn.addEventListener('click', () => { state.mockAnswers[state.mockIdx] = Number(btn.dataset.mockOpt); render(); }));
      container.querySelectorAll('[data-mock-jump]').forEach((btn) => btn.addEventListener('click', () => { state.mockIdx = Number(btn.dataset.mockJump); render(); }));
      container.querySelector('#btn-mock-prev')?.addEventListener('click', () => { if (state.mockIdx > 0) { state.mockIdx -= 1; render(); } });
      container.querySelector('#btn-mock-next')?.addEventListener('click', () => { if (state.mockIdx + 1 < state.mockQuestions.length) { state.mockIdx += 1; render(); } });
      container.querySelector('#btn-submit-mock')?.addEventListener('click', () => submitMockExam(false));
      container.querySelector('#btn-cancel-mock')?.addEventListener('click', () => { stopTimer(); state.mockStatus = 'setup'; render(); });

      // Tab 3 bindings (Shodō Rush)
      container.querySelector('#shodo-filter')?.addEventListener('change', (e) => (state.shodoFilter = e.target.value));
      container.querySelector('#shodo-duration')?.addEventListener('change', (e) => (state.shodoDuration = Number(e.target.value)));
      container.querySelectorAll('[data-shodo-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.shodoBlindMode = btn.dataset.shodoMode === 'blind';
          render();
        });
      });
      container.querySelector('#btn-start-shodo')?.addEventListener('click', startShodoRush);
      container.querySelector('#btn-shodo-setup')?.addEventListener('click', () => { stopGames(); state.shodoStatus = 'setup'; render(); });
      container.querySelector('#btn-shodo-skip')?.addEventListener('click', () => shodoEngine?.skipKanji());
      container.querySelector('#btn-shodo-quit')?.addEventListener('click', () => { stopGames(); state.shodoStatus = 'setup'; render(); });

      // Tab 4 bindings (Kanji Defense)
      container.querySelector('#defense-filter')?.addEventListener('change', (e) => (state.defenseFilter = e.target.value));
      container.querySelector('#defense-difficulty')?.addEventListener('change', (e) => (state.defenseDifficulty = e.target.value));
      container.querySelector('#defense-hint-mode')?.addEventListener('change', (e) => (state.defenseHintMode = e.target.checked));
      container.querySelector('#defense-random-font')?.addEventListener('change', (e) => (state.defenseRandomFont = e.target.checked));
      container.querySelector('#btn-start-defense')?.addEventListener('click', startKanjiDefense);
      container.querySelector('#btn-def-setup')?.addEventListener('click', () => { stopGames(); state.defenseStatus = 'setup'; render(); });
      container.querySelector('#btn-def-pause')?.addEventListener('click', () => defenseEngine?.togglePause());
      container.querySelector('#btn-def-quit')?.addEventListener('click', () => { stopGames(); state.defenseStatus = 'setup'; render(); });

      const defInput = container.querySelector('#def-romaji-input');
      const defPreview = container.querySelector('#def-kana-preview');
      if (defInput) {
        defInput.addEventListener('input', () => {
          const raw = defInput.value;
          const kana = katakanaToHiragana(romajiToHiragana(raw, false));
          if (defPreview) defPreview.textContent = kana || '—';
          if (defenseEngine && defenseEngine.setInputRaw(raw)) {
            defInput.value = '';
            if (defPreview) defPreview.textContent = '—';
          }
        });
        defInput.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            const raw = defInput.value;
            if (defenseEngine && defenseEngine.setInputRaw(raw)) {
              defInput.value = '';
              if (defPreview) defPreview.textContent = '—';
            } else {
              // Allow quick clear of mistyped buffer on Enter
              defInput.value = '';
              defenseEngine?.setInputRaw('');
              if (defPreview) defPreview.textContent = '—';
            }
          }
        });
      }

      // Tab 5 bindings (Kanji Impostor)
      if (state.tab === 'impostor') {
        impostorCtrl.bind(container);
      }
    }

    if (routeParams?.quickStart && state.tab !== 'hub') {
      launchGame(state.tab);
    } else {
      render();
    }
  },

  unmount() {
    stopAllLoops();
    removeArenaStyles();
  },

  getSummaryStats(store) {
    const history = store.getState().quizHistory || [];
    const hs = store.getState().highScores || {};
    const best = Math.max(hs.shodoRush || 0, hs.kanjiDefense || 0, hs.kanjiImpostor || 0);
    return {
      label: 'Arena & Games',
      value: best > 0 ? `${history.length} sesi · Top ${best}` : `${history.length} sesi`,
      progress: Math.min(100, history.length * 10)
    };
  }
};
