/**
 * Pure SM-2 Spaced Repetition Engine for Kanji & Vocabulary Cards.
 * Rating mapping:
 *  1 = Again (Lupa / Ulang)
 *  2 = Hard  (Sulit)
 *  3 = Good  (Cukup Baik)
 *  4 = Easy  (Sangat Mudah)
 */

const DAY_MS = 24 * 60 * 60 * 1000;

export function createCard(id, now = Date.now()) {
  return {
    id,
    repetitions: 0,
    interval: 0,      // days
    easeFactor: 2.5,
    dueAt: now,
    lastReviewedAt: null,
    lapses: 0,
    status: 'new'     // 'new' | 'learning' | 'mastered'
  };
}

export function reviewCard(existingCard, rating, now = Date.now()) {
  const card = existingCard ? { ...existingCard } : createCard('unknown', now);
  const q = Math.max(1, Math.min(4, Number(rating) || 3));

  // Map 1..4 to SM-2 quality 1, 3, 4, 5
  const sm2Quality = q === 1 ? 1 : q === 2 ? 3 : q === 3 ? 4 : 5;

  if (q === 1) {
    card.repetitions = 0;
    card.interval = 0; // Due again in ~10 minutes
    card.lapses = (card.lapses || 0) + 1;
    card.easeFactor = Math.max(1.3, +(card.easeFactor - 0.2).toFixed(2));
    card.dueAt = now + 10 * 60 * 1000;
    card.status = 'learning';
  } else {
    if (card.repetitions === 0) {
      card.interval = q === 2 ? 1 : q === 3 ? 1 : 4;
    } else if (card.repetitions === 1) {
      card.interval = q === 2 ? 3 : q === 3 ? 6 : 10;
    } else {
      const mult = q === 2 ? 1.2 : q === 4 ? card.easeFactor * 1.3 : card.easeFactor;
      card.interval = Math.max(1, Math.round(card.interval * mult));
    }

    card.repetitions += 1;
    const efDelta = 0.1 - (5 - sm2Quality) * (0.08 + (5 - sm2Quality) * 0.02);
    card.easeFactor = Math.max(1.3, +(card.easeFactor + efDelta).toFixed(2));
    card.dueAt = now + card.interval * DAY_MS;
    card.status = card.interval >= 14 ? 'mastered' : 'learning';
  }

  card.lastReviewedAt = now;
  return card;
}

export function isDue(card, now = Date.now()) {
  if (!card) return false;
  return (card.dueAt || 0) <= now;
}

export function getCardStatus(card, now = Date.now()) {
  if (!card) return 'untracked';
  if (card.interval >= 14) return 'mastered';
  if (isDue(card, now)) return 'due';
  return 'learning';
}

export function previewIntervals(existingCard, now = Date.now()) {
  return [1, 2, 3, 4].reduce((acc, r) => {
    const next = reviewCard(existingCard, r, now);
    acc[r] = formatInterval(next.interval, r === 1);
    return acc;
  }, {});
}

export function formatInterval(days, isShortAgain = false) {
  if (isShortAgain || days === 0) return '10 mnt';
  if (days === 1) return '1 hari';
  if (days < 30) return `${days} hari`;
  const months = Math.round(days / 30);
  return `${months} bln`;
}

export function getDueCards(srsMap, now = Date.now()) {
  return Object.values(srsMap || {})
    .filter((card) => isDue(card, now))
    .sort((a, b) => (a.dueAt || 0) - (b.dueAt || 0));
}
