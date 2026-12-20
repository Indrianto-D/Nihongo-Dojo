/**
 * Game 2: Shift Konbini / Izakaya
 * Real-time register & politeness response game (Keigo / Kasual / Slang) with customer patience bar.
 */
import { escapeHtml, renderSafeRuby } from '../../core/furigana.js';
import { hankoSeal } from '../../core/icons.js';
import { playSfx } from '../../core/sfx.js';
import { konbiniCustomerSvg } from './arenaArt.js';
import { getComboAuraClass, showTransitionBanner, spawnFloatPopup, spawnParticleBurst, triggerMicroShake } from './arenaVfx.js';

const SHIFT_CUSTOMERS = [
  {
    venue: 'Konbini',
    role: 'Pelanggan Kantoran (Baru Datang)',
    prompt_ruby: '<ruby>弁当<rt>べんとう</rt></ruby>を<ruby>温<rt>あたた</rt></ruby>めてくれますか？',
    prompt_id: 'Bisa tolong panaskan bento ini?',
    options: [
      { register: 'Keigo', text: 'かしこまりました。少々お待ちくださいませ。', correct: true },
      { register: 'Kasual', text: 'いいよ、ちょっと待ってね。', correct: false },
      { register: 'Slang', text: 'りょ！すぐチンするわ。', correct: false }
    ],
    reason: 'Sebagai staf konbini kepada pelanggan, gunakan Keigo layanan (かしこまりました・少々お待ちくださいませ).'
  },
  {
    venue: 'Izakaya',
    role: 'Tamu VIP (Menanyakan Menu)',
    prompt_ruby: 'おすすめは<ruby>何<rt>なん</rt></ruby>ですか？',
    prompt_id: 'Menu rekomendasinya apa ya?',
    options: [
      { register: 'Keigo', text: '本日の焼き鳥の盛り合わせがおすすめでございます。', correct: true },
      { register: 'Kasual', text: '今日の焼き鳥がうまいよ。', correct: false },
      { register: 'Slang', text: 'マジで焼き鳥ヤバいっすよ。', correct: false }
    ],
    reason: 'Untuk tamu restoran/izakaya, gunakan bentuk sopan 〜でございます.'
  },
  {
    venue: 'Konbini',
    role: 'Teman Sekelas (Mampir Saat Shift Sepi)',
    prompt_ruby: 'おっ、バイト<ruby>頑張<rt>がんば</rt></ruby>ってるね！あとで<ruby>飯<rt>めし</rt></ruby><ruby>行<rt>い</rt></ruby>く？',
    prompt_id: 'Wah, semangat kerja paruh waktunya! Nanti makan bareng yuk?',
    options: [
      { register: 'Kasual', text: 'うん、8時に終わるから一緒に行こう！', correct: true },
      { register: 'Keigo', text: '恐れ入りますが、20時に退勤いたします。', correct: false },
      { register: 'Slang', text: '無理ゲー、だるいからパス。', correct: false }
    ],
    reason: 'Dengan teman akrab, bentuk kasual (うん・行こう) paling natural; Keigo terdengar kaku dan slang kasar terdengar tidak ramah.'
  },
  {
    venue: 'Izakaya',
    role: 'Pelanggan Komplain (Pesanan Salah)',
    prompt_ruby: 'すみません、これ<ruby>頼<rt>たの</rt></ruby>んでないんですけど。',
    prompt_id: 'Permisi, saya tidak memesan ini.',
    options: [
      { register: 'Keigo', text: '大変申し訳ございません。すぐにお取り替えいたします。', correct: true },
      { register: 'Kasual', text: 'ごめん、間違えた！すぐ変えるね。', correct: false },
      { register: 'Slang', text: 'あーマジすまん、ドンマイ。', correct: false }
    ],
    reason: 'Saat melakukan kesalahan pada pelanggan, wajib meminta maaf dengan 大変申し訳ございません dan Kenjōgo お取り替えいたします.'
  },
  {
    venue: 'Konbini',
    role: 'Pelanggan Membayar di Kasir',
    prompt_ruby: '袋（ふくろ）はいりません。',
    prompt_id: 'Tidak usah pakai kantong plastik.',
    options: [
      { register: 'Keigo', text: '承知いたしました。お会計は580円でございます。', correct: true },
      { register: 'Kasual', text: 'わかった、580円ね。', correct: false },
      { register: 'Slang', text: 'オッケー、580円っす。', correct: false }
    ],
    reason: '承知いたしました + 〜でございます adalah standar kasir Jepang.'
  },
  {
    venue: 'Izakaya',
    role: 'Rekan Shift Sebaya (Di Dapur Belakang)',
    prompt_ruby: '3番テーブル、ビール2つ<ruby>急<rt>いそ</rt></ruby>ぎで！',
    prompt_id: 'Meja 3, 2 bir buruan ya!',
    options: [
      { register: 'Slang', text: 'りょーかい！今すぐ出すわ！', correct: true },
      { register: 'Keigo', text: 'ただいま謹んでご用意申し上げます。', correct: false },
      { register: 'Kasual', text: 'えー、ちょっとゆっくりでいい？', correct: false }
    ],
    reason: 'Di dapur sibuk bersama rekan sebaya, respon cepat kasual/slang ringan (りょーかい！) menjaga tempo kerja tetap cepat.'
  },
  {
    venue: 'Konbini',
    role: 'Manajer Toko (Menitip Pesan)',
    prompt_ruby: '<ruby>在庫<rt>ざいこ</rt></ruby>のチェック、<ruby>終<rt>お</rt></ruby>わった？',
    prompt_id: 'Cek stok barangnya sudah selesai?',
    options: [
      { register: 'Keigo', text: 'はい、先ほど確認いたしました。問題ございません。', correct: true },
      { register: 'Kasual', text: 'うん、さっき見たよ。大丈夫。', correct: false },
      { register: 'Slang', text: 'バッチリっす、余裕！', correct: false }
    ],
    reason: 'Kepada atasan/manajer toko, gunakan bentuk hormat/sopan (確認いたしました・問題ございません).'
  },
  {
    venue: 'Izakaya',
    role: 'Pelanggan Baru Masuk Pintu',
    prompt_ruby: '2<ruby>名<rt>めい</rt></ruby>ですけど、<ruby>空<rt>あ</rt></ruby>いてますか？',
    prompt_id: 'Untuk 2 orang, apakah ada meja kosong?',
    options: [
      { register: 'Keigo', text: 'いらっしゃいませ！2名様ですね、ご案内いたします。', correct: true },
      { register: 'Kasual', text: 'あ、2人ね。こっち座って。', correct: false },
      { register: 'Slang', text: 'ウィーッス、適当に座っていいよ。', correct: false }
    ],
    reason: 'Sambutan pelanggan selalu memakai いらっしゃいませ dan 〜名様 / ご案内いたします.'
  }
];

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function createKonbiniShiftController({ store, onRender, onExit }) {
  const st = {
    status: 'playing',
    queue: [],
    idx: 0,
    patience: 100,
    lives: 3,
    score: 0,
    combo: 0,
    served: 0,
    answered: null, // { ok, reason }
    options: []
  };

  let tickId = null;

  function stop() {
    if (tickId) {
      clearInterval(tickId);
      tickId = null;
    }
  }

  function startTimer() {
    stop();
    st.patience = 100;
    tickId = setInterval(() => {
      if (st.status !== 'playing' || st.answered) return;
      st.patience = Math.max(0, st.patience - 2);
      const bar = document.getElementById('konbini-patience-fill');
      if (bar) {
        bar.style.width = `${st.patience}%`;
        bar.style.background = st.patience <= 30 ? 'var(--color-hanko)' : st.patience <= 60 ? 'var(--color-amber)' : 'var(--color-primary)';
      }
      const moodSlot = document.getElementById('konbini-customer-avatar');
      if (moodSlot && !st.answered) {
        const nextMood = st.patience <= 30 ? 'angry' : st.patience <= 62 ? 'sweating' : 'happy';
        if (moodSlot.dataset.mood !== nextMood) {
          moodSlot.dataset.mood = nextMood;
          moodSlot.innerHTML = konbiniCustomerSvg(nextMood, st.queue[st.idx]?.venue || 'Konbini');
        }
      }
      if (st.patience <= 0) {
        stop();
        st.lives = Math.max(0, st.lives - 1);
        st.combo = 0;
        st.answered = { ok: false, reason: 'Kesabaran pelanggan habis! Jawab lebih cepat pada shift berikutnya.' };
        onRender();
      }
    }, 240); // ~12 seconds per customer
  }

  function loadCustomer(index) {
    st.idx = index;
    st.answered = null;
    st.options = shuffle(st.queue[index].options);
    startTimer();
    onRender();
  }

  function start() {
    stop();
    st.queue = shuffle(SHIFT_CUSTOMERS).slice(0, 7);
    st.lives = 3;
    st.score = 0;
    st.combo = 0;
    st.served = 0;
    st.status = 'playing';
    loadCustomer(0);
  }

  function pickOption(optIdx) {
    if (st.answered || st.status !== 'playing') return;
    stop();
    const opt = st.options[optIdx];
    const cust = st.queue[st.idx];
    const sfxOn = store.getState().preferences.sfxEnabled !== false;
    if (opt && opt.correct) {
      st.served += 1;
      st.combo += 1;
      const speedBonus = Math.round(st.patience * 0.8);
      const pts = 100 + speedBonus + st.combo * 15;
      st.score += pts;
      store.awardXp(12, `Shift ${cust.venue} (${opt.register})`);
      store.progressQuest('quiz_correct', 1);
      playSfx('chime', sfxOn);
      st.answered = { ok: true, reason: cust.reason };
      onRender();
      const stage = document.getElementById('konbini-stage-card');
      spawnFloatPopup(stage, st.combo >= 3 ? `+${pts} · RUSH x${st.combo}!` : `+${pts} ¥`, st.combo >= 3 ? 'crit' : 'score');
      spawnParticleBurst(stage, '#0F766E', 14);
      if (st.combo === 3 && stage) showTransitionBanner(stage, 'RUSH HOUR!', 'Combo 3× Bonus Aktif');
    } else {
      st.lives = Math.max(0, st.lives - 1);
      st.combo = 0;
      playSfx('hit', sfxOn);
      st.answered = { ok: false, reason: cust.reason };
      onRender();
      const stage = document.getElementById('konbini-stage-card');
      triggerMicroShake(stage);
      spawnFloatPopup(stage, 'SALAH NADA!', 'miss');
    }
  }

  function nextCustomer() {
    if (st.lives <= 0 || st.idx + 1 >= st.queue.length) {
      stop();
      st.status = 'result';
      store.updateHighScore('konbiniShift', st.score);
      onRender();
    } else {
      loadCustomer(st.idx + 1);
    }
  }

  function renderHtml() {
    if (st.status === 'result') {
      return `
        <div class="card" style="max-width: 640px; margin: 0 auto; text-align: center;">
          <div class="flex justify-center mb-3">${hankoSeal(st.lives > 0 ? '接客' : '再戦', 'lg')}</div>
          <h2 class="page-title">${st.lives > 0 ? 'Shift Selesai dengan Baik' : 'Shift Berakhir'}</h2>
          <p class="page-subtitle mb-4">${st.served}/${st.queue.length} pelanggan terlayani dengan tepat</p>
          <div class="grid-3 mb-5" style="gap: 10px;">
            <div class="card-inset"><div class="text-xs text-muted">Skor Shift</div><div style="font-size: 22px; font-weight: 800; color: var(--color-primary);">${st.score}</div></div>
            <div class="card-inset"><div class="text-xs text-muted">Terlayani</div><div style="font-size: 22px; font-weight: 800;">${st.served}/${st.queue.length}</div></div>
            <div class="card-inset"><div class="text-xs text-muted">Sisa Reputasi</div><div style="font-size: 22px; font-weight: 800; color: var(--color-hanko);">${st.lives}/3</div></div>
          </div>
          <div class="flex justify-center gap-2">
            <button id="btn-konbini-replay" class="btn btn-primary">Mulai Shift Baru</button>
            <button id="btn-konbini-exit" class="btn">Kembali ke Hub</button>
          </div>
        </div>
      `;
    }

    const cust = st.queue[st.idx];
    if (!cust) return '';

    return `
      <div style="max-width: 720px; margin: 0 auto;">
        <div class="card card-compact mb-3 flex items-center justify-between flex-wrap gap-2">
          <div class="flex items-center gap-3 text-xs">
            <strong>Shift ${escapeHtml(cust.venue)} (${st.idx + 1}/${st.queue.length})</strong>
            <span style="color: var(--color-primary); font-weight: 700;">Skor: ${st.score}</span>
            <span style="color: var(--color-hanko); font-weight: 700;">Reputasi: ${'★'.repeat(st.lives)}${'☆'.repeat(3 - st.lives)}</span>
          </div>
          <button id="btn-konbini-exit" class="btn btn-sm btn-ghost">Keluar</button>
        </div>

        <div id="konbini-stage-card" class="card ${getComboAuraClass(st.combo)} ${st.answered?.ok ? 'qa-cash-flash' : ''}">
          <div class="flex items-center justify-between text-xs text-muted mb-1">
            <span>Kesabaran Pelanggan</span>
            <span>Pilih tingkat kesopanan yang tepat</span>
          </div>
          <div class="progress-track mb-4">
            <div id="konbini-patience-fill" class="progress-fill" style="width: ${st.patience}%; transition: width 220ms linear;"></div>
          </div>

          <div class="dialogue-bubble npc mb-4 qa-tray-slide flex items-center gap-3">
            <div id="konbini-customer-avatar" data-mood="${st.patience <= 30 ? 'angry' : st.patience <= 62 ? 'sweating' : 'happy'}">
              ${konbiniCustomerSvg(st.patience <= 30 ? 'angry' : st.patience <= 62 ? 'sweating' : 'happy', cust.venue)}
            </div>
            <div style="flex: 1; min-width: 0;">
              <div class="text-xs font-bold mb-1" style="color: var(--color-primary);">${escapeHtml(cust.venue)} · ${escapeHtml(cust.role)}</div>
              <div class="jp" style="font-size: 18px; font-weight: 600;">${renderSafeRuby(cust.prompt_ruby)}</div>
              <div class="text-xs text-muted mt-1">"${escapeHtml(cust.prompt_id)}"</div>
            </div>
          </div>

          <div class="flex flex-col gap-2">
            ${st.options
              .map((opt, i) => {
                let cls = 'choice-btn';
                if (st.answered) {
                  if (opt.correct) cls += ' correct';
                  else cls += ' wrong';
                }
                return `
                  <button class="${cls}" data-konbini-opt="${i}" ${st.answered ? 'disabled' : ''}>
                    <span class="text-xs font-bold text-muted" style="min-width: 52px;">${escapeHtml(opt.register)}</span>
                    <span class="jp" style="font-size: 15px; font-weight: 600;">${escapeHtml(opt.text)}</span>
                  </button>
                `;
              })
              .join('')}
          </div>

          ${
            st.answered
              ? `<div class="callout ${st.answered.ok ? 'success' : 'danger'} mt-4">
                   <strong>${st.answered.ok ? 'Pelanggan puas!' : 'Kurang tepat.'}</strong>
                   ${escapeHtml(st.answered.reason)}
                 </div>
                 <div class="flex justify-end mt-3">
                   <button id="btn-konbini-next" class="btn btn-primary">${st.lives <= 0 || st.idx + 1 >= st.queue.length ? 'Lihat Hasil Shift' : 'Pelanggan Berikutnya →'}</button>
                 </div>`
              : ''
          }
        </div>
      </div>
    `;
  }

  function bind(container) {
    container.querySelector('#btn-konbini-exit')?.addEventListener('click', () => {
      stop();
      onExit?.();
    });
    container.querySelector('#btn-konbini-replay')?.addEventListener('click', start);
    container.querySelector('#btn-konbini-next')?.addEventListener('click', nextCustomer);
    container.querySelectorAll('[data-konbini-opt]').forEach((btn) => {
      btn.addEventListener('click', () => pickOption(Number(btn.dataset.konbiniOpt)));
    });
  }

  return { start, renderHtml, bind, stop };
}
