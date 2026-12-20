/**
 * Kanji Impostor ("Pemburu Kembaran") Mini-Game (T16.3)
 * - 3x3 -> 4x4 -> 5x5 grid of lookalike Kanji with 1 hidden Impostor
 * - Optional Random Font Chaos modifier
 * - Side-by-side comparison card after every round so player learns the visual difference
 * - Combo, 3 Lives, 45s/60s timer, High Score persistence
 */
import { escapeHtml } from '../../core/furigana.js';
import { getRandomFont, preloadAllRealFonts } from '../../core/fontManager.js';
import { hankoSeal, icon } from '../../core/icons.js';
import { playSfx } from '../../core/sfx.js';
import { getComboAuraClass, spawnFloatPopup, spawnParticleBurst, triggerMicroShake } from './arenaVfx.js';

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function createKanjiImpostorController({ lookalikes, store, onRender }) {
  let timerId = null;

  const state = {
    status: 'setup', // 'setup' | 'playing' | 'compare' | 'result'
    levelFilter: 'ALL',
    duration: 45,
    randomFont: false,
    timeLeft: 45,
    lives: 3,
    round: 1,
    score: 0,
    combo: 0,
    maxCombo: 0,
    correctCount: 0,
    gridSize: 3,
    tiles: [], // { char, isImpostor, fontFamily }
    baseItem: null,
    impostorItem: null,
    lastPickOk: null
  };

  function stopTimer() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function nextRound() {
    const pool = state.levelFilter === 'ALL'
      ? lookalikes
      : lookalikes.filter((x) => x.level === state.levelFilter);
    const activePool = pool.length > 0 ? pool : lookalikes;
    const pair = pickRandom(activePool);
    const swap = Math.random() < 0.5;
    state.baseItem = swap ? pair.items[1] : pair.items[0];
    state.impostorItem = swap ? pair.items[0] : pair.items[1];

    state.gridSize = state.round <= 3 ? 3 : state.round <= 7 ? 4 : 5;
    const totalTiles = state.gridSize * state.gridSize;
    const impIdx = Math.floor(Math.random() * totalTiles);

    state.tiles = Array.from({ length: totalTiles }, (_, idx) => ({
      char: idx === impIdx ? state.impostorItem.char : state.baseItem.char,
      isImpostor: idx === impIdx,
      fontFamily: state.randomFont ? getRandomFont().family : 'var(--font-kanji-active)'
    }));
    state.status = 'playing';
    onRender();
  }

  function start() {
    stopTimer();
    if (state.randomFont) preloadAllRealFonts();
    state.timeLeft = state.duration;
    state.lives = 3;
    state.round = 1;
    state.score = 0;
    state.combo = 0;
    state.maxCombo = 0;
    state.correctCount = 0;
    state.lastPickOk = null;

    nextRound();

    timerId = setInterval(() => {
      if (state.status !== 'playing' && state.status !== 'compare') return;
      state.timeLeft -= 1;
      const clockEl = document.querySelector('#imp-hud-timer');
      if (clockEl) clockEl.textContent = `${Math.max(0, state.timeLeft)}s`;
      if (state.timeLeft <= 0) {
        finish();
      }
    }, 1000);
  }

  function finish() {
    stopTimer();
    state.status = 'result';
    const sfxOn = store.getState().preferences.sfxEnabled !== false;
    playSfx('fanfare', sfxOn);
    store.updateHighScore('kanjiImpostor', state.score);
    const xp = Math.max(10, Math.round(state.score / 12));
    store.awardXp(xp, `Kanji Impostor (${state.correctCount} ronde)`);
    if (state.correctCount > 0) store.progressQuest('quiz_correct', Math.min(8, state.correctCount));
    onRender();
  }

  function pickTile(idx) {
    if (state.status !== 'playing') return;
    const tile = state.tiles[idx];
    if (!tile) return;
    const sfxOn = store.getState().preferences.sfxEnabled !== false;

    if (tile.isImpostor) {
      state.correctCount += 1;
      state.combo += 1;
      state.maxCombo = Math.max(state.maxCombo, state.combo);
      const mult = state.combo >= 6 ? 3 : state.combo >= 3 ? 2 : 1;
      state.score += 30 * mult;
      state.lastPickOk = true;
      playSfx('chime', sfxOn);
    } else {
      state.combo = 0;
      state.lives = Math.max(0, state.lives - 1);
      state.lastPickOk = false;
      playSfx('hit', sfxOn);
    }

    if (state.lives <= 0) {
      finish();
      return;
    }

    state.status = 'compare';
    onRender();
    const gridEl = document.getElementById('impostor-grid');
    if (state.lastPickOk) {
      spawnFloatPopup(gridEl, state.combo >= 3 ? `EXPOSED! COMBO x${state.combo}` : 'EXPOSED!', state.combo >= 3 ? 'crit' : 'score');
      spawnParticleBurst(gridEl, '#2AB3A6', 14);
    } else {
      triggerMicroShake(document.getElementById('impostor-stage-card'));
      spawnFloatPopup(gridEl, 'SALAH TERSANGKA!', 'miss');
    }
  }

  function advanceRound() {
    if (state.status !== 'compare') return;
    state.round += 1;
    if (state.timeLeft <= 0 || state.lives <= 0) finish();
    else nextRound();
  }

  function renderHtml() {
    const high = store.getState().highScores?.kanjiImpostor || 0;

    if (state.status === 'setup') {
      return `
        <div class="split-pane">
          <div class="card">
            <div class="flex items-center justify-between mb-3">
              <h2 class="card-title">${icon('search', 17)} Kanji Impostor — Pemburu Kembaran</h2>
              <span class="badge badge-amber">Skor Terbaik: ${high}</span>
            </div>
            <p class="text-sm text-muted mb-4">
              Temukan <strong>1 Kanji menyusup</strong> di tengah lautan kembaran yang mirip (seperti <span class="jp">待/持</span>, <span class="jp">未/末</span>, <span class="jp">土/士</span>). Grid membesar dari <strong>3×3 → 4×4 → 5×5</strong>!
            </p>
            <div class="grid-2 mb-4" style="gap: 12px;">
              <div>
                <label class="text-xs font-bold text-muted" for="imp-level">FILTER LEVEL</label>
                <select id="imp-level" class="select mt-1">
                  <option value="ALL" ${state.levelFilter === 'ALL' ? 'selected' : ''}>Semua Level (N5–N1)</option>
                  <option value="N5" ${state.levelFilter === 'N5' ? 'selected' : ''}>JLPT N5</option>
                  <option value="N4" ${state.levelFilter === 'N4' ? 'selected' : ''}>JLPT N4</option>
                  <option value="N3" ${state.levelFilter === 'N3' ? 'selected' : ''}>JLPT N3</option>
                  <option value="N2" ${state.levelFilter === 'N2' ? 'selected' : ''}>JLPT N2</option>
                  <option value="N1" ${state.levelFilter === 'N1' ? 'selected' : ''}>JLPT N1</option>
                </select>
              </div>
              <div>
                <label class="text-xs font-bold text-muted" for="imp-duration">DURASI</label>
                <select id="imp-duration" class="select mt-1">
                  <option value="45" ${state.duration === 45 ? 'selected' : ''}>45 Detik</option>
                  <option value="60" ${state.duration === 60 ? 'selected' : ''}>60 Detik</option>
                </select>
              </div>
            </div>

            <label class="flex items-center gap-2 text-sm mb-4" style="cursor: pointer;">
              <input id="imp-random-font" type="checkbox" ${state.randomFont ? 'checked' : ''} />
              <span><strong>Mode Font Acak</strong> — uji ketelitian mata di berbagai gaya huruf</span>
            </label>

            <button id="btn-start-impostor" class="btn btn-primary btn-lg w-full">Mulai Berburu Impostor →</button>
          </div>

          <div class="card card-compact">
            <h2 class="card-title mb-3">Kenapa Mini-Game Ini Efektif?</h2>
            <div class="flex flex-col gap-2 text-sm">
              <div class="card-inset"><strong>Latih Pembeda Radikal:</strong> Seketika melihat perbandingan arti & bacaan antara kembaran tiap selesai ronde.</div>
              <div class="card-inset"><strong>Skala Progresif:</strong> Mulai dari grid 3×3 (9 ubin), naik ke 4×4 (16 ubin), hingga 5×5 (25 ubin)!</div>
            </div>
          </div>
        </div>
      `;
    }

    if (state.status === 'result') {
      return `
        <div class="card" style="max-width: 720px; margin: 0 auto; text-align: center;">
          <div class="flex justify-center mb-3">${hankoSeal(state.score >= 250 ? '慧眼' : '健闘', 'lg')}</div>
          <h2 class="page-title">Kanji Impostor Selesai!</h2>
          <p class="page-subtitle mb-5">Skor Terbaik: <strong>${store.getState().highScores?.kanjiImpostor || state.score}</strong></p>
          <div class="grid-4 mb-5">
            <div class="card-inset"><div class="text-xs text-muted">Skor Akhir</div><div style="font-size: 22px; font-weight: 800; color: var(--color-primary);">${state.score}</div></div>
            <div class="card-inset"><div class="text-xs text-muted">Ronde Benar</div><div style="font-size: 22px; font-weight: 800; color: var(--color-success);">${state.correctCount}</div></div>
            <div class="card-inset"><div class="text-xs text-muted">Grid Maks</div><div style="font-size: 22px; font-weight: 800;">${state.gridSize}×${state.gridSize}</div></div>
            <div class="card-inset"><div class="text-xs text-muted">Max Combo</div><div style="font-size: 22px; font-weight: 800; color: var(--color-amber);">${state.maxCombo}x</div></div>
          </div>
          <div class="flex justify-center gap-3">
            <button id="btn-start-impostor" class="btn btn-primary">Main Lagi</button>
            <button id="btn-imp-setup" class="btn">Ubah Pengaturan</button>
          </div>
        </div>
      `;
    }

    return `
      <div id="impostor-stage-card" class="card ${getComboAuraClass(state.combo)}" style="max-width: 720px; margin: 0 auto;">
        <div class="flex items-center justify-between flex-wrap gap-2 mb-4">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="badge badge-primary">Ronde ${state.round} (${state.gridSize}×${state.gridSize})</span>
            <span class="badge badge-amber">Waktu: <strong id="imp-hud-timer">${state.timeLeft}s</strong></span>
            <span class="badge badge-success">Skor: <strong>${state.score}</strong></span>
            <span class="badge">Combo: <strong>${state.combo}x</strong></span>
          </div>
          <div class="flex items-center gap-2">
            <div class="flex items-center gap-1" aria-label="Sisa Nyawa ${state.lives}">
              ${[1, 2, 3].map((h) => `<span style="color: ${h <= state.lives ? 'var(--color-danger)' : 'var(--color-border-strong)'}; display: inline-flex;">${icon('heart', 17)}</span>`).join('')}
            </div>
            <button id="btn-imp-quit" class="btn btn-sm btn-ghost">Keluar</button>
          </div>
        </div>

        ${
          state.status === 'compare'
            ? `<div class="callout ${state.lastPickOk ? 'success' : 'danger'} mb-4">
                 <div class="flex items-center justify-between flex-wrap gap-3">
                   <div class="flex items-center gap-2">
                     ${state.lastPickOk ? '<span class="qa-stamp-slam">EXPOSED!</span>' : ''}
                     <strong>${state.lastPickOk ? 'Impostor Tertangkap.' : 'Keliru! Ini perbedaannya:'}</strong>
                   </div>
                   <button id="btn-imp-next" class="btn btn-sm btn-primary">Ronde Berikutnya →</button>
                 </div>
                 <div class="grid-2 mt-3" style="gap: 10px;">
                   <div class="card-inset" style="background: var(--color-surface);">
                     <div class="text-xs font-bold text-muted">KANJI MAYORITAS</div>
                     <div class="flex items-center gap-3 mt-1">
                       <span class="jp-serif" style="font-size: 36px; font-weight: 700;">${escapeHtml(state.baseItem.char)}</span>
                       <div>
                         <div class="jp font-bold text-sm">${escapeHtml(state.baseItem.reading)}</div>
                         <div class="text-xs text-muted">${escapeHtml(state.baseItem.meaning_id)}</div>
                       </div>
                     </div>
                   </div>
                   <div class="card-inset" style="background: var(--color-surface); border-color: var(--color-primary);">
                     <div class="text-xs font-bold" style="color: var(--color-primary);">IMPOSTOR!</div>
                     <div class="flex items-center gap-3 mt-1">
                       <span class="jp-serif" style="font-size: 36px; font-weight: 700; color: var(--color-primary);">${escapeHtml(state.impostorItem.char)}</span>
                       <div>
                         <div class="jp font-bold text-sm">${escapeHtml(state.impostorItem.reading)}</div>
                         <div class="text-xs text-muted">${escapeHtml(state.impostorItem.meaning_id)}</div>
                       </div>
                     </div>
                   </div>
                 </div>
               </div>`
            : `<div class="text-sm text-muted mb-3" style="text-align: center;">
                 Klik <strong>1 Kanji yang berbeda</strong> dari kelompok <span class="jp font-bold">${escapeHtml(state.baseItem?.char || '')}</span>!
               </div>`
        }

        <div class="qa-spotlight-stage">
          <div
            id="impostor-grid"
            style="display: grid; grid-template-columns: repeat(${state.gridSize}, minmax(0, 1fr)); gap: ${state.gridSize >= 5 ? '8px' : '12px'}; max-width: 460px; margin: 0 auto;"
          >
          ${state.tiles
            .map((t, idx) => {
              let border = 'var(--color-border)';
              let bg = 'var(--color-surface-subtle)';
              if (state.status === 'compare' && t.isImpostor) {
                border = 'var(--color-primary)';
                bg = 'var(--color-primary-tint)';
              }
              return `
                <button
                  class="impostor-tile"
                  data-imp-tile="${idx}"
                  ${state.status !== 'playing' ? 'disabled' : ''}
                  style="aspect-ratio: 1 / 1; min-height: 54px; border-radius: 12px; border: 2px solid ${border}; background: ${bg}; cursor: ${state.status === 'playing' ? 'pointer' : 'default'}; display: flex; align-items: center; justify-content: center; font-family: ${t.fontFamily}; font-size: ${state.gridSize >= 5 ? '28px' : '36px'}; font-weight: 600; color: var(--color-text); transition: transform 100ms ease, border-color 120ms ease;"
                >
                  ${escapeHtml(t.char)}
                </button>
              `;
            })
            .join('')}
          </div>
        </div>
      </div>
    `;
  }

  function bind(container) {
    container.querySelector('#imp-level')?.addEventListener('change', (e) => (state.levelFilter = e.target.value));
    container.querySelector('#imp-duration')?.addEventListener('change', (e) => (state.duration = Number(e.target.value)));
    container.querySelector('#imp-random-font')?.addEventListener('change', (e) => (state.randomFont = e.target.checked));
    container.querySelector('#btn-start-impostor')?.addEventListener('click', start);
    container.querySelector('#btn-imp-setup')?.addEventListener('click', () => {
      stopTimer();
      state.status = 'setup';
      onRender();
    });
    container.querySelector('#btn-imp-quit')?.addEventListener('click', () => {
      stopTimer();
      state.status = 'setup';
      onRender();
    });
    container.querySelector('#btn-imp-next')?.addEventListener('click', advanceRound);
    container.querySelectorAll('[data-imp-tile]').forEach((btn) => {
      btn.addEventListener('click', () => pickTile(Number(btn.dataset.impTile)));
    });
  }

  return {
    renderHtml,
    bind,
    stop: stopTimer
  };
}
