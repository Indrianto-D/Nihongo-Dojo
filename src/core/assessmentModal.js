/**
 * Diagnostic Level Assessment Modal ("Tes Asesmen Tingkat")
 * Accessible from Dashboard & Curriculum (100% Advisory / Non-Locking).
 * 12 targeted questions (~5 min): 4 Kanji + 4 Grammar + 4 Register/Conversation.
 */
import { escapeHtml, renderSafeRuby } from './furigana.js';
import { hankoSeal, icon } from './icons.js';

function shuffle(arr) {
  const c = [...arr];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
}

export async function openAssessmentModal({ tier = 'N5', appContext, onComplete }) {
  const { store, dataLoader, navigate } = appContext;
  const [kanjiData, grammarList, bizList] = await Promise.all([
    dataLoader.loadKanji(),
    dataLoader.loadGrammar(),
    dataLoader.loadBizScenarios()
  ]);

  const allKanji = kanjiData.items || [];
  const tierKanji = shuffle(allKanji.filter((k) => k.jlpt === tier));
  const kPool = tierKanji.length >= 6 ? tierKanji : shuffle(allKanji);

  const questions = [];

  // 4 Kanji Reading/Meaning questions
  for (let i = 0; i < 4; i++) {
    const target = kPool[i % kPool.length];
    const correct = (target.meanings_id && target.meanings_id[0]) || (target.meanings_en && target.meanings_en[0]) || '—';
    const dist = [];
    for (const other of shuffle(kPool)) {
      if (dist.length >= 3) break;
      const m = (other.meanings_id && other.meanings_id[0]) || (other.meanings_en && other.meanings_en[0]);
      if (other.char !== target.char && m && m !== correct && !dist.includes(m)) dist.push(m);
    }
    const opts = shuffle([correct, ...dist]);
    questions.push({
      pillar: 'kanji',
      pillarLabel: 'Kanji',
      promptHtml: `<div class="jp-display" style="font-size: 56px;">${escapeHtml(target.char)}</div>
                   <div class="text-xs text-muted mt-1">Pilih arti yang tepat untuk kanji ${escapeHtml(tier)} ini:</div>`,
      options: opts,
      answerIndex: opts.indexOf(correct)
    });
  }

  // 4 Grammar questions
  const gPool = shuffle([
    ...grammarList.filter((g) => g.jlpt === tier),
    ...grammarList.filter((g) => g.jlpt !== tier)
  ]);
  for (let i = 0; i < 4 && gPool.length > 0; i++) {
    const g = gPool[i % gPool.length];
    const q = g.mini_quiz;
    const correct = q.options[q.answer_index];
    const opts = shuffle([...q.options]);
    questions.push({
      pillar: 'grammar',
      pillarLabel: 'Tata Bahasa',
      promptHtml: `<div class="badge badge-jlpt-${escapeHtml(g.jlpt)} mb-2">${escapeHtml(g.pattern)}</div>
                   <div class="jp" style="font-size: 17px; font-weight: 600;">${renderSafeRuby(q.question_ruby)}</div>`,
      options: opts,
      answerIndex: opts.indexOf(correct)
    });
  }

  // 4 Register / Conversation questions
  const bPool = shuffle(bizList);
  for (let i = 0; i < 4 && bPool.length > 0; i++) {
    const sc = bPool[i % bPool.length];
    const optimal = sc.choices.find((c) => c.politeness === 'optimal') || sc.choices[0];
    const opts = shuffle(sc.choices.map((c) => ({ html: renderSafeRuby(c.text_ruby), ok: c.id === optimal.id })));
    questions.push({
      pillar: 'kaiwa',
      pillarLabel: 'Percakapan & Register',
      promptHtml: `<div class="text-xs font-bold text-muted mb-1">Skenario: ${escapeHtml(sc.title_id)} (${escapeHtml(sc.npc_role)})</div>
                   <div class="jp" style="font-size: 15.5px;">${renderSafeRuby(sc.npc_line_ruby)}</div>`,
      optionsHtml: opts.map((o) => o.html),
      options: opts.map((o) => o.html),
      answerIndex: opts.findIndex((o) => o.ok)
    });
  }

  let idx = 0;
  const answers = {};
  let secondsLeft = 5 * 60;
  let finished = false;
  let timerId = null;

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-label', `Tes Asesmen Tingkat ${tier}`);
  document.body.appendChild(backdrop);

  function closeModal() {
    if (timerId !== null) clearInterval(timerId);
    backdrop.remove();
  }

  function finishAssessment() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
    finished = true;

    const pillars = {
      kanji: { label: 'Kanji', c: 0, t: 0, moduleId: 'kanji-dojo' },
      grammar: { label: 'Tata Bahasa', c: 0, t: 0, moduleId: 'curriculum' },
      kaiwa: { label: 'Percakapan & Register', c: 0, t: 0, moduleId: 'kaiwa-dojo' }
    };
    let totalCorrect = 0;
    questions.forEach((q, i) => {
      pillars[q.pillar].t += 1;
      if (answers[i] === q.answerIndex) {
        totalCorrect += 1;
        pillars[q.pillar].c += 1;
      }
    });

    const pct = Math.round((totalCorrect / Math.max(1, questions.length)) * 100);
    const passed = pct >= 75;
    store.recordAssessment(tier, { pct, passed, correct: totalCorrect, total: questions.length });
    store.awardXp(passed ? 50 : 20, `Asesmen Tingkat ${tier} (${pct}%)`);
    onComplete?.({ tier, pct, passed });

    const weakPillars = Object.values(pillars).filter((p) => p.t > 0 && (p.c / p.t) < 0.75);

    backdrop.innerHTML = `
      <div class="modal-dialog" style="max-width: 600px; padding: 26px;">
        <div class="flex items-center justify-between gap-3 mb-4">
          <div>
            <span class="badge ${passed ? 'badge-success' : 'badge-amber'}">${passed ? 'SIAP NAIK TINGKAT' : 'PERLU PENGUATAN'}</span>
            <h2 class="page-title mt-2" style="font-size: 22px;">Hasil Asesmen ${escapeHtml(tier)}: ${pct}% (${totalCorrect}/${questions.length})</h2>
            <p class="text-xs text-muted mt-1">Ambang rekomendasi kenaikan tingkat: 75% (Non-locking: Anda tetap bebas akses semua level).</p>
          </div>
          ${hankoSeal(passed ? '合格' : '練習', 'lg')}
        </div>

        <div class="flex flex-col gap-3 mb-4">
          ${Object.values(pillars)
            .map((p) => {
              const ppct = p.t ? Math.round((p.c / p.t) * 100) : 0;
              return `
                <div class="card-inset" style="padding: 10px 13px;">
                  <div class="flex justify-between text-xs font-bold mb-1">
                    <span>${p.label}</span>
                    <span>${p.c}/${p.t} (${ppct}%)</span>
                  </div>
                  <div class="progress-track">
                    <div class="progress-fill ${ppct >= 75 ? 'success' : 'amber'}" style="width: ${ppct}%;"></div>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>

        ${
          weakPillars.length > 0
            ? `<div class="callout amber mb-4 text-xs">
                 <strong>Rekomendasi Fokus:</strong> Tingkatkan bagian ${weakPillars.map((w) => `<strong>${w.label}</strong>`).join(', ')}.
                 <div class="flex gap-2 mt-2 flex-wrap">
                   ${weakPillars.map((w) => `<button class="btn btn-sm" data-assess-jump="${w.moduleId}">Latih ${w.label} →</button>`).join('')}
                 </div>
               </div>`
            : `<div class="callout success mb-4 text-xs">Luar biasa! Rekomendasi jalur belajar Anda telah dinaikkan ke tingkat berikutnya.</div>`
        }

        <div class="flex justify-end">
          <button id="btn-assess-close" class="btn btn-primary">Selesai & Tutup</button>
        </div>
      </div>
    `;

    backdrop.querySelector('#btn-assess-close')?.addEventListener('click', closeModal);
    backdrop.querySelectorAll('[data-assess-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mod = btn.dataset.assessJump;
        closeModal();
        navigate(mod, { jlpt: tier });
      });
    });
  }

  function renderQuestion() {
    const q = questions[idx];
    const m = Math.floor(secondsLeft / 60);
    const s = secondsLeft % 60;
    const clockStr = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;

    backdrop.innerHTML = `
      <div class="modal-dialog" style="max-width: 660px; padding: 22px 24px;">
        <div class="flex items-center justify-between mb-3">
          <div class="flex items-center gap-2">
            <span class="badge badge-jlpt-${escapeHtml(tier)}">Asesmen ${escapeHtml(tier)}</span>
            <span class="badge badge-primary">Soal ${idx + 1} / ${questions.length}</span>
            <span class="badge">${escapeHtml(q.pillarLabel)}</span>
          </div>
          <div class="flex items-center gap-3">
            <strong id="assess-clock" style="font-family: var(--font-mono); color: var(--color-primary);">${clockStr}</strong>
            <button id="btn-assess-x" class="btn btn-ghost btn-icon" aria-label="Tutup">${icon('x', 16)}</button>
          </div>
        </div>

        <div class="progress-track mb-4">
          <div class="progress-fill" style="width: ${Math.round(((idx + 1) / questions.length) * 100)}%;"></div>
        </div>

        <div style="text-align: center; padding: 10px 6px 18px;">${q.promptHtml}</div>

        <div class="${q.optionsHtml ? 'flex flex-col gap-2' : 'choice-grid'}">
          ${q.options
            .map(
              (opt, i) => `
              <button class="choice-btn ${answers[idx] === i ? 'selected' : ''}" data-assess-opt="${i}" style="padding: 11px 13px;">
                <kbd class="kbd">${i + 1}</kbd>
                <span class="jp" style="font-size: 14.5px; font-weight: 500;">${q.optionsHtml ? opt : escapeHtml(opt)}</span>
              </button>
            `
            )
            .join('')}
        </div>

        <div class="flex items-center justify-between mt-5">
          <button id="btn-assess-prev" class="btn btn-sm" ${idx <= 0 ? 'disabled' : ''}>← Sebelumnya</button>
          ${
            idx + 1 >= questions.length
              ? `<button id="btn-assess-finish" class="btn btn-success">Lihat Hasil Asesmen</button>`
              : `<button id="btn-assess-next" class="btn btn-primary btn-sm">Berikutnya →</button>`
          }
        </div>
      </div>
    `;

    backdrop.querySelector('#btn-assess-x')?.addEventListener('click', closeModal);
    backdrop.querySelectorAll('[data-assess-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        answers[idx] = Number(btn.dataset.assessOpt);
        if (idx + 1 < questions.length) {
          idx += 1;
          renderQuestion();
        } else {
          finishAssessment();
        }
      });
    });
    backdrop.querySelector('#btn-assess-prev')?.addEventListener('click', () => {
      if (idx > 0) {
        idx -= 1;
        renderQuestion();
      }
    });
    backdrop.querySelector('#btn-assess-next')?.addEventListener('click', () => {
      if (idx + 1 < questions.length) {
        idx += 1;
        renderQuestion();
      }
    });
    backdrop.querySelector('#btn-assess-finish')?.addEventListener('click', finishAssessment);
  }

  timerId = setInterval(() => {
    if (finished) return;
    secondsLeft -= 1;
    const el = backdrop.querySelector('#assess-clock');
    if (el) {
      const m = Math.floor(Math.max(0, secondsLeft) / 60);
      const s = Math.max(0, secondsLeft) % 60;
      el.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
    if (secondsLeft <= 0) finishAssessment();
  }, 1000);

  renderQuestion();
}
