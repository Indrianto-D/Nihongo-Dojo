/**
 * Curriculum Sub-Tab: Partikel Dasar & Jebakan Umum (T17.1)
 */
import { escapeHtml, renderSafeRuby } from '../../core/furigana.js';
import { icon } from '../../core/icons.js';
import { renderParticleSpatialSvg } from './curriculumVisuals.js';

const CONTRAST_SVG_PAIRS = {
  'c-waga': ['p-wa', 'p-ga'],
  'c-nide': ['p-ni', 'p-de'],
  'c-nie': ['p-ni', 'p-e'],
  'c-woga': ['p-wo', 'p-ga'],
  'c-toya': ['p-to', 'p-yatoka']
};

export function createParticlesTabController({ data, store, showToast, onRender }) {
  const particles = data?.particles || [];
  const contrasts = data?.contrasts || [];
  const drills = data?.drills || [];

  const state = {
    view: 'guide', // 'guide' | 'contrasts' | 'drill'
    selectedId: particles[0]?.id || null,
    drillIdx: 0,
    drillChoice: null,
    drillScore: 0
  };

  function renderHtml() {
    const selected = particles.find((p) => p.id === state.selectedId) || particles[0];
    return `
      <div class="flex items-center justify-between flex-wrap gap-3 mb-4">
        <div class="tabs">
          <button class="tab-btn ${state.view === 'guide' ? 'active' : ''}" data-part-view="guide">Daftar 13 Partikel</button>
          <button class="tab-btn ${state.view === 'contrasts' ? 'active' : ''}" data-part-view="contrasts">Perbandingan Jebakan (5)</button>
          <button class="tab-btn ${state.view === 'drill' ? 'active' : ''}" data-part-view="drill">${icon('zap', 14)} Latihan Isian Partikel (${drills.length})</button>
        </div>
      </div>

      ${
        state.view === 'guide' && selected
          ? `<div class="split-pane-balanced">
               <div class="card card-compact" style="max-height: 540px; overflow-y: auto;">
                 <div class="flex flex-col gap-2">
                   ${particles
                     .map(
                       (p) => `
                       <button class="nav-item ${p.id === selected.id ? 'active' : ''}" data-part-id="${escapeHtml(p.id)}" style="border: 1px solid ${p.id === selected.id ? 'var(--color-primary)' : 'var(--color-border)'}; padding: 10px 12px;">
                         <span class="badge badge-primary jp" style="font-size: 14px; min-width: 68px; justify-content: center;">${escapeHtml(p.particle)}</span>
                         <span class="nav-item-text">
                           <span class="nav-item-title">${escapeHtml(p.role)}</span>
                         </span>
                       </button>
                     `
                     )
                     .join('')}
                 </div>
               </div>

               <aside class="card sticky-panel">
                 <div class="badge badge-primary mb-2">${escapeHtml(selected.role)}</div>
                 <h2 class="jp-serif" style="margin: 0 0 10px; font-size: 28px; color: var(--color-primary);">${escapeHtml(selected.particle)}</h2>
                 ${renderParticleSpatialSvg(selected.id)}
                 <p class="text-sm mb-4" style="line-height: 1.65;">${escapeHtml(selected.explanation_id)}</p>
                 <div class="text-xs font-bold text-muted mb-2">CONTOH KALIMAT BERKONTEKS</div>
                 <div class="flex flex-col gap-2">
                   ${(selected.examples || [])
                     .map(
                       (ex) => `
                       <div class="card-inset">
                         <div class="jp" style="font-size: 16.5px; font-weight: 600;">${renderSafeRuby(ex.ruby)}</div>
                         <div class="text-xs text-muted mt-1">${escapeHtml(ex.id)}</div>
                       </div>
                     `
                     )
                     .join('')}
                 </div>
               </aside>
             </div>`
          : ''
      }

      ${
        state.view === 'contrasts'
          ? `<div class="flex flex-col gap-4">
               ${contrasts
                 .map(
                   (c) => `
                   <div class="card">
                     <h3 class="card-title mb-2">${escapeHtml(c.title)}</h3>
                     <p class="text-sm text-muted mb-3">${escapeHtml(c.rule_id)}</p>
                     <div class="grid-2" style="gap: 12px;">
                       <div class="card-inset">
                         <span class="badge badge-primary mb-2">${escapeHtml(c.pairA.label)}</span>
                         ${CONTRAST_SVG_PAIRS[c.id]?.[0] ? renderParticleSpatialSvg(CONTRAST_SVG_PAIRS[c.id][0]) : ''}
                         <div class="jp" style="font-size: 16px; font-weight: 600;">${renderSafeRuby(c.pairA.jp)}</div>
                         <div class="text-xs text-muted mt-1">${escapeHtml(c.pairA.note)}</div>
                       </div>
                       <div class="card-inset">
                         <span class="badge badge-amber mb-2">${escapeHtml(c.pairB.label)}</span>
                         ${CONTRAST_SVG_PAIRS[c.id]?.[1] ? renderParticleSpatialSvg(CONTRAST_SVG_PAIRS[c.id][1]) : ''}
                         <div class="jp" style="font-size: 16px; font-weight: 600;">${renderSafeRuby(c.pairB.jp)}</div>
                         <div class="text-xs text-muted mt-1">${escapeHtml(c.pairB.note)}</div>
                       </div>
                     </div>
                   </div>
                 `
                 )
                 .join('')}
             </div>`
          : ''
      }

      ${
        state.view === 'drill' && drills.length > 0
          ? (() => {
              const q = drills[state.drillIdx % drills.length];
              return `
                <div class="card" style="max-width: 720px; margin: 0 auto;">
                  <div class="flex items-center justify-between mb-3">
                    <span class="badge badge-primary">Soal ${(state.drillIdx % drills.length) + 1} / ${drills.length}</span>
                    <span class="badge badge-success">Benar: ${state.drillScore}</span>
                  </div>
                  <div class="jp card-inset mb-4" style="font-size: 20px; font-weight: 600; text-align: center; padding: 18px;">
                    ${renderSafeRuby(q.sentence_ruby)}
                  </div>
                  <div class="choice-grid">
                    ${q.options
                      .map((opt, idx) => {
                        let cls = 'choice-btn';
                        if (state.drillChoice !== null) {
                          if (idx === q.answer_index) cls += ' correct';
                          else if (idx === state.drillChoice) cls += ' wrong';
                        }
                        return `
                          <button class="${cls}" data-part-opt="${idx}" ${state.drillChoice !== null ? 'disabled' : ''}>
                            <span class="jp" style="font-size: 18px; font-weight: 700;">${escapeHtml(opt)}</span>
                          </button>
                        `;
                      })
                      .join('')}
                  </div>
                  ${
                    state.drillChoice !== null
                      ? `<div class="mt-4">
                           <div class="callout ${state.drillChoice === q.answer_index ? 'success' : 'danger'}">
                             <strong>${state.drillChoice === q.answer_index ? 'Benar! (+6 XP)' : 'Kurang Tepat.'}</strong>
                             ${escapeHtml(q.explanation_id)}
                           </div>
                           <div class="flex justify-end mt-3">
                             <button id="btn-part-next" class="btn btn-primary">Soal Berikutnya →</button>
                           </div>
                         </div>`
                      : ''
                  }
                </div>
              `;
            })()
          : ''
      }
    `;
  }

  function bind(container) {
    container.querySelectorAll('[data-part-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.view = btn.dataset.partView;
        onRender();
      });
    });
    container.querySelectorAll('[data-part-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedId = btn.dataset.partId;
        onRender();
      });
    });
    container.querySelectorAll('[data-part-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.drillChoice !== null) return;
        const idx = Number(btn.dataset.partOpt);
        const q = drills[state.drillIdx % drills.length];
        state.drillChoice = idx;
        if (idx === q.answer_index) {
          state.drillScore += 1;
          store.awardXp(6, `Latihan Partikel (${q.options[idx]})`);
          showToast('Partikel tepat! +6 XP', 'success');
        }
        onRender();
      });
    });
    container.querySelector('#btn-part-next')?.addEventListener('click', () => {
      state.drillIdx = (state.drillIdx + 1) % drills.length;
      state.drillChoice = null;
      onRender();
    });
  }

  return { renderHtml, bind };
}
