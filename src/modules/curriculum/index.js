/**
 * Module: Kurikulum & Lab Praktis Bahasa Jepang (curriculum)
 * Unified 6-Tab Hub:
 *  1. Tata Bahasa (Textbook Roadmap + Formulas + Comparisons + 3Q Mini-Drill)
 *  2. Partikel (13 Essential Particles + 5 Contrast Cards + 15 Cloze Drills)
 *  3. Konjugasi & Pola (Live Conjugator Sandbox + 10 Patterns + Jidōshi/Tadōshi + Speed Drill)
 *  4. Onomatope (36 Giongo/Gitaigo + Contextual Quiz)
 *  5. Kata Wajib (42 High-Frequency Connectors & Adverbs + Contextual Quiz)
 *  6. Bacaan (Mining) (10 Graded Micro-Readers with Tap-to-Mine SRS Word Inspector)
 */
import { escapeHtml, renderSafeRuby, speakJapanese } from '../../core/furigana.js';
import { hankoSeal, icon } from '../../core/icons.js';
import { openAssessmentModal } from '../../core/assessmentModal.js';
import { createParticlesTabController } from './particlesTab.js';
import { createConjugationTabController } from './conjugationTab.js';
import { createVocabLabController } from './vocabLabTab.js';
import { createMicroReaderController } from './microReaderTab.js';
import { createLinguisticsLabController } from './linguisticsLabTab.js';
import { getTabEmblem, injectCurriculumStyles } from './curriculumVisuals.js';

const TEXTBOOKS = [
  { id: 'ALL', label: 'Semua Buku', desc: 'Seluruh peta JLPT N5 → N1' },
  { id: 'Minna no Nihongo', label: 'Minna no Nihongo', desc: 'Fondasi N5–N4 berorientasi kerja & dewasa' },
  { id: 'Genki', label: 'Genki I–II', desc: 'Fondasi N5–N4 ramah belajar mandiri' },
  { id: 'Nihongo Sō-Matome', label: 'Sō-Matome', desc: 'Unit mingguan ringkas N3–N1' },
  { id: 'Shin Kanzen Master', label: 'Shin Kanzen Master', desc: 'Latihan nuansa ketat untuk ujian N3–N1' }
];

export default {
  id: 'curriculum',
  title: 'Kurikulum',
  icon: 'map',

  async mount(container, appContext) {
    injectCurriculumStyles();
    const { store, dataLoader, showToast, routeParams = {} } = appContext;
    const [allGrammar, particlesData, conjData, onoList, coreExpList, readersList, realJpData] = await Promise.all([
      dataLoader.loadGrammar(),
      dataLoader.loadParticles(),
      dataLoader.loadConjugations(),
      dataLoader.loadOnomatopoeia(),
      dataLoader.loadCoreExpressions(),
      dataLoader.loadMicroReaders(),
      dataLoader.loadRealJapanese ? dataLoader.loadRealJapanese() : Promise.resolve({ contractions: [], slang: [], fillers: [], drills: [] })
    ]);

    const allowedMainTabs = ['grammar', 'particles', 'conjugation', 'onomatopoeia', 'expressions', 'reader', 'linguistics'];
    const initialMainTab = routeParams.mainTab && allowedMainTabs.includes(routeParams.mainTab)
      ? routeParams.mainTab
      : 'grammar';

    const state = {
      mainTab: initialMainTab,
      textbook: 'ALL',
      jlpt: routeParams.jlpt || 'ALL',
      selectedId: routeParams.grammarId || (allGrammar[0] ? allGrammar[0].id : null),
      drillStepMap: {},
      drillAnswerMap: {}
    };

    const particlesCtrl = createParticlesTabController({
      data: particlesData,
      store,
      showToast,
      onRender: () => render()
    });

    const conjCtrl = createConjugationTabController({
      data: conjData,
      store,
      showToast,
      onRender: () => render()
    });

    const onoCtrl = createVocabLabController({
      mode: 'onomatopoeia',
      items: onoList || [],
      store,
      showToast,
      initialQuery: state.mainTab === 'onomatopoeia' ? (routeParams.query || '') : '',
      onRender: () => render()
    });

    const expCtrl = createVocabLabController({
      mode: 'expressions',
      items: coreExpList || [],
      store,
      showToast,
      initialQuery: state.mainTab === 'expressions' ? (routeParams.query || '') : '',
      onRender: () => render()
    });

    const readerCtrl = createMicroReaderController({
      passages: readersList || [],
      store,
      showToast,
      onRender: () => render()
    });

    const lingCtrl = createLinguisticsLabController({
      store,
      realJapanese: realJpData,
      initialSub: routeParams.lingSub || 'synonyms',
      onRender: () => render()
    });

    function getFilteredGrammar() {
      return allGrammar.filter((g) => {
        if (state.jlpt !== 'ALL' && g.jlpt !== state.jlpt) return false;
        if (state.textbook !== 'ALL') {
          const refs = (g.textbook_ref || []).join(' ');
          if (!refs.includes(state.textbook)) return false;
        }
        return true;
      });
    }

    function renderGrammarTab() {
      const completedSet = new Set(store.getState().completedGrammar || []);
      const filtered = getFilteredGrammar();
      if (!filtered.some((g) => g.id === state.selectedId)) {
        state.selectedId = filtered[0]?.id || null;
      }
      const selected = filtered.find((g) => g.id === state.selectedId) || null;
      const activeBook = TEXTBOOKS.find((t) => t.id === state.textbook) || TEXTBOOKS[0];

      const jlptTiers = ['N5', 'N4', 'N3', 'N2', 'N1'];
      const tierStats = jlptTiers.map((tier) => {
        const items = allGrammar.filter((g) => g.jlpt === tier);
        const done = items.filter((g) => completedSet.has(g.id)).length;
        const pct = items.length ? Math.round((done / items.length) * 100) : 0;
        return { tier, total: items.length, done, pct };
      });
      const overallPct = allGrammar.length ? Math.round((completedSet.size / allGrammar.length) * 100) : 0;
      const firstIncompleteIdx = tierStats.findIndex((t) => t.total > 0 && t.done < t.total);

      return `
        <section class="curr-roadmap-strip" aria-label="Peta Progres Tata Bahasa JLPT">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <div class="flex items-center gap-2">
              <span class="curr-tab-emblem" style="color: var(--color-primary);">${getTabEmblem('grammar', 18)}</span>
              <strong style="font-size: 13.5px;">Peta Jalan Tata Bahasa JLPT</strong>
              <span class="text-xs text-muted">Klik simpul level untuk menyaring materi</span>
            </div>
            <span class="badge badge-primary">${completedSet.size} / ${allGrammar.length} dikuasai (${overallPct}%)</span>
          </div>
          <div class="curr-roadmap-track">
            <div class="curr-roadmap-line-bg" aria-hidden="true">
              <div class="curr-roadmap-line-fill" style="width: ${overallPct}%;"></div>
            </div>
            ${tierStats
              .map((t, idx) => {
                const isSelected = state.jlpt === t.tier;
                const isComplete = t.total > 0 && t.done >= t.total;
                const isNextFocus = state.jlpt === 'ALL' && idx === firstIncompleteIdx;
                const cls = [
                  'curr-milestone-btn',
                  isSelected || isNextFocus ? 'is-active' : '',
                  isComplete ? 'is-complete' : '',
                  t.done > 0 ? 'has-progress' : ''
                ]
                  .filter(Boolean)
                  .join(' ');
                return `
                  <button type="button" class="${cls}" data-roadmap-tier="${t.tier}" title="Filter JLPT ${t.tier} (${t.done}/${t.total})">
                    <span class="curr-milestone-node">${isComplete ? icon('check', 14) : t.tier}</span>
                    <span class="curr-milestone-meta"><strong>${t.tier}</strong> · ${t.done}/${t.total}</span>
                    <span class="curr-milestone-bar"><span style="width: ${t.pct}%;"></span></span>
                  </button>
                `;
              })
              .join('')}
          </div>
        </section>

        <div class="filter-toolbar">
          <div class="tabs" role="tablist">
            ${TEXTBOOKS.map(
              (t) => `<button class="tab-btn ${state.textbook === t.id ? 'active' : ''}" data-book-tab="${escapeHtml(t.id)}">${escapeHtml(t.label)}</button>`
            ).join('')}
          </div>
          <div class="flex items-center gap-1 flex-wrap">
            ${['ALL', 'N5', 'N4', 'N3', 'N2', 'N1']
              .map((lv) => `<button class="btn btn-sm ${state.jlpt === lv ? 'btn-primary' : ''}" data-jlpt-pill="${lv}">${lv === 'ALL' ? 'Semua' : lv}</button>`)
              .join('')}
          </div>
        </div>
        <div class="text-xs text-muted mb-3"><strong>${escapeHtml(activeBook.label)}:</strong> ${escapeHtml(activeBook.desc)} · Menampilkan <strong>${filtered.length}</strong> unit tata bahasa.</div>

        <div class="split-pane-balanced">
          <div class="card card-compact curriculum-list-pane curr-grammar-list" style="max-height: calc(100dvh - 250px); overflow-y: auto;">
            ${
              filtered.length === 0
                ? `<div class="empty-state">Tidak ada unit tata bahasa untuk kombinasi buku & level ini.</div>`
                : `<div class="timeline-list">
                    ${filtered
                      .map((g) => {
                        const isDone = completedSet.has(g.id);
                        const isSel = g.id === state.selectedId;
                        const shortCh = (g.textbook_ref || [''])[0].split(' - ')[1] || '';
                        return `
                          <div class="timeline-item ${isSel ? 'active' : ''} ${isDone ? 'done' : ''}">
                            <span class="timeline-dot" aria-hidden="true"></span>
                            <button
                              class="nav-item ${isSel ? 'active' : ''}"
                              data-grammar-id="${escapeHtml(g.id)}"
                              style="padding: 9px 11px; border: 1px solid ${isSel ? 'var(--color-primary)' : 'var(--color-border)'};"
                            >
                              <span class="badge badge-jlpt-${escapeHtml(g.jlpt)}" style="min-width: 36px; justify-content: center;">${escapeHtml(g.jlpt)}</span>
                              <span class="nav-item-text">
                                <span class="nav-item-title jp" style="font-size: 14px; font-weight: 700;">${escapeHtml(g.pattern)}</span>
                                <span class="nav-item-sub">${escapeHtml(g.meaning_id)}</span>
                              </span>
                              ${isDone ? `<span class="badge badge-success">${icon('check', 12)}</span>` : `<span class="text-xs text-muted">${escapeHtml(shortCh)}</span>`}
                            </button>
                          </div>
                        `;
                      })
                      .join('')}
                  </div>`
            }
          </div>

          <aside class="card sticky-panel" style="padding: 18px 20px;">
            ${
              !selected
                ? `<div class="empty-state">Pilih satu pola tata bahasa di sebelah kiri untuk memulai belajar.</div>`
                : (() => {
                    const isDone = completedSet.has(selected.id);
                    const drills = selected.mini_drills?.length ? selected.mini_drills : (selected.mini_quiz ? [selected.mini_quiz] : []);
                    const dIdx = state.drillStepMap[selected.id] || 0;
                    const activeDrill = drills[dIdx];
                    const ansKey = `${selected.id}:${dIdx}`;
                    const userChoice = state.drillAnswerMap[ansKey];
                    const hasAnswered = userChoice !== undefined;

                    return `
                      <div class="flex items-start justify-between gap-3 flex-wrap">
                        <div style="min-width: 0; flex: 1;">
                          <div class="flex items-center gap-2 flex-wrap mb-2">
                            <span class="badge badge-jlpt-${escapeHtml(selected.jlpt)}">JLPT ${escapeHtml(selected.jlpt)}</span>
                            ${(selected.textbook_ref || []).map((ref) => `<span class="badge">${escapeHtml(ref)}</span>`).join('')}
                          </div>
                          <h2 class="jp-serif" style="margin: 0; font-size: 25px; font-weight: 700; color: var(--color-primary); line-height: 1.25;">
                            ${escapeHtml(selected.pattern)}
                          </h2>
                          <p style="margin: 4px 0 0; font-size: 14.5px; font-weight: 700; color: var(--color-text);">${escapeHtml(selected.meaning_id)}</p>
                        </div>

                        <div class="flex items-center gap-2 self-start" style="flex-shrink: 0;">
                          ${isDone ? hankoSeal('済', 'sm', 'circle') : ''}
                          <button id="btn-toggle-mastered" class="btn btn-sm ${isDone ? 'btn-success' : 'btn-soft'}">
                            ${icon('check', 14)} ${isDone ? 'Dikuasai' : 'Tandai Dikuasai'}
                          </button>
                        </div>
                      </div>

                      ${
                        selected.formula
                          ? `<div class="card-inset mt-3 flex items-center justify-between gap-2 flex-wrap" style="padding: 9px 13px; border-left: 3px solid var(--color-primary);">
                               <span class="text-xs font-bold text-muted">RUMUS SAMBUNG</span>
                               <strong class="jp" style="font-size: 14.5px; color: var(--color-primary);">${escapeHtml(selected.formula)}</strong>
                             </div>`
                          : ''
                      }

                      <div class="mt-3 text-sm" style="color: var(--color-text-secondary); line-height: 1.6;">
                        ${escapeHtml(selected.context_id || '')} ${escapeHtml(selected.nuance_id || '')}
                      </div>

                      ${
                        selected.comparisons?.length
                          ? `<div class="mt-3">
                               <strong class="text-xs text-muted" style="letter-spacing: 0.05em;">PERBANDINGAN POLA MIRIP (JEBAKAN UMUM)</strong>
                               <div style="border: 1px solid var(--color-border); border-radius: 10px; overflow-x: auto; margin-top: 6px;">
                                 <table style="width: 100%; border-collapse: collapse; font-size: 12.5px;">
                                   <tbody>
                                     ${selected.comparisons
                                       .map(
                                         (c, i) => `
                                         <tr style="border-top: ${i === 0 ? 'none' : '1px solid var(--color-border)'}; background: ${i === 0 ? 'var(--color-primary-tint)' : 'var(--color-surface)'};">
                                           <td class="jp font-bold" style="padding: 7px 10px; width: 38%; color: var(--color-primary);">${escapeHtml(c.pattern)}</td>
                                           <td style="padding: 7px 10px; color: var(--color-text-secondary);">${escapeHtml(c.diff_id)}</td>
                                         </tr>
                                       `
                                       )
                                       .join('')}
                                   </tbody>
                                 </table>
                               </div>
                             </div>`
                          : ''
                      }

                      ${
                        selected.common_mistake_id
                          ? `<div class="callout amber mt-3" style="padding: 9px 13px;">
                               <div class="text-xs font-bold mb-1">${icon('alertTriangle', 13)} Kesalahan Umum Pemula</div>
                               <div style="font-size: 12.5px;">${escapeHtml(selected.common_mistake_id)}</div>
                             </div>`
                          : ''
                      }

                      <div class="mt-3">
                        <div class="flex items-center justify-between mb-2">
                          <strong style="font-size: 13px;">Contoh Kalimat</strong>
                          <span class="text-xs text-muted">Tekan <kbd class="kbd">F</kbd> untuk Furigana</span>
                        </div>
                        <div class="flex flex-col gap-2">
                          ${(selected.examples || [])
                            .map(
                              (ex, idx) => `
                              <div class="card-inset" style="padding: 9px 12px;">
                                <div class="flex items-start justify-between gap-2">
                                  <div class="jp" style="font-size: 15px; font-weight: 500;">${renderSafeRuby(ex.ruby)}</div>
                                  <button class="btn btn-ghost btn-icon" style="width: 26px; height: 26px; flex-shrink: 0;" data-speak-g="${idx}" title="Ucapkan kalimat">
                                    ${icon('volume', 14)}
                                  </button>
                                </div>
                                <div class="text-xs text-muted">${escapeHtml(ex.id)}</div>
                              </div>
                            `
                            )
                            .join('')}
                        </div>
                      </div>

                      ${
                        activeDrill
                          ? `<div class="card-inset mt-4" style="padding: 13px 15px;">
                               <div class="flex items-center justify-between mb-2">
                                 <strong style="font-size: 13px;">${icon('zap', 14)} Mini-Drill (${dIdx + 1}/${drills.length})</strong>
                                 <div class="flex items-center gap-1">
                                   ${drills
                                     .map(
                                       (_, i) => `
                                       <button class="btn btn-sm ${i === dIdx ? 'btn-primary' : ''}" data-drill-step="${i}" style="padding: 2px 8px; font-size: 11px;">
                                         ${i + 1}
                                       </button>
                                     `
                                     )
                                     .join('')}
                                 </div>
                               </div>
                               <div class="jp mb-3" style="font-size: 15.5px; font-weight: 600;">${renderSafeRuby(activeDrill.question_ruby)}</div>
                               <div class="choice-grid">
                                 ${activeDrill.options
                                   .map((opt, idx) => {
                                     let cls = 'choice-btn';
                                     if (hasAnswered) {
                                       if (idx === activeDrill.answer_index) cls += ' correct';
                                       else if (idx === userChoice) cls += ' wrong';
                                     }
                                     return `
                                       <button class="${cls}" data-gquiz-opt="${idx}" style="padding: 9px 11px;" ${hasAnswered ? 'disabled' : ''}>
                                         <kbd class="kbd">${idx + 1}</kbd>
                                         <span class="jp font-bold" style="font-size: 13.5px;">${escapeHtml(opt)}</span>
                                       </button>
                                     `;
                                   })
                                   .join('')}
                               </div>
                               ${
                                 hasAnswered
                                   ? `<div class="callout ${userChoice === activeDrill.answer_index ? 'success' : 'danger'} mt-3" style="padding: 9px 12px;">
                                        <strong>${userChoice === activeDrill.answer_index ? 'Benar!' : 'Belum tepat.'}</strong>
                                        ${escapeHtml(activeDrill.explanation_id)}
                                      </div>`
                                   : ''
                               }
                             </div>`
                          : ''
                      }
                    `;
                  })()
            }
          </aside>
        </div>
      `;
    }

    function render() {
      const completedSet = new Set(store.getState().completedGrammar || []);
      const totalPct = allGrammar.length ? Math.round((completedSet.size / allGrammar.length) * 100) : 0;

      let bodyHtml = '';
      if (state.mainTab === 'grammar') bodyHtml = renderGrammarTab();
      else if (state.mainTab === 'particles') bodyHtml = particlesCtrl.renderHtml();
      else if (state.mainTab === 'conjugation') bodyHtml = conjCtrl.renderHtml();
      else if (state.mainTab === 'onomatopoeia') bodyHtml = onoCtrl.renderHtml();
      else if (state.mainTab === 'expressions') bodyHtml = expCtrl.renderHtml();
      else if (state.mainTab === 'linguistics') bodyHtml = lingCtrl.renderHtml();
      else bodyHtml = readerCtrl.renderHtml();

      container.innerHTML = `
        <div class="page-header" style="margin-bottom: 14px;">
          <div>
            <h1 class="page-title">Kurikulum & Lab Bahasa Praktis</h1>
            <p class="page-subtitle">Tata bahasa buku teks, Partikel, Konjugasi, Onomatope, Kata Wajib, dan Bacaan Tap-to-Mine SRS.</p>
          </div>
          <div class="page-actions">
            <button id="btn-curr-assessment" class="btn btn-soft btn-sm">
              ${icon('trophy', 14)} Tes Asesmen ${state.jlpt === 'ALL' ? (store.getState().roadmap?.recommendedTier || 'N5') : state.jlpt}
            </button>
            <span class="badge badge-success" style="font-size: 12.5px; padding: 5px 12px;">
              Tata Bahasa: ${completedSet.size} / ${allGrammar.length} (${totalPct}%)
            </span>
          </div>
        </div>

        <div class="tabs curr-main-tabs mb-4" role="tablist" aria-label="Kategori Kurikulum">
          <button class="tab-btn curr-main-tab ${state.mainTab === 'grammar' ? 'active' : ''}" data-curr-main="grammar">
            <span class="curr-tab-emblem">${getTabEmblem('grammar')}</span> Tata Bahasa (${allGrammar.length})
          </button>
          <button class="tab-btn curr-main-tab ${state.mainTab === 'particles' ? 'active' : ''}" data-curr-main="particles">
            <span class="curr-tab-emblem">${getTabEmblem('particles')}</span> Partikel
          </button>
          <button class="tab-btn curr-main-tab ${state.mainTab === 'conjugation' ? 'active' : ''}" data-curr-main="conjugation">
            <span class="curr-tab-emblem">${getTabEmblem('conjugation')}</span> Konjugasi & Pola
          </button>
          <button class="tab-btn curr-main-tab ${state.mainTab === 'onomatopoeia' ? 'active' : ''}" data-curr-main="onomatopoeia">
            <span class="curr-tab-emblem">${getTabEmblem('onomatopoeia')}</span> Onomatope
          </button>
          <button class="tab-btn curr-main-tab ${state.mainTab === 'expressions' ? 'active' : ''}" data-curr-main="expressions">
            <span class="curr-tab-emblem">${getTabEmblem('expressions')}</span> Kata Wajib
          </button>
          <button class="tab-btn curr-main-tab ${state.mainTab === 'reader' ? 'active' : ''}" data-curr-main="reader">
            <span class="curr-tab-emblem">${getTabEmblem('reader')}</span> Bacaan (Mining)
          </button>
          <button class="tab-btn curr-main-tab ${state.mainTab === 'linguistics' ? 'active' : ''}" data-curr-main="linguistics">
            <span class="curr-tab-emblem">${getTabEmblem('linguistics')}</span> Lab Linguistik
          </button>
        </div>

        <div id="curriculum-tab-body">${bodyHtml}</div>
      `;

      container.querySelector('#btn-curr-assessment')?.addEventListener('click', () => {
        const targetTier = state.jlpt === 'ALL' ? (store.getState().roadmap?.recommendedTier || 'N5') : state.jlpt;
        openAssessmentModal({ tier: targetTier, appContext, onComplete: () => render() });
      });

      container.querySelectorAll('[data-curr-main]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.mainTab = btn.dataset.currMain;
          render();
        });
      });

      if (state.mainTab === 'grammar') {
        const filtered = getFilteredGrammar();
        const selected = filtered.find((g) => g.id === state.selectedId) || null;
        container.querySelectorAll('[data-roadmap-tier]').forEach((btn) =>
          btn.addEventListener('click', () => {
            const tier = btn.dataset.roadmapTier;
            state.jlpt = state.jlpt === tier ? 'ALL' : tier;
            render();
          })
        );
        container.querySelectorAll('[data-book-tab]').forEach((btn) => btn.addEventListener('click', () => { state.textbook = btn.dataset.bookTab; render(); }));
        container.querySelectorAll('[data-jlpt-pill]').forEach((btn) => btn.addEventListener('click', () => { state.jlpt = btn.dataset.jlptPill; render(); }));
        container.querySelectorAll('[data-grammar-id]').forEach((btn) => btn.addEventListener('click', () => { state.selectedId = btn.dataset.grammarId; render(); }));

        if (selected) {
          container.querySelector('#btn-toggle-mastered')?.addEventListener('click', () => {
            const added = store.toggleGrammarCompleted(selected.id);
            if (added) store.awardXp(15, `Kuasai Tata Bahasa ${selected.pattern}`);
            else showToast(`Status dikuasai untuk ${selected.pattern} dibatalkan.`);
            render();
          });

          container.querySelectorAll('[data-speak-g]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const ex = selected.examples?.[Number(btn.dataset.speakG)];
              if (ex) speakJapanese(ex.ruby);
            });
          });

          container.querySelectorAll('[data-drill-step]').forEach((btn) => {
            btn.addEventListener('click', () => {
              state.drillStepMap[selected.id] = Number(btn.dataset.drillStep);
              render();
            });
          });

          container.querySelectorAll('[data-gquiz-opt]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const dIdx = state.drillStepMap[selected.id] || 0;
              const drills = selected.mini_drills?.length ? selected.mini_drills : [selected.mini_quiz];
              const activeDrill = drills[dIdx];
              const idx = Number(btn.dataset.gquizOpt);
              state.drillAnswerMap[`${selected.id}:${dIdx}`] = idx;
              if (idx === activeDrill.answer_index) {
                store.awardXp(10, `Mini-Drill ${selected.pattern}`);
                store.progressQuest('quiz_correct', 1);
              }
              render();
            });
          });
        }
      } else if (state.mainTab === 'particles') {
        particlesCtrl.bind(container);
      } else if (state.mainTab === 'conjugation') {
        conjCtrl.bind(container);
      } else if (state.mainTab === 'onomatopoeia') {
        onoCtrl.bind(container);
      } else if (state.mainTab === 'expressions') {
        expCtrl.bind(container);
      } else if (state.mainTab === 'linguistics') {
        lingCtrl.bind(container);
      } else {
        readerCtrl.bind(container);
      }
    }

    render();
  },

  unmount() {},

  getSummaryStats(store) {
    const done = (store.getState().completedGrammar || []).length;
    return { label: 'Tata Bahasa', value: `${done} pola`, progress: Math.min(100, Math.round((done / 30) * 100)) };
  }
};
