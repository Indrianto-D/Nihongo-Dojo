/**
 * Curriculum Sub-Tab: Graded Micro-Reader with Tap-to-Mine SRS (T18.1)
 * - 10 original graded passages (N5, N4, N3, N2, Workplace Memo/Email)
 * - Global <ruby> furigana toggle & active Kanji Font support
 * - Tapping any highlighted token opens Word Inspector with reading, Indonesian meaning,
 *   grammar note, and 1-click "+ Simpan ke SRS" (store.addToSrs)
 * - Comprehension questions awarding XP
 */
import { escapeHtml, renderSafeRuby, speakJapanese } from '../../core/furigana.js';
import { icon } from '../../core/icons.js';
import { renderReaderGenreBanner } from './curriculumVisuals.js';

export function createMicroReaderController({ passages = [], store, showToast, onRender }) {
  const state = {
    selectedId: passages[0]?.id || null,
    levelFilter: 'ALL',
    immersive: false,
    inspectedSegment: null,
    inspectedTokens: {}, // { [passageId]: Set<number> }
    answers: {} // { `${passageId}:${qIdx}`: chosenOptIdx }
  };

  function getPassageCompletion(p) {
    if (!p) return { pct: 0, inspected: 0, totalWords: 0, answered: 0, totalQs: 0 };
    const totalWords = (p.segments || []).filter((s) => Boolean(s.word)).length;
    const inspected = state.inspectedTokens[p.id]?.size || 0;
    const totalQs = (p.questions || []).length;
    let answered = 0;
    for (let i = 0; i < totalQs; i++) {
      if (state.answers[`${p.id}:${i}`] !== undefined) answered += 1;
    }
    const denom = totalWords + totalQs;
    const pct = denom > 0 ? Math.min(100, Math.round(((inspected + answered) / denom) * 100)) : 0;
    return { pct, inspected, totalWords, answered, totalQs };
  }

  function renderHtml() {
    const filtered = state.levelFilter === 'ALL'
      ? passages
      : passages.filter((p) => p.level === state.levelFilter);

    if (!filtered.some((p) => p.id === state.selectedId)) {
      state.selectedId = filtered[0]?.id || null;
      state.inspectedSegment = null;
    }

    const active = filtered.find((p) => p.id === state.selectedId) || filtered[0] || null;
    const srsMap = store.getState().srs || {};
    const comp = getPassageCompletion(active);

    const readerBodyHtml = !active
      ? `<div class="card empty-state">Pilih bacaan di sebelah kiri.</div>`
      : `
        <div class="exam-paper">
          ${renderReaderGenreBanner(active)}

          <div class="mr-progress-wrap" aria-label="Progres penyelesaian bacaan">
            <span class="text-xs font-bold" style="color: var(--color-primary); white-space: nowrap;">Progres Baca: ${comp.pct}%</span>
            <div class="mr-progress-track">
              <div class="mr-progress-fill" style="width: ${comp.pct}%;"></div>
            </div>
            <span class="text-xs text-muted" style="white-space: nowrap;">${comp.inspected}/${comp.totalWords} kata · ${comp.answered}/${comp.totalQs} soal</span>
          </div>

          <div class="flex items-start justify-between gap-3 mb-3 flex-wrap">
            <div>
              <span class="badge mb-2">${escapeHtml(active.level)} · ${escapeHtml(active.category)}</span>
              <h2 class="jp-serif" style="margin: 0; font-size: 22px; color: var(--color-primary);">${renderSafeRuby(active.title_jp)}</h2>
              <div class="text-xs text-muted mt-1">${escapeHtml(active.title_id)}</div>
            </div>
            <div class="flex items-center gap-2">
              <button id="btn-mr-immersive" class="btn btn-sm ${state.immersive ? 'btn-primary' : ''}" title="Mode Baca Fokus">
                ${state.immersive ? 'Keluar Fokus' : 'Mode Fokus'}
              </button>
              <button id="btn-mr-speak" class="btn btn-sm btn-soft" title="Bacakan teks">${icon('volume', 15)} Audio</button>
            </div>
          </div>

          <div class="card-inset jp mr-reading-body" style="font-size: 18.5px; line-height: 2.25; padding: 18px 20px; font-family: var(--font-kanji-active); white-space: pre-line;">
            ${(active.segments || [])
              .map((seg, idx) => {
                if (!seg.word) return renderSafeRuby(seg.text);
                const isInspected = state.inspectedSegment && state.inspectedSegment._idx === idx;
                return `<button type="button" class="mr-token ${isInspected ? 'active' : ''}" data-mr-tok="${idx}" style="display: inline; background: ${isInspected ? 'var(--color-primary)' : 'var(--color-primary-tint)'}; color: ${isInspected ? '#FFFFFF' : 'var(--color-primary)'}; border: none; border-bottom: 1.5px dashed var(--color-primary); border-radius: 5px; padding: 1px 4px; margin: 0 1px; cursor: pointer; font: inherit;">${renderSafeRuby(seg.text)}</button>`;
              })
              .join('')}
          </div>

          <!-- Tap-to-Mine Word Inspector Popover -->
          <div class="mt-4">
            ${
              state.inspectedSegment
                ? (() => {
                    const seg = state.inspectedSegment;
                    const chars = (seg.kanji_chars || []).filter(Boolean);
                    const newChars = chars.filter((c) => !srsMap[c]);
                    return `
                      <div class="mr-popover-card">
                        <div class="flex items-start justify-between gap-3 flex-wrap">
                          <div style="min-width: 0; flex: 1;">
                            <div class="text-xs font-bold text-muted">INSPEKTOR KATA (TAP-TO-MINE)</div>
                            <div class="flex items-baseline gap-2 mt-1 flex-wrap">
                              <span class="jp-serif" style="font-size: 24px; font-weight: 700; color: var(--color-primary);">${escapeHtml(seg.word)}</span>
                              <span class="jp text-sm font-bold">(${escapeHtml(seg.reading || '')})</span>
                            </div>
                            <div class="font-bold text-sm mt-1">${escapeHtml(seg.meaning_id || '')}</div>
                            ${seg.note ? `<div class="text-xs text-muted mt-1">${escapeHtml(seg.note)}</div>` : ''}
                          </div>
                          <div class="flex items-center gap-2">
                            ${
                              chars.length > 0
                                ? `<button id="btn-mr-mine" class="btn btn-sm ${newChars.length > 0 ? 'btn-primary' : 'btn-success'}" ${newChars.length === 0 ? 'disabled' : ''}>
                                     ${newChars.length > 0 ? `+ Simpan ${newChars.join(', ')} ke SRS` : '✓ Sudah di SRS'}
                                   </button>`
                                : `<span class="badge">Kosakata Kana</span>`
                            }
                            <button id="btn-mr-close-pop" class="btn btn-ghost btn-sm" title="Tutup inspektor" aria-label="Tutup inspektor">✕</button>
                          </div>
                        </div>
                      </div>
                    `;
                  })()
                : `<div class="callout info text-xs">Klik/ketuk salah satu kata bertanda garis putus-putus di bacaan untuk melihat arti & menyimpannya ke antrean <strong>SRS Kanji Dojo</strong>.</div>`
            }
          </div>
        </div>

        <!-- Comprehension Questions -->
        <div class="card card-compact">
          <h3 class="card-title mb-3">${icon('check', 16)} Uji Pemahaman Bacaan</h3>
          <div class="flex flex-col gap-4">
            ${(active.questions || [])
              .map((q, qIdx) => {
                const ansKey = `${active.id}:${qIdx}`;
                const chosen = state.answers[ansKey];
                const answered = chosen !== undefined;
                return `
                  <div class="card-inset">
                    <div class="font-bold text-sm mb-2">${qIdx + 1}. ${escapeHtml(q.question_id)}</div>
                    <div class="choice-grid">
                      ${q.options
                        .map((opt, optIdx) => {
                          let cls = 'choice-btn';
                          if (answered) {
                            if (optIdx === q.answer_index) cls += ' correct';
                            else if (optIdx === chosen) cls += ' wrong';
                          }
                          return `<button class="${cls}" data-mr-q="${qIdx}" data-mr-opt="${optIdx}" style="padding: 8px 11px;" ${answered ? 'disabled' : ''}><span class="text-sm font-bold">${escapeHtml(opt)}</span></button>`;
                        })
                        .join('')}
                    </div>
                    ${
                      answered
                        ? `<div class="callout ${chosen === q.answer_index ? 'success' : 'danger'} mt-2" style="padding: 8px 11px;">
                             <strong>${chosen === q.answer_index ? 'Benar!' : 'Kurang tepat.'}</strong> ${escapeHtml(q.explanation_id)}
                           </div>`
                        : ''
                    }
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>
      `;

    return `
      <div class="flex items-center justify-between flex-wrap gap-3 mb-4">
        <div class="flex items-center gap-1 flex-wrap">
          ${['ALL', 'N5', 'N4', 'N3', 'N2', 'Bisnis']
            .map(
              (lv) => `<button class="btn btn-sm ${state.levelFilter === lv ? 'btn-primary' : ''}" data-mr-lvl="${lv}">${lv === 'ALL' ? 'Semua Bacaan' : lv}</button>`
            )
            .join('')}
        </div>
        <span class="text-xs text-muted">Ketuk kata bercorak <strong style="color: var(--color-primary);">Teal</strong> di dalam teks untuk menambang Kanji ke SRS!</span>
      </div>

      ${
        state.immersive
          ? `<div class="mr-immersive-shell flex flex-col gap-4">${readerBodyHtml}</div>`
          : `<div class="split-pane-balanced">
               <!-- Left: Passage Selector -->
               <div class="card card-compact" style="max-height: 540px; overflow-y: auto;">
                 <div class="flex flex-col gap-2">
                   ${filtered
                     .map((p) => {
                       const isSel = active && p.id === active.id;
                       const pComp = getPassageCompletion(p);
                       return `
                         <button class="nav-item ${isSel ? 'active' : ''}" data-mr-id="${escapeHtml(p.id)}" style="border: 1px solid ${isSel ? 'var(--color-primary)' : 'var(--color-border)'}; padding: 10px 12px;">
                           <span class="badge ${p.level === 'Bisnis' ? 'badge-amber' : `badge-jlpt-${p.level}`}" style="min-width: 48px; justify-content: center;">${escapeHtml(p.level)}</span>
                           <span class="nav-item-text">
                             <span class="nav-item-title">${escapeHtml(p.title_id)}</span>
                             <span class="nav-item-sub">${escapeHtml(p.category)}${pComp.pct > 0 ? ` · ${pComp.pct}%` : ''}</span>
                           </span>
                         </button>
                       `;
                     })
                     .join('')}
                 </div>
               </div>

               <!-- Right: Reader Canvas + Tap-to-Mine Inspector + Comprehension -->
               <div class="flex flex-col gap-4">${readerBodyHtml}</div>
             </div>`
      }
    `;
  }

  function bind(container) {
    container.querySelectorAll('[data-mr-lvl]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.levelFilter = btn.dataset.mrLvl;
        state.inspectedSegment = null;
        onRender();
      });
    });

    container.querySelectorAll('[data-mr-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedId = btn.dataset.mrId;
        state.inspectedSegment = null;
        onRender();
      });
    });

    const filtered = state.levelFilter === 'ALL'
      ? passages
      : passages.filter((p) => p.level === state.levelFilter);
    const active = filtered.find((p) => p.id === state.selectedId) || filtered[0];

    container.querySelector('#btn-mr-immersive')?.addEventListener('click', () => {
      state.immersive = !state.immersive;
      onRender();
    });

    container.querySelector('#btn-mr-close-pop')?.addEventListener('click', () => {
      state.inspectedSegment = null;
      onRender();
    });

    container.querySelector('#btn-mr-speak')?.addEventListener('click', () => {
      if (!active) return;
      const fullHtml = (active.segments || []).map((s) => s.text).join('');
      speakJapanese(fullHtml);
    });

    container.querySelectorAll('[data-mr-tok]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!active) return;
        const idx = Number(btn.dataset.mrTok);
        const seg = active.segments?.[idx];
        if (seg) {
          state.inspectedSegment = { ...seg, _idx: idx };
          if (!state.inspectedTokens[active.id]) state.inspectedTokens[active.id] = new Set();
          state.inspectedTokens[active.id].add(idx);
          onRender();
        }
      });
    });

    container.querySelector('#btn-mr-mine')?.addEventListener('click', () => {
      const seg = state.inspectedSegment;
      if (!seg || !seg.kanji_chars) return;
      let addedCount = 0;
      for (const ch of seg.kanji_chars) {
        if (store.addToSrs(ch)) addedCount += 1;
      }
      if (addedCount > 0) {
        store.awardXp(5 * addedCount, `Tambang Kanji (${seg.word})`);
        showToast(`${addedCount} Kanji dari "${seg.word}" ditambahkan ke SRS Kanji Dojo!`, 'success');
      } else {
        showToast('Semua Kanji kata ini sudah ada di antrean SRS.');
      }
      onRender();
    });

    container.querySelectorAll('[data-mr-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!active) return;
        const qIdx = Number(btn.dataset.mrQ);
        const optIdx = Number(btn.dataset.mrOpt);
        const ansKey = `${active.id}:${qIdx}`;
        if (state.answers[ansKey] !== undefined) return;
        state.answers[ansKey] = optIdx;
        const q = active.questions?.[qIdx];
        if (q && optIdx === q.answer_index) {
          store.awardXp(10, `Bacaan ${active.level}`);
          store.progressQuest('quiz_correct', 1);
          showToast('Pemahaman bacaan tepat! +10 XP', 'success');
        }
        onRender();
      });
    });
  }

  return { renderHtml, bind };
}
