/**
 * Curriculum Sub-Tab: Konjugasi & Pola Akhiran Penting (T17.2)
 * - Interactive Conjugator Sandbox powered by src/core/conjugator.js
 * - 10 Essential Ending Patterns (〜たい, 〜ない vs 〜ずに, 〜て, 〜られる, 〜させる, etc.)
 * - 12 Jidōshi vs Tadōshi Transitive Pairs table
 * - Conjugation Speed Drill (multiple choice + XP)
 */
import { escapeHtml, renderSafeRuby } from '../../core/furigana.js';
import { CONJUGATION_LABELS, conjugateWord } from '../../core/conjugator.js';
import { icon } from '../../core/icons.js';

const DRILL_TARGETS = ['masu', 'nai', 'zu', 'te', 'ta', 'tai', 'potential', 'passive', 'causative', 'volitional'];

export function createConjugationTabController({ data, store, showToast, onRender }) {
  const patterns = data?.patterns || [];
  const pairs = data?.transitivePairs || [];
  const verbs = data?.drillVerbs || [];

  const state = {
    view: 'sandbox', // 'sandbox' | 'patterns' | 'pairs' | 'drill'
    selectedVerbIdx: 0,
    customDict: '',
    customGroup: 'godan',
    drillVerbIdx: 0,
    drillTargetKey: 'te',
    drillOptions: [],
    drillAnswer: null,
    drillScore: 0
  };

  function buildDrill() {
    if (verbs.length === 0) return;
    const vIdx = Math.floor(Math.random() * verbs.length);
    const verb = verbs[vIdx];
    const tKey = DRILL_TARGETS[Math.floor(Math.random() * DRILL_TARGETS.length)];
    const conj = conjugateWord(verb.dict, verb.group, verb.reading);
    const correct = conj[tKey];
    if (!correct || correct === '—') {
      state.drillTargetKey = 'te';
    } else {
      state.drillTargetKey = tKey;
    }
    const finalConj = conjugateWord(verb.dict, verb.group, verb.reading);
    const finalCorrect = finalConj[state.drillTargetKey];

    const distractorSet = new Set([finalCorrect]);
    for (const k of ['masu', 'nai', 'zu', 'te', 'ta', 'tai', 'potential', 'passive', 'causative', 'volitional']) {
      const val = finalConj[k];
      if (val && val !== '—' && val !== finalCorrect) distractorSet.add(val);
    }
    const pool = [...distractorSet].slice(0, 4);
    while (pool.length < 4) {
      pool.push(`${verb.dict}ない`);
    }
    // Deterministic-friendly shuffle
    pool.sort(() => Math.random() - 0.5);

    state.drillVerbIdx = vIdx;
    state.drillOptions = pool;
    state.drillAnswer = null;
  }

  buildDrill();

  function renderHtml() {
    const activeVerb = state.customDict.trim()
      ? { dict: state.customDict.trim(), group: state.customGroup, reading: '', meaning_id: 'Input Kustom' }
      : verbs[state.selectedVerbIdx] || { dict: '書く', group: 'godan', reading: 'かく', meaning_id: 'menulis' };

    const forms = conjugateWord(activeVerb.dict, activeVerb.group, activeVerb.reading);

    return `
      <div class="flex items-center justify-between flex-wrap gap-3 mb-4">
        <div class="tabs">
          <button class="tab-btn ${state.view === 'sandbox' ? 'active' : ''}" data-conj-view="sandbox">Simulator Konjugasi</button>
          <button class="tab-btn ${state.view === 'patterns' ? 'active' : ''}" data-conj-view="patterns">10 Pola Akhiran Penting</button>
          <button class="tab-btn ${state.view === 'pairs' ? 'active' : ''}" data-conj-view="pairs">Jidōshi ↔ Tadōshi (${pairs.length})</button>
          <button class="tab-btn ${state.view === 'drill' ? 'active' : ''}" data-conj-view="drill">${icon('zap', 14)} Speed Drill Konjugasi</button>
        </div>
      </div>

      ${
        state.view === 'sandbox'
          ? `<div class="split-pane">
               <div class="card">
                 <h3 class="card-title mb-3">Pilih Kata Dasar atau Ketik Sendiri</h3>
                 <div class="mb-3">
                   <label class="text-xs font-bold text-muted" for="conj-preset-verb">KATA KERJA / SIFAT POPULER</label>
                   <select id="conj-preset-verb" class="select mt-1">
                     ${verbs
                       .map(
                         (v, i) => `<option value="${i}" ${!state.customDict && state.selectedVerbIdx === i ? 'selected' : ''}>${escapeHtml(v.dict)} (${escapeHtml(v.reading)}) — ${escapeHtml(v.meaning_id)} [${escapeHtml(v.group)}]</option>`
                       )
                       .join('')}
                   </select>
                 </div>
                 <div class="grid-2 mb-3" style="gap: 10px;">
                   <div>
                     <label class="text-xs font-bold text-muted" for="conj-custom-dict">ATAU KETIK KATA KAMUS</label>
                     <input id="conj-custom-dict" type="text" class="input mt-1 jp" placeholder="mis. 飲む / 食べる / 高い" value="${escapeHtml(state.customDict)}" />
                   </div>
                   <div>
                     <label class="text-xs font-bold text-muted" for="conj-custom-group">GOLONGAN KATA</label>
                     <select id="conj-custom-group" class="select mt-1">
                       <option value="godan" ${state.customGroup === 'godan' ? 'selected' : ''}>Godan (Kelompok I / u-verb)</option>
                       <option value="ichidan" ${state.customGroup === 'ichidan' ? 'selected' : ''}>Ichidan (Kelompok II / ru-verb)</option>
                       <option value="irregular" ${state.customGroup === 'irregular' ? 'selected' : ''}>Tak Beraturan (する / 来る)</option>
                       <option value="i-adj" ${state.customGroup === 'i-adj' ? 'selected' : ''}>Kata Sifat-i (〜い)</option>
                       <option value="na-adj" ${state.customGroup === 'na-adj' ? 'selected' : ''}>Kata Sifat-na</option>
                     </select>
                   </div>
                 </div>
                 <div class="callout info text-xs">
                   <strong>Tip Cepat:</strong> Kata kerja berakhiran <em>-iru / -eru</em> umumnya <strong>Ichidan</strong> (tinggal buang る), kecuali beberapa Godan umum seperti <em>帰る (pulang), 入る (masuk), 知る (tahu), 切る (memotong)</em>.
                 </div>
               </div>

               <div class="card">
                 <div class="flex items-center justify-between mb-3">
                   <div>
                     <span class="badge badge-primary">${escapeHtml(activeVerb.group)}</span>
                     <h3 class="jp-serif mt-1" style="font-size: 24px; color: var(--color-primary); margin: 4px 0 0;">${escapeHtml(activeVerb.dict)} <span class="text-sm text-muted">(${escapeHtml(activeVerb.meaning_id)})</span></h3>
                   </div>
                 </div>
                 <div class="grid-2" style="gap: 10px;">
                   ${Object.entries(CONJUGATION_LABELS)
                     .map(
                       ([k, lbl]) => `
                       <div class="card-inset" style="padding: 10px 12px;">
                         <div class="text-xs text-muted">${escapeHtml(lbl)}</div>
                         <div class="jp font-bold mt-1" style="font-size: 16.5px; color: var(--color-text);">${escapeHtml(forms[k] || '—')}</div>
                       </div>
                     `
                     )
                     .join('')}
                 </div>
               </div>
             </div>`
          : ''
      }

      ${
        state.view === 'patterns'
          ? `<div class="grid-2" style="gap: 14px;">
               ${patterns
                 .map(
                   (p) => `
                   <div class="card">
                     <div class="badge badge-primary mb-2">${escapeHtml(p.pattern)}</div>
                     <h3 class="card-title mb-1">${escapeHtml(p.title_id)}</h3>
                     <div class="card-inset text-xs mb-2" style="font-family: var(--font-mono);">${escapeHtml(p.formula)}</div>
                     <p class="text-sm text-muted mb-3">${escapeHtml(p.nuance_id)}</p>
                     ${(p.examples || [])
                       .map(
                         (ex) => `
                         <div class="card-inset mt-2">
                           <div class="jp font-bold" style="font-size: 15px;">${renderSafeRuby(ex.ruby)}</div>
                           <div class="text-xs text-muted mt-1">${escapeHtml(ex.id)}</div>
                         </div>
                       `
                       )
                       .join('')}
                   </div>
                 `
                 )
                 .join('')}
             </div>`
          : ''
      }

      ${
        state.view === 'pairs'
          ? `<div class="card">
               <h3 class="card-title mb-2">Pasangan Kata Kerja Jidōshi (Intransitif · が) vs Tadōshi (Transitif · を)</h3>
               <p class="text-sm text-muted mb-4">Salah satu jebakan tersering pembelajar Bahasa Jepang: membedakan kejadian yang terjadi sendiri (<strong>が</strong>) vs tindakan yang sengaja dilakukan orang (<strong>を</strong>).</p>
               <div class="grid-2" style="gap: 10px;">
                 ${pairs
                   .map(
                     (pr) => `
                     <div class="card-inset flex items-center justify-between gap-2">
                       <div>
                         <div class="text-xs text-muted">${escapeHtml(pr.meaning_id)}</div>
                         <div class="jp font-bold mt-1" style="font-size: 15px;">
                           <span style="color: var(--color-primary);">${escapeHtml(pr.jidoushi)}</span>
                           <span class="text-muted" style="margin: 0 6px;">↔</span>
                           <span style="color: var(--color-amber);">${escapeHtml(pr.tadoushi)}</span>
                         </div>
                       </div>
                     </div>
                   `
                   )
                   .join('')}
               </div>
             </div>`
          : ''
      }

      ${
        state.view === 'drill' && verbs.length > 0
          ? (() => {
              const v = verbs[state.drillVerbIdx];
              const conj = conjugateWord(v.dict, v.group, v.reading);
              const targetVal = conj[state.drillTargetKey];
              const targetLabel = CONJUGATION_LABELS[state.drillTargetKey] || state.drillTargetKey;
              return `
                <div class="card" style="max-width: 680px; margin: 0 auto;">
                  <div class="flex items-center justify-between mb-3">
                    <span class="badge badge-primary">Ubah ke Bentuk: <strong>${escapeHtml(targetLabel)}</strong></span>
                    <span class="badge badge-success">Skor: ${state.drillScore}</span>
                  </div>
                  <div class="card-inset mb-4" style="text-align: center; padding: 20px;">
                    <div class="badge mb-2">${escapeHtml(v.group)} · ${escapeHtml(v.meaning_id)}</div>
                    <div class="jp-serif" style="font-size: 38px; font-weight: 700;">${escapeHtml(v.dict)}</div>
                    <div class="text-sm text-muted jp mt-1">${escapeHtml(v.reading)}</div>
                  </div>
                  <div class="choice-grid">
                    ${state.drillOptions
                      .map((opt, idx) => {
                        let cls = 'choice-btn';
                        if (state.drillAnswer !== null) {
                          if (opt === targetVal) cls += ' correct';
                          else if (idx === state.drillAnswer) cls += ' wrong';
                        }
                        return `
                          <button class="${cls}" data-conj-opt="${idx}" ${state.drillAnswer !== null ? 'disabled' : ''}>
                            <span class="jp" style="font-size: 17px; font-weight: 700;">${escapeHtml(opt)}</span>
                          </button>
                        `;
                      })
                      .join('')}
                  </div>
                  ${
                    state.drillAnswer !== null
                      ? `<div class="mt-4">
                           <div class="callout ${state.drillOptions[state.drillAnswer] === targetVal ? 'success' : 'danger'}">
                             <strong>${state.drillOptions[state.drillAnswer] === targetVal ? 'Tepat! (+8 XP)' : 'Kurang Tepat.'}</strong>
                             Bentuk <strong>${escapeHtml(targetLabel)}</strong> dari ${escapeHtml(v.dict)} (${escapeHtml(v.group)}) adalah <strong class="jp">${escapeHtml(targetVal)}</strong>.
                           </div>
                           <div class="flex justify-end mt-3">
                             <button id="btn-conj-next" class="btn btn-primary">Kata Berikutnya →</button>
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
    container.querySelectorAll('[data-conj-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.view = btn.dataset.conjView;
        onRender();
      });
    });
    container.querySelector('#conj-preset-verb')?.addEventListener('change', (e) => {
      state.selectedVerbIdx = Number(e.target.value);
      state.customDict = '';
      onRender();
    });
    container.querySelector('#conj-custom-dict')?.addEventListener('input', (e) => {
      state.customDict = e.target.value;
      onRender();
    });
    container.querySelector('#conj-custom-group')?.addEventListener('change', (e) => {
      state.customGroup = e.target.value;
      onRender();
    });
    container.querySelectorAll('[data-conj-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.drillAnswer !== null) return;
        const idx = Number(btn.dataset.conjOpt);
        state.drillAnswer = idx;
        const v = verbs[state.drillVerbIdx];
        const targetVal = conjugateWord(v.dict, v.group, v.reading)[state.drillTargetKey];
        if (state.drillOptions[idx] === targetVal) {
          state.drillScore += 1;
          store.awardXp(8, `Konjugasi ${v.dict}`);
          showToast('Konjugasi benar! +8 XP', 'success');
        }
        onRender();
      });
    });
    container.querySelector('#btn-conj-next')?.addEventListener('click', () => {
      buildDrill();
      onRender();
    });
  }

  return { renderHtml, bind };
}
