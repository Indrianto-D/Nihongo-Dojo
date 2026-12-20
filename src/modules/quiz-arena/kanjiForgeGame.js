/**
 * Game 1: Kanji Forge (Rakit Radikal)
 * Active-recall radical assembly game: combine 2-3 radical blocks to forge the target Kanji.
 */
import { escapeHtml } from '../../core/furigana.js';
import { hankoSeal } from '../../core/icons.js';
import { playSfx } from '../../core/sfx.js';
import { getComboAuraClass, spawnFloatPopup, spawnParticleBurst, triggerMicroShake } from './arenaVfx.js';

const FORGE_RECIPES = [
  { char: '明', reading: 'めい / あかり', meaning: 'Terang, jelas', jlpt: 'N4', parts: ['日', '月'], hint: 'Matahari (日) + Bulan (月) bersinar bersama.' },
  { char: '休', reading: 'きゅう / やすむ', meaning: 'Istirahat, libur', jlpt: 'N5', parts: ['亻', '木'], hint: 'Orang (亻) bersandar di pohon (木).' },
  { char: '好', reading: 'こう / すき', meaning: 'Suka, gemar', jlpt: 'N4', parts: ['女', '子'], hint: 'Ibu/wanita (女) bersama anak (子).' },
  { char: '男', reading: 'だん / おとこ', meaning: 'Laki-laki', jlpt: 'N5', parts: ['田', '力'], hint: 'Tenaga (力) di sawah (田).' },
  { char: '林', reading: 'りん / はやし', meaning: 'Hutan kecil / rumpun pohon', jlpt: 'N4', parts: ['木', '木'], hint: 'Dua pohon (木) berdampingan.' },
  { char: '森', reading: 'しん / もり', meaning: 'Hutan lebat', jlpt: 'N4', parts: ['木', '木', '木'], hint: 'Tiga pohon (木) membentuk hutan lebat.' },
  { char: '間', reading: 'かん / あいだ', meaning: 'Antara, ruang, waktu', jlpt: 'N5', parts: ['門', '日'], hint: 'Sinar matahari (日) masuk melalui gerbang (門).' },
  { char: '聞', reading: 'ぶん / きく', meaning: 'Mendengar, bertanya', jlpt: 'N5', parts: ['門', '耳'], hint: 'Telinga (耳) menempel di gerbang (門).' },
  { char: '時', reading: 'じ / とき', meaning: 'Waktu, jam', jlpt: 'N5', parts: ['日', '寺'], hint: 'Matahari (日) + kuil (寺) penanda waktu.' },
  { char: '話', reading: 'わ / はなす', meaning: 'Berbicara, cerita', jlpt: 'N5', parts: ['言', '舌'], hint: 'Kata-kata (言) keluar dari lidah (舌).' },
  { char: '語', reading: 'ご / かたる', meaning: 'Bahasa, kata', jlpt: 'N5', parts: ['言', '五', '口'], hint: 'Kata (言) + lima (五) + mulut (口).' },
  { char: '晴', reading: 'せい / はれ', meaning: 'Cerah (cuaca)', jlpt: 'N4', parts: ['日', '青'], hint: 'Matahari (日) di langit biru (青).' },
  { char: '清', reading: 'せい / きよい', meaning: 'Jernih, bersih', jlpt: 'N3', parts: ['氵', '青'], hint: 'Air (氵) yang biru jernih (青).' },
  { char: '体', reading: 'たい / からだ', meaning: 'Tubuh, badan', jlpt: 'N4', parts: ['亻', '本'], hint: 'Akar/dasar (本) dari manusia (亻).' },
  { char: '秋', reading: 'しゅう / あき', meaning: 'Musim gugur', jlpt: 'N4', parts: ['禾', '火'], hint: 'Padi (禾) matang keemasan seperti api (火).' },
  { char: '岩', reading: 'がん / いわ', meaning: 'Batu besar, karang', jlpt: 'N3', parts: ['山', '石'], hint: 'Batu (石) besar di gunung (山).' },
  { char: '雷', reading: 'らい / かみなり', meaning: 'Petir, guntur', jlpt: 'N2', parts: ['雨', '田'], hint: 'Hujan (雨) menyambar sawah (田).' },
  { char: '音', reading: 'おん / おと', meaning: 'Suara, bunyi', jlpt: 'N4', parts: ['立', '日'], hint: 'Berdiri (立) di atas matahari (日).' },
  { char: '意', reading: 'い', meaning: 'Maksud, niat, arti', jlpt: 'N4', parts: ['立', '日', '心'], hint: 'Suara (立+日) yang keluar dari hati (心).' },
  { char: '想', reading: 'そう', meaning: 'Pikiran, membayangkan', jlpt: 'N3', parts: ['木', '目', '心'], hint: 'Melihat (目) pohon (木) dengan hati (心).' },
  { char: '鳴', reading: 'めい / なく', meaning: 'Berkicau, berbunyi', jlpt: 'N3', parts: ['口', '鳥'], hint: 'Mulut/paruh (口) burung (鳥).' },
  { char: '筆', reading: 'ひつ / ふで', meaning: 'Kuas tulis', jlpt: 'N2', parts: ['竹', '毛'], hint: 'Bambu (竹) + bulu (毛) menjadi kuas.' }
];

const ALL_RADICALS = [...new Set(FORGE_RECIPES.flatMap((r) => r.parts))];

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function createKanjiForgeController({ store, onRender, onExit }) {
  const st = {
    level: 'ALL',
    status: 'playing', // 'playing' | 'result'
    queue: [],
    idx: 0,
    tray: [],
    pickedIndices: [],
    score: 0,
    combo: 0,
    maxCombo: 0,
    correct: 0,
    feedback: null
  };

  function buildTray(recipe) {
    const need = [...recipe.parts];
    const extras = shuffle(ALL_RADICALS.filter((r) => !need.includes(r))).slice(0, Math.max(4, 8 - need.length));
    return shuffle([...need, ...extras]);
  }

  function start(level = st.level) {
    st.level = level;
    let pool = level === 'ALL' ? FORGE_RECIPES : FORGE_RECIPES.filter((r) => r.jlpt === level);
    if (pool.length < 5) pool = FORGE_RECIPES;
    st.queue = shuffle(pool).slice(0, 8);
    st.idx = 0;
    st.pickedIndices = [];
    st.score = 0;
    st.combo = 0;
    st.maxCombo = 0;
    st.correct = 0;
    st.feedback = null;
    st.status = 'playing';
    st.tray = buildTray(st.queue[0]);
    onRender();
  }

  function checkForge() {
    const target = st.queue[st.idx];
    if (!target || st.feedback) return;
    const chosen = st.pickedIndices.map((i) => st.tray[i]).sort();
    const expected = [...target.parts].sort();
    const isOk = chosen.length === expected.length && chosen.every((v, i) => v === expected[i]);

    const sfxOn = store.getState().preferences.sfxEnabled !== false;
    const stageEl = document.querySelector('#forge-result-anvil');
    if (isOk) {
      st.correct += 1;
      st.combo += 1;
      st.maxCombo = Math.max(st.maxCombo, st.combo);
      const pts = 100 + st.combo * 20;
      st.score += pts;
      store.awardXp(12, `Kanji Forge: ${target.char}`);
      store.progressQuest('quiz_correct', 1);
      playSfx('hanko', sfxOn);
      st.feedback = { ok: true, char: target.char, reading: target.reading, hint: target.hint };
      onRender();
      const postAnvil = document.querySelector('#forge-result-anvil');
      spawnFloatPopup(postAnvil || stageEl, st.combo >= 3 ? `+${pts} · COMBO x${st.combo}!` : `+${pts} FORGED!`, st.combo >= 3 ? 'crit' : 'score');
      spawnParticleBurst(postAnvil || stageEl, '#D99552', 16);
    } else {
      st.combo = 0;
      playSfx('hit', sfxOn);
      st.feedback = { ok: false, char: target.char, reading: target.reading, hint: `Kombinasi tepat: ${target.parts.join(' + ')} = ${target.char}. ${target.hint}` };
      onRender();
      triggerMicroShake(document.querySelector('#forge-stage-card'));
      spawnFloatPopup(document.querySelector('#forge-result-anvil'), 'MISS!', 'miss');
    }
  }

  function nextCard() {
    if (st.idx + 1 >= st.queue.length) {
      st.status = 'result';
      store.updateHighScore('kanjiForge', st.score);
    } else {
      st.idx += 1;
      st.pickedIndices = [];
      st.feedback = null;
      st.tray = buildTray(st.queue[st.idx]);
    }
    onRender();
  }

  function renderHtml() {
    if (st.status === 'result') {
      return `
        <div class="card" style="max-width: 640px; margin: 0 auto; text-align: center;">
          <div class="flex justify-center mb-3">${hankoSeal(st.correct >= 6 ? '鍛' : '錬', 'lg')}</div>
          <h2 class="page-title">Kanji Forge Selesai</h2>
          <p class="page-subtitle mb-4">${st.correct}/${st.queue.length} kanji berhasil dirakit · Max Combo ${st.maxCombo}x</p>
          <div class="grid-3 mb-5" style="gap: 10px;">
            <div class="card-inset"><div class="text-xs text-muted">Skor</div><div style="font-size: 22px; font-weight: 800; color: var(--color-primary);">${st.score}</div></div>
            <div class="card-inset"><div class="text-xs text-muted">Berhasil</div><div style="font-size: 22px; font-weight: 800;">${st.correct}/${st.queue.length}</div></div>
            <div class="card-inset"><div class="text-xs text-muted">Max Combo</div><div style="font-size: 22px; font-weight: 800; color: var(--color-hanko);">${st.maxCombo}x</div></div>
          </div>
          <div class="flex justify-center gap-2">
            <button id="btn-forge-replay" class="btn btn-primary">Main Lagi</button>
            <button id="btn-forge-exit" class="btn">Kembali ke Hub</button>
          </div>
        </div>
      `;
    }

    const target = st.queue[st.idx];
    if (!target) return '';
    const needCount = target.parts.length;
    const pct = Math.round(((st.idx + (st.feedback ? 1 : 0)) / st.queue.length) * 100);

    return `
      <div style="max-width: 720px; margin: 0 auto;">
        <div class="card card-compact mb-3 flex items-center justify-between flex-wrap gap-2">
          <div class="flex items-center gap-3 text-xs">
            <strong>Kanji Forge (${st.idx + 1}/${st.queue.length})</strong>
            <span class="text-muted">JLPT ${escapeHtml(target.jlpt)}</span>
            <span style="color: var(--color-primary); font-weight: 700;">Skor: ${st.score}</span>
            ${st.combo > 1 ? `<span style="color: var(--color-hanko); font-weight: 700;">Combo ${st.combo}x</span>` : ''}
          </div>
          <button id="btn-forge-exit" class="btn btn-sm btn-ghost">Keluar</button>
        </div>

        <div class="progress-track mb-4"><div class="progress-fill" style="width: ${pct}%;"></div></div>

        <div id="forge-stage-card" class="card ${getComboAuraClass(st.combo)}" style="text-align: center;">
          <div class="qa-forge-furnace mb-4">
            <div class="flex items-center justify-between text-xs text-muted mb-1">
              <span>Suhu Tungku (Heat)</span>
              <strong style="color: var(--color-hanko);">${Math.min(100, 25 + st.combo * 18)}%</strong>
            </div>
            <div class="qa-forge-heat-bar mb-3">
              <div class="qa-forge-heat-fill" style="width: ${Math.min(100, 25 + st.combo * 18)}%;"></div>
            </div>
            <div class="text-xs text-muted mb-1">RAKIT ${needCount} RADIKAL UNTUK ARTI BERIKUT</div>
            <div style="font-size: 22px; font-weight: 800; color: var(--color-text);">${escapeHtml(target.meaning)}</div>
            <div class="text-xs text-muted jp mt-1">Bacaan: ${escapeHtml(target.reading)}</div>

            <!-- Assembly Slots -->
            <div class="flex items-center justify-center gap-2 mt-4 flex-wrap">
              ${Array.from({ length: needCount })
                .map((_, sIdx) => {
                  const pickIdx = st.pickedIndices[sIdx];
                  const rad = pickIdx !== undefined ? st.tray[pickIdx] : '';
                  return `
                    ${sIdx > 0 ? '<span class="text-muted font-bold">+</span>' : ''}
                    <button
                      class="kanji-tile ${rad ? 'selected' : ''}"
                      data-forge-slot="${sIdx}"
                      style="width: 64px; height: 64px; padding: 0; font-size: 28px; font-family: var(--font-jp-serif);"
                      ${!rad || st.feedback ? 'disabled' : ''}
                    >${rad ? escapeHtml(rad) : '？'}</button>
                  `;
                })
                .join('')}
              <span class="text-muted font-bold">=</span>
              <div id="forge-result-anvil" class="${st.feedback?.ok ? 'qa-hammer-slam' : ''}" style="width: 72px; height: 72px; border-radius: 10px; border: 1.5px solid ${st.feedback ? (st.feedback.ok ? 'var(--color-primary)' : 'var(--color-hanko)') : 'var(--color-border-strong)'}; background: var(--color-surface-subtle); display: flex; align-items: center; justify-content: center; font-family: var(--font-jp-serif); font-size: 40px; font-weight: 700; color: ${st.feedback ? 'var(--color-primary)' : 'var(--color-text-muted)'};">
                ${st.feedback ? escapeHtml(st.feedback.char) : '？'}
              </div>
            </div>
          </div>

          <!-- Radical Tray -->
          <div class="text-xs text-muted mb-2">Pilih komponen radikal:</div>
          <div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; max-width: 380px; margin: 0 auto;">
            ${st.tray
              .map((rad, idx) => {
                const used = st.pickedIndices.includes(idx);
                return `
                  <button
                    class="btn ${used ? 'btn-soft' : ''}"
                    data-forge-pick="${idx}"
                    style="height: 52px; font-family: var(--font-jp-serif); font-size: 24px; opacity: ${used ? '0.45' : '1'};"
                    ${used || st.feedback ? 'disabled' : ''}
                  >${escapeHtml(rad)}</button>
                `;
              })
              .join('')}
          </div>

          ${
            st.feedback
              ? `<div class="callout ${st.feedback.ok ? 'success' : 'danger'} mt-4" style="text-align: left;">
                   <strong>${st.feedback.ok ? `Berhasil menempa ${escapeHtml(st.feedback.char)}!` : 'Belum tepat.'}</strong>
                   ${escapeHtml(st.feedback.hint)}
                 </div>
                 <div class="flex justify-end mt-3">
                   <button id="btn-forge-next" class="btn btn-primary">${st.idx + 1 >= st.queue.length ? 'Lihat Hasil' : 'Kanji Berikutnya →'}</button>
                 </div>`
              : `<div class="flex justify-center gap-2 mt-4">
                   <button id="btn-forge-clear" class="btn btn-sm" ${st.pickedIndices.length === 0 ? 'disabled' : ''}>Reset Slot</button>
                   <button id="btn-forge-submit" class="btn btn-primary btn-sm" ${st.pickedIndices.length < needCount ? 'disabled' : ''}>Tempa Kanji</button>
                 </div>`
          }
        </div>
      </div>
    `;
  }

  function bind(container) {
    container.querySelector('#btn-forge-exit')?.addEventListener('click', () => onExit?.());
    container.querySelector('#btn-forge-replay')?.addEventListener('click', () => start(st.level));
    container.querySelector('#btn-forge-clear')?.addEventListener('click', () => {
      st.pickedIndices = [];
      onRender();
    });
    container.querySelector('#btn-forge-submit')?.addEventListener('click', checkForge);
    container.querySelector('#btn-forge-next')?.addEventListener('click', nextCard);

    container.querySelectorAll('[data-forge-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.forgePick);
        const target = st.queue[st.idx];
        if (!target || st.pickedIndices.includes(idx) || st.pickedIndices.length >= target.parts.length) return;
        st.pickedIndices.push(idx);
        if (st.pickedIndices.length === target.parts.length) {
          checkForge();
        } else {
          onRender();
        }
      });
    });

    container.querySelectorAll('[data-forge-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sIdx = Number(btn.dataset.forgeSlot);
        st.pickedIndices.splice(sIdx, 1);
        onRender();
      });
    });
  }

  return { start, renderHtml, bind, stop() {} };
}
