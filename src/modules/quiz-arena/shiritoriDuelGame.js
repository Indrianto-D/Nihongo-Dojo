/**
 * Game 4: Shiritori Duel (しりとり対決)
 * Japanese word-chain duel against a bot by JLPT tier with classic "ん" ending penalty.
 */
import { escapeHtml } from '../../core/furigana.js';
import { hankoSeal } from '../../core/icons.js';
import { katakanaToHiragana, romajiToHiragana } from '../../core/romajiIme.js';
import { playSfx } from '../../core/sfx.js';
import { shiritoriFighterSvg } from './arenaArt.js';
import { getComboAuraClass, showTransitionBanner, spawnFloatPopup, spawnParticleBurst, triggerMicroShake } from './arenaVfx.js';

const SHIRITORI_DICT = [
  { kana: 'りんご', kanji: '林檎', meaning: 'apel', level: 'N5' },
  { kana: 'ごりら', kanji: 'ゴリラ', meaning: 'gorila', level: 'N5' },
  { kana: 'らじお', kanji: 'ラジオ', meaning: 'radio', level: 'N5' },
  { kana: 'おちゃ', kanji: 'お茶', meaning: 'teh', level: 'N5' },
  { kana: 'やま', kanji: '山', meaning: 'gunung', level: 'N5' },
  { kana: 'まど', kanji: '窓', meaning: 'jendela', level: 'N5' },
  { kana: 'とけい', kanji: '時計', meaning: 'jam', level: 'N5' },
  { kana: 'いぬ', kanji: '犬', meaning: 'anjing', level: 'N5' },
  { kana: 'ぬの', kanji: '布', meaning: 'kain', level: 'N3' },
  { kana: 'のみもの', kanji: '飲み物', meaning: 'minuman', level: 'N5' },
  { kana: 'のり', kanji: '海苔', meaning: 'rumput laut', level: 'N4' },
  { kana: 'りょこう', kanji: '旅行', meaning: 'perjalanan', level: 'N5' },
  { kana: 'うみ', kanji: '海', meaning: 'laut', level: 'N5' },
  { kana: 'みず', kanji: '水', meaning: 'air', level: 'N5' },
  { kana: 'すし', kanji: '寿司', meaning: 'sushi', level: 'N5' },
  { kana: 'しごと', kanji: '仕事', meaning: 'pekerjaan', level: 'N5' },
  { kana: 'ともだち', kanji: '友達', meaning: 'teman', level: 'N5' },
  { kana: 'ちず', kanji: '地図', meaning: 'peta', level: 'N5' },
  { kana: 'つくえ', kanji: '机', meaning: 'meja tulis', level: 'N5' },
  { kana: 'えき', kanji: '駅', meaning: 'stasiun', level: 'N5' },
  { kana: 'きって', kanji: '切手', meaning: 'prangko', level: 'N5' },
  { kana: 'てがみ', kanji: '手紙', meaning: 'surat', level: 'N5' },
  { kana: 'みち', kanji: '道', meaning: 'jalan', level: 'N5' },
  { kana: 'ちかてつ', kanji: '地下鉄', meaning: 'kereta bawah tanah', level: 'N5' },
  { kana: 'つき', kanji: '月', meaning: 'bulan', level: 'N5' },
  { kana: 'きのう', kanji: '昨日', meaning: 'kemarin', level: 'N5' },
  { kana: 'うた', kanji: '歌', meaning: 'lagu', level: 'N5' },
  { kana: 'たべもの', kanji: '食べ物', meaning: 'makanan', level: 'N5' },
  { kana: 'のーと', kanji: 'ノート', meaning: 'buku catatan', level: 'N5' },
  { kana: 'とり', kanji: '鳥', meaning: 'burung', level: 'N5' },
  { kana: 'りょうり', kanji: '料理', meaning: 'masakan', level: 'N5' },
  { kana: 'りゆう', kanji: '理由', meaning: 'alasan', level: 'N4' },
  { kana: 'ゆめ', kanji: '夢', meaning: 'mimpi', level: 'N4' },
  { kana: 'めがね', kanji: '眼鏡', meaning: 'kacamata', level: 'N5' },
  { kana: 'ねこ', kanji: '猫', meaning: 'kucing', level: 'N5' },
  { kana: 'こえ', kanji: '声', meaning: 'suara', level: 'N5' },
  { kana: 'えいが', kanji: '映画', meaning: 'film', level: 'N5' },
  { kana: 'がっこう', kanji: '学校', meaning: 'sekolah', level: 'N5' },
  { kana: 'かいしゃ', kanji: '会社', meaning: 'perusahaan', level: 'N5' },
  { kana: 'しゃしん', kanji: '写真', meaning: 'foto', level: 'N5' },
  { kana: 'さくら', kanji: '桜', meaning: 'sakura', level: 'N4' },
  { kana: 'あさ', kanji: '朝', meaning: 'pagi', level: 'N5' },
  { kana: 'さかな', kanji: '魚', meaning: 'ikan', level: 'N5' },
  { kana: 'なつ', kanji: '夏', meaning: 'musim panas', level: 'N5' },
  { kana: 'あめ', kanji: '雨', meaning: 'hujan', level: 'N5' },
  { kana: 'はな', kanji: '花', meaning: 'bunga', level: 'N5' },
  { kana: 'なまえ', kanji: '名前', meaning: 'nama', level: 'N5' },
  { kana: 'かぜ', kanji: '風', meaning: 'angin', level: 'N5' },
  { kana: 'せかい', kanji: '世界', meaning: 'dunia', level: 'N4' },
  { kana: 'いみ', kanji: '意味', meaning: 'arti', level: 'N5' },
  { kana: 'みせ', kanji: '店', meaning: 'toko', level: 'N5' },
  { kana: 'せんせい', kanji: '先生', meaning: 'guru', level: 'N5' },
  { kana: 'けいざい', kanji: '経済', meaning: 'ekonomi', level: 'N3' },
  { kana: 'いけん', kanji: '意見', meaning: 'pendapat', level: 'N4' },
  { kana: 'かいぎ', kanji: '会議', meaning: 'rapat', level: 'N4' },
  { kana: 'ぎんこう', kanji: '銀行', meaning: 'bank', level: 'N5' },
  { kana: 'くつ', kanji: '靴', meaning: 'sepatu', level: 'N5' },
  { kana: 'くもり', kanji: '曇り', meaning: 'mendung', level: 'N5' },
  { kana: 'ほし', kanji: '星', meaning: 'bintang', level: 'N4' },
  { kana: 'しろ', kanji: '城', meaning: 'kastil', level: 'N3' },
  { kana: 'ろうか', kanji: '廊下', meaning: 'koridor', level: 'N4' },
  { kana: 'かぞく', kanji: '家族', meaning: 'keluarga', level: 'N5' },
  { kana: 'くすり', kanji: '薬', meaning: 'obat', level: 'N5' },
  { kana: 'へや', kanji: '部屋', meaning: 'kamar', level: 'N5' },
  { kana: 'やさい', kanji: '野菜', meaning: 'sayuran', level: 'N5' },
  { kana: 'いす', kanji: '椅子', meaning: 'kursi', level: 'N5' },
  { kana: 'けしき', kanji: '景色', meaning: 'pemandangan', level: 'N4' },
  { kana: 'きせつ', kanji: '季節', meaning: 'musim', level: 'N4' },
  { kana: 'つぎ', kanji: '次', meaning: 'berikutnya', level: 'N5' },
  { kana: 'ぎじゅつ', kanji: '技術', meaning: 'teknologi', level: 'N3' },
  { kana: 'ほうこく', kanji: '報告', meaning: 'laporan', level: 'N3' },
  { kana: 'くうこう', kanji: '空港', meaning: 'bandara', level: 'N4' },
  { kana: 'うけつけ', kanji: '受付', meaning: 'resepsionis', level: 'N4' },
  { kana: 'けっこん', kanji: '結婚', meaning: 'pernikahan', level: 'N5' },
  { kana: 'よやく', kanji: '予約', meaning: 'reservasi', level: 'N4' }
];

const SMALL_TO_BIG = { 'ゃ': 'や', 'ゅ': 'ゆ', 'ょ': 'よ', 'ぁ': 'あ', 'ぃ': 'い', 'ぅ': 'う', 'ぇ': 'え', 'ぉ': 'お', 'っ': 'つ' };

function getNextRequiredChar(kana) {
  let clean = kana.replace(/ー+$/g, '');
  if (!clean) return 'あ';
  const last = clean[clean.length - 1];
  return SMALL_TO_BIG[last] || last;
}

export function createShiritoriDuelController({ store, shortcuts, onRender, onExit }) {
  const st = {
    status: 'playing', // 'playing' | 'won' | 'lost'
    level: 'ALL',
    history: [],
    usedSet: new Set(),
    requiredChar: 'ご',
    turns: 0,
    score: 0,
    errorMsg: '',
    lossReason: ''
  };

  function getPool() {
    if (st.level === 'N5') return SHIRITORI_DICT.filter((w) => w.level === 'N5');
    if (st.level === 'N4-N3') return SHIRITORI_DICT.filter((w) => w.level === 'N4' || w.level === 'N3');
    return SHIRITORI_DICT;
  }

  function start(level = st.level) {
    st.level = level;
    st.status = 'playing';
    st.usedSet = new Set(['りんご']);
    st.history = [{ who: 'bot', kana: 'りんご', kanji: '林檎', meaning: 'apel' }];
    st.requiredChar = 'ご';
    st.turns = 0;
    st.score = 0;
    st.errorMsg = '';
    st.lossReason = '';
    shortcuts?.setPaused(true);
    onRender();
  }

  function stop() {
    shortcuts?.setPaused(false);
  }

  function submitWord(rawInput) {
    if (st.status !== 'playing') return;
    const kana = katakanaToHiragana(romajiToHiragana(rawInput.trim(), true)).replace(/[^ぁ-んー]/g, '');
    if (kana.length < 2) {
      st.errorMsg = 'Masukkan kata minimal 2 huruf kana (ketik Romaji atau Hiragana).';
      onRender();
      return;
    }
    if (kana[0] !== st.requiredChar) {
      st.errorMsg = `Kata harus diawali huruf 「${st.requiredChar}」 (Anda mengetik: ${kana}).`;
      onRender();
      return;
    }
    if (st.usedSet.has(kana)) {
      st.errorMsg = `Kata 「${kana}」 sudah dipakai! Pilih kata lain.`;
      onRender();
      return;
    }

    // Classic Shiritori rule: ending with ん = instant loss!
    const sfxOn = store.getState().preferences.sfxEnabled !== false;
    if (kana.endsWith('ん')) {
      st.history.push({ who: 'user', kana, kanji: '', meaning: 'Berakhiran 「ん」!' });
      st.status = 'lost';
      st.lossReason = `Kata 「${kana}」 berakhiran 「ん」 — dalam aturan Shiritori Jepang, akhiran 「ん」 langsung kalah!`;
      store.updateHighScore('shiritoriDuel', st.score);
      playSfx('hit', sfxOn);
      stop();
      onRender();
      return;
    }

    st.errorMsg = '';
    st.usedSet.add(kana);
    const dictHit = SHIRITORI_DICT.find((w) => w.kana === kana);
    st.history.push({ who: 'user', kana, kanji: dictHit?.kanji || '', meaning: dictHit?.meaning || 'Kata valid' });
    st.turns += 1;
    const pts = 50 + kana.length * 10;
    st.score += pts;
    store.awardXp(8, `Shiritori: ${kana}`);
    store.progressQuest('quiz_correct', 1);
    playSfx('slash', sfxOn);

    const botStart = getNextRequiredChar(kana);
    const pool = getPool();
    const candidates = pool.filter((w) => w.kana[0] === botStart && !st.usedSet.has(w.kana) && !w.kana.endsWith('ん'));
    const fallbackCandidates = SHIRITORI_DICT.filter((w) => w.kana[0] === botStart && !st.usedSet.has(w.kana) && !w.kana.endsWith('ん'));
    const pickList = candidates.length > 0 ? candidates : fallbackCandidates;

    if (pickList.length === 0 || st.turns >= 10) {
      st.status = 'won';
      st.score += 150;
      store.awardXp(25, 'Menang Shiritori Duel!');
      store.updateHighScore('shiritoriDuel', st.score);
      playSfx('fanfare', sfxOn);
      stop();
      onRender();
      return;
    }

    const botWord = pickList[Math.floor(Math.random() * pickList.length)];
    st.usedSet.add(botWord.kana);
    st.history.push({ who: 'bot', kana: botWord.kana, kanji: botWord.kanji, meaning: botWord.meaning });
    st.requiredChar = getNextRequiredChar(botWord.kana);
    onRender();
    const stageEl = document.getElementById('shiri-stage-card');
    spawnFloatPopup(stageEl, `+${pts} CHAIN x${st.turns}!`, st.turns >= 3 ? 'combo' : 'score');
    spawnParticleBurst(stageEl, '#2AB3A6', 12);
  }

  function renderHtml() {
    if (st.status === 'won' || st.status === 'lost') {
      const won = st.status === 'won';
      return `
        <div class="card" style="max-width: 640px; margin: 0 auto; text-align: center;">
          <div class="flex justify-center mb-3">${hankoSeal(won ? '勝利' : '敗北', 'lg')}</div>
          <h2 class="page-title">${won ? 'Anda Menang Shiritori Duel!' : 'Kalah — Akhiran 「ん」'}</h2>
          <p class="page-subtitle mb-4">${won ? `Bot kehabisan kata atau Anda bertahan ${st.turns} ronde!` : escapeHtml(st.lossReason)}</p>
          <div class="grid-2 mb-5" style="gap: 10px;">
            <div class="card-inset"><div class="text-xs text-muted">Skor Akhir</div><div style="font-size: 22px; font-weight: 800; color: var(--color-primary);">${st.score}</div></div>
            <div class="card-inset"><div class="text-xs text-muted">Ronde Bertahan</div><div style="font-size: 22px; font-weight: 800;">${st.turns} kata</div></div>
          </div>
          <div class="flex justify-center gap-2">
            <button id="btn-shiri-replay" class="btn btn-primary">Main Lagi</button>
            <button id="btn-shiri-exit" class="btn">Kembali ke Hub</button>
          </div>
        </div>
      `;
    }

    const hints = SHIRITORI_DICT.filter((w) => w.kana[0] === st.requiredChar && !st.usedSet.has(w.kana) && !w.kana.endsWith('ん')).slice(0, 3);

    return `
      <div style="max-width: 720px; margin: 0 auto;">
        <div class="card card-compact mb-3 flex items-center justify-between flex-wrap gap-2">
          <div class="flex items-center gap-3 text-xs">
            <strong>Shiritori Duel (しりとり)</strong>
            <span style="color: var(--color-primary); font-weight: 700;">Skor: ${st.score}</span>
            <span class="text-muted">Ronde ${st.turns}/10</span>
          </div>
          <button id="btn-shiri-exit" class="btn btn-sm btn-ghost">Keluar</button>
        </div>

        <div id="shiri-stage-card" class="card ${getComboAuraClass(st.turns)}">
          <!-- VS Fighting-Game Style Tug-of-War Bar -->
          <div class="flex items-center justify-between gap-3 mb-3">
            <div class="flex items-center gap-2">
              ${shiritoriFighterSvg('player', st.turns > 0)}
              <div>
                <div class="text-xs font-bold" style="color: var(--color-primary);">ANDA</div>
                <div class="text-xs text-muted">${st.turns} rantai</div>
              </div>
            </div>
            <div style="flex: 1; min-width: 120px;">
              <div class="flex justify-between text-xs font-bold mb-1">
                <span style="color: var(--color-primary);">Dominasi ${Math.min(100, 50 + st.turns * 5)}%</span>
                <span style="color: var(--color-hanko);">VS BOT</span>
              </div>
              <div class="qa-vs-bar-track">
                <div class="qa-vs-bar-fill" style="width: ${Math.min(100, 50 + st.turns * 5)}%;"></div>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <div style="text-align: right;">
                <div class="text-xs font-bold" style="color: var(--color-hanko);">BOT DOJO</div>
                <div class="text-xs text-muted">Sisa ${Math.max(0, 10 - st.turns)} HP</div>
              </div>
              ${shiritoriFighterSvg('bot', st.turns > 0)}
            </div>
          </div>

          <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
            <div>
              <div class="text-xs text-muted">HURUF AWAL BERIKUTNYA</div>
              <div class="jp-serif" style="font-size: 36px; font-weight: 700; color: var(--color-primary); line-height: 1.1;">「${escapeHtml(st.requiredChar)}」</div>
            </div>
            <div class="text-xs text-muted" style="text-align: right;">
              Hindari kata berakhiran <strong style="color: var(--color-hanko);">「ん」</strong><br/>
              Ketik Romaji lalu tekan <kbd class="kbd">Enter</kbd>
            </div>
          </div>

          <div class="card-inset mb-3 flex flex-col gap-2" style="max-height: 220px; overflow-y: auto;">
            ${st.history
              .map(
                (h) => `
                <div class="flex items-center justify-between gap-2 text-sm" style="padding: 5px 8px; border-radius: 6px; background: ${h.who === 'user' ? 'var(--color-primary-tint)' : 'var(--color-surface)'}; border: 1px solid var(--color-border);">
                  <div>
                    <span class="text-xs text-muted" style="margin-right: 6px;">${h.who === 'user' ? 'Anda' : 'Bot'}</span>
                    <strong class="jp">${escapeHtml(h.kana)}</strong>
                    ${h.kanji ? `<span class="text-xs text-muted jp"> (${escapeHtml(h.kanji)})</span>` : ''}
                  </div>
                  <span class="text-xs text-muted">${escapeHtml(h.meaning)}</span>
                </div>
              `
              )
              .join('')}
          </div>

          ${st.errorMsg ? `<div class="callout danger mb-3 text-xs">${escapeHtml(st.errorMsg)}</div>` : ''}

          <form id="shiri-form" class="flex items-center gap-2">
            <input id="shiri-input" class="input jp" style="font-size: 16px;" type="text" placeholder="Ketik kata berawalan 「${escapeHtml(st.requiredChar)}」 (Romaji/Kana)..." autocomplete="off" spellcheck="false" />
            <button type="submit" class="btn btn-primary">Kirim</button>
          </form>
          <div class="flex items-center justify-between mt-2 text-xs text-muted flex-wrap gap-2">
            <span>Pratinjau Kana: <strong id="shiri-preview" class="jp" style="color: var(--color-primary);">—</strong></span>
            ${hints.length ? `<span>Inspirasi: ${hints.map((h) => `<button type="button" class="btn btn-ghost btn-sm jp" data-shiri-hint="${escapeHtml(h.kana)}" style="padding: 1px 6px; font-size: 12px;">${escapeHtml(h.kana)}</button>`).join('')}</span>` : ''}
          </div>
        </div>
      </div>
    `;
  }

  function bind(container) {
    container.querySelector('#btn-shiri-exit')?.addEventListener('click', () => {
      stop();
      onExit?.();
    });
    container.querySelector('#btn-shiri-replay')?.addEventListener('click', () => start(st.level));

    const inp = container.querySelector('#shiri-input');
    const prev = container.querySelector('#shiri-preview');
    if (inp) {
      inp.focus();
      inp.addEventListener('input', () => {
        if (prev) prev.textContent = katakanaToHiragana(romajiToHiragana(inp.value, false)) || '—';
      });
    }

    container.querySelector('#shiri-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (inp) submitWord(inp.value);
    });

    container.querySelectorAll('[data-shiri-hint]').forEach((btn) => {
      btn.addEventListener('click', () => submitWord(btn.dataset.shiriHint));
    });
  }

  return { start, renderHtml, bind, stop };
}
