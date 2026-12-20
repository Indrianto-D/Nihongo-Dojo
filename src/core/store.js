/**
 * Reactive LocalStorage Store (namespace: nihongo_dojo_v1, schema v3)
 * Handles safe v1/v2 -> v3 migration (merging biz-sim + real-nihongo into kaiwa-dojo),
 * XP/Streak/Quest updates, Monthly Goal Planner, Roadmap Assessments, and JSON Export/Import.
 */
import {
  calculateLevelInfo,
  createDefaultDailyQuests,
  getLocalDateKey,
  getYesterdayDateKey
} from './gamification.js';
import { createCard } from './srs.js';

export const STORAGE_KEY = 'nihongo_dojo_v1';
const CORRUPT_BACKUP_KEY = 'nihongo_dojo_v1_corrupt_backup';

export function createStarterMonthlyPlan(presetId = 'santai-6m') {
  const today = new Date();
  const addDays = (days) => {
    const d = new Date(today);
    d.setDate(d.getDate() + days);
    return getLocalDateKey(d);
  };

  if (presetId === 'intensif-3m') {
    return {
      presetId: 'intensif-3m',
      title: 'Intensif 3 Bulan Persiapan JLPT',
      startDate: getLocalDateKey(today),
      milestones: [
        { id: 'm1', label: 'Bulan 1: Kuasai Fondasi N5', targetDate: addDays(30), kanjiTarget: 80, grammarTarget: 6, scenarioTarget: 5 },
        { id: 'm2', label: 'Bulan 2: Transisi N4 & Menulis', targetDate: addDays(60), kanjiTarget: 180, grammarTarget: 12, scenarioTarget: 10 },
        { id: 'm3', label: 'Bulan 3: Siap Ujian N3', targetDate: addDays(90), kanjiTarget: 300, grammarTarget: 18, scenarioTarget: 16 }
      ]
    };
  }

  if (presetId === 'bisnis-2m') {
    return {
      presetId: 'bisnis-2m',
      title: 'Fokus Kerja & Keigo 2 Bulan',
      startDate: getLocalDateKey(today),
      milestones: [
        { id: 'm1', label: 'Bulan 1: Hōrensō & Kanji Kantor', targetDate: addDays(30), kanjiTarget: 60, grammarTarget: 8, scenarioTarget: 10 },
        { id: 'm2', label: 'Bulan 2: Keigo Klien & Rapat Formal', targetDate: addDays(60), kanjiTarget: 120, grammarTarget: 16, scenarioTarget: 20 }
      ]
    };
  }

  return {
    presetId: 'santai-6m',
    title: 'Santai 6 Bulan N5 → N4',
    startDate: getLocalDateKey(today),
    milestones: [
      { id: 'm1', label: 'Bulan 1–2: Kuasai N5 Dasar', targetDate: addDays(60), kanjiTarget: 80, grammarTarget: 6, scenarioTarget: 5 },
      { id: 'm2', label: 'Bulan 3–4: Mulai N4 & Ketik Kalimat', targetDate: addDays(120), kanjiTarget: 160, grammarTarget: 12, scenarioTarget: 10 },
      { id: 'm3', label: 'Bulan 5–6: Mantapkan N4 & Percakapan', targetDate: addDays(180), kanjiTarget: 240, grammarTarget: 18, scenarioTarget: 15 }
    ]
  };
}

export function getDefaultState() {
  return {
    version: 3,
    profile: {
      xp: 0,
      level: 1,
      streak: 0,
      lastActiveDate: null,
      dailyXp: 0,
      dailyXpGoal: 100,
      activityLog: {}
    },
    preferences: {
      activeTrack: 'jlpt',
      furiganaMode: 'hover',
      theme: 'light',
      meaningLanguage: 'id',
      kanjiFont: 'shippori-mincho',
      randomFontMode: false,
      sfxEnabled: true,
      sidebarCollapsed: false,
      dailyNewCardCap: 15,
      vacationMode: false,
      onboardingDismissed: false,
      lastBackupAt: null,
      backupReminderDismissedAt: null,
      enabledModules: ['dashboard', 'curriculum', 'kanji-dojo', 'kanji-writing', 'kaiwa-dojo', 'quiz-arena', 'settings'],
      geminiApiKey: ''
    },
    srs: {},
    mnemonics: {},
    savedPhrases: [],
    mistakeBank: [],
    customKaiwaCards: [],
    dailyNewTracker: { date: null, count: 0 },
    completedGrammar: [],
    completedScenarios: [],
    quizHistory: [],
    highScores: { shodoRush: 0, kanjiDefense: 0, kanjiImpostor: 0 },
    typingStats: { sentencesCompleted: 0, bestWpm: 0, kanjiWritten: 0 },
    roadmap: { recommendedTier: 'N5', assessments: {} },
    monthlyPlan: createStarterMonthlyPlan('santai-6m'),
    dailyQuests: createDefaultDailyQuests()
  };
}

function normalizeState(raw) {
  const base = getDefaultState();
  if (!raw || typeof raw !== 'object') return base;

  const prevVersion = Number(raw.version || 1);
  const merged = {
    version: 3,
    profile: {
      ...base.profile,
      ...(raw.profile && typeof raw.profile === 'object' ? raw.profile : {}),
      activityLog:
        raw.profile && raw.profile.activityLog && typeof raw.profile.activityLog === 'object'
          ? { ...raw.profile.activityLog }
          : {}
    },
    preferences: {
      ...base.preferences,
      ...(raw.preferences && typeof raw.preferences === 'object' ? raw.preferences : {})
    },
    srs: raw.srs && typeof raw.srs === 'object' ? { ...raw.srs } : {},
    mnemonics: raw.mnemonics && typeof raw.mnemonics === 'object' ? { ...raw.mnemonics } : {},
    savedPhrases: Array.isArray(raw.savedPhrases) ? raw.savedPhrases.slice(-100) : [],
    mistakeBank: Array.isArray(raw.mistakeBank) ? raw.mistakeBank.slice(0, 30) : [],
    customKaiwaCards: Array.isArray(raw.customKaiwaCards) ? raw.customKaiwaCards.slice(-60) : [],
    dailyNewTracker: raw.dailyNewTracker && typeof raw.dailyNewTracker === 'object' ? { ...raw.dailyNewTracker } : { date: null, count: 0 },
    completedGrammar: Array.isArray(raw.completedGrammar) ? [...new Set(raw.completedGrammar)] : [],
    completedScenarios: Array.isArray(raw.completedScenarios) ? [...new Set(raw.completedScenarios)] : [],
    quizHistory: Array.isArray(raw.quizHistory) ? raw.quizHistory.slice(-30) : [],
    highScores: {
      ...base.highScores,
      ...(raw.highScores && typeof raw.highScores === 'object' ? raw.highScores : {})
    },
    typingStats: {
      ...base.typingStats,
      ...(raw.typingStats && typeof raw.typingStats === 'object' ? raw.typingStats : {})
    },
    roadmap: {
      ...base.roadmap,
      ...(raw.roadmap && typeof raw.roadmap === 'object' ? raw.roadmap : {}),
      assessments:
        raw.roadmap && raw.roadmap.assessments && typeof raw.roadmap.assessments === 'object'
          ? { ...raw.roadmap.assessments }
          : {}
    },
    monthlyPlan:
      raw.monthlyPlan && Array.isArray(raw.monthlyPlan.milestones) && raw.monthlyPlan.milestones.length > 0
        ? raw.monthlyPlan
        : base.monthlyPlan,
    dailyQuests: raw.dailyQuests && typeof raw.dailyQuests === 'object'
      ? raw.dailyQuests
      : createDefaultDailyQuests()
  };

  // Safe migration for enabledModules (v1/v2 -> v3: merge biz-sim + real-nihongo into kaiwa-dojo)
  const rawEnabled = Array.isArray(merged.preferences.enabledModules)
    ? merged.preferences.enabledModules
    : base.preferences.enabledModules;
  const enabled = new Set(rawEnabled);

  if (prevVersion < 3) {
    if (enabled.has('biz-sim') || enabled.has('real-nihongo') || prevVersion < 2) {
      enabled.add('kaiwa-dojo');
    }
    enabled.add('kanji-writing');
  }
  // Remove obsolete v1/v2 module IDs so zero dead routes/404s exist
  enabled.delete('biz-sim');
  enabled.delete('real-nihongo');
  enabled.add('dashboard');
  enabled.add('settings');
  merged.preferences.enabledModules = [...enabled];

  // Refresh daily quests & migrate quest moduleId from biz-sim -> kaiwa-dojo
  const today = getLocalDateKey();
  if (merged.dailyQuests.date !== today) {
    merged.dailyQuests = createDefaultDailyQuests(today);
  } else if (Array.isArray(merged.dailyQuests.items)) {
    merged.dailyQuests.items = merged.dailyQuests.items.map((q) =>
      q.moduleId === 'biz-sim' ? { ...q, moduleId: 'kaiwa-dojo' } : q
    );
  }

  merged.profile.dailyXp = Number(merged.profile.activityLog[today] || 0);
  merged.profile.level = calculateLevelInfo(merged.profile.xp).level;
  if (merged.dailyNewTracker.date !== today) {
    merged.dailyNewTracker = { date: today, count: 0 };
  }

  const yesterday = getYesterdayDateKey();
  if (
    !merged.preferences.vacationMode &&
    merged.profile.lastActiveDate &&
    merged.profile.lastActiveDate !== today &&
    merged.profile.lastActiveDate !== yesterday
  ) {
    merged.profile.streak = 0;
  }

  return merged;
}

function smartMergeStates(localState, incomingRaw) {
  const incoming = normalizeState(incomingRaw);
  const merged = normalizeState(localState);

  // 1. Merge activityLog per day (take max XP per date)
  const mergedLog = { ...(merged.profile.activityLog || {}) };
  for (const [dt, val] of Object.entries(incoming.profile.activityLog || {})) {
    mergedLog[dt] = Math.max(Number(mergedLog[dt] || 0), Number(val || 0));
  }
  merged.profile.activityLog = mergedLog;

  const logSum = Object.values(mergedLog).reduce((acc, v) => acc + Number(v || 0), 0);
  merged.profile.xp = Math.max(Number(merged.profile.xp || 0), Number(incoming.profile.xp || 0), logSum);
  merged.profile.level = calculateLevelInfo(merged.profile.xp).level;
  merged.profile.streak = Math.max(Number(merged.profile.streak || 0), Number(incoming.profile.streak || 0));
  if (incoming.profile.lastActiveDate && (!merged.profile.lastActiveDate || incoming.profile.lastActiveDate > merged.profile.lastActiveDate)) {
    merged.profile.lastActiveDate = incoming.profile.lastActiveDate;
  }
  const today = getLocalDateKey();
  merged.profile.dailyXp = Number(mergedLog[today] || 0);

  // 2. Union completedGrammar & completedScenarios
  merged.completedGrammar = [...new Set([...(merged.completedGrammar || []), ...(incoming.completedGrammar || [])])];
  merged.completedScenarios = [...new Set([...(merged.completedScenarios || []), ...(incoming.completedScenarios || [])])];

  // 3. Merge mnemonics (non-empty wins) & savedPhrases (dedupe by ruby)
  const nextMnemonics = { ...(merged.mnemonics || {}) };
  for (const [ch, note] of Object.entries(incoming.mnemonics || {})) {
    if (String(note || '').trim()) nextMnemonics[ch] = String(note);
  }
  merged.mnemonics = nextMnemonics;

  const phraseMap = new Map();
  for (const p of [...(merged.savedPhrases || []), ...(incoming.savedPhrases || [])]) {
    if (p && p.ruby) phraseMap.set(p.ruby, p);
  }
  merged.savedPhrases = [...phraseMap.values()].slice(-100);

  const customMap = new Map();
  for (const c of [...(merged.customKaiwaCards || []), ...(incoming.customKaiwaCards || [])]) {
    if (c && c.id) customMap.set(c.id, c);
  }
  merged.customKaiwaCards = [...customMap.values()].slice(-60);

  // 4. Merge SRS cards keeping latest lastReviewedAt (or higher repetitions)
  const nextSrs = { ...(merged.srs || {}) };
  for (const [ch, incCard] of Object.entries(incoming.srs || {})) {
    const locCard = nextSrs[ch];
    if (!locCard) {
      nextSrs[ch] = incCard;
    } else {
      const incTs = Number(incCard.lastReviewedAt || 0);
      const locTs = Number(locCard.lastReviewedAt || 0);
      if (incTs > locTs || (incTs === locTs && Number(incCard.repetitions || 0) > Number(locCard.repetitions || 0))) {
        nextSrs[ch] = incCard;
      }
    }
  }
  merged.srs = nextSrs;

  // 5. High scores & typing stats (keep best)
  merged.highScores = {
    shodoRush: Math.max(merged.highScores?.shodoRush || 0, incoming.highScores?.shodoRush || 0),
    kanjiDefense: Math.max(merged.highScores?.kanjiDefense || 0, incoming.highScores?.kanjiDefense || 0),
    kanjiImpostor: Math.max(merged.highScores?.kanjiImpostor || 0, incoming.highScores?.kanjiImpostor || 0)
  };
  merged.typingStats = {
    sentencesCompleted: Math.max(merged.typingStats?.sentencesCompleted || 0, incoming.typingStats?.sentencesCompleted || 0),
    bestWpm: Math.max(merged.typingStats?.bestWpm || 0, incoming.typingStats?.bestWpm || 0),
    kanjiWritten: Math.max(merged.typingStats?.kanjiWritten || 0, incoming.typingStats?.kanjiWritten || 0)
  };

  // Never overwrite local API key with empty incoming key
  if (!merged.preferences.geminiApiKey && incoming.preferences.geminiApiKey) {
    merged.preferences.geminiApiKey = incoming.preferences.geminiApiKey;
  }

  return normalizeState(merged);
}

function bytesToBase64Url(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(b64) {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64.length + 3) % 4);
  const bin = atob(padded);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function createStore(eventBus) {
  let recoveredFromCorruption = false;
  let state = loadFromStorage();
  const subscribers = new Set();

  function loadFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return normalizeState(null);
      return normalizeState(JSON.parse(raw));
    } catch (err) {
      console.warn('[Store] Corrupt localStorage detected, backing up & resetting safely:', err);
      try {
        const corruptRaw = localStorage.getItem(STORAGE_KEY);
        if (corruptRaw) localStorage.setItem(CORRUPT_BACKUP_KEY, corruptRaw);
      } catch {}
      recoveredFromCorruption = true;
      return normalizeState(null);
    }
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.error('[Store] Failed to write localStorage:', err);
    }
  }

  function notify() {
    persist();
    for (const fn of [...subscribers]) {
      try {
        fn(state);
      } catch (err) {
        console.error('[Store] Subscriber error:', err);
      }
    }
    eventBus?.emit('store:changed', state);
  }

  function getState() {
    return state;
  }

  function subscribe(fn) {
    subscribers.add(fn);
    return () => subscribers.delete(fn);
  }

  function update(mutator) {
    mutator(state);
    notify();
    return state;
  }

  function setPreference(key, value) {
    state.preferences[key] = value;
    notify();
    eventBus?.emit(`pref:${key}`, value);
  }

  function toggleModule(moduleId, enabled) {
    if (moduleId === 'dashboard' || moduleId === 'settings') return;
    const set = new Set(state.preferences.enabledModules);
    if (enabled) set.add(moduleId);
    else set.delete(moduleId);
    state.preferences.enabledModules = [...set];
    notify();
    eventBus?.emit('modules:updated', state.preferences.enabledModules);
  }

  function awardXp(amount, reason = '', opts = {}) {
    const pts = Math.max(0, Math.round(Number(amount) || 0));
    if (pts <= 0) return { leveledUp: false, level: state.profile.level };

    const today = getLocalDateKey();
    const yesterday = getYesterdayDateKey();
    const prevLevel = calculateLevelInfo(state.profile.xp).level;

    if (state.profile.lastActiveDate !== today) {
      if (state.profile.lastActiveDate === yesterday) {
        state.profile.streak = (state.profile.streak || 0) + 1;
      } else if (state.preferences.vacationMode && (state.profile.streak || 0) > 0) {
        // Streak Freeze preserves streak while Vacation Mode is active
        state.profile.streak = Number(state.profile.streak || 1);
      } else {
        state.profile.streak = 1;
      }
      state.profile.lastActiveDate = today;
    }

    state.profile.xp = (state.profile.xp || 0) + pts;
    state.profile.activityLog[today] = (state.profile.activityLog[today] || 0) + pts;
    state.profile.dailyXp = state.profile.activityLog[today];

    const newInfo = calculateLevelInfo(state.profile.xp);
    state.profile.level = newInfo.level;
    const leveledUp = newInfo.level > prevLevel;

    notify();
    if (!opts.silent) {
      eventBus?.emit('xp:awarded', { amount: pts, reason, leveledUp, levelInfo: newInfo });
    }
    return { leveledUp, level: newInfo.level, levelInfo: newInfo };
  }

  function progressQuest(type, delta = 1) {
    const today = getLocalDateKey();
    if (state.dailyQuests.date !== today) {
      state.dailyQuests = createDefaultDailyQuests(today);
    }

    let newlyCompleted = [];
    for (const q of state.dailyQuests.items) {
      if (q.type === type && !q.claimed) {
        q.progress = Math.min(q.target, (q.progress || 0) + delta);
        if (q.progress >= q.target && !q.claimed) {
          q.claimed = true;
          newlyCompleted.push(q);
        }
      }
    }

    if (newlyCompleted.length > 0) {
      for (const q of newlyCompleted) {
        awardXp(q.rewardXp, `Misi Harian: ${q.title}`, { silent: true });
        eventBus?.emit('quest:completed', q);
      }
    } else {
      notify();
    }
  }

  function upsertSrsCard(char, card) {
    state.srs[char] = card;
    notify();
  }

  function addToSrs(kanjiChar) {
    if (!kanjiChar || state.srs[kanjiChar]) return false;
    state.srs[kanjiChar] = createCard(kanjiChar);
    notify();
    return true;
  }

  function setMnemonic(kanjiChar, text) {
    if (!kanjiChar) return;
    if (!state.mnemonics) state.mnemonics = {};
    const clean = String(text || '');
    if (clean.trim()) state.mnemonics[kanjiChar] = clean;
    else delete state.mnemonics[kanjiChar];
    notify();
  }

  function recordNewCardStudied() {
    const today = getLocalDateKey();
    if (!state.dailyNewTracker || state.dailyNewTracker.date !== today) {
      state.dailyNewTracker = { date: today, count: 0 };
    }
    state.dailyNewTracker.count += 1;
    notify();
  }

  function removeSrsCard(char) {
    delete state.srs[char];
    notify();
  }

  function toggleGrammarCompleted(grammarId) {
    const set = new Set(state.completedGrammar);
    let added = false;
    if (set.has(grammarId)) set.delete(grammarId);
    else {
      set.add(grammarId);
      added = true;
    }
    state.completedGrammar = [...set];
    notify();
    return added;
  }

  function markScenarioCompleted(scenarioId) {
    if (!state.completedScenarios.includes(scenarioId)) {
      state.completedScenarios.push(scenarioId);
      notify();
      return true;
    }
    return false;
  }

  function recordQuizResult(entry) {
    state.quizHistory.push({ ...entry, timestamp: Date.now() });
    if (state.quizHistory.length > 30) state.quizHistory = state.quizHistory.slice(-30);
    notify();
  }

  function updateHighScore(gameKey, score) {
    const val = Math.max(0, Math.round(Number(score) || 0));
    const prev = Number(state.highScores?.[gameKey] || 0);
    if (val > prev) {
      state.highScores[gameKey] = val;
      notify();
      return true;
    }
    return false;
  }

  function recordTypingProgress({ sentencesDelta = 0, wpm = 0, writtenDelta = 0 }) {
    if (!state.typingStats) state.typingStats = { sentencesCompleted: 0, bestWpm: 0, kanjiWritten: 0 };
    state.typingStats.sentencesCompleted += sentencesDelta;
    state.typingStats.kanjiWritten += writtenDelta;
    if (wpm > (state.typingStats.bestWpm || 0)) {
      state.typingStats.bestWpm = Math.round(wpm);
    }
    notify();
  }

  function recordAssessment(tier, result) {
    if (!state.roadmap) state.roadmap = { recommendedTier: 'N5', assessments: {} };
    state.roadmap.assessments[tier] = {
      ...result,
      timestamp: Date.now()
    };
    const nextMap = { N5: 'N4', N4: 'N3', N3: 'N2', N2: 'N1', N1: 'N1' };
    if (result.passed && nextMap[tier]) {
      state.roadmap.recommendedTier = nextMap[tier];
    }
    notify();
  }

  function setMonthlyPlan(plan) {
    state.monthlyPlan = plan;
    notify();
  }

  function savePhrase({ ruby, meaningId = '', source = 'Lab Percakapan' }) {
    const cleanRuby = String(ruby || '').trim();
    if (!cleanRuby) return false;
    if (!Array.isArray(state.savedPhrases)) state.savedPhrases = [];
    if (state.savedPhrases.some((p) => p.ruby === cleanRuby)) return false;
    state.savedPhrases.unshift({
      id: `phr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ruby: cleanRuby,
      meaningId: String(meaningId || '').trim(),
      source: String(source || 'Lab Percakapan'),
      savedAt: Date.now()
    });
    state.savedPhrases = state.savedPhrases.slice(0, 100);
    notify();
    eventBus?.emit('toast', { type: 'success', message: 'Frasa disimpan ke Catatan Percakapan!' });
    return true;
  }

  function removeSavedPhrase(id) {
    if (!Array.isArray(state.savedPhrases)) return;
    state.savedPhrases = state.savedPhrases.filter((p) => p.id !== id);
    notify();
  }

  function recordMistake({ promptHtml, options, answerIndex, explanation, sectionLabel = 'Kuis' }) {
    if (!promptHtml || !Array.isArray(options) || options.length < 2) return;
    if (!Array.isArray(state.mistakeBank)) state.mistakeBank = [];
    const sig = `${sectionLabel}|${options[answerIndex] || ''}|${String(explanation || '').slice(0, 48)}`;
    const existingIdx = state.mistakeBank.findIndex((m) => m.sig === sig);
    const entry = {
      id: `mst-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sig,
      sectionLabel,
      promptHtml,
      options,
      answerIndex,
      explanation: explanation || '',
      count: existingIdx >= 0 ? (state.mistakeBank[existingIdx].count || 1) + 1 : 1,
      updatedAt: Date.now()
    };
    if (existingIdx >= 0) state.mistakeBank.splice(existingIdx, 1);
    state.mistakeBank.unshift(entry);
    state.mistakeBank = state.mistakeBank.slice(0, 30);
    notify();
  }

  function resolveMistake(id) {
    if (!Array.isArray(state.mistakeBank)) return;
    state.mistakeBank = state.mistakeBank.filter((m) => m.id !== id);
    notify();
  }

  function markBackupDone() {
    state.preferences.lastBackupAt = Date.now();
    notify();
  }

  function addCustomKaiwaCard(card) {
    if (!card || !card.title_id) return false;
    if (!Array.isArray(state.customKaiwaCards)) state.customKaiwaCards = [];
    const entry = {
      ...card,
      id: card.id || `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      category: 'custom',
      scene: card.scene || 'meja_chat',
      savedAt: Date.now()
    };
    state.customKaiwaCards.unshift(entry);
    state.customKaiwaCards = state.customKaiwaCards.slice(0, 60);
    notify();
    eventBus?.emit('toast', { type: 'success', message: 'Kartu percakapan AI disimpan ke Katalog Pribadi!' });
    return entry;
  }

  function removeCustomKaiwaCard(id) {
    if (!Array.isArray(state.customKaiwaCards)) return;
    state.customKaiwaCards = state.customKaiwaCards.filter((c) => c.id !== id);
    notify();
  }

  function exportJSON() {
    const safeCopy = JSON.parse(JSON.stringify(state));
    if (safeCopy.preferences) safeCopy.preferences.geminiApiKey = '';
    return JSON.stringify(safeCopy, null, 2);
  }

  function importJSON(jsonString, opts = {}) {
    const mode = opts.mode || 'merge';
    const parsed = JSON.parse(jsonString);
    if (!parsed || typeof parsed !== 'object' || !parsed.profile) {
      throw new Error('Format file backup Nihongo Dojo tidak valid.');
    }
    const currentKey = state.preferences.geminiApiKey || '';
    state = mode === 'overwrite' ? normalizeState(parsed) : smartMergeStates(state, parsed);
    if (!state.preferences.geminiApiKey && currentKey) {
      state.preferences.geminiApiKey = currentKey;
    }
    notify();
    eventBus?.emit('store:imported', state);
    return state;
  }

  async function encodeSyncCode() {
    const jsonStr = exportJSON();
    const rawBytes = new TextEncoder().encode(jsonStr);
    if (typeof CompressionStream !== 'undefined') {
      try {
        const cs = new CompressionStream('gzip');
        const writer = cs.writable.getWriter();
        writer.write(rawBytes);
        writer.close();
        const buf = await new Response(cs.readable).arrayBuffer();
        return `NDZ1:${bytesToBase64Url(new Uint8Array(buf))}`;
      } catch {
        // Fallback below
      }
    }
    return `NDR1:${bytesToBase64Url(rawBytes)}`;
  }

  async function decodeSyncCode(code) {
    const clean = String(code || '').trim();
    if (clean.startsWith('NDZ1:')) {
      if (typeof DecompressionStream === 'undefined') {
        throw new Error('Browser tidak mendukung dekompresi NDZ1. Gunakan Import File JSON.');
      }
      const bytes = base64UrlToBytes(clean.slice(5));
      const ds = new DecompressionStream('gzip');
      const writer = ds.writable.getWriter();
      writer.write(bytes);
      writer.close();
      const buf = await new Response(ds.readable).arrayBuffer();
      return new TextDecoder().decode(buf);
    }
    if (clean.startsWith('NDR1:')) {
      const bytes = base64UrlToBytes(clean.slice(5));
      return new TextDecoder().decode(bytes);
    }
    // Also allow pasting raw JSON directly!
    if (clean.startsWith('{')) return clean;
    throw new Error('Format Kode Sinkronisasi tidak dikenali (harus diawali NDZ1: atau NDR1:).');
  }

  function resetAll() {
    state = getDefaultState();
    notify();
    eventBus?.emit('store:reset', state);
  }

  return {
    getState,
    subscribe,
    update,
    setPreference,
    toggleModule,
    awardXp,
    progressQuest,
    upsertSrsCard,
    addToSrs,
    removeSrsCard,
    setMnemonic,
    recordNewCardStudied,
    toggleGrammarCompleted,
    markScenarioCompleted,
    recordQuizResult,
    updateHighScore,
    recordTypingProgress,
    recordAssessment,
    setMonthlyPlan,
    savePhrase,
    removeSavedPhrase,
    recordMistake,
    resolveMistake,
    markBackupDone,
    addCustomKaiwaCard,
    removeCustomKaiwaCard,
    exportJSON,
    importJSON,
    encodeSyncCode,
    decodeSyncCode,
    wasRecoveredFromCorruption: () => recoveredFromCorruption,
    resetAll
  };
}
