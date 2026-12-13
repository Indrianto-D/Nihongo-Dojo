/**
 * Pure Vanilla JS Live Romaji -> Hiragana / Katakana IME Engine.
 * Supports Hepburn & Kunrei inputs, double consonants (tt -> っt),
 * nn / n' -> ん, n + non-vowel/y -> ん, digraphs (sha/kyo/tsu/chi/fu),
 * and seamless passthrough when user already types Kana via OS Japanese IME.
 */

const ROMAJI_TABLE = {
  // 3-char & digraphs
  ltsu: 'っ', xtsu: 'っ',
  kya: 'きゃ', kyu: 'きゅ', kyo: 'きょ',
  gya: 'ぎゃ', gyu: 'ぎゅ', gyo: 'ぎょ',
  sha: 'しゃ', shu: 'しゅ', sho: 'しょ', sya: 'しゃ', syu: 'しゅ', syo: 'しょ',
  ja: 'じゃ', ju: 'じゅ', jo: 'じょ', jya: 'じゃ', jyu: 'じゅ', jyo: 'じょ', zya: 'じゃ', zyu: 'じゅ', zyo: 'じょ',
  cha: 'ちゃ', chu: 'ちゅ', cho: 'ちょ', cya: 'ちゃ', cyu: 'ちゅ', cyo: 'ちょ', tya: 'ちゃ', tyu: 'ちゅ', tyo: 'ちょ',
  nya: 'にゃ', nyu: 'にゅ', nyo: 'にょ',
  hya: 'ひゃ', hyu: 'ひゅ', hyo: 'ひょ',
  bya: 'びゃ', byu: 'びゅ', byo: 'びょ',
  pya: 'ぴゃ', pyu: 'ぴゅ', pyo: 'ぴょ',
  mya: 'みゃ', myu: 'みゅ', myo: 'みょ',
  rya: 'りゃ', ryu: 'りゅ', ryo: 'りょ',
  shi: 'し', chi: 'ち', tsu: 'つ',
  fa: 'ふぁ', fi: 'ふぃ', fe: 'ふぇ', fo: 'ふぉ',
  ti: 'ち', tu: 'つ', si: 'し', zi: 'じ', hu: 'ふ',

  // 2-char standard
  ka: 'か', ki: 'き', ku: 'く', ke: 'け', ko: 'こ',
  ga: 'が', gi: 'ぎ', gu: 'ぐ', ge: 'げ', go: 'ご',
  sa: 'さ', su: 'す', se: 'せ', so: 'そ',
  za: 'ざ', ji: 'じ', zu: 'ず', ze: 'ぜ', zo: 'ぞ',
  ta: 'た', te: 'て', to: 'と',
  da: 'だ', di: 'ぢ', du: 'づ', de: 'で', do: 'ど',
  na: 'な', ni: 'に', nu: 'ぬ', ne: 'ね', no: 'の',
  ha: 'は', hi: 'ひ', fu: 'ふ', he: 'へ', ho: 'ほ',
  ba: 'ば', bi: 'び', bu: 'ぶ', be: 'べ', bo: 'ぼ',
  pa: 'ぱ', pi: 'ぴ', pu: 'ぷ', pe: 'ぺ', po: 'ぽ',
  ma: 'ま', mi: 'み', mu: 'む', me: 'め', mo: 'も',
  ya: 'や', yu: 'ゆ', yo: 'よ',
  ra: 'ら', ri: 'り', ru: 'る', re: 'れ', ro: 'ろ',
  wa: 'わ', wo: 'を',
  nn: 'ん', "n'": 'ん',
  la: 'ぁ', li: 'ぃ', lu: 'ぅ', le: 'ぇ', lo: 'ぉ',
  xa: 'ぁ', xi: 'ぃ', xu: 'ぅ', xe: 'ぇ', xo: 'ぉ',
  lya: 'ゃ', lyu: 'ゅ', lyo: 'ょ', xya: 'ゃ', xyu: 'ゅ', xyo: 'ょ',

  // 1-char vowels & punctuation
  a: 'あ', i: 'い', u: 'う', e: 'え', o: 'お',
  '-': 'ー'
};

const VOWELS = new Set(['a', 'i', 'u', 'e', 'o', 'y']);
const DOUBLE_CONSONANTS = new Set(['k', 'g', 's', 'z', 't', 'd', 'h', 'b', 'p', 'm', 'r', 'f', 'j', 'c', 'w']);

export function romajiToHiragana(input, flushFinalN = false) {
  const src = String(input || '').toLowerCase();
  let out = '';
  let i = 0;

  while (i < src.length) {
    const ch = src[i];

    // Pass through non-ASCII (existing Hiragana/Katakana/Kanji from OS IME)
    if (ch.charCodeAt(0) > 127) {
      out += src[i];
      i++;
      continue;
    }

    // Handle 'n' + 'n' before vowel/y (e.g. konnichiha -> こんにちは, minna -> みんな)
    if (ch === 'n' && src[i + 1] === 'n' && i + 2 < src.length && VOWELS.has(src[i + 2])) {
      out += 'ん';
      i += 1;
      continue;
    }

    // Handle double consonants (e.g. tt -> っt, kk -> っk, tch -> っch)
    if (i + 1 < src.length && DOUBLE_CONSONANTS.has(ch) && src[i + 1] === ch) {
      out += 'っ';
      i++;
      continue;
    }
    if (src.slice(i, i + 3) === 'tch') {
      out += 'っ';
      i++;
      continue;
    }

    // Check longest match (4, 3, 2, 1 chars)
    let matched = false;
    for (let len = 4; len >= 1; len--) {
      if (i + len > src.length) continue;
      const chunk = src.slice(i, i + len);
      if (ROMAJI_TABLE[chunk]) {
        out += ROMAJI_TABLE[chunk];
        i += len;
        matched = true;
        break;
      }
    }
    if (matched) continue;

    // Handle single 'n' before consonant (except y/n/vowel/')
    if (ch === 'n') {
      const next = src[i + 1];
      if (!next) {
        out += flushFinalN ? 'ん' : 'n';
        i++;
        continue;
      }
      if (!VOWELS.has(next) && next !== 'n' && next !== "'") {
        out += 'ん';
        i++;
        continue;
      }
    }

    out += ch;
    i++;
  }

  return out;
}

export function hiraganaToKatakana(str) {
  return String(str || '').replace(/[\u3041-\u3096]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) + 0x60)
  );
}

export function katakanaToHiragana(str) {
  return String(str || '').replace(/[\u30a1-\u30f6]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - 0x60)
  );
}

/**
 * Normalizes user input (Romaji, Hiragana, or Katakana) to Hiragana for comparison.
 */
export function normalizeReadingInput(raw) {
  const kana = romajiToHiragana(String(raw || '').trim(), true);
  return katakanaToHiragana(kana).replace(/[\s・.\-]/g, '');
}

/**
 * Strict reading normalization for Kanji/vocab targets:
 * Converts Katakana (ァ-ヶ) to Hiragana (ぁ-ゖ) and strips KANJIDIC2 okurigana dots/hyphens.
 */
export function normalizeReading(raw) {
  return katakanaToHiragana(String(raw || '').trim()).replace(/[\s・.\-]/g, '');
}

/**
 * Collects ALL accepted Hiragana readings from a Kanji entry's onyomi & kunyomi arrays.
 * Includes full reading (dots stripped) AND stem before okurigana dot (when >= 1 kana).
 */
export function extractKanjiReadings(kanjiObj) {
  if (!kanjiObj) return [];
  const rawList = [...(kanjiObj.onyomi || []), ...(kanjiObj.kunyomi || [])];
  const set = new Set();

  for (const raw of rawList) {
    if (!raw || typeof raw !== 'string') continue;
    const cleanFull = normalizeReading(raw).replace(/[^ぁ-ゖー]/g, '');
    if (cleanFull.length >= 1) set.add(cleanFull);

    if (raw.includes('.')) {
      const stemRaw = raw.split('.')[0];
      const stem = normalizeReading(stemRaw).replace(/[^ぁ-ゖー]/g, '');
      if (stem.length >= 1) set.add(stem);
    }
  }

  return [...set];
}

const KANA_TO_ROMAJI = {
  あ: ['a'], い: ['i'], う: ['u'], え: ['e'], お: ['o'],
  か: ['ka'], き: ['ki'], く: ['ku'], け: ['ke'], こ: ['ko'],
  さ: ['sa'], し: ['shi', 'si'], す: ['su'], せ: ['se'], そ: ['so'],
  た: ['ta'], ち: ['chi', 'ti'], つ: ['tsu', 'tu'], て: ['te'], と: ['to'],
  な: ['na'], に: ['ni'], ぬ: ['nu'], ね: ['ne'], の: ['no'],
  は: ['ha'], ひ: ['hi'], ふ: ['fu', 'hu'], へ: ['he'], ほ: ['ho'],
  ま: ['ma'], み: ['mi'], む: ['mu'], め: ['me'], も: ['mo'],
  や: ['ya'], ゆ: ['yu'], よ: ['yo'],
  ら: ['ra'], り: ['ri'], る: ['ru'], れ: ['re'], ろ: ['ro'],
  わ: ['wa'], を: ['wo', 'o'], ん: ['n', 'nn', "n'"],
  が: ['ga'], ぎ: ['gi'], ぐ: ['gu'], げ: ['ge'], ご: ['go'],
  ざ: ['za'], じ: ['ji', 'zi'], ず: ['zu'], ぜ: ['ze'], ぞ: ['zo'],
  だ: ['da'], ぢ: ['di', 'ji'], づ: ['du', 'zu'], で: ['de'], ど: ['do'],
  ば: ['ba'], び: ['bi'], ぶ: ['bu'], べ: ['be'], ぼ: ['bo'],
  ぱ: ['pa'], ぴ: ['pi'], ぷ: ['pu'], ぺ: ['pe'], ぽ: ['po'],
  きゃ: ['kya'], きゅ: ['kyu'], きょ: ['kyo'],
  しゃ: ['sha', 'sya'], しゅ: ['shu', 'syu'], しょ: ['sho', 'syo'],
  ちゃ: ['cha', 'tya', 'cya'], ちゅ: ['chu', 'tyu', 'cyu'], ちょ: ['cho', 'tyo', 'cyo'],
  にゃ: ['nya'], にゅ: ['nyu'], にょ: ['nyo'],
  ひゃ: ['hya'], ひゅ: ['hyu'], ひょ: ['hyo'],
  みゃ: ['mya'], みゅ: ['myu'], みょ: ['myo'],
  りゃ: ['rya'], りゅ: ['ryu'], りょ: ['ryo'],
  ぎゃ: ['gya'], ぎゅ: ['gyu'], ぎょ: ['gyo'],
  じゃ: ['ja', 'jya', 'zya'], じゅ: ['ju', 'jyu', 'zyu'], じょ: ['jo', 'jyo', 'zyo'],
  びゃ: ['bya'], びゅ: ['byu'], びょ: ['byo'],
  ぴゃ: ['pya'], ぴゅ: ['pyu'], ぴょ: ['pyo'],
  ー: ['-']
};

/**
 * Generates Hepburn & Kunrei Romaji variants for a short Hiragana reading string.
 */
export function hiraganaToRomajiVariants(hiraStr) {
  const s = normalizeReading(hiraStr);
  if (!s) return [];
  let results = [''];
  let i = 0;

  while (i < s.length) {
    const ch = s[i];

    // Sokuon (っ) doubles the next consonant
    if (ch === 'っ' && i + 1 < s.length) {
      const nextTwo = s.slice(i + 1, i + 3);
      const nextOne = s[i + 1];
      const opts = KANA_TO_ROMAJI[nextTwo] || KANA_TO_ROMAJI[nextOne];
      if (opts) {
        const len = KANA_TO_ROMAJI[nextTwo] ? 2 : 1;
        const expanded = [];
        for (const r of results) {
          for (const o of opts) {
            expanded.push(r + o[0] + o);
          }
        }
        results = expanded.slice(0, 16);
        i += 1 + len;
        continue;
      }
    }

    const two = s.slice(i, i + 2);
    let opts = KANA_TO_ROMAJI[two];
    let step = 2;
    if (!opts) {
      opts = KANA_TO_ROMAJI[ch];
      step = 1;
    }

    if (opts) {
      const expanded = [];
      for (const r of results) {
        for (const o of opts) {
          expanded.push(r + o);
        }
      }
      results = expanded.slice(0, 16);
    } else {
      results = results.map((r) => r + ch);
    }
    i += step;
  }

  return [...new Set(results)];
}
