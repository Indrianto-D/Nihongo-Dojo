/**
 * Pure JS Japanese Verb & Adjective Conjugation Engine (T17.2)
 * Supports Godan (u-verbs, including 行く -> いって exception),
 * Ichidan (ru-verbs), Irregular (する, 来る/くる), i-adjectives (いい->よくない), na-adjectives.
 */

const GODAN_ENDINGS = {
  う: { a: 'わ', i: 'い', u: 'う', e: 'え', o: 'お', te: 'って', ta: 'った' },
  く: { a: 'か', i: 'き', u: 'く', e: 'け', o: 'こ', te: 'いて', ta: 'いた' },
  ぐ: { a: 'が', i: 'ぎ', u: 'ぐ', e: 'げ', o: 'ご', te: 'いで', ta: 'いだ' },
  す: { a: 'さ', i: 'し', u: 'す', e: 'せ', o: 'そ', te: 'して', ta: 'した' },
  つ: { a: 'た', i: 'ち', u: 'つ', e: 'て', o: 'と', te: 'って', ta: 'った' },
  ぬ: { a: 'な', i: 'に', u: 'ぬ', e: 'ね', o: 'の', te: 'んで', ta: 'んだ' },
  ぶ: { a: 'ば', i: 'び', u: 'ぶ', e: 'べ', o: 'ぼ', te: 'んで', ta: 'んだ' },
  む: { a: 'ま', i: 'み', u: 'む', e: 'め', o: 'も', te: 'んで', ta: 'んだ' },
  る: { a: 'ら', i: 'り', u: 'る', e: 'れ', o: 'ろ', te: 'って', ta: 'った' }
};

export const CONJUGATION_LABELS = {
  dict: 'Kamus (辞書形)',
  masu: 'Sopan (〜ます)',
  nai: 'Negatif (〜ない)',
  zu: 'Tanpa Melakukan (〜ずに)',
  te: 'Sambung (〜て形)',
  ta: 'Lampau (〜た形)',
  tai: 'Ingin (〜たい)',
  potential: 'Bisa / Potensial',
  passive: 'Pasif (〜られる)',
  causative: 'Kausatif / Menyuruh (〜させる)',
  volitional: 'Ajakan / Niat (〜よう)'
};

export function conjugateWord(dict, group = 'godan', reading = '') {
  const w = String(dict || '').trim();
  if (!w) return {};

  // Irregular する (or compound noun+する like 確認する / 連絡する)
  if (group === 'irregular' && (w === 'する' || w.endsWith('する'))) {
    const prefix = w.slice(0, -2);
    return {
      dict: w,
      masu: `${prefix}します`,
      nai: `${prefix}しない`,
      zu: `${prefix}せずに`,
      te: `${prefix}して`,
      ta: `${prefix}した`,
      tai: `${prefix}したい`,
      potential: `${prefix}できる`,
      passive: `${prefix}される`,
      causative: `${prefix}させる`,
      volitional: `${prefix}しよう`
    };
  }

  // Irregular 来る / くる
  if (group === 'irregular' && (w === '来る' || w === 'くる')) {
    const k = w === '来る' ? '来' : 'く';
    const ki = w === '来る' ? '来' : 'き';
    const ko = w === '来る' ? '来' : 'こ';
    return {
      dict: w,
      masu: `${ki}ます`,
      nai: `${ko}ない`,
      zu: `${ko}ずに`,
      te: `${ki}て`,
      ta: `${ki}た`,
      tai: `${ki}たい`,
      potential: `${ko}られる`,
      passive: `${ko}られる`,
      causative: `${ko}させる`,
      volitional: `${ko}よう`
    };
  }

  // Ichidan (ru-verbs)
  if (group === 'ichidan' && w.endsWith('る')) {
    const stem = w.slice(0, -1);
    return {
      dict: w,
      masu: `${stem}ます`,
      nai: `${stem}ない`,
      zu: `${stem}ずに`,
      te: `${stem}て`,
      ta: `${stem}た`,
      tai: `${stem}たい`,
      potential: `${stem}られる`,
      passive: `${stem}られる`,
      causative: `${stem}させる`,
      volitional: `${stem}よう`
    };
  }

  // Godan (u-verbs)
  if (group === 'godan') {
    const last = w[w.length - 1];
    const row = GODAN_ENDINGS[last];
    if (row) {
      const stem = w.slice(0, -1);
      // Special exception: 行く / いく -> 行って / 行った
      const isIku = w === '行く' || w === 'いく' || reading === 'いく';
      const teForm = isIku ? `${stem}って` : `${stem}${row.te}`;
      const taForm = isIku ? `${stem}った` : `${stem}${row.ta}`;
      const isAru = w === 'ある';

      return {
        dict: w,
        masu: `${stem}${row.i}ます`,
        nai: isAru ? 'ない' : `${stem}${row.a}ない`,
        zu: isAru ? 'なく' : `${stem}${row.a}ずに`,
        te: teForm,
        ta: taForm,
        tai: `${stem}${row.i}たい`,
        potential: `${stem}${row.e}る`,
        passive: `${stem}${row.a}れる`,
        causative: `${stem}${row.a}せる`,
        volitional: `${stem}${row.o}う`
      };
    }
  }

  // i-adjective
  if (group === 'i-adj' && w.endsWith('い')) {
    const isIi = w === 'いい' || w === '良い';
    const stem = isIi ? (w === '良い' ? '良' : 'よ') : w.slice(0, -1);
    return {
      dict: w,
      masu: `${w}です`,
      nai: `${stem}くない`,
      zu: `${stem}くなく`,
      te: `${stem}くて`,
      ta: `${stem}かった`,
      tai: `${stem}くなりたい`,
      potential: `${stem}くなり得る`,
      passive: '—',
      causative: `${stem}くさせる`,
      volitional: `${stem}かろう`
    };
  }

  // na-adjective
  if (group === 'na-adj') {
    const stem = w.endsWith('だ') ? w.slice(0, -1) : w;
    return {
      dict: `${stem}だ`,
      masu: `${stem}です`,
      nai: `${stem}ではない`,
      zu: `${stem}でなく`,
      te: `${stem}で`,
      ta: `${stem}だった`,
      tai: `${stem}になりたい`,
      potential: '—',
      passive: '—',
      causative: `${stem}にさせる`,
      volitional: `${stem}だろう`
    };
  }

  return { dict: w };
}
