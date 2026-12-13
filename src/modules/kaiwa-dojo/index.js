/**
 * Module: Lab Percakapan — Unified Conversation Dojo (kaiwa-dojo)
 * Consolidates Business Keigo + Real/Casual/Slang Japanese into 4 cohesive tabs:
 *  1. Spektrum 3-Level (Santai/Slang <-> Teineigo <-> Keigo Bisnis side-by-side)
 *  2. Simulasi Skenario Acak (Formal Bisnis, Sehari-hari Santai, atau Campuran Uji Refleks!)
 *  3. Kamus Slang, Kontraksi & Filler (with Social Safety Badges)
 *  4. AI Roleplay (BYOK Gemini with selectable Persona: Atasan / Klien / Teman Sebaya)
 */
import { escapeHtml, renderSafeRuby, speakJapanese } from '../../core/furigana.js';
import { hankoSeal, icon, npcAvatar } from '../../core/icons.js';

const SAFETY_STYLES = {
  friend_only: { cls: 'badge-success', label: 'Aman ke Teman' },
  sns_only: { cls: 'badge-info', label: 'Khusus Medsos/Chat' },
  never_boss: { cls: 'badge-hanko', label: 'DILARANG ke Atasan/Klien' }
};

const REGISTER_INFO = {
  kenjougo: { short: 'Kenjōgo', label: 'Kenjōgo (謙譲語 — Merendah)' },
  sonkeigo: { short: 'Sonkeigo', label: 'Sonkeigo (尊敬語 — Menghormati)' },
  teineigo: { short: 'Teineigo', label: 'Teineigo (丁寧語 — Sopan Standar)' },
  casual: { short: 'Kasual', label: 'Kasual / Akrab (タメ口 — Teman Dekat)' }
};

const POLITENESS_BADGES = {
  optimal: { label: 'Register Tepat 100%', cls: 'badge-success', callout: 'success', spectrumPct: 76 },
  acceptable: { label: 'Cukup Tepat', cls: 'badge-amber', callout: 'amber', spectrumPct: 48 },
  too_casual: { label: 'Terlalu Kasual / Salah Register', cls: 'badge-danger', callout: 'danger', spectrumPct: 16 },
  over_polite: { label: 'Terlalu Kaku / Salah Keigo', cls: 'badge-danger', callout: 'danger', spectrumPct: 93 }
};

const AI_PERSONAS = [
  {
    id: 'boss',
    label: 'Atasan Jepang (Keigo / Hōrensō)',
    npc: 'Tanaka-buchō (Manajer)',
    registerHint: 'Wajib gunakan Keigo/Kenjōgo yang rapi.',
    openingRuby: 'お疲れさま。<ruby>今週<rt>こんしゅう</rt></ruby>のプロジェクト<ruby>報告書<rt>ほうこくしょ</rt></ruby>の<ruby>進捗<rt>しんちょく</rt></ruby>はどうかな？',
    openingId: 'Terima kasih kerja kerasnya. Bagaimana progres laporan proyek minggu ini?'
  },
  {
    id: 'client',
    label: 'Klien Eksternal (Sangat Formal)',
    npc: 'Yamamoto-sama (Klien)',
    registerHint: 'Gunakan Sonkeigo & Kenjōgo bisnis B2B + aturan Uchi-Soto.',
    openingRuby: 'いつもお<ruby>世話<rt>せわ</rt></ruby>になっております。<ruby>明日<rt>あした</rt></ruby>14<ruby>時<rt>じ</rt></ruby>の<ruby>打<rt>う</rt></ruby>ち<ruby>合<rt>あ</rt></ruby>わせ、よろしくお<ruby>願<rt>ねが</rt></ruby>いいたします。',
    openingId: 'Terima kasih atas kerja samanya. Mohon kerja samanya untuk rapat besok pukul 14:00.'
  },
  {
    id: 'friend',
    label: 'Teman Kantor Sebaya (Kasual / Santai)',
    npc: 'Kenji (Teman Sebaya)',
    registerHint: 'Gunakan bahasa santai/kontraksi alami (〜てる, 〜じゃん, 〜ちゃう); jangan terlalu kaku!',
    openingRuby: 'おつかれ〜！<ruby>今日<rt>きょう</rt></ruby>めっちゃ<ruby>忙<rt>いそが</rt></ruby>しかったね。このあと<ruby>飯<rt>めし</rt></ruby><ruby>行<rt>い</rt></ruby>かない？',
    openingId: 'Capek ya hari ini sibuk banget! Habis ini mau makan bareng nggak?'
  }
];

export default {
  id: 'kaiwa-dojo',
  title: 'Lab Percakapan',
  icon: 'messageCircle',

  async mount(container, appContext) {
    const { store, dataLoader, shortcuts, navigate, routeParams = {} } = appContext;
    const [spectrumList, bizScenarios, realJp] = await Promise.all([
      dataLoader.loadRegisterSpectrum(),
      dataLoader.loadBizScenarios(),
      dataLoader.loadRealJapanese()
    ]);

    // Build unified scenario list combining Business Keigo + Casual Friend drills!
    const casualScenarios = (realJp.drills || []).map((d, idx) => ({
      id: d.id,
      trackType: 'casual',
      category: 'casual',
      difficulty: 'Sehari-hari',
      register_target: d.mode === 'register_spot' ? 'kenjougo' : 'casual',
      title_id: d.mode === 'register_spot' ? `Uji Refleks Register #${idx + 1}` : `Obrolan Santai Teman #${idx + 1}`,
      context_id: d.prompt_id,
      npc_role: d.mode === 'register_spot' ? 'Situasi Campuran (Baca Lawan Bicara!)' : 'Kenji (Teman Dekat)',
      npc_line_ruby: d.source_ruby,
      npc_line_id: d.prompt_id,
      choices: d.options.map((opt, i) => ({
        id: String.fromCharCode(97 + i),
        text_ruby: opt,
        politeness: i === d.answer_index ? 'optimal' : (d.mode === 'register_spot' ? 'too_casual' : 'over_polite'),
        score: i === d.answer_index ? 100 : 35,
        feedback_id: i === d.answer_index ? d.explanation_id : `Kurang pas dengan lawan bicaranya! ${d.explanation_id}`
      })),
      key_vocab: []
    }));

    const unifiedScenarios = [
      ...bizScenarios.map((b) => ({ ...b, trackType: 'business' })),
      ...casualScenarios
    ];

    const initialTab = routeParams.tab || (routeParams.scenarioId ? 'sim' : 'spectrum');
    const state = {
      tab: initialTab, // 'spectrum' | 'sim' | 'slang' | 'ai'
      search: routeParams.query || '',
      // Tab 2: Simulator
      simFilter: routeParams.category ? 'business' : 'mixed', // 'mixed' | 'business' | 'casual'
      currentScenarioId: routeParams.scenarioId || (unifiedScenarios[0]?.id || null),
      selectedChoiceId: null,
      showTranslation: true,
      // Tab 3: Slang & Contractions
      slangSub: 'slang', // 'slang' | 'contractions' | 'fillers'
      safetyFilter: 'ALL',
      // Tab 4: AI Roleplay
      aiPersonaId: AI_PERSONAS[0].id,
      aiMessages: [{ role: 'npc', name: AI_PERSONAS[0].npc, ruby: AI_PERSONAS[0].openingRuby, idText: AI_PERSONAS[0].openingId }],
      aiLoading: false,
      aiError: ''
    };

    function getFilteredScenarios() {
      if (state.simFilter === 'business') return unifiedScenarios.filter((s) => s.trackType === 'business');
      if (state.simFilter === 'casual') return unifiedScenarios.filter((s) => s.trackType === 'casual');
      return unifiedScenarios;
    }

    function getCurrentScenario() {
      const pool = getFilteredScenarios();
      return pool.find((s) => s.id === state.currentScenarioId) || pool[0] || null;
    }

    function pickRandomScenario() {
      const pool = getFilteredScenarios();
      if (!pool.length) return;
      const others = pool.length > 1 ? pool.filter((s) => s.id !== state.currentScenarioId) : pool;
      const next = others[Math.floor(Math.random() * others.length)];
      state.currentScenarioId = next.id;
      state.selectedChoiceId = null;
      render();
    }

    function selectChoice(choiceId) {
      const sc = getCurrentScenario();
      if (!sc || state.selectedChoiceId !== null) return;
      const choice = sc.choices.find((c) => c.id === choiceId);
      if (!choice) return;

      state.selectedChoiceId = choiceId;
      const isNew = store.markScenarioCompleted(sc.id);
      const xp = choice.politeness === 'optimal' ? (isNew ? 30 : 15) : 10;
      store.awardXp(xp, choice.politeness === 'optimal' ? 'Register Tepat!' : 'Latihan Percakapan');
      store.progressQuest('biz_scenario', 1);
      render();
    }

    ['1', '2', '3', '4'].forEach((num) => {
      shortcuts.on(num, () => {
        if (state.tab !== 'sim' || state.selectedChoiceId !== null) return false;
        const sc = getCurrentScenario();
        const ch = sc?.choices?.[Number(num) - 1];
        if (ch) {
          selectChoice(ch.id);
          return true;
        }
        return false;
      });
    });

    shortcuts.on('r', () => {
      if (state.tab !== 'sim') return false;
      pickRandomScenario();
      return true;
    });

    async function sendAiMessage(userText) {
      const apiKey = (store.getState().preferences.geminiApiKey || '').trim();
      if (!apiKey || !userText.trim() || state.aiLoading) return;
      const persona = AI_PERSONAS.find((p) => p.id === state.aiPersonaId) || AI_PERSONAS[0];
      state.aiMessages.push({ role: 'user', text: userText.trim() });
      state.aiLoading = true;
      state.aiError = '';
      render();

      const history = state.aiMessages.slice(-6).map((m) => (m.role === 'npc' ? `${persona.npc}: ${m.ruby}` : `User: ${m.text}`)).join('\n');
      const prompt = `Anda memerankan ${persona.npc} (${persona.label}). Aturan register: ${persona.registerHint}.
Riwayat:\n${history}
Balas dalam karakter DAN evaluasi ketepatan register User (apakah terlalu kasual untuk atasan atau terlalu kaku untuk teman) dalam Bahasa Indonesia.
WAJIB balas JSON valid saja:
{"npc_reply_ruby":"...","npc_reply_id":"...","keigo_score":85,"feedback_id":"...","better_phrasing_ruby":"..."}`;

      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.7, responseMimeType: 'application/json' }
          })
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const raw = (data?.candidates?.[0]?.content?.parts?.[0]?.text || '').replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
        const parsed = JSON.parse(raw);
        state.aiMessages.push({
          role: 'npc',
          name: persona.npc,
          ruby: parsed.npc_reply_ruby || 'なるほど！',
          idText: parsed.npc_reply_id || '',
          critique: { score: Number(parsed.keigo_score) || 80, feedbackId: parsed.feedback_id || '', betterRuby: parsed.better_phrasing_ruby || '' }
        });
        store.awardXp(20, 'AI Roleplay Kaiwa');
        store.progressQuest('biz_scenario', 1);
      } catch (err) {
        state.aiError = `Gagal menghubungi Gemini API: ${err.message}`;
      } finally {
        state.aiLoading = false;
        render();
      }
    }

    function renderSpectrumTab() {
      const q = state.search.trim().toLowerCase();
      const list = spectrumList.filter((item) => {
        if (!q) return true;
        return [item.intent_id, item.casual_ruby, item.teineigo_ruby, item.keigo_ruby].join(' ').toLowerCase().includes(q);
      });

      return `
        <div class="filter-toolbar">
          <div style="flex: 1; min-width: 220px;">
            <input id="kd-kw-search" class="input" type="text" placeholder="Cari maksud kalimat (mis. minta maaf, mengerti, menolak, pulang)..." value="${escapeHtml(state.search)}" />
          </div>
          <span class="badge badge-primary">${list.length} pasang perbandingan 3-level</span>
        </div>

        <div class="flex flex-col gap-3">
          ${list
            .map(
              (item, idx) => `
              <article class="card card-compact">
                <div class="flex items-center justify-between mb-3">
                  <strong style="font-size: 14.5px; color: var(--color-text);">${idx + 1}. ${escapeHtml(item.intent_id)}</strong>
                  <span class="text-xs text-muted">Bandingkan nada Santai → Teineigo → Keigo</span>
                </div>
                <div class="grid-3" style="gap: 10px;">
                  <!-- Column 1: Santai / Slang -->
                  <div class="card-inset" style="border-top: 3px solid var(--color-amber); padding: 10px 12px;">
                    <div class="flex items-center justify-between gap-1 mb-1">
                      <span class="badge badge-amber" style="font-size: 10px;">Santai / Teman</span>
                      <button class="btn btn-ghost btn-icon" style="width: 24px; height: 24px;" data-speak-sp="${idx}:casual" title="Ucapkan">${icon('volume', 13)}</button>
                    </div>
                    <div class="jp font-bold" style="font-size: 15px;">${renderSafeRuby(item.casual_ruby)}</div>
                    <div class="text-xs mt-1" style="color: var(--color-hanko-text); font-weight: 600;">${escapeHtml(item.casual_warn)}</div>
                  </div>

                  <!-- Column 2: Teineigo -->
                  <div class="card-inset" style="border-top: 3px solid var(--color-info); padding: 10px 12px;">
                    <div class="flex items-center justify-between gap-1 mb-1">
                      <span class="badge badge-info" style="font-size: 10px;">Teineigo / Rekan</span>
                      <button class="btn btn-ghost btn-icon" style="width: 24px; height: 24px;" data-speak-sp="${idx}:teineigo" title="Ucapkan">${icon('volume', 13)}</button>
                    </div>
                    <div class="jp font-bold" style="font-size: 15px;">${renderSafeRuby(item.teineigo_ruby)}</div>
                    <div class="text-xs text-muted mt-1">${escapeHtml(item.teineigo_note)}</div>
                  </div>

                  <!-- Column 3: Keigo Bisnis -->
                  <div class="card-inset" style="border-top: 3px solid var(--color-primary); background: var(--color-primary-tint); padding: 10px 12px;">
                    <div class="flex items-center justify-between gap-1 mb-1">
                      <span class="badge badge-primary" style="font-size: 10px;">Keigo / Atasan & Klien</span>
                      <button class="btn btn-ghost btn-icon" style="width: 24px; height: 24px;" data-speak-sp="${idx}:keigo" title="Ucapkan">${icon('volume', 13)}</button>
                    </div>
                    <div class="jp font-bold" style="font-size: 15px;">${renderSafeRuby(item.keigo_ruby)}</div>
                    <div class="text-xs text-muted mt-1">${escapeHtml(item.keigo_warn)}</div>
                  </div>
                </div>
              </article>
            `
            )
            .join('')}
        </div>
      `;
    }

    function renderSimTab() {
      const pool = getFilteredScenarios();
      const sc = getCurrentScenario();
      const completedSet = new Set(store.getState().completedScenarios || []);
      if (!sc) return `<div class="card empty-state">Belum ada skenario.</div>`;

      const reg = REGISTER_INFO[sc.register_target] || REGISTER_INFO.teineigo;
      const chosen = sc.choices.find((c) => c.id === state.selectedChoiceId) || null;
      const optimal = sc.choices.find((c) => c.politeness === 'optimal') || sc.choices[0];
      const pBadge = chosen ? (POLITENESS_BADGES[chosen.politeness] || POLITENESS_BADGES.acceptable) : null;

      return `
        <div class="filter-toolbar">
          <div class="flex items-center gap-2 flex-wrap">
            <button class="btn btn-sm ${state.simFilter === 'mixed' ? 'btn-primary' : ''}" data-sim-filter="mixed">Campuran Acak — Uji Refleks! (${unifiedScenarios.length})</button>
            <button class="btn btn-sm ${state.simFilter === 'business' ? 'btn-primary' : ''}" data-sim-filter="business">Bisnis / Keigo (${bizScenarios.length})</button>
            <button class="btn btn-sm ${state.simFilter === 'casual' ? 'btn-primary' : ''}" data-sim-filter="casual">Sehari-hari / Santai (${casualScenarios.length})</button>
          </div>
          <button id="btn-sim-random" class="btn btn-soft btn-sm">${icon('shuffle', 14)} Acak Skenario <kbd class="kbd" style="margin-left: 4px;">R</kbd></button>
        </div>

        <div class="split-pane-balanced">
          <div class="flex flex-col gap-4">
            <section class="card card-compact">
              <div class="flex items-center justify-between gap-2 mb-2">
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="badge ${sc.trackType === 'casual' ? 'badge-amber' : 'badge-primary'}">${sc.trackType === 'casual' ? 'Santai / Campuran' : 'Bisnis Keigo'}</span>
                  <span class="badge">${escapeHtml(sc.difficulty)}</span>
                </div>
                ${completedSet.has(sc.id) ? hankoSeal('済', 'sm', 'circle') : ''}
              </div>
              <h2 class="card-title" style="font-size: 16px;">${escapeHtml(sc.title_id)}</h2>
              <p class="text-sm text-muted mt-2 mb-3">${escapeHtml(sc.context_id)}</p>
              <div class="card-inset">
                <div class="text-xs font-bold" style="color: var(--color-primary);">Lawan Bicara: ${escapeHtml(sc.npc_role)}</div>
                <div class="text-xs text-muted mt-1">Target Register: <strong>${escapeHtml(reg.label)}</strong></div>
              </div>
            </section>

            <section class="card card-compact">
              <div class="flex items-center justify-between mb-2">
                <strong style="font-size: 13px;">Daftar Skenario (${pool.length})</strong>
                <span class="text-xs text-muted">${completedSet.size}/${unifiedScenarios.length} selesai</span>
              </div>
              <div style="max-height: 270px; overflow-y: auto; display: flex; flex-direction: column; gap: 3px;">
                ${pool
                  .map(
                    (item) => `
                    <button class="nav-item ${item.id === sc.id ? 'active' : ''}" data-pick-sc="${item.id}" style="padding: 8px 10px;">
                      <span style="color: ${completedSet.has(item.id) ? 'var(--color-success)' : 'var(--color-text-muted)'}; display: flex;">
                        ${completedSet.has(item.id) ? icon('check', 14) : icon('messageCircle', 14)}
                      </span>
                      <span class="nav-item-text">
                        <span class="nav-item-title" style="font-size: 12.5px;">${escapeHtml(item.title_id)}</span>
                        <span class="nav-item-sub">${escapeHtml(item.npc_role)} · ${escapeHtml((REGISTER_INFO[item.register_target] || REGISTER_INFO.teineigo).short)}</span>
                      </span>
                    </button>
                  `
                  )
                  .join('')}
              </div>
            </section>
          </div>

          <section class="card">
            <div class="flex items-center justify-between mb-3">
              <div class="flex items-center gap-3">
                ${npcAvatar(sc.npc_role)}
                <div>
                  <strong style="font-size: 14px;">${escapeHtml(sc.npc_role)}</strong>
                  <div class="text-xs text-muted">Perhatikan siapa lawan bicara Anda!</div>
                </div>
              </div>
              <button id="btn-sim-speak" class="btn btn-ghost btn-icon" title="Ucapkan">${icon('volume', 16)}</button>
            </div>

            <div class="dialogue-bubble npc mb-4">
              <div class="jp" style="font-size: 17px; font-weight: 500;">${renderSafeRuby(sc.npc_line_ruby)}</div>
              <div class="text-xs text-muted mt-2" style="border-top: 1px dashed var(--color-border-strong); padding-top: 7px;">"${escapeHtml(sc.npc_line_id)}"</div>
            </div>

            <div class="flex flex-col gap-2">
              ${sc.choices
                .map((c, idx) => {
                  let cls = 'choice-btn';
                  if (chosen) {
                    if (c.politeness === 'optimal') cls += ' correct';
                    else if (c.id === chosen.id) cls += ' wrong';
                  }
                  return `
                    <button class="${cls}" data-sim-choice="${c.id}" ${chosen ? 'disabled' : ''} style="align-items: flex-start;">
                      <kbd class="kbd" style="margin-top: 4px;">${idx + 1}</kbd>
                      <div class="jp" style="font-size: 15px; font-weight: 500;">${renderSafeRuby(c.text_ruby)}</div>
                    </button>
                  `;
                })
                .join('')}
            </div>

            ${
              chosen
                ? `<div class="card-inset mt-4" style="padding: 15px;">
                     <div class="flex items-center justify-between gap-2 mb-1">
                       <strong style="font-size: 13.5px;">Evaluasi Ketepatan Register</strong>
                       <span class="badge ${pBadge.cls}">${pBadge.label} · ${chosen.score}/100</span>
                     </div>
                     <div class="politeness-spectrum"><div class="politeness-marker" style="left: ${pBadge.spectrumPct}%;"></div></div>
                     <div class="flex justify-between text-xs text-muted mb-3">
                       <span>Kasual</span><span>Teineigo</span><span style="color: var(--color-success-text); font-weight: 700;">Optimal</span><span>Over-Polite</span>
                     </div>
                     <div class="callout ${pBadge.callout}">${escapeHtml(chosen.feedback_id)}</div>
                     ${
                       chosen.politeness !== 'optimal' && optimal
                         ? `<div class="mt-3" style="padding: 10px 13px; border-radius: 10px; background: var(--color-surface); border: 1px solid rgba(16,185,129,0.4);">
                              <div class="text-xs font-bold" style="color: var(--color-success-text);">Respons Optimal:</div>
                              <div class="jp mt-1" style="font-size: 14.5px;">${renderSafeRuby(optimal.text_ruby)}</div>
                            </div>`
                         : ''
                     }
                     <div class="flex justify-end gap-2 mt-3">
                       <button id="btn-sim-retry" class="btn btn-sm">Coba Ulang</button>
                       <button id="btn-sim-next" class="btn btn-primary btn-sm">Skenario Acak Berikutnya → <kbd class="kbd" style="margin-left: 4px;">R</kbd></button>
                     </div>
                   </div>`
                : ''
            }
          </section>
        </div>
      `;
    }

    function renderSlangTab() {
      const q = state.search.trim().toLowerCase();
      const slang = (realJp.slang || []).filter((s) => {
        if (state.safetyFilter !== 'ALL' && s.safety !== state.safetyFilter) return false;
        if (!q) return true;
        return [s.term, s.reading, s.meaning_id, s.nuance_id, s.safety_label].join(' ').toLowerCase().includes(q);
      });
      const contractions = (realJp.contractions || []).filter((c) => {
        if (!q) return true;
        return [c.textbook_ruby, c.casual_ruby, c.meaning_id, c.example_id].join(' ').toLowerCase().includes(q);
      });

      return `
        <div class="filter-toolbar">
          <div style="flex: 1; min-width: 200px;">
            <input id="kd-kw-search" class="input" type="text" placeholder="Cari slang (やばい, 草, りょ) atau kontraksi (てる, ちゃう, なきゃ)..." value="${escapeHtml(state.search)}" />
          </div>
          <div class="tabs">
            <button class="tab-btn ${state.slangSub === 'slang' ? 'active' : ''}" data-slang-sub="slang">Slang & Medsos (${(realJp.slang || []).length})</button>
            <button class="tab-btn ${state.slangSub === 'contractions' ? 'active' : ''}" data-slang-sub="contractions">Kontraksi Lisan (${(realJp.contractions || []).length})</button>
            <button class="tab-btn ${state.slangSub === 'fillers' ? 'active' : ''}" data-slang-sub="fillers">Filler (${(realJp.fillers || []).length})</button>
          </div>
        </div>

        ${
          state.slangSub === 'slang'
            ? `<div class="flex items-center gap-2 mb-3 flex-wrap">
                 <button class="btn btn-sm ${state.safetyFilter === 'ALL' ? 'btn-primary' : ''}" data-safety="ALL">Semua</button>
                 <button class="btn btn-sm ${state.safetyFilter === 'friend_only' ? 'btn-primary' : ''}" data-safety="friend_only">Aman ke Teman</button>
                 <button class="btn btn-sm ${state.safetyFilter === 'sns_only' ? 'btn-primary' : ''}" data-safety="sns_only">Khusus Medsos</button>
                 <button class="btn btn-sm ${state.safetyFilter === 'never_boss' ? 'btn-primary' : ''}" data-safety="never_boss">DILARANG ke Atasan</button>
               </div>
               <div class="grid-2" style="gap: 12px;">
                 ${slang
                   .map((s) => {
                     const st = SAFETY_STYLES[s.safety] || SAFETY_STYLES.friend_only;
                     return `
                       <article class="card card-compact">
                         <div class="flex items-start justify-between gap-2 mb-1">
                           <div><span class="jp-serif" style="font-size: 19px; font-weight: 700;">${escapeHtml(s.term)}</span> <span class="text-xs text-muted jp">(${escapeHtml(s.reading)})</span></div>
                           <span class="badge ${st.cls}">${escapeHtml(s.safety_label || st.label)}</span>
                         </div>
                         <div class="text-sm font-bold" style="color: var(--color-primary);">${escapeHtml(s.meaning_id)}</div>
                         <p class="text-xs text-muted mt-1 mb-2">${escapeHtml(s.nuance_id)}</p>
                         <div class="card-inset" style="padding: 8px 11px;">
                           <div class="jp text-sm">${renderSafeRuby(s.example_ruby)}</div>
                           <div class="text-xs text-muted">"${escapeHtml(s.example_id)}"</div>
                         </div>
                       </article>
                     `;
                   })
                   .join('')}
               </div>`
            : state.slangSub === 'contractions'
            ? `<div class="grid-2" style="gap: 12px;">
                 ${contractions
                   .map(
                     (c) => `
                     <article class="card card-compact">
                       <div class="flex items-center gap-2 mb-2">
                         <span class="badge jp">${renderSafeRuby(c.textbook_ruby)}</span>
                         <span>→</span>
                         <span class="badge badge-primary jp">${renderSafeRuby(c.casual_ruby)}</span>
                       </div>
                       <div class="text-sm font-bold mb-2">${escapeHtml(c.meaning_id)}</div>
                       <div class="card-inset text-sm jp" style="padding: 8px 11px;">${renderSafeRuby(c.example_casual_ruby)}</div>
                       <div class="text-xs text-muted mt-2">"${escapeHtml(c.example_id)}" · ${escapeHtml(c.note_id)}</div>
                     </article>
                   `
                   )
                   .join('')}
               </div>`
            : `<div class="grid-2" style="gap: 12px;">
                 ${(realJp.fillers || [])
                   .map(
                     (f) => `
                     <article class="card card-compact">
                       <div class="flex items-center justify-between gap-2 mb-1">
                         <strong class="jp" style="font-size: 16px; color: var(--color-primary);">${escapeHtml(f.term)}</strong>
                         <span class="text-xs text-muted">${escapeHtml(f.role_id)}</span>
                       </div>
                       <div class="jp text-sm mt-1">${renderSafeRuby(f.example_ruby)}</div>
                       <div class="text-xs text-muted mt-1">"${escapeHtml(f.example_id)}" — ${escapeHtml(f.nuance_id)}</div>
                     </article>
                   `
                   )
                   .join('')}
               </div>`
        }
      `;
    }

    function renderAiTab() {
      const apiKey = (store.getState().preferences.geminiApiKey || '').trim();
      const persona = AI_PERSONAS.find((p) => p.id === state.aiPersonaId) || AI_PERSONAS[0];
      if (!apiKey) {
        return `
          <div class="card" style="max-width: 660px; margin: 16px auto; padding: 30px;">
            <h2 class="card-title mb-2">${icon('sparkles', 18)} AI Roleplay Multi-Persona (BYOK Gemini API)</h2>
            <p class="text-sm text-muted mb-4">Pilih lawan bicara (Atasan Keigo, Klien Formal, atau Teman Kantor Santai) dan dapatkan koreksi register real-time. Masukkan API Key Gemini pribadi Anda di Pengaturan (disimpan lokal di <code>localStorage</code>).</p>
            <button id="btn-kaiwa-settings" class="btn btn-primary">Atur Gemini API Key di Pengaturan →</button>
          </div>
        `;
      }

      return `
        <div class="split-pane-balanced">
          <div class="card card-compact">
            <h2 class="card-title mb-2">Pilih Persona Lawan Bicara</h2>
            <div class="flex flex-col gap-2">
              ${AI_PERSONAS.map(
                (p) => `
                <button class="choice-btn ${p.id === state.aiPersonaId ? 'selected' : ''}" data-ai-persona="${p.id}" style="padding: 10px 12px;">
                  <div>
                    <div class="font-bold text-sm">${escapeHtml(p.label)}</div>
                    <div class="text-xs text-muted">${escapeHtml(p.registerHint)}</div>
                  </div>
                </button>
              `
              ).join('')}
            </div>
          </div>

          <div class="card flex flex-col" style="min-height: 440px;">
            <div class="flex items-center justify-between mb-3" style="border-bottom: 1px solid var(--color-border); padding-bottom: 10px;">
              <div class="flex items-center gap-3">${npcAvatar(persona.npc)}<div><strong>${escapeHtml(persona.npc)}</strong><div class="text-xs text-muted">${escapeHtml(persona.label)}</div></div></div>
              <span class="badge badge-success">Gemini BYOK</span>
            </div>
            <div class="flex flex-col gap-3 mb-4" style="flex: 1; max-height: 340px; overflow-y: auto;">
              ${state.aiMessages
                .map((m) =>
                  m.role === 'user'
                    ? `<div class="dialogue-bubble user" style="align-self: flex-end; max-width: 85%;"><div class="jp text-sm">${escapeHtml(m.text)}</div></div>`
                    : `<div class="flex flex-col gap-2" style="max-width: 92%;">
                         ${m.critique ? `<div class="callout ${m.critique.score >= 80 ? 'success' : 'amber'} text-xs"><strong>Skor Register ${m.critique.score}/100:</strong> ${escapeHtml(m.critique.feedbackId)}</div>` : ''}
                         <div class="dialogue-bubble npc"><div class="jp">${renderSafeRuby(m.ruby)}</div><div class="text-xs text-muted mt-1">"${escapeHtml(m.idText)}"</div></div>
                       </div>`
                )
                .join('')}
            </div>
            ${state.aiError ? `<div class="callout danger mb-2 text-xs">${escapeHtml(state.aiError)}</div>` : ''}
            <form id="kaiwa-ai-form" class="flex gap-2">
              <input id="kaiwa-ai-input" class="input jp" type="text" placeholder="Ketik balasan bahasa Jepang Anda..." ${state.aiLoading ? 'disabled' : ''} />
              <button type="submit" class="btn btn-primary" ${state.aiLoading ? 'disabled' : ''}>Kirim</button>
            </form>
          </div>
        </div>
      `;
    }

    function render() {
      container.innerHTML = `
        <div class="page-header" style="margin-bottom: 14px;">
          <div>
            <h1 class="page-title">Lab Percakapan — Keigo ↔ Kasual</h1>
            <p class="page-subtitle">Kuasai perpindahan register (Santai/Slang ↔ Teineigo ↔ Keigo Bisnis) agar tidak pernah salah nada bicara.</p>
          </div>
          <div class="page-actions">
            <div class="tabs" role="tablist">
              <button class="tab-btn ${state.tab === 'spectrum' ? 'active' : ''}" data-kw-tab="spectrum">Spektrum 3-Level (${spectrumList.length})</button>
              <button class="tab-btn ${state.tab === 'sim' ? 'active' : ''}" data-kw-tab="sim">Simulasi Acak (${unifiedScenarios.length})</button>
              <button class="tab-btn ${state.tab === 'slang' ? 'active' : ''}" data-kw-tab="slang">Slang & Kontraksi</button>
              <button class="tab-btn ${state.tab === 'ai' ? 'active' : ''}" data-kw-tab="ai">${icon('sparkles', 14)} AI Roleplay</button>
            </div>
          </div>
        </div>

        ${
          state.tab === 'spectrum'
            ? renderSpectrumTab()
            : state.tab === 'sim'
            ? renderSimTab()
            : state.tab === 'slang'
            ? renderSlangTab()
            : renderAiTab()
        }
      `;

      container.querySelectorAll('[data-kw-tab]').forEach((btn) => btn.addEventListener('click', () => { state.tab = btn.dataset.kwTab; render(); }));

      const searchEl = container.querySelector('#kd-kw-search');
      if (searchEl) {
        searchEl.addEventListener('input', (e) => {
          state.search = e.target.value;
          const pos = e.target.selectionStart;
          render();
          const el = container.querySelector('#kd-kw-search');
          if (el) { el.focus(); el.setSelectionRange(pos, pos); }
        });
      }

      container.querySelectorAll('[data-speak-sp]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const [i, col] = btn.dataset.speakSp.split(':');
          const q = state.search.trim().toLowerCase();
          const list = spectrumList.filter((item) => !q || [item.intent_id, item.casual_ruby, item.teineigo_ruby, item.keigo_ruby].join(' ').toLowerCase().includes(q));
          const row = list[Number(i)];
          if (row) speakJapanese(col === 'casual' ? row.casual_ruby : col === 'teineigo' ? row.teineigo_ruby : row.keigo_ruby);
        });
      });

      container.querySelectorAll('[data-sim-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.simFilter = btn.dataset.simFilter;
          state.selectedChoiceId = null;
          const pool = getFilteredScenarios();
          if (pool.length) state.currentScenarioId = pool[0].id;
          render();
        });
      });
      container.querySelector('#btn-sim-random')?.addEventListener('click', pickRandomScenario);
      container.querySelector('#btn-sim-next')?.addEventListener('click', pickRandomScenario);
      container.querySelector('#btn-sim-retry')?.addEventListener('click', () => { state.selectedChoiceId = null; render(); });
      container.querySelector('#btn-sim-speak')?.addEventListener('click', () => { const sc = getCurrentScenario(); if (sc) speakJapanese(sc.npc_line_ruby); });
      container.querySelectorAll('[data-pick-sc]').forEach((btn) => btn.addEventListener('click', () => { state.currentScenarioId = btn.dataset.pickSc; state.selectedChoiceId = null; render(); }));
      container.querySelectorAll('[data-sim-choice]').forEach((btn) => btn.addEventListener('click', () => selectChoice(btn.dataset.simChoice)));

      container.querySelectorAll('[data-slang-sub]').forEach((btn) => btn.addEventListener('click', () => { state.slangSub = btn.dataset.slangSub; render(); }));
      container.querySelectorAll('[data-safety]').forEach((btn) => btn.addEventListener('click', () => { state.safetyFilter = btn.dataset.safety; render(); }));

      container.querySelector('#btn-kaiwa-settings')?.addEventListener('click', () => navigate('settings'));
      container.querySelectorAll('[data-ai-persona]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const p = AI_PERSONAS.find((x) => x.id === btn.dataset.aiPersona);
          if (!p) return;
          state.aiPersonaId = p.id;
          state.aiMessages = [{ role: 'npc', name: p.npc, ruby: p.openingRuby, idText: p.openingId }];
          render();
        });
      });
      container.querySelector('#kaiwa-ai-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const inp = container.querySelector('#kaiwa-ai-input');
        if (inp && inp.value.trim()) { const v = inp.value; inp.value = ''; sendAiMessage(v); }
      });
    }

    render();
  },

  unmount() {},

  getSummaryStats(store) {
    const done = (store.getState().completedScenarios || []).length;
    return { label: 'Percakapan', value: `${done} skenario`, progress: Math.min(100, done * 4) };
  }
};
