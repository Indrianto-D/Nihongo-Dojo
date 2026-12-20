/**
 * Game 5: Detektif Partikel (助詞・活用チェック)
 * Spot and fix 1-2 particle or conjugation errors in short Japanese chats or work emails.
 */
import { escapeHtml } from '../../core/furigana.js';
import { hankoSeal } from '../../core/icons.js';
import { playSfx } from '../../core/sfx.js';
import { spawnFloatPopup, spawnParticleBurst, triggerMicroShake } from './arenaVfx.js';

const DETECTIVE_CASES = [
  {
    medium: 'Email Kerja',
    context: 'Mengabarkan bahwa laporan sudah dikirim ke atasan.',
    tokens: [
      { text: '田中部長、', bug: false },
      { text: '先ほど', bug: false },
      { text: '報告書', bug: false },
      { text: 'に', bug: true, fix: 'を', options: ['を', 'に', 'で', 'が'] },
      { text: '送りました。', bug: false }
    ],
    explanation: 'Objek langsung kata kerja 送る (mengirim) menggunakan partikel を, bukan に.'
  },
  {
    medium: 'Chat Kantor',
    context: 'Mengajak rekan makan siang di restoran dekat stasiun.',
    tokens: [
      { text: '今日', bug: false },
      { text: 'の昼、', bug: false },
      { text: '駅前の店', bug: false },
      { text: 'に', bug: true, fix: 'で', options: ['で', 'に', 'へ', 'を'] },
      { text: '食べませんか？', bug: false }
    ],
    explanation: 'Tempat berlangsungnya aksi (makan di restoran) menggunakan partikel で, bukan に.'
  },
  {
    medium: 'Email Klien',
    context: 'Menjelaskan rapat besok mulai jam 10 pagi.',
    tokens: [
      { text: '明日の会議', bug: false },
      { text: 'は', bug: false },
      { text: '10時', bug: false },
      { text: 'まで', bug: true, fix: 'から', options: ['から', 'まで', 'より', 'ので'] },
      { text: '始まります。', bug: false }
    ],
    explanation: 'Titik mulai waktu (mulai dari jam 10) menggunakan から, bukan まで (sampai).'
  },
  {
    medium: 'Chat Teman',
    context: 'Bilang bahwa kemarin tidak bisa datang karena hujan deras.',
    tokens: [
      { text: '昨日は', bug: false },
      { text: '大雨', bug: false },
      { text: 'を', bug: true, fix: 'で', options: ['で', 'を', 'へ', 'と'] },
      { text: '行けませんでした。', bug: false }
    ],
    explanation: 'Partikel penyebab/alasan alam (karena hujan deras) menggunakan で.'
  },
  {
    medium: 'Email Kerja',
    context: 'Meminta tolong konfirmasi dokumen sebelum rapat.',
    tokens: [
      { text: '会議の前に、', bug: false },
      { text: 'この資料を', bug: false },
      { text: '確認する', bug: true, fix: '確認して', options: ['確認して', '確認する', '確認した', '確認し'] },
      { text: 'ください。', bug: false }
    ],
    explanation: 'Pola permintaan sopan 〜てください membutuhkan bentuk-te (確認して), bukan bentuk kamus.'
  },
  {
    medium: 'Chat Kantor',
    context: 'Menyampaikan bahwa Anda pergi ke Osaka naik Shinkansen.',
    tokens: [
      { text: '明日、', bug: false },
      { text: '新幹線', bug: false },
      { text: 'に', bug: true, fix: 'で', options: ['で', 'に', 'を', 'が'] },
      { text: '大阪へ行きます。', bug: false }
    ],
    explanation: 'Sarana transportasi untuk menuju tempat menggunakan partikel で (新幹線で行く).'
  },
  {
    medium: 'Email Kerja',
    context: 'Menyatakan bahwa Anda sudah selesai membaca materi.',
    tokens: [
      { text: 'いただいた', bug: false },
      { text: '資料は、', bug: false },
      { text: 'すでに', bug: false },
      { text: '読んでいる', bug: true, fix: '読みました', options: ['読みました', '読んでいる', '読むます', '読んで'] },
      { text: '。', bug: false }
    ],
    explanation: 'Untuk menyatakan sudah selesai secara sopan dalam email kerja, gunakan bentuk lampau sopan 読みました.'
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

export function createParticleDetectiveController({ store, onRender, onExit }) {
  const st = {
    status: 'playing',
    cases: [],
    idx: 0,
    selectedTokenIdx: null,
    solved: null, // { ok, chosen }
    score: 0,
    correct: 0
  };

  function start() {
    st.cases = shuffle(DETECTIVE_CASES).slice(0, 6);
    st.idx = 0;
    st.selectedTokenIdx = null;
    st.solved = null;
    st.score = 0;
    st.correct = 0;
    st.status = 'playing';
    onRender();
  }

  function clickToken(tIdx) {
    if (st.solved) return;
    const c = st.cases[st.idx];
    const tok = c.tokens[tIdx];
    if (!tok) return;
    const sfxOn = store.getState().preferences.sfxEnabled !== false;
    if (tok.bug) {
      st.selectedTokenIdx = tIdx;
      playSfx('chime', sfxOn);
      onRender();
    } else {
      st.selectedTokenIdx = null;
      st.solved = { ok: false, wrongToken: tok.text };
      playSfx('hit', sfxOn);
      onRender();
      triggerMicroShake(document.getElementById('detective-stage-card'));
      spawnFloatPopup(document.getElementById('detective-stage-card'), 'BUKAN BUG!', 'miss');
    }
  }

  function pickFix(val) {
    if (st.solved) return;
    const c = st.cases[st.idx];
    const tok = c.tokens[st.selectedTokenIdx];
    if (!tok) return;
    const sfxOn = store.getState().preferences.sfxEnabled !== false;
    const ok = val === tok.fix;
    if (ok) {
      st.correct += 1;
      st.score += 120;
      store.awardXp(14, 'Detektif Partikel');
      store.progressQuest('quiz_correct', 1);
      playSfx('hanko', sfxOn);
    } else {
      playSfx('hit', sfxOn);
    }
    st.solved = { ok, chosen: val };
    onRender();
    const cardEl = document.getElementById('detective-stage-card');
    if (ok) {
      spawnFloatPopup(cardEl, '+120 CASE SOLVED!', 'crit');
      spawnParticleBurst(cardEl, '#0F766E', 14);
    } else {
      triggerMicroShake(cardEl);
      spawnFloatPopup(cardEl, 'PERBAIKAN KELIRU!', 'miss');
    }
  }

  function nextCase() {
    if (st.idx + 1 >= st.cases.length) {
      st.status = 'result';
      store.updateHighScore('particleDetective', st.score);
    } else {
      st.idx += 1;
      st.selectedTokenIdx = null;
      st.solved = null;
    }
    onRender();
  }

  function renderHtml() {
    if (st.status === 'result') {
      return `
        <div class="card" style="max-width: 640px; margin: 0 auto; text-align: center;">
          <div class="flex justify-center mb-3">${hankoSeal(st.correct >= 4 ? '解明' : '捜査', 'lg')}</div>
          <h2 class="page-title">Investigasi Selesai</h2>
          <p class="page-subtitle mb-4">${st.correct}/${st.cases.length} pesan berhasil diperbaiki</p>
          <div class="grid-2 mb-5" style="gap: 10px;">
            <div class="card-inset"><div class="text-xs text-muted">Skor Detektif</div><div style="font-size: 22px; font-weight: 800; color: var(--color-primary);">${st.score}</div></div>
            <div class="card-inset"><div class="text-xs text-muted">Kasus Tuntas</div><div style="font-size: 22px; font-weight: 800;">${st.correct}/${st.cases.length}</div></div>
          </div>
          <div class="flex justify-center gap-2">
            <button id="btn-det-replay" class="btn btn-primary">Kasus Baru</button>
            <button id="btn-det-exit" class="btn">Kembali ke Hub</button>
          </div>
        </div>
      `;
    }

    const c = st.cases[st.idx];
    if (!c) return '';
    const bugToken = st.selectedTokenIdx !== null ? c.tokens[st.selectedTokenIdx] : null;
    const pct = Math.round(((st.idx + (st.solved ? 1 : 0)) / st.cases.length) * 100);

    return `
      <div style="max-width: 720px; margin: 0 auto;">
        <div class="card card-compact mb-3 flex items-center justify-between flex-wrap gap-2">
          <div class="flex items-center gap-3 text-xs">
            <strong>Detektif Partikel · Kasus ${st.idx + 1}/${st.cases.length}</strong>
            <span class="text-muted">${escapeHtml(c.medium)}</span>
            <span style="color: var(--color-primary); font-weight: 700;">Skor: ${st.score}</span>
          </div>
          <button id="btn-det-exit" class="btn btn-sm btn-ghost">Keluar</button>
        </div>

        <div class="progress-track mb-4"><div class="progress-fill" style="width: ${pct}%;"></div></div>

        <div id="detective-stage-card" class="card">
          <div class="flex items-center justify-between gap-2 mb-1">
            <div class="text-xs text-muted">${escapeHtml(c.medium.toUpperCase())} · PAPAN BUKTI</div>
            ${st.solved?.ok ? '<span class="qa-stamp-slam">CASE SOLVED</span>' : ''}
          </div>
          <div class="text-sm font-bold mb-3">${escapeHtml(c.context)}</div>

          <div class="qa-evidence-board mb-4">
            <div class="text-xs text-muted mb-2">Klik potongan kata/partikel yang keliru:</div>
            <div class="flex items-center flex-wrap gap-1 jp" style="font-size: 21px; line-height: 1.9;">
              ${c.tokens
                .map((t, i) => {
                  const isSel = i === st.selectedTokenIdx;
                  const showFix = st.solved && t.bug;
                  const borderCol = showFix
                    ? 'var(--color-primary)'
                    : isSel
                      ? 'var(--color-hanko)'
                      : 'var(--color-border-strong)';
                  const bgCol = showFix
                    ? 'var(--color-primary-tint)'
                    : isSel
                      ? 'var(--color-hanko-soft)'
                      : 'var(--color-surface)';
                  return `
                    <button
                      type="button"
                      class="qa-evidence-token"
                      data-det-tok="${i}"
                      style="padding: 3px 9px; border-radius: 6px; border: 1.5px solid ${borderCol}; background: ${bgCol}; cursor: ${st.solved ? 'default' : 'pointer'}; font-size: 20px; font-weight: 600;"
                      ${st.solved ? 'disabled' : ''}
                    >${showFix ? escapeHtml(t.fix) : escapeHtml(t.text)}</button>
                  `;
                })
                .join('')}
            </div>
          </div>

          ${
            bugToken && !st.solved
              ? `<div class="mb-3">
                   <div class="text-xs font-bold mb-2" style="color: var(--color-hanko);">Bagian salah ditemukan! Pilih perbaikan untuk 「${escapeHtml(bugToken.text)}」:</div>
                   <div class="grid-4" style="gap: 8px;">
                     ${bugToken.options
                       .map(
                         (opt) => `<button class="btn jp" data-det-fix="${escapeHtml(opt)}" style="font-size: 16px;">${escapeHtml(opt)}</button>`
                       )
                       .join('')}
                   </div>
                 </div>`
              : ''
          }

          ${
            st.solved
              ? `<div class="callout ${st.solved.ok ? 'success' : 'danger'} mt-3">
                   <strong>${st.solved.ok ? 'Tepat sekali! Kesalahan berhasil diperbaiki.' : st.solved.wrongToken ? `「${escapeHtml(st.solved.wrongToken)}」 sebenarnya sudah benar.` : 'Perbaikan belum tepat.'}</strong>
                   ${escapeHtml(c.explanation)}
                 </div>
                 <div class="flex justify-end mt-3">
                   <button id="btn-det-next" class="btn btn-primary">${st.idx + 1 >= st.cases.length ? 'Lihat Hasil' : 'Kasus Berikutnya →'}</button>
                 </div>`
              : !bugToken
                ? `<div class="text-xs text-muted">Ketuk kata atau partikel yang terasa janggal di dalam kalimat.</div>`
                : ''
          }
        </div>
      </div>
    `;
  }

  function bind(container) {
    container.querySelector('#btn-det-exit')?.addEventListener('click', () => onExit?.());
    container.querySelector('#btn-det-replay')?.addEventListener('click', start);
    container.querySelector('#btn-det-next')?.addEventListener('click', nextCase);
    container.querySelectorAll('[data-det-tok]').forEach((btn) => {
      btn.addEventListener('click', () => clickToken(Number(btn.dataset.detTok)));
    });
    container.querySelectorAll('[data-det-fix]').forEach((btn) => {
      btn.addEventListener('click', () => pickFix(btn.dataset.detFix));
    });
  }

  return { start, renderHtml, bind, stop() {} };
}
