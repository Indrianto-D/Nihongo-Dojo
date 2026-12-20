/**
 * Sub-Tab: Lab Linguistik (curriculum)
 * Consolidates 3 high-ROI linguistic mastery tools:
 *  1. Sinonim & Nuansa (類義語) — side-by-side nuance comparator
 *  2. Pitch Accent & Homofon (アクセント) — SVG pitch curve visualizer + minimal pairs
 *  3. Kata Bantu Bilangan (助数詞) — interactive 1-10 counter calculator with rendaku/sokuon highlights
 */
import { escapeHtml, renderSafeRuby, speakJapanese } from '../../core/furigana.js';
import { icon } from '../../core/icons.js';
import { getTabEmblem } from './curriculumVisuals.js';

const SYNONYM_GROUPS = [
  {
    id: 'syn-know',
    title: 'Tahu / Mengerti',
    level: 'N5–N4',
    items: [
      { word: 'わかる (分かる)', rule: 'Memahami konsep, bahasa, atau alasan secara logis.', example_ruby: '<ruby>日本語<rt>にほんご</rt></ruby>が<ruby>分<rt>わ</rt></ruby>かります。', example_id: 'Saya mengerti bahasa Jepang.' },
      { word: 'しる (知る)', rule: 'Mengetahui suatu fakta, orang, atau informasi (sering memakai 知っている).', example_ruby: '<ruby>田中<rt>たなか</rt></ruby>さんを<ruby>知<rt>し</rt></ruby>っていますか。', example_id: 'Apakah Anda kenal/tahu Pak Tanaka?' }
    ],
    tip: 'Jangan bilang 田中さんが分かります untuk "kenal Pak Tanaka". Untuk orang/fakta, pakai 知っている.'
  },
  {
    id: 'syn-think',
    title: 'Berpikir / Menurut saya',
    level: 'N4',
    items: [
      { word: 'おもう (思う)', rule: 'Perasaan, opini spontan, atau impresi pribadi.', example_ruby: 'いいアイデアだと<ruby>思<rt>おも</rt></ruby>います。', example_id: 'Menurut saya itu ide bagus.' },
      { word: 'かんがえる (考える)', rule: 'Memikirkan secara mendalam, menimbang, atau merencanakan.', example_ruby: 'よく<ruby>考<rt>かんが</rt></ruby>えてから<ruby>決<rt>き</rt></ruby>めます。', example_id: 'Saya akan memutuskan setelah berpikir matang.' }
    ],
    tip: '思う lebih ke "merasa/berpendapat", 考える lebih ke proses berpikir aktif/menganalisis.'
  },
  {
    id: 'syn-see',
    title: 'Melihat / Menonton / Memeriksa',
    level: 'N4–N3',
    items: [
      { word: '見る (みる)', rule: 'Melihat secara umum (benda, HP, pemandangan).', example_ruby: '<ruby>資料<rt>しりょう</rt></ruby>を<ruby>見<rt>み</rt></ruby>ました。', example_id: 'Sudah melihat dokumen.' },
      { word: '観る (みる)', rule: 'Menonton karya seni, film, konser, atau pertandingan.', example_ruby: '<ruby>映画<rt>えいが</rt></ruby>を<ruby>観<rt>み</rt></ruby>に<ruby>行<rt>い</rt></ruby>く。', example_id: 'Pergi menonton film.' },
      { word: '診る (みる)', rule: 'Dokter memeriksa pasien.', example_ruby: '<ruby>医者<rt>いしゃ</rt></ruby>に<ruby>診<rt>み</rt></ruby>てもらう。', example_id: 'Diperiksa oleh dokter.' }
    ],
    tip: 'Bacaannya sama-sama みる, tapi Kanji membedakan konteksnya dalam tulisan.'
  },
  {
    id: 'syn-listen',
    title: 'Mendengar / Mendengarkan / Bertanya',
    level: 'N4–N3',
    items: [
      { word: '聞く (きく)', rule: 'Mendengar umum atau bertanya kepada seseorang.', example_ruby: '<ruby>先生<rt>せんせい</rt></ruby>に<ruby>聞<rt>き</rt></ruby>きました。', example_id: 'Saya bertanya kepada guru.' },
      { word: '聴く (きく)', rule: 'Mendengarkan dengan fokus/menikmati (musik, podcast, ceramah).', example_ruby: '<ruby>音楽<rt>おんがく</rt></ruby>を<ruby>聴<rt>き</rt></ruby>いています。', example_id: 'Sedang mendengarkan musik.' }
    ],
    tip: 'Saat mendengarkan musik atau podcast dengan seksama, 聴く jauh lebih tepat.'
  },
  {
    id: 'syn-fast',
    title: 'Cepat (Waktu vs Kecepatan)',
    level: 'N4',
    items: [
      { word: '早い (はやい)', rule: 'Awal / cepat secara waktu (jam, jadwal, bangun pagi).', example_ruby: '<ruby>朝<rt>あさ</rt></ruby><ruby>早<rt>はや</rt></ruby>く<ruby>起<rt>お</rt></ruby>きました。', example_id: 'Bangun pagi-pagi sekali.' },
      { word: '速い (はやい)', rule: 'Cepat secara kecepatan fisik/gerak (kereta, lari, ketik).', example_ruby: '<ruby>新幹線<rt>しんかんせん</rt></ruby>は<ruby>速<rt>はや</rt></ruby>いですね。', example_id: 'Shinkansen cepat ya.' }
    ],
    tip: 'Ingat komponennya: 早 punya matahari 日 (waktu), 速 punya 辶 (bergerak/jalan).'
  },
  {
    id: 'syn-hot',
    title: 'Panas (Cuaca vs Benda)',
    level: 'N5–N4',
    items: [
      { word: '暑い (あつい)', rule: 'Panas suhu udara, ruangan, atau cuaca.', example_ruby: '<ruby>今日<rt>きょう</rt></ruby>はとても<ruby>暑<rt>あつ</rt></ruby>いです。', example_id: 'Hari ini sangat panas.' },
      { word: '熱い (あつい)', rule: 'Panas benda yang disentuh/diminum, atau semangat membara.', example_ruby: '<ruby>熱<rt>あつ</rt></ruby>いお<ruby>茶<rt>ちゃ</rt></ruby>をください。', example_id: 'Tolong teh panas.' }
    ],
    tip: '暑 (udara/matahari) vs 熱 (punya 灬 = api di bawahnya untuk benda panas).'
  },
  {
    id: 'syn-because',
    title: 'Karena (〜から vs 〜ので)',
    level: 'N4',
    items: [
      { word: '〜から', rule: 'Alasan subjektif, penekanan kuat, atau ajakan/perintah.', example_ruby: '<ruby>危<rt>あぶ</rt></ruby>ないから、<ruby>気<rt>き</rt></ruby>をつけて！', example_id: 'Karena bahaya, hati-hati!' },
      { word: '〜ので', rule: 'Alasan objektif, lebih lembut dan sopan (cocok untuk kerja/izin).', example_ruby: '<ruby>体調<rt>たいちょう</rt></ruby>が<ruby>悪<rt>わる</rt></ruby>いので、<ruby>休<rt>やす</rt></ruby>みます。', example_id: 'Karena kurang enak badan, saya izin istirahat.' }
    ],
    tip: 'Di kantor atau saat meminta maaf/izin, 〜ので terdengar jauh lebih sopan daripada 〜から.'
  },
  {
    id: 'syn-meet',
    title: 'Bertemu vs Cocok (会う vs 合う)',
    level: 'N4',
    items: [
      { word: '会う (あう)', rule: 'Bertemu dengan orang.', example_ruby: '<ruby>駅<rt>えき</rt></ruby>で<ruby>友達<rt>ともだち</rt></ruby>に<ruby>会<rt>あ</rt></ruby>う。', example_id: 'Bertemu teman di stasiun.' },
      { word: '合う (あう)', rule: 'Cocok, pas, sesuai (ukuran, jadwal, pendapat).', example_ruby: 'この<ruby>靴<rt>くつ</rt></ruby>はサイズが<ruby>合<rt>あ</rt></ruby>います。', example_id: 'Sepatu ini ukurannya pas.' }
    ],
    tip: 'Keduanya dibaca あう; gunakan 会う untuk manusia dan 合う untuk kecocokan.'
  }
];

// Pitch Accent Minimal Pairs: pattern array of 0 (Low) and 1 (High) per mora + particle drop
const PITCH_PAIRS = [
  {
    id: 'pp-hashi',
    reading: 'はし',
    pair: [
      { word: '橋', meaning: 'Jembatan', type: 'Odaka (尾高)', morae: ['は', 'し', '(が)'], pitch: [0, 1, 0] },
      { word: '箸', meaning: 'Sumpit', type: 'Atamadaka (頭高)', morae: ['は', 'し', '(が)'], pitch: [1, 0, 0] },
      { word: '端', meaning: 'Ujung / Tepi', type: 'Heiban (平板)', morae: ['は', 'し', '(が)'], pitch: [0, 1, 1] }
    ]
  },
  {
    id: 'pp-ame',
    reading: 'あめ',
    pair: [
      { word: '雨', meaning: 'Hujan', type: 'Atamadaka (頭高)', morae: ['あ', 'め', '(が)'], pitch: [1, 0, 0] },
      { word: '飴', meaning: 'Permen', type: 'Heiban (平板)', morae: ['あ', 'め', '(が)'], pitch: [0, 1, 1] }
    ]
  },
  {
    id: 'pp-kaeru',
    reading: 'かえる',
    pair: [
      { word: '帰る', meaning: 'Pulang', type: 'Atamadaka (頭高)', morae: ['か', 'え', 'る'], pitch: [1, 0, 0] },
      { word: '変える', meaning: 'Mengubah', type: 'Heiban (平板)', morae: ['か', 'え', 'る'], pitch: [0, 1, 1] }
    ]
  },
  {
    id: 'pp-hana',
    reading: 'はな',
    pair: [
      { word: '花', meaning: 'Bunga', type: 'Odaka (尾高)', morae: ['は', 'な', '(が)'], pitch: [0, 1, 0] },
      { word: '鼻', meaning: 'Hidung', type: 'Heiban (平板)', morae: ['は', 'な', '(が)'], pitch: [0, 1, 1] }
    ]
  },
  {
    id: 'pp-kiru',
    reading: 'きる',
    pair: [
      { word: '切る', meaning: 'Memotong', type: 'Atamadaka (頭高)', morae: ['き', 'る'], pitch: [1, 0] },
      { word: '着る', meaning: 'Memakai baju', type: 'Heiban (平板)', morae: ['き', 'る'], pitch: [0, 1] }
    ]
  },
  {
    id: 'pp-ima',
    reading: 'いま',
    pair: [
      { word: '今', meaning: 'Sekarang', type: 'Atamadaka (頭高)', morae: ['い', 'ま'], pitch: [1, 0] },
      { word: '居間', meaning: 'Ruang keluarga', type: 'Odaka (尾高)', morae: ['い', 'ま', '(が)'], pitch: [0, 1, 0] }
    ]
  },
  {
    id: 'pp-kumo',
    reading: 'くも',
    pair: [
      { word: '雲', meaning: 'Awan', type: 'Atamadaka (頭高)', morae: ['く', 'も', '(が)'], pitch: [1, 0, 0] },
      { word: '蜘蛛', meaning: 'Laba-laba', type: 'Heiban (平板)', morae: ['く', 'も', '(が)'], pitch: [0, 1, 1] }
    ]
  },
  {
    id: 'pp-sake',
    reading: 'さけ',
    pair: [
      { word: '酒', meaning: 'Sake / Minuman keras', type: 'Heiban (平板)', morae: ['さ', 'け', '(が)'], pitch: [0, 1, 1] },
      { word: '鮭', meaning: 'Ikan salmon', type: 'Atamadaka (頭高)', morae: ['さ', 'け', '(が)'], pitch: [1, 0, 0] }
    ]
  }
];

const COUNTERS = [
  {
    id: 'hon',
    kanji: '本',
    base: 'ほん',
    use: 'Benda panjang (botol, pulpen, payung, kereta)',
    table: [
      { n: 1, kana: 'いっぽん', shift: 'sokuon+p' },
      { n: 2, kana: 'にほん', shift: null },
      { n: 3, kana: 'さんぼん', shift: 'rendaku' },
      { n: 4, kana: 'よんほん', shift: null },
      { n: 5, kana: 'ごほん', shift: null },
      { n: 6, kana: 'ろっぽん', shift: 'sokuon+p' },
      { n: 7, kana: 'ななほん', shift: null },
      { n: 8, kana: 'はっぽん', shift: 'sokuon+p' },
      { n: 9, kana: 'きゅうほん', shift: null },
      { n: 10, kana: 'じゅっぽん', shift: 'sokuon+p' }
    ]
  },
  {
    id: 'hiki',
    kanji: '匹',
    base: 'ひき',
    use: 'Hewan kecil (kucing, anjing, ikan, serangga)',
    table: [
      { n: 1, kana: 'いっぴき', shift: 'sokuon+p' },
      { n: 2, kana: 'にひき', shift: null },
      { n: 3, kana: 'さんびき', shift: 'rendaku' },
      { n: 4, kana: 'よんひき', shift: null },
      { n: 5, kana: 'ごひき', shift: null },
      { n: 6, kana: 'ろっぴき', shift: 'sokuon+p' },
      { n: 7, kana: 'ななひき', shift: null },
      { n: 8, kana: 'はっぴき', shift: 'sokuon+p' },
      { n: 9, kana: 'きゅうひき', shift: null },
      { n: 10, kana: 'じゅっぴき', shift: 'sokuon+p' }
    ]
  },
  {
    id: 'fun',
    kanji: '分',
    base: 'ふん',
    use: 'Menit (waktu)',
    table: [
      { n: 1, kana: 'いっぷん', shift: 'sokuon+p' },
      { n: 2, kana: 'にふん', shift: null },
      { n: 3, kana: 'さんぷん', shift: 'p-shift' },
      { n: 4, kana: 'よんぷん', shift: 'p-shift' },
      { n: 5, kana: 'ごふん', shift: null },
      { n: 6, kana: 'ろっぷん', shift: 'sokuon+p' },
      { n: 7, kana: 'ななふん', shift: null },
      { n: 8, kana: 'はっぷん', shift: 'sokuon+p' },
      { n: 9, kana: 'きゅうふん', shift: null },
      { n: 10, kana: 'じゅっぷん', shift: 'sokuon+p' }
    ]
  },
  {
    id: 'nin',
    kanji: '人',
    base: 'にん',
    use: 'Jumlah orang',
    table: [
      { n: 1, kana: 'ひとり', shift: 'irregular' },
      { n: 2, kana: 'ふたり', shift: 'irregular' },
      { n: 3, kana: 'さんにん', shift: null },
      { n: 4, kana: 'よにん', shift: 'irregular' },
      { n: 5, kana: 'ごにん', shift: null },
      { n: 6, kana: 'ろくにん', shift: null },
      { n: 7, kana: 'ななにん', shift: null },
      { n: 8, kana: 'はちにん', shift: null },
      { n: 9, kana: 'きゅうにん', shift: null },
      { n: 10, kana: 'じゅうにん', shift: null }
    ]
  },
  {
    id: 'kai',
    kanji: '階',
    base: 'かい',
    use: 'Lantai gedung',
    table: [
      { n: 1, kana: 'いっかい', shift: 'sokuon' },
      { n: 2, kana: 'にかい', shift: null },
      { n: 3, kana: 'さんがい', shift: 'rendaku' },
      { n: 4, kana: 'よんかい', shift: null },
      { n: 5, kana: 'ごかい', shift: null },
      { n: 6, kana: 'ろっかい', shift: 'sokuon' },
      { n: 7, kana: 'ななかい', shift: null },
      { n: 8, kana: 'はっかい', shift: 'sokuon' },
      { n: 9, kana: 'きゅうかい', shift: null },
      { n: 10, kana: 'じゅっかい', shift: 'sokuon' }
    ]
  },
  {
    id: 'hai',
    kanji: '杯',
    base: 'はい',
    use: 'Gelas, cangkir, mangkuk minuman/makanan',
    table: [
      { n: 1, kana: 'いっぱい', shift: 'sokuon+p' },
      { n: 2, kana: 'にはい', shift: null },
      { n: 3, kana: 'さんばい', shift: 'rendaku' },
      { n: 4, kana: 'よんはい', shift: null },
      { n: 5, kana: 'ごはい', shift: null },
      { n: 6, kana: 'ろっぱい', shift: 'sokuon+p' },
      { n: 7, kana: 'ななはい', shift: null },
      { n: 8, kana: 'はっぱい', shift: 'sokuon+p' },
      { n: 9, kana: 'きゅうはい', shift: null },
      { n: 10, kana: 'じゅっぱい', shift: 'sokuon+p' }
    ]
  },
  {
    id: 'satsu',
    kanji: '冊',
    base: 'さつ',
    use: 'Buku, majalah, buku catatan',
    table: [
      { n: 1, kana: 'いっさつ', shift: 'sokuon' },
      { n: 2, kana: 'にさつ', shift: null },
      { n: 3, kana: 'さんさつ', shift: null },
      { n: 4, kana: 'よんさつ', shift: null },
      { n: 5, kana: 'ごさつ', shift: null },
      { n: 6, kana: 'ろくさつ', shift: null },
      { n: 7, kana: 'ななさつ', shift: null },
      { n: 8, kana: 'はっさつ', shift: 'sokuon' },
      { n: 9, kana: 'きゅうさつ', shift: null },
      { n: 10, kana: 'じゅっさつ', shift: 'sokuon' }
    ]
  },
  {
    id: 'ko',
    kanji: '個',
    base: 'こ',
    use: 'Benda kecil bulat/umum (apel, kotak kecil)',
    table: [
      { n: 1, kana: 'いっこ', shift: 'sokuon' },
      { n: 2, kana: 'にこ', shift: null },
      { n: 3, kana: 'さんこ', shift: null },
      { n: 4, kana: 'よんこ', shift: null },
      { n: 5, kana: 'ごこ', shift: null },
      { n: 6, kana: 'ろっこ', shift: 'sokuon' },
      { n: 7, kana: 'ななこ', shift: null },
      { n: 8, kana: 'はっこ', shift: 'sokuon' },
      { n: 9, kana: 'きゅうこ', shift: null },
      { n: 10, kana: 'じゅっこ', shift: 'sokuon' }
    ]
  }
];

function renderPitchSvg(morae, pitch) {
  const stepX = 36;
  const padX = 20;
  const width = padX * 2 + (morae.length - 1) * stepX;
  const highY = 12;
  const lowY = 30;
  const pts = pitch.map((p, i) => ({ x: padX + i * stepX, y: p ? highY : lowY, isParticle: morae[i].startsWith('(') }));
  const lineD = pts.map((pt, i) => `${i === 0 ? 'M' : 'L'}${pt.x},${pt.y}`).join(' ');

  return `
    <svg width="${width}" height="52" viewBox="0 0 ${width} 52" aria-hidden="true" style="display: block;">
      <path d="${lineD}" fill="none" stroke="var(--color-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      ${pts
        .map(
          (pt, i) => `
          <circle cx="${pt.x}" cy="${pt.y}" r="4" fill="${pt.isParticle ? 'var(--color-surface-solid)' : 'var(--color-primary)'}" stroke="var(--color-primary)" stroke-width="1.8"/>
          <text x="${pt.x}" y="47" text-anchor="middle" font-size="11.5" font-weight="600" fill="${pt.isParticle ? 'var(--color-text-muted)' : 'var(--color-text)'}" font-family="var(--font-jp)">${escapeHtml(morae[i])}</text>
        `
        )
        .join('')}
    </svg>
  `;
}

const IRREGULAR_DATES = [
  { d: '1日', kana: 'ついたち', note: 'Tanggal 1' },
  { d: '2日', kana: 'ふつか', note: 'Tanggal 2' },
  { d: '3日', kana: 'みっか', note: 'Tanggal 3' },
  { d: '4日', kana: 'よっか', note: 'Tanggal 4' },
  { d: '5日', kana: 'いつか', note: 'Tanggal 5' },
  { d: '6日', kana: 'むいか', note: 'Tanggal 6' },
  { d: '7日', kana: 'なのか', note: 'Tanggal 7' },
  { d: '8日', kana: 'ようか', note: 'Tanggal 8' },
  { d: '9日', kana: 'ここのか', note: 'Tanggal 9' },
  { d: '10日', kana: 'とおか', note: 'Tanggal 10' },
  { d: '14日', kana: 'じゅうよっか', note: 'Tanggal 14' },
  { d: '20日', kana: 'はつか', note: 'Tanggal 20' },
  { d: '24日', kana: 'にじゅうよっか', note: 'Tanggal 24' }
];

function numberUnder10000ToKana(n) {
  const digits = ['', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう'];
  const hundreds = ['', 'ひゃく', 'にひゃく', 'さんびゃく', 'よんひゃく', 'ごひゃく', 'ろっぴゃく', 'ななひゃく', 'はっぴゃく', 'きゅうひゃく'];
  const thousands = ['', 'せん', 'にせん', 'さんぜん', 'よんせん', 'ごせん', 'ろくせん', 'ななせん', 'はっせん', 'きゅうせん'];
  let out = '';
  const th = Math.floor(n / 1000);
  const hu = Math.floor((n % 1000) / 100);
  const te = Math.floor((n % 100) / 10);
  const on = n % 10;
  if (th) out += thousands[th];
  if (hu) out += hundreds[hu];
  if (te) out += (te === 1 ? '' : digits[te]) + 'じゅう';
  if (on) out += digits[on];
  return out;
}

function formatJapaneseNumber(rawVal) {
  const n = Math.max(0, Math.min(999999999999, Math.floor(Number(rawVal) || 0)));
  if (n === 0) return { kanjiGroup: '0', kana: 'ぜろ', yenKana: 'ぜろえん', chunks: ['0'] };
  const oku = Math.floor(n / 100000000);
  const man = Math.floor((n % 100000000) / 10000);
  const rem = n % 10000;
  const kanjiParts = [];
  const kanaParts = [];
  if (oku) {
    kanjiParts.push(`${oku}億`);
    kanaParts.push(`${numberUnder10000ToKana(oku)}おく`);
  }
  if (man) {
    kanjiParts.push(`${man}万`);
    kanaParts.push(`${numberUnder10000ToKana(man)}まん`);
  }
  if (rem) {
    kanjiParts.push(String(rem));
    kanaParts.push(numberUnder10000ToKana(rem));
  }
  const kana = kanaParts.join(' ');
  return {
    kanjiGroup: kanjiParts.join(' '),
    kana,
    yenKana: `${kana.replace(/\s+/g, '')}えん`,
    chunks: kanjiParts
  };
}

export function getLinguisticsSearchIndex() {
  return {
    synonyms: SYNONYM_GROUPS.map((g) => ({
      title: `${g.title} (${g.items.map((i) => i.word.split(' ')[0]).join(' / ')})`,
      meta: g.tip,
      hay: `${g.title} ${g.items.map((i) => `${i.word} ${i.rule}`).join(' ')}`.toLowerCase(),
      sub: 'synonyms'
    })),
    pitch: PITCH_PAIRS.map((p) => ({
      title: `Pitch Accent: ${p.reading} (${p.pair.map((x) => `${x.word}=${x.meaning}`).join(' / ')})`,
      meta: 'Pasangan homofon & kurva nada',
      hay: `${p.reading} ${p.pair.map((x) => `${x.word} ${x.meaning} ${x.type}`).join(' ')}`.toLowerCase(),
      sub: 'pitch'
    })),
    counters: COUNTERS.map((c) => ({
      title: `Kata Bantu Bilangan ${c.kanji} (${c.base})`,
      meta: c.use,
      hay: `${c.kanji} ${c.base} ${c.use} ${c.table.map((t) => t.kana).join(' ')}`.toLowerCase(),
      sub: 'counters'
    }))
  };
}

function buildQuickLinguisticsQuiz() {
  const bank = [
    {
      topic: 'Sinonim',
      prompt: 'Untuk mengatakan "Saya kenal Pak Tanaka", kata kerja mana yang tepat?',
      options: ['田中さんを知っています', '田中さんが分かります', '田中さんを観ています', '田中さんを聴いています'],
      answer: 0,
      explain: 'Mengetahui orang/fakta memakai 知っている, bukan 分かる.'
    },
    {
      topic: 'Sinonim',
      prompt: 'Saat izin cuti/sakit ke atasan di kantor, penghubung "karena" mana yang lebih sopan?',
      options: ['体調が悪いので、休みます', '体調が悪いから、休みます', '体調が速いので、休みます', '体調が熱いから、休みます'],
      answer: 0,
      explain: '〜ので lebih lembut dan objektif, cocok untuk situasi kerja & izin.'
    },
    {
      topic: 'Pitch Accent',
      prompt: 'Kata 「はし」 dengan nada Atamadaka (HA-shi, tinggi di awal lalu turun) berarti…',
      options: ['箸 (Sumpit)', '橋 (Jembatan)', '端 (Ujung)', '花 (Bunga)'],
      answer: 0,
      explain: '箸 (sumpit) = Atamadaka (HA-shi); 橋 (jembatan) = Odaka (ha-SHI-ga turun).'
    },
    {
      topic: 'Kata Bantu Bilangan',
      prompt: 'Bagaimana bacaan yang tepat untuk 「3本」 (3 botol/pulpen)?',
      options: ['さんぼん', 'さんほん', 'さんぽん', 'みっほん'],
      answer: 0,
      explain: '3本 mengalami rendaku (h → b): さんぼん.'
    },
    {
      topic: 'Kata Bantu Bilangan',
      prompt: 'Bagaimana bacaan yang tepat untuk 「6分」 (6 menit)?',
      options: ['ろっぷん', 'ろくふん', 'ろくぶん', 'ろっぶん'],
      answer: 0,
      explain: '6分 mengalami sokuon + p-shift: ろっぷん.'
    },
    {
      topic: 'Angka & Tanggal',
      prompt: 'Berapakah nilai 「15万円」 dalam angka biasa?',
      options: ['¥150.000', '¥15.000', '¥1.500.000', '¥1.500'],
      answer: 0,
      explain: '1万 = 10.000, maka 15万 = 15 × 10.000 = ¥150.000.'
    },
    {
      topic: 'Angka & Tanggal',
      prompt: 'Bagaimana bacaan yang benar untuk tanggal 「20日」?',
      options: ['はつか', 'にじゅうにち', 'ふつか', 'とおか'],
      answer: 0,
      explain: 'Tanggal 20 memiliki bacaan khusus tidak beraturan: はつか.'
    }
  ];
  return bank.sort(() => Math.random() - 0.5).slice(0, 5);
}

export function createLinguisticsLabController({ store, realJapanese = null, initialSub = 'synonyms', onRender }) {
  const realData = realJapanese || { contractions: [], slang: [], fillers: [] };
  const hasRealJp = (realData.contractions?.length || 0) + (realData.slang?.length || 0) + (realData.fillers?.length || 0) > 0;
  const st = {
    sub: ['synonyms', 'pitch', 'counters', 'numbers', 'real_japanese'].includes(initialSub) ? initialSub : 'synonyms',
    realSub: 'contractions', // 'contractions' | 'slang' | 'fillers'
    counterId: 'hon',
    counterNum: 3,
    numInput: '150000',
    quizActive: false,
    quizList: [],
    quizIdx: 0,
    quizAns: null,
    quizScore: 0
  };

  function renderHtml() {
    const activeCounter = COUNTERS.find((c) => c.id === st.counterId) || COUNTERS[0];
    const activeRow = activeCounter.table.find((r) => r.n === st.counterNum) || activeCounter.table[0];
    const numInfo = formatJapaneseNumber(st.numInput);

    if (st.quizActive) {
      const done = st.quizIdx >= st.quizList.length;
      if (done) {
        return `
          <div class="card" style="max-width: 620px; margin: 0 auto; text-align: center;">
            <h2 class="page-title">Uji Kilat Lab Linguistik Selesai</h2>
            <p class="page-subtitle mb-4">Skor Anda: <strong>${st.quizScore}/${st.quizList.length}</strong> benar</p>
            <div class="flex justify-center gap-2">
              <button id="btn-ling-quiz-start" class="btn btn-primary btn-sm">Ulangi 5 Soal</button>
              <button id="btn-ling-quiz-exit" class="btn btn-sm">Kembali ke Materi</button>
            </div>
          </div>
        `;
      }
      const q = st.quizList[st.quizIdx];
      return `
        <div class="card" style="max-width: 680px; margin: 0 auto;">
          <div class="flex items-center justify-between gap-2 mb-3">
            <strong class="text-xs">Uji Kilat Lab Linguistik (${st.quizIdx + 1}/${st.quizList.length}) · ${escapeHtml(q.topic)}</strong>
            <button id="btn-ling-quiz-exit" class="btn btn-ghost btn-sm">Tutup</button>
          </div>
          <div style="font-size: 16px; font-weight: 700; margin-bottom: 14px;">${escapeHtml(q.prompt)}</div>
          <div class="choice-grid">
            ${q.options
              .map((opt, idx) => {
                let cls = 'choice-btn';
                if (st.quizAns !== null) {
                  if (idx === q.answer) cls += ' correct';
                  else if (idx === st.quizAns) cls += ' wrong';
                }
                return `<button class="${cls}" data-ling-qopt="${idx}" ${st.quizAns !== null ? 'disabled' : ''}><span class="jp font-bold">${escapeHtml(opt)}</span></button>`;
              })
              .join('')}
          </div>
          ${
            st.quizAns !== null
              ? `<div class="callout ${st.quizAns === q.answer ? 'success' : 'danger'} mt-3 text-xs">
                   <strong>${st.quizAns === q.answer ? 'Tepat! (+10 XP)' : 'Kurang tepat.'}</strong> ${escapeHtml(q.explain)}
                 </div>
                 <div class="flex justify-end mt-3">
                   <button id="btn-ling-quiz-next" class="btn btn-primary btn-sm">${st.quizIdx + 1 >= st.quizList.length ? 'Lihat Skor' : 'Soal Berikutnya →'}</button>
                 </div>`
              : ''
          }
        </div>
      `;
    }

    return `
      <div class="filter-toolbar">
        <div class="tabs ling-sub-tabs" role="tablist">
          <button class="tab-btn ling-sub-tab ${st.sub === 'synonyms' ? 'active' : ''}" data-ling-sub="synonyms">${getTabEmblem('synonyms', 14)} Sinonim & Nuansa (${SYNONYM_GROUPS.length})</button>
          <button class="tab-btn ling-sub-tab ${st.sub === 'pitch' ? 'active' : ''}" data-ling-sub="pitch">${getTabEmblem('pitch', 14)} Pitch Accent (${PITCH_PAIRS.length})</button>
          <button class="tab-btn ling-sub-tab ${st.sub === 'counters' ? 'active' : ''}" data-ling-sub="counters">${getTabEmblem('counters', 14)} Satuan (${COUNTERS.length})</button>
          <button class="tab-btn ling-sub-tab ${st.sub === 'numbers' ? 'active' : ''}" data-ling-sub="numbers">${getTabEmblem('numbers', 14)} Angka, ¥ & Tanggal</button>
          ${hasRealJp ? `<button class="tab-btn ling-sub-tab ${st.sub === 'real_japanese' ? 'active' : ''}" data-ling-sub="real_japanese">${getTabEmblem('real_japanese', 14)} Real Japanese</button>` : ''}
        </div>
        <button id="btn-ling-quiz-start" class="btn btn-primary btn-sm">${icon('zap', 13)} Uji Kilat 5 Soal</button>
      </div>

      ${
        st.sub === 'synonyms'
          ? `<div class="grid-2 stagger-in" style="gap: 14px;">
               ${SYNONYM_GROUPS.map(
                 (g) => `
                 <article class="card card-compact card-interactive">
                   <div class="flex items-center justify-between gap-2 mb-2">
                     <strong style="font-size: 14.5px;">${escapeHtml(g.title)}</strong>
                     <span class="badge">${escapeHtml(g.level)}</span>
                   </div>
                   <div class="flex flex-col gap-2 mb-2">
                     ${g.items
                       .map(
                         (it, idx) => `
                         <div class="card-inset" style="padding: 9px 11px;">
                           <div class="flex items-center justify-between gap-2">
                             <strong class="jp" style="font-size: 14.5px; color: var(--color-primary);">${escapeHtml(it.word)}</strong>
                             <button class="btn btn-ghost btn-icon" style="width: 24px; height: 24px;" data-ling-speak="${escapeHtml(it.example_ruby)}" title="Ucapkan contoh">${icon('volume', 12)}</button>
                           </div>
                           <div class="text-xs text-muted mt-1">${escapeHtml(it.rule)}</div>
                           <div class="jp text-sm mt-1">${renderSafeRuby(it.example_ruby)}</div>
                           <div class="text-xs text-muted">"${escapeHtml(it.example_id)}"</div>
                         </div>
                       `
                       )
                       .join('')}
                   </div>
                   <div class="text-xs" style="color: var(--color-primary); font-weight: 600;">Tips: ${escapeHtml(g.tip)}</div>
                 </article>
               `
               ).join('')}
             </div>`
          : st.sub === 'pitch'
          ? `<div class="grid-2 stagger-in" style="gap: 14px;">
               ${PITCH_PAIRS.map(
                 (grp) => `
                 <article class="card card-compact card-interactive">
                   <div class="flex items-center justify-between gap-2 mb-3">
                     <div class="flex items-center gap-2">
                       <span class="jp-serif" style="font-size: 19px; font-weight: 700; color: var(--color-primary);">${escapeHtml(grp.reading)}</span>
                       <span class="text-xs text-muted">Homofon (${grp.pair.length} arti)</span>
                     </div>
                     <a class="btn btn-ghost btn-sm" style="font-size: 11px; padding: 2px 8px;" href="https://forvo.com/word/${encodeURIComponent(grp.reading)}/#ja" target="_blank" rel="noopener noreferrer">Forvo Native ↗</a>
                   </div>
                   <div class="flex flex-col gap-2">
                     ${grp.pair
                       .map(
                         (p) => `
                         <div class="card-inset flex items-center justify-between gap-3 flex-wrap" style="padding: 8px 12px;">
                           <div>
                             <div class="flex items-center gap-2">
                               <strong class="jp-serif" style="font-size: 18px;">${escapeHtml(p.word)}</strong>
                               <span class="text-sm font-bold">${escapeHtml(p.meaning)}</span>
                             </div>
                             <div class="text-xs text-muted">${escapeHtml(p.type)}</div>
                           </div>
                           ${renderPitchSvg(p.morae, p.pitch)}
                         </div>
                       `
                       )
                       .join('')}
                   </div>
                 </article>
               `
               ).join('')}
             </div>`
          : st.sub === 'counters'
          ? `<div class="split-pane-balanced tab-stage-enter">
               <section class="card card-compact">
                 <div class="text-xs font-bold text-muted mb-2">1. PILIH SATUAN (助数詞)</div>
                 <div class="grid-2 mb-4" style="gap: 8px;">
                   ${COUNTERS.map(
                     (c) => `
                     <button class="choice-btn ${c.id === activeCounter.id ? 'selected' : ''}" data-cnt-id="${c.id}" style="padding: 9px 11px;">
                       <span class="jp-serif" style="font-size: 22px; font-weight: 700; color: var(--color-primary);">${c.kanji}</span>
                       <div style="min-width: 0;">
                         <div class="text-xs font-bold">${c.base}</div>
                         <div class="text-xs text-muted" style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeHtml(c.use.split('(')[0].trim())}</div>
                       </div>
                     </button>
                   `
                   ).join('')}
                 </div>

                 <div class="text-xs font-bold text-muted mb-2">2. PILIH ANGKA (1–10)</div>
                 <div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px;">
                   ${activeCounter.table
                     .map(
                       (r) => `
                       <button class="btn btn-sm ${r.n === st.counterNum ? 'btn-primary' : ''}" data-cnt-num="${r.n}" style="justify-content: center; ${r.shift && r.n !== st.counterNum ? 'border-color: rgba(200, 75, 49, 0.45); color: var(--color-hanko-text);' : ''}">
                         ${r.n}
                       </button>
                     `
                     )
                     .join('')}
                 </div>
               </section>

               <section class="card">
                 <div class="flex items-start justify-between gap-3 mb-3 flex-wrap">
                   <div>
                     <div class="text-xs text-muted">${escapeHtml(activeCounter.use)}</div>
                     <div class="flex items-baseline gap-3 mt-1">
                       <span class="jp-serif" style="font-size: 40px; font-weight: 700; color: var(--color-primary); line-height: 1.1;">${activeRow.n}${activeCounter.kanji}</span>
                       <span class="jp" style="font-size: 24px; font-weight: 700;">${escapeHtml(activeRow.kana)}</span>
                     </div>
                   </div>
                   <div class="flex items-center gap-2">
                     ${activeRow.shift ? `<span class="badge badge-hanko">Perubahan Bunyi (${escapeHtml(activeRow.shift)})</span>` : `<span class="badge">Reguler</span>`}
                     <button class="btn btn-soft btn-sm" data-ling-speak="${escapeHtml(activeRow.kana)}">${icon('volume', 14)} Putar</button>
                   </div>
                 </div>

                 <div class="text-xs font-bold text-muted mb-2">TABEL LENGKAP 1–10 (TANDA MERAH = BERUBAH BUNYI)</div>
                 <div class="grid-2" style="gap: 7px;">
                   ${activeCounter.table
                     .map(
                       (r) => `
                       <button class="card-inset flex items-center justify-between gap-2" data-cnt-num="${r.n}" style="padding: 8px 11px; cursor: pointer; text-align: left; border-color: ${r.n === st.counterNum ? 'var(--color-primary)' : r.shift ? 'rgba(200, 75, 49, 0.35)' : 'var(--color-border)'}; background: ${r.n === st.counterNum ? 'var(--color-primary-tint)' : 'var(--color-surface-subtle)'};">
                         <strong class="jp-serif" style="font-size: 16px;">${r.n}${activeCounter.kanji}</strong>
                         <span class="jp font-bold" style="color: ${r.shift ? 'var(--color-hanko-text)' : 'var(--color-text)'};">${escapeHtml(r.kana)}</span>
                       </button>
                     `
                     )
                     .join('')}
                 </div>
               </section>
             </div>`
          : st.sub === 'numbers'
          ? `<div class="split-pane-balanced tab-stage-enter">
               <section class="card card-compact">
                 <strong style="font-size: 14px;">Konverter Angka & Harga Yen (4-Digit 万・億)</strong>
                 <p class="text-xs text-muted mt-1 mb-3">Angka Jepang dikelompokkan per 4 digit: <strong>1万 = 10.000</strong>, <strong>1億 = 100.000.000</strong>.</p>
                 <input id="ling-num-input" type="number" min="0" max="999999999999" class="input mb-2" style="font-size: 16px; font-weight: 700;" value="${escapeHtml(st.numInput)}" placeholder="Masukkan angka..." />
                 <div class="flex items-center gap-1 flex-wrap mb-3">
                   ${['1500', '12000', '150000', '2500000', '100000000']
                     .map((v) => `<button class="btn btn-sm ${st.numInput === v ? 'btn-primary' : ''}" data-num-preset="${v}">¥${Number(v).toLocaleString('id-ID')}</button>`)
                     .join('')}
                 </div>
                 <div class="card-inset" style="padding: 14px;">
                   <div class="flex items-center justify-between gap-2 mb-1">
                     <span class="text-xs text-muted">Pengelompokan Jepang</span>
                     <button class="btn btn-soft btn-sm" data-ling-speak="${escapeHtml(numInfo.yenKana)}">${icon('volume', 13)} Putar ¥</button>
                   </div>
                   <div class="jp-serif" style="font-size: 28px; font-weight: 700; color: var(--color-primary);">${escapeHtml(numInfo.kanjiGroup)}円</div>
                   <div class="jp text-sm font-bold mt-1">${escapeHtml(numInfo.kana)} えん</div>
                   <div class="text-xs text-muted mt-1">Nilai: ¥${Number(st.numInput || 0).toLocaleString('id-ID')}</div>
                 </div>
               </section>

               <section class="card card-compact">
                 <strong style="font-size: 14px;">Tanggal Tidak Beraturan (日付)</strong>
                 <p class="text-xs text-muted mt-1 mb-3">Klik kartu untuk mendengar pelafalan tanggal 1–10, 14, 20, dan 24.</p>
                 <div class="grid-3" style="gap: 7px;">
                   ${IRREGULAR_DATES.map(
                     (dt) => `
                     <button class="card-inset card-interactive" data-ling-speak="${escapeHtml(dt.kana)}" style="padding: 8px 10px; text-align: left; cursor: pointer;">
                       <div class="flex items-center justify-between">
                         <strong class="jp-serif" style="font-size: 16px; color: var(--color-primary);">${dt.d}</strong>
                         <span class="text-xs text-muted">${dt.note.replace('Tanggal ', 'Tgl ')}</span>
                       </div>
                       <div class="jp text-sm font-bold mt-1">${dt.kana}</div>
                     </button>
                   `
                   ).join('')}
                 </div>
               </section>
             </div>`
          : `
            <div class="flex items-center gap-2 flex-wrap mb-3">
              <button class="btn btn-sm ${st.realSub === 'contractions' ? 'btn-primary' : ''}" data-real-sub="contractions">Buku Teks vs Kasual (${(realData.contractions || []).length})</button>
              <button class="btn btn-sm ${st.realSub === 'slang' ? 'btn-primary' : ''}" data-real-sub="slang">Slang & Batas Sopan (${(realData.slang || []).length})</button>
              <button class="btn btn-sm ${st.realSub === 'fillers' ? 'btn-primary' : ''}" data-real-sub="fillers">Filler / Aizuchi (${(realData.fillers || []).length})</button>
            </div>
            ${
              st.realSub === 'contractions'
                ? `<div class="grid-2" style="gap: 14px;">
                     ${(realData.contractions || [])
                       .map(
                         (c) => `
                         <article class="card card-compact ono-card">
                           <div class="font-bold text-sm mb-2">${escapeHtml(c.meaning_id)}</div>
                           <div class="realjp-compare-grid mb-2">
                             <div class="realjp-col-box">
                               <span class="text-xs font-bold text-muted">BUKU TEKS</span>
                               <div class="jp font-bold" style="font-size: 16px;">${renderSafeRuby(c.textbook_ruby)}</div>
                               <div class="jp text-xs text-muted">${renderSafeRuby(c.example_textbook_ruby)}</div>
                             </div>
                             <div class="realjp-arrow-mid" aria-hidden="true">→</div>
                             <div class="realjp-col-box is-casual">
                               <div class="flex items-center justify-between gap-1">
                                 <span class="text-xs font-bold" style="color: var(--color-primary);">OBROLAN NYATA</span>
                                 <button class="btn btn-ghost btn-icon" style="width: 22px; height: 22px;" data-ling-speak="${escapeHtml(c.example_casual_ruby)}" title="Ucapkan bentuk kasual">${icon('volume', 12)}</button>
                               </div>
                               <div class="jp font-bold" style="font-size: 16px; color: var(--color-primary);">${renderSafeRuby(c.casual_ruby)}</div>
                               <div class="jp text-xs">${renderSafeRuby(c.example_casual_ruby)}</div>
                             </div>
                           </div>
                           <div class="text-xs text-muted"><em>"${escapeHtml(c.example_id)}"</em> — ${escapeHtml(c.note_id)}</div>
                         </article>
                       `
                       )
                       .join('')}
                   </div>`
                : st.realSub === 'slang'
                ? `<div class="grid-2" style="gap: 14px;">
                     ${(realData.slang || [])
                       .map((s) => {
                         const safetyBadge = s.safety === 'never_boss' ? 'badge-hanko' : s.safety === 'sns_only' ? 'badge-amber' : 'badge-success';
                         return `
                           <article class="card card-compact ono-card">
                             <div class="flex items-center justify-between gap-2 mb-1 flex-wrap">
                               <strong class="jp-serif" style="font-size: 20px; color: var(--color-primary);">${escapeHtml(s.term)}</strong>
                               <span class="badge ${safetyBadge}">${escapeHtml(s.safety_label)}</span>
                             </div>
                             <div class="font-bold text-sm mb-1">${escapeHtml(s.meaning_id)}</div>
                             <p class="text-xs text-muted mb-2">${escapeHtml(s.nuance_id)}</p>
                             <div class="card-inset" style="padding: 8px 11px;">
                               <div class="flex items-start justify-between gap-2">
                                 <div class="jp text-sm font-bold">${renderSafeRuby(s.example_ruby)}</div>
                                 <button class="btn btn-ghost btn-icon" style="width: 24px; height: 24px; flex-shrink: 0;" data-ling-speak="${escapeHtml(s.example_ruby)}" title="Ucapkan contoh">${icon('volume', 12)}</button>
                               </div>
                               <div class="text-xs text-muted mt-1">${escapeHtml(s.example_id)}</div>
                             </div>
                           </article>
                         `;
                       })
                       .join('')}
                   </div>`
                : `<div class="grid-2" style="gap: 14px;">
                     ${(realData.fillers || [])
                       .map(
                         (f) => `
                         <article class="card card-compact ono-card">
                           <div class="flex items-center justify-between gap-2 mb-1">
                             <strong class="jp-serif" style="font-size: 19px; color: var(--color-primary);">${escapeHtml(f.term)}</strong>
                             <button class="btn btn-ghost btn-icon" style="width: 24px; height: 24px;" data-ling-speak="${escapeHtml(f.example_ruby)}" title="Ucapkan contoh">${icon('volume', 12)}</button>
                           </div>
                           <div class="font-bold text-xs mb-1" style="color: var(--color-text-secondary);">${escapeHtml(f.role_id)}</div>
                           <p class="text-xs text-muted mb-2">${escapeHtml(f.nuance_id)}</p>
                           <div class="card-inset" style="padding: 8px 11px;">
                             <div class="jp text-sm font-bold">${renderSafeRuby(f.example_ruby)}</div>
                             <div class="text-xs text-muted mt-1">${escapeHtml(f.example_id)}</div>
                           </div>
                         </article>
                       `
                       )
                       .join('')}
                   </div>`
            }
          `
      }
    `;
  }

  function bind(container) {
    container.querySelectorAll('[data-ling-sub]').forEach((btn) => {
      btn.addEventListener('click', () => {
        st.sub = btn.dataset.lingSub;
        onRender();
      });
    });
    container.querySelectorAll('[data-real-sub]').forEach((btn) => {
      btn.addEventListener('click', () => {
        st.realSub = btn.dataset.realSub;
        onRender();
      });
    });
    container.querySelector('#btn-ling-quiz-start')?.addEventListener('click', () => {
      st.quizActive = true;
      st.quizList = buildQuickLinguisticsQuiz();
      st.quizIdx = 0;
      st.quizAns = null;
      st.quizScore = 0;
      onRender();
    });
    container.querySelector('#btn-ling-quiz-exit')?.addEventListener('click', () => {
      st.quizActive = false;
      onRender();
    });
    container.querySelectorAll('[data-ling-qopt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (st.quizAns !== null) return;
        const idx = Number(btn.dataset.lingQopt);
        const q = st.quizList[st.quizIdx];
        st.quizAns = idx;
        if (q && idx === q.answer) {
          st.quizScore += 1;
          store?.awardXp(10, `Lab Linguistik · ${q.topic}`);
          store?.progressQuest('quiz_correct', 1);
        }
        onRender();
      });
    });
    container.querySelector('#btn-ling-quiz-next')?.addEventListener('click', () => {
      st.quizIdx += 1;
      st.quizAns = null;
      onRender();
    });
    const numInp = container.querySelector('#ling-num-input');
    if (numInp) {
      numInp.addEventListener('input', (e) => {
        st.numInput = e.target.value;
        const pos = e.target.selectionStart;
        onRender();
        const nextEl = container.querySelector('#ling-num-input');
        if (nextEl) { nextEl.focus(); try { nextEl.setSelectionRange(pos, pos); } catch {} }
      });
    }
    container.querySelectorAll('[data-num-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        st.numInput = btn.dataset.numPreset;
        onRender();
      });
    });
    container.querySelectorAll('[data-ling-speak]').forEach((btn) => {
      btn.addEventListener('click', () => speakJapanese(btn.dataset.lingSpeak));
    });
    container.querySelectorAll('[data-cnt-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        st.counterId = btn.dataset.cntId;
        onRender();
      });
    });
    container.querySelectorAll('[data-cnt-num]').forEach((btn) => {
      btn.addEventListener('click', () => {
        st.counterNum = Number(btn.dataset.cntNum);
        onRender();
      });
    });
  }

  return { renderHtml, bind };
}
