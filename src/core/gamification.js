/**
 * Gamification Engine: XP, Levels, Japanese Dojo Ranks, Streaks,
 * 90-Day Activity Heatmap, and Daily Quests.
 */

export const RANKS = [
  { minLevel: 1,  jp: '初心者', reading: 'しょしんしゃ', title: 'Shoshinsha', desc: 'Pemula Dojo' },
  { minLevel: 3,  jp: '入門',   reading: 'にゅうもん',   title: 'Nyūmon',     desc: 'Murid Baru' },
  { minLevel: 6,  jp: '初級',   reading: 'しょきゅう',   title: 'Shokyū',     desc: 'Praktisi Dasar' },
  { minLevel: 10, jp: '中級',   reading: 'ちゅうきゅう', title: 'Chūkyū',     desc: 'Praktisi Menengah' },
  { minLevel: 15, jp: '上級',   reading: 'じょうきゅう', title: 'Jōkyū',      desc: 'Praktisi Mahir' },
  { minLevel: 22, jp: '達人',   reading: 'たつじん',     title: 'Tatsujin',   desc: 'Ahli Bahasa' },
  { minLevel: 30, jp: '名人',   reading: 'めいじん',     title: 'Meijin',     desc: 'Master Dojo' }
];

export function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayDateKey(date = new Date()) {
  const d = new Date(date);
  d.setDate(d.getDate() - 1);
  return getLocalDateKey(d);
}

export function xpForLevel(level) {
  // Smooth curve: L1->L2 = 120 XP, scaling gently
  return Math.round(100 + (level - 1) * 60);
}

export function calculateLevelInfo(totalXp) {
  let level = 1;
  let remaining = Math.max(0, Number(totalXp) || 0);
  while (remaining >= xpForLevel(level)) {
    remaining -= xpForLevel(level);
    level += 1;
  }
  const needed = xpForLevel(level);
  const rank = [...RANKS].reverse().find((r) => level >= r.minLevel) || RANKS[0];
  return {
    level,
    currentLevelXp: remaining,
    nextLevelXp: needed,
    progressPct: Math.min(100, Math.round((remaining / needed) * 100)),
    rank
  };
}

export function createDefaultDailyQuests(dateKey = getLocalDateKey()) {
  return {
    date: dateKey,
    items: [
      {
        id: 'quest-srs',
        type: 'srs_review',
        title: 'Review 10 Kartu Kanji SRS',
        target: 10,
        progress: 0,
        rewardXp: 40,
        claimed: false,
        moduleId: 'kanji-dojo'
      },
      {
        id: 'quest-quiz',
        type: 'quiz_correct',
        title: 'Jawab Benar 8 Soal Quiz Arena',
        target: 8,
        progress: 0,
        rewardXp: 35,
        claimed: false,
        moduleId: 'quiz-arena'
      },
      {
        id: 'quest-biz',
        type: 'biz_scenario',
        title: 'Selesaikan 1 Skenario Lab Percakapan',
        target: 1,
        progress: 0,
        rewardXp: 30,
        claimed: false,
        moduleId: 'kaiwa-dojo'
      }
    ]
  };
}

export function buildHeatmapDays(activityLog = {}, totalDays = 91) {
  const today = new Date();
  const days = [];
  for (let i = totalDays - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = getLocalDateKey(d);
    const xp = Number(activityLog[key] || 0);
    let level = 0;
    if (xp > 0 && xp < 30) level = 1;
    else if (xp >= 30 && xp < 80) level = 2;
    else if (xp >= 80 && xp < 150) level = 3;
    else if (xp >= 150) level = 4;
    days.push({
      date: key,
      xp,
      level,
      label: `${key}: ${xp} XP`
    });
  }
  return days;
}
