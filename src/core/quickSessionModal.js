/**
 * "Sesi Cepat 5 Menit" — Anti-Friction Smart Guided Launcher Modal (T20.1)
 * Chains 3 bite-sized blocks tailored to the active Track:
 *  1. Up to 5 Due SRS Kanji (or 5 new track-matched Kanji)
 *  2. 3 Quick Drills (1 Particle + 1 Conjugation + 1 Kanji Reading)
 *  3. 1 Random Kaiwa Scenario (Formal Keigo or Casual/Register check)
 * Awards +50 XP Bonus Sesi Harian upon completion.
 */
import { createCard, getDueCards, reviewCard } from './srs.js';
import { escapeHtml, renderSafeRuby } from './furigana.js';
import { hankoSeal, icon } from './icons.js';
import { conjugateWord, CONJUGATION_LABELS } from './conjugator.js';

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export async function openQuickSessionModal({ appContext, onComplete }) {
  const { store, dataLoader, showToast } = appContext;
  document.getElementById('quick-session-modal')?.remove();

  const [kanjiPayload, particlesData, conjData, bizList] = await Promise.all([
    dataLoader.loadKanji(),
    dataLoader.loadParticles(),
    dataLoader.loadConjugations(),
    dataLoader.loadBizScenarios()
  ]);

  const state = store.getState();
  const track = state.preferences.activeTrack || 'jlpt';
  const lang = state.preferences.meaningLanguage || 'id';
  const allKanji = kanjiPayload.items || [];
  const kanjiByChar = new Map(allKanji.map((k) => [k.char, k]));

  // 1. Build 5 SRS Kanji queue
  const dueCards = getDueCards(state.srs).slice(0, 5);
  const srsItems = [];
  for (const c of dueCards) {
    const k = kanjiByChar.get(c.id);
    if (k) srsItems.push({ kanji: k, card: c, isNew: false });
  }
  if (srsItems.length < 5) {
    const trackPool = allKanji.filter((k) => {
      if (state.srs[k.char]) return false;
      if (track === 'business') return (k.tags || []).includes('business');
      if (track === 'school') return k.school_tier === 'SD-1' || k.school_tier === 'SD-2';
      return k.jlpt === (state.roadmap?.recommendedTier || 'N5');
    });
    const fallbackPool = trackPool.length >= 5 ? trackPool : allKanji.filter((k) => !state.srs[k.char]);
    for (const k of fallbackPool) {
      if (srsItems.length >= 5) break;
      srsItems.push({ kanji: k, card: createCard(k.char), isNew: true });
    }
  }

  // 2. Build 3 Quick Drills (Particle, Conjugation, Kanji Reading)
  const drills = [];
  if (particlesData?.drills?.length) {
    const pd = pickRandom(particlesData.drills);
    drills.push({
      tag: 'Drill 1 · Partikel',
      promptHtml: `<div class="jp" style="font-size: 18px; font-weight: 600;">${renderSafeRuby(pd.sentence_ruby)}</div>`,
      options: pd.options,
      answerIndex: pd.answer_index,
      explanation: pd.explanation_id
    });
  }
  if (conjData?.drillVerbs?.length) {
    const v = pickRandom(conjData.drillVerbs);
    const targetForm = pickRandom(['te', 'nai', 'ta', 'tai']);
    const conj = conjugateWord(v.dict, v.group, v.reading);
    const correct = conj[targetForm] || conj.te;
    const opts = [correct, conj.masu, conj.volitional, conj.potential]
      .filter((x, i, a) => x && x !== '—' && a.indexOf(x) === i)
      .slice(0, 4);
    while (opts.length < 4) opts.push(`${v.dict}ない`);
    opts.sort(() => Math.random() - 0.5);
    drills.push({
      tag: `Drill 2 · Konjugasi (${CONJUGATION_LABELS[targetForm]})`,
      promptHtml: `<div style="font-size: 15px;">Ubah kata <strong class="jp" style="font-size: 20px;">${escapeHtml(v.dict)}</strong> (${escapeHtml(v.meaning_id)}) ke bentuk <strong>${escapeHtml(CONJUGATION_LABELS[targetForm])}</strong>:</div>`,
      options: opts,
      answerIndex: opts.indexOf(correct),
      explanation: `Bentuk tepat untuk ${v.dict} adalah ${correct}.`
    });
  }
  const readingCand = srsItems[0]?.kanji || allKanji[0];
  if (readingCand) {
    const correctR = [...(readingCand.onyomi || []), ...(readingCand.kunyomi || [])][0]?.replace(/\./g, '') || 'にち';
    const dOpts = [correctR];
    for (const item of allKanji.slice(0, 40)) {
      if (dOpts.length >= 4) break;
      const r = [...(item.onyomi || []), ...(item.kunyomi || [])][0]?.replace(/\./g, '');
      if (r && !dOpts.includes(r)) dOpts.push(r);
    }
    dOpts.sort(() => Math.random() - 0.5);
    drills.push({
      tag: 'Drill 3 · Bacaan Kanji',
      promptHtml: `<div class="jp-serif" style="font-size: 46px; font-weight: 700; color: var(--color-primary);">${escapeHtml(readingCand.char)}</div><div class="text-sm text-muted">Pilih bacaan yang tepat:</div>`,
      options: dOpts,
      answerIndex: dOpts.indexOf(correctR),
      explanation: `Kanji ${readingCand.char} memiliki bacaan ${correctR}.`
    });
  }

  // 3. Pick 1 Random Kaiwa Scenario
  const scenario = bizList?.length ? pickRandom(bizList) : null;

  const qs = {
    step: 1, // 1 = SRS (5), 2 = Drills (3), 3 = Kaiwa (1), 4 = Done
    srsIdx: 0,
    flipped: false,
    drillIdx: 0,
    drillChosen: null,
    kaiwaChosen: null,
    correctCount: 0
  };

  const backdrop = document.createElement('div');
  backdrop.id = 'quick-session-modal';
  backdrop.className = 'modal-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');

  function closeModal() {
    window.removeEventListener('keydown', onKey);
    backdrop.remove();
    if (onComplete) onComplete();
  }

  function onKey(e) {
    if (e.key === 'Escape') closeModal();
  }
  window.addEventListener('keydown', onKey);

  function render() {
    const stepLabels = [
      { n: 1, label: `Kanji SRS (${Math.min(qs.srsIdx + 1, srsItems.length)}/${srsItems.length})` },
      { n: 2, label: `Drill Cepat (${Math.min(qs.drillIdx + 1, drills.length)}/${drills.length})` },
      { n: 3, label: 'Skenario Kaiwa (1/1)' }
    ];

    let body = '';

    if (qs.step === 1 && srsItems[qs.srsIdx]) {
      const { kanji, isNew } = srsItems[qs.srsIdx];
      const meaning = lang === 'en'
        ? (kanji.meanings_en || []).slice(0, 3).join(', ')
        : (kanji.meanings_id?.length ? kanji.meanings_id : kanji.meanings_en || []).slice(0, 3).join(', ');
      body = `
        <div class="card-inset mb-4" style="text-align: center; padding: 26px 18px;">
          <span class="badge ${isNew ? 'badge-primary' : 'badge-amber'} mb-2">${isNew ? 'Kartu Baru' : 'Review Jatuh Tempo'} · ${escapeHtml(kanji.jlpt)}</span>
          <div class="jp-serif" style="font-size: 74px; line-height: 1.15; font-weight: 700;">${escapeHtml(kanji.char)}</div>
          ${
            qs.flipped
              ? `<div class="mt-3">
                   <div class="font-bold" style="font-size: 18px; color: var(--color-primary);">${escapeHtml(meaning)}</div>
                   <div class="text-sm text-muted jp mt-1">On: ${(kanji.onyomi || []).join(' · ') || '-'} | Kun: ${(kanji.kunyomi || []).join(' · ') || '-'}</div>
                 </div>`
              : `<button id="btn-qs-flip" class="btn btn-primary mt-4">Tampilkan Arti & Bacaan</button>`
          }
        </div>
        ${
          qs.flipped
            ? `<div class="grid-2" style="gap: 10px;">
                 <button class="btn btn-lg" data-qs-rate="1" style="border-color: var(--color-danger); color: var(--color-danger-text);">Lupa (Ulang)</button>
                 <button class="btn btn-success btn-lg" data-qs-rate="3">Ingat Baik ✓</button>
               </div>`
            : ''
        }
      `;
    } else if (qs.step === 2 && drills[qs.drillIdx]) {
      const d = drills[qs.drillIdx];
      body = `
        <div class="badge badge-primary mb-3">${escapeHtml(d.tag)}</div>
        <div class="card-inset mb-4" style="text-align: center; padding: 18px;">${d.promptHtml}</div>
        <div class="choice-grid">
          ${d.options
            .map((opt, i) => {
              let cls = 'choice-btn';
              if (qs.drillChosen !== null) {
                if (i === d.answerIndex) cls += ' correct';
                else if (i === qs.drillChosen) cls += ' wrong';
              }
              return `<button class="${cls}" data-qs-drill="${i}" ${qs.drillChosen !== null ? 'disabled' : ''}><span class="jp font-bold">${escapeHtml(opt)}</span></button>`;
            })
            .join('')}
        </div>
        ${
          qs.drillChosen !== null
            ? `<div class="mt-4">
                 <div class="callout ${qs.drillChosen === d.answerIndex ? 'success' : 'danger'}">${escapeHtml(d.explanation)}</div>
                 <div class="flex justify-end mt-3"><button id="btn-qs-next-drill" class="btn btn-primary">Lanjutkan →</button></div>
               </div>`
            : ''
        }
      `;
    } else if (qs.step === 3 && scenario) {
      const chosenObj = qs.kaiwaChosen !== null ? scenario.choices[qs.kaiwaChosen] : null;
      body = `
        <div class="badge badge-amber mb-2">Situasi Nyata: ${escapeHtml(scenario.title_id)}</div>
        <p class="text-sm text-muted mb-3">${escapeHtml(scenario.context_id)}</p>
        <div class="dialogue-bubble npc mb-4">
          <div class="text-xs font-bold text-muted mb-1">${escapeHtml(scenario.npc_role)}</div>
          <div class="jp font-bold" style="font-size: 16px;">${renderSafeRuby(scenario.npc_line_ruby)}</div>
          <div class="text-xs text-muted mt-1">"${escapeHtml(scenario.npc_line_id)}"</div>
        </div>
        <div class="flex flex-col gap-2">
          ${(scenario.choices || [])
            .map((ch, idx) => {
              let cls = 'choice-btn';
              if (qs.kaiwaChosen !== null) {
                if (ch.politeness === 'optimal') cls += ' correct';
                else if (idx === qs.kaiwaChosen) cls += ' wrong';
              }
              return `<button class="${cls}" data-qs-kaiwa="${idx}" ${qs.kaiwaChosen !== null ? 'disabled' : ''}><span class="jp">${renderSafeRuby(ch.text_ruby)}</span></button>`;
            })
            .join('')}
        </div>
        ${
          chosenObj
            ? `<div class="mt-4">
                 <div class="callout ${chosenObj.politeness === 'optimal' ? 'success' : 'amber'}">${escapeHtml(chosenObj.feedback_id)}</div>
                 <div class="flex justify-end mt-3"><button id="btn-qs-finish" class="btn btn-success btn-lg">Selesaikan Sesi (+50 XP) →</button></div>
               </div>`
            : ''
        }
      `;
    } else {
      body = `
        <div style="text-align: center; padding: 12px 0;">
          <div class="flex justify-center mb-3">${hankoSeal('完', 'lg')}</div>
          <h3 class="page-title">Sesi Cepat 5 Menit Tuntas!</h3>
          <p class="page-subtitle mb-4">Anda telah menyelesaikan ${srsItems.length} Kanji SRS, ${drills.length} Drill, dan 1 Skenario Kaiwa.</p>
          <div class="callout success mb-4"><strong>Bonus Harian Diterima:</strong> +50 XP & progres Misi Harian diperbarui!</div>
          <button id="btn-qs-close" class="btn btn-primary btn-lg">Kembali ke Dashboard</button>
        </div>
      `;
    }

    backdrop.innerHTML = `
      <div class="modal-dialog" style="max-width: 680px; width: 94%; padding: 20px 22px;">
        <div class="flex items-center justify-between gap-2 mb-3">
          <div class="flex items-center gap-2">
            <span style="color: var(--color-primary); display: inline-flex;">${icon('zap', 18)}</span>
            <strong style="font-size: 16px;">Sesi Cepat 5 Menit</strong>
          </div>
          <button id="btn-qs-dismiss" class="btn btn-sm btn-ghost">Tutup</button>
        </div>

        <div class="grid-3 mb-4" style="gap: 8px;">
          ${stepLabels
            .map((s) => {
              const done = qs.step > s.n;
              const active = qs.step === s.n;
              return `
                <div class="card-inset" style="padding: 7px 10px; border-color: ${active ? 'var(--color-primary)' : done ? 'var(--color-success)' : 'var(--color-border)'}; background: ${active ? 'var(--color-primary-tint)' : 'var(--color-surface-subtle)'};">
                  <div class="text-xs font-bold" style="color: ${done ? 'var(--color-success-text)' : active ? 'var(--color-primary)' : 'var(--color-text-muted)'};">
                    ${done ? '✓ ' : `${s.n}. `}${escapeHtml(s.label)}
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>

        <div>${body}</div>
      </div>
    `;

    backdrop.querySelector('#btn-qs-dismiss')?.addEventListener('click', closeModal);
    backdrop.querySelector('#btn-qs-close')?.addEventListener('click', closeModal);
    backdrop.querySelector('#btn-qs-flip')?.addEventListener('click', () => {
      qs.flipped = true;
      render();
    });

    backdrop.querySelectorAll('[data-qs-rate]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rating = Number(btn.dataset.qsRate);
        const item = srsItems[qs.srsIdx];
        const nextCard = reviewCard(item.card, rating);
        store.upsertSrsCard(item.kanji.char, nextCard);
        if (item.isNew) store.recordNewCardStudied();
        store.progressQuest('srs_review', 1);
        qs.srsIdx += 1;
        qs.flipped = false;
        if (qs.srsIdx >= srsItems.length) {
          qs.step = drills.length > 0 ? 2 : (scenario ? 3 : 4);
        }
        render();
      });
    });

    backdrop.querySelectorAll('[data-qs-drill]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (qs.drillChosen !== null) return;
        const idx = Number(btn.dataset.qsDrill);
        qs.drillChosen = idx;
        if (idx === drills[qs.drillIdx].answerIndex) {
          qs.correctCount += 1;
          store.progressQuest('quiz_correct', 1);
        }
        render();
      });
    });

    backdrop.querySelector('#btn-qs-next-drill')?.addEventListener('click', () => {
      qs.drillIdx += 1;
      qs.drillChosen = null;
      if (qs.drillIdx >= drills.length) {
        qs.step = scenario ? 3 : 4;
      }
      render();
    });

    backdrop.querySelectorAll('[data-qs-kaiwa]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (qs.kaiwaChosen !== null) return;
        qs.kaiwaChosen = Number(btn.dataset.qsKaiwa);
        store.markScenarioCompleted(scenario.id);
        store.progressQuest('biz_sim', 1);
        render();
      });
    });

    backdrop.querySelector('#btn-qs-finish')?.addEventListener('click', () => {
      qs.step = 4;
      store.awardXp(50, 'Bonus Sesi Cepat 5 Menit');
      showToast('Sesi Cepat 5 Menit selesai! +50 XP', 'success');
      render();
    });
  }

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });

  document.body.appendChild(backdrop);
  render();
}
