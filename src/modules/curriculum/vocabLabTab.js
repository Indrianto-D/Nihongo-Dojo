/**
 * Curriculum Sub-Tabs: Onomatope (Giongo/Gitaigo) & Kata Frekuensi Tinggi (T17.3)
 */
import { escapeHtml, renderSafeRuby, speakJapanese } from '../../core/furigana.js';
import { icon } from '../../core/icons.js';
import { getOnomatopoeiaCue, getVocabCategoryIcon } from './curriculumVisuals.js';

export function createVocabLabController({ mode = 'onomatopoeia', items = [], store, showToast, initialQuery = '', onRender }) {
  const categories = [...new Set(items.map((x) => x.category))];

  const state = {
    category: 'ALL',
    query: initialQuery,
    quizActive: false,
    quizQuestions: [],
    quizIdx: 0,
    quizAnswer: null,
    quizCorrect: 0
  };

  function startQuiz() {
    const pool = [...items].sort(() => Math.random() - 0.5).slice(0, Math.min(8, items.length));
    state.quizQuestions = pool.map((target) => {
      const distractors = [...items]
        .filter((x) => x.id !== target.id)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3)
        .map((x) => x.word);
      const options = [target.word, ...distractors].sort(() => Math.random() - 0.5);
      return {
        target,
        options,
        answerIndex: options.indexOf(target.word)
      };
    });
    state.quizIdx = 0;
    state.quizAnswer = null;
    state.quizCorrect = 0;
    state.quizActive = true;
    onRender();
  }

  function renderHtml() {
    if (state.quizActive && state.quizQuestions.length > 0) {
      if (state.quizIdx >= state.quizQuestions.length) {
        return `
          <div class="card" style="max-width: 640px; margin: 0 auto; text-align: center;">
            <h3 class="page-title">Kuis ${mode === 'onomatopoeia' ? 'Onomatope' : 'Kata Wajib'} Selesai!</h3>
            <p class="page-subtitle mb-4">Skor Anda: <strong>${state.quizCorrect} / ${state.quizQuestions.length}</strong></p>
            <div class="flex justify-center gap-3">
              <button id="btn-vlab-quiz-start" class="btn btn-primary">Ulangi Kuis</button>
              <button id="btn-vlab-quiz-exit" class="btn">Kembali ke Daftar</button>
            </div>
          </div>
        `;
      }
      const q = state.quizQuestions[state.quizIdx];
      return `
        <div class="card" style="max-width: 700px; margin: 0 auto;">
          <div class="flex items-center justify-between mb-3">
            <span class="badge badge-primary">Soal ${state.quizIdx + 1} / ${state.quizQuestions.length}</span>
            <div class="flex items-center gap-2">
              <span class="badge badge-success">Benar: ${state.quizCorrect}</span>
              <button id="btn-vlab-quiz-exit" class="btn btn-sm btn-ghost">Keluar Kuis</button>
            </div>
          </div>
          <div class="card-inset mb-4" style="padding: 16px;">
            <div class="text-xs font-bold text-muted mb-1">PILIH KATA YANG PALING TEPAT UNTUK ARTI & KONTEKS BERIKUT</div>
            <div style="font-size: 17px; font-weight: 700;">"${escapeHtml(q.target.meaning_id)}"</div>
            <div class="text-sm text-muted mt-1">${escapeHtml(q.target.nuance_id)}</div>
            <div class="text-xs text-muted mt-2">Terjemahan contoh: <em>${escapeHtml(q.target.example_id)}</em></div>
          </div>
          <div class="choice-grid">
            ${q.options
              .map((opt, idx) => {
                let cls = 'choice-btn';
                if (state.quizAnswer !== null) {
                  if (idx === q.answerIndex) cls += ' correct';
                  else if (idx === state.quizAnswer) cls += ' wrong';
                }
                return `<button class="${cls}" data-vlab-opt="${idx}" ${state.quizAnswer !== null ? 'disabled' : ''}><span class="jp" style="font-size: 17px; font-weight: 700;">${escapeHtml(opt)}</span></button>`;
              })
              .join('')}
          </div>
          ${
            state.quizAnswer !== null
              ? `<div class="mt-4">
                   <div class="callout ${state.quizAnswer === q.answerIndex ? 'success' : 'danger'}">
                     <div class="jp font-bold">${renderSafeRuby(q.target.example_ruby)}</div>
                     <div class="text-xs mt-1">${escapeHtml(q.target.example_id)}</div>
                   </div>
                   <div class="flex justify-end mt-3">
                     <button id="btn-vlab-quiz-next" class="btn btn-primary">Lanjut →</button>
                   </div>
                 </div>`
              : ''
          }
        </div>
      `;
    }

    const qLower = state.query.trim().toLowerCase();
    const filtered = items.filter((it) => {
      if (state.category !== 'ALL' && it.category !== state.category) return false;
      if (qLower) {
        const hay = `${it.word} ${it.reading || ''} ${it.meaning_id} ${it.nuance_id}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });

    return `
      <div class="flex items-center justify-between flex-wrap gap-3 mb-4">
        <div class="flex items-center gap-2 flex-wrap">
          <button class="btn btn-sm ${state.category === 'ALL' ? 'btn-primary' : ''}" data-vlab-cat="ALL">Semua (${items.length})</button>
          ${categories
            .map((cat) => `<button class="btn btn-sm ${state.category === cat ? 'btn-primary' : ''}" data-vlab-cat="${escapeHtml(cat)}">${getVocabCategoryIcon(cat, 13)} ${escapeHtml(cat.toUpperCase())}</button>`)
            .join('')}
        </div>
        <div class="flex items-center gap-2 flex-wrap">
          <input id="vlab-search" type="search" class="input" placeholder="Cari kata / arti..." value="${escapeHtml(state.query)}" style="width: 210px; padding: 7px 12px;" />
          <button id="btn-vlab-quiz-start" class="btn btn-soft btn-sm">${icon('zap', 14)} Kuis Konteks</button>
        </div>
      </div>

      <div class="grid-2" style="gap: 12px;">
        ${filtered
          .map((it) => {
            const cue = mode === 'onomatopoeia' ? getOnomatopoeiaCue(it.word, it.category) : null;
            return `
            <div class="card card-compact ono-card">
              <div class="flex items-start justify-between gap-2 mb-1">
                <div class="ono-word-stage flex-wrap">
                  <span class="jp-serif ${cue ? cue.fxClass : ''}" style="font-size: 21px; font-weight: 700; color: var(--color-primary);">${escapeHtml(it.word)}</span>
                  ${it.reading && it.reading !== it.word ? `<span class="text-xs text-muted jp">(${escapeHtml(it.reading)})</span>` : ''}
                  ${
                    cue
                      ? `<span class="ono-kinetic-badge" title="Efek rasa/suara: ${escapeHtml(cue.label)}"><span class="${cue.fxClass}" aria-hidden="true">${cue.glyph}</span>${escapeHtml(cue.label)}</span>`
                      : ''
                  }
                </div>
                <span class="badge" style="display: inline-flex; align-items: center; gap: 4px;">${getVocabCategoryIcon(it.category, 12)} ${escapeHtml(it.category)}</span>
              </div>
              <div class="font-bold text-sm mb-1">${escapeHtml(it.meaning_id)}</div>
              <p class="text-xs text-muted mb-2">${escapeHtml(it.nuance_id)}</p>
              <div class="card-inset" style="padding: 8px 11px;">
                <div class="flex items-start justify-between gap-2">
                  <div class="jp" style="font-size: 14.5px; font-weight: 600;">${renderSafeRuby(it.example_ruby)}</div>
                  <button class="btn btn-ghost btn-icon" style="width: 26px; height: 26px; flex-shrink: 0;" data-vlab-speak="${escapeHtml(it.id)}" title="Dengarkan pelafalan (opsional)">
                    ${icon('volume', 14)}
                  </button>
                </div>
                <div class="text-xs text-muted mt-1">${escapeHtml(it.example_id)}</div>
              </div>
            </div>
          `;
          })
          .join('')}
      </div>
    `;
  }

  function bind(container) {
    container.querySelectorAll('[data-vlab-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.category = btn.dataset.vlabCat;
        onRender();
      });
    });
    container.querySelector('#vlab-search')?.addEventListener('input', (e) => {
      state.query = e.target.value;
      onRender();
      const el = container.querySelector('#vlab-search');
      if (el) {
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
      }
    });
    container.querySelector('#btn-vlab-quiz-start')?.addEventListener('click', startQuiz);
    container.querySelector('#btn-vlab-quiz-exit')?.addEventListener('click', () => {
      state.quizActive = false;
      onRender();
    });
    container.querySelectorAll('[data-vlab-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.quizAnswer !== null) return;
        const idx = Number(btn.dataset.vlabOpt);
        state.quizAnswer = idx;
        const q = state.quizQuestions[state.quizIdx];
        if (idx === q.answerIndex) {
          state.quizCorrect += 1;
          store.awardXp(7, `${mode === 'onomatopoeia' ? 'Onomatope' : 'Kata Wajib'} (${q.target.word})`);
          showToast('Tepat! +7 XP', 'success');
        }
        onRender();
      });
    });
    container.querySelector('#btn-vlab-quiz-next')?.addEventListener('click', () => {
      state.quizIdx += 1;
      state.quizAnswer = null;
      onRender();
    });
    container.querySelectorAll('[data-vlab-speak]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const it = items.find((x) => x.id === btn.dataset.vlabSpeak);
        if (it && !speakJapanese(it.example_ruby || it.word)) {
          showToast('Browser/perangkat ini belum memiliki voice pack ja-JP.');
        }
      });
    });
  }

  return {
    renderHtml,
    bind,
    setQuery: (q) => {
      state.query = q || '';
      state.quizActive = false;
    }
  };
}
