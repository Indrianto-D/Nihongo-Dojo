/**
 * Module: Lab Percakapan — Hybrid 3-Layer Conversation Dojo (kaiwa-dojo)
 * Phase 25 Architecture:
 *  - Layer 1: Lazy-loaded category packs (80+ Call-and-Response situations in ./data/kaiwa/*.json)
 *  - Layer 2: Live Tatoeba example sentence lookup (0 KB repo bloat, graceful offline fallback)
 *  - Layer 3: On-demand BYOK Gemini "Cari Cara Membalas Bebas" generator saved to localStorage
 *  - UI: Click-to-Inspect Master-Detail (Desktop sticky inspector + Mobile slide-up Bottom-Sheet)
 *  - Visuals: Bespoke Neo-Washi SVG scene illustrations (100% offline, theme-adaptive)
 */
import { escapeHtml, renderSafeRuby, speakJapanese } from '../../core/furigana.js';
import { hankoSeal, icon, npcAvatar } from '../../core/icons.js';
import { pickSceneForScenario, renderKaiwaScene } from '../../core/kaiwaIllustrations.js';
import { romajiToHiragana } from '../../core/romajiIme.js';
import {
  CATEGORY_VISUAL_META,
  getBackdropLabel,
  getOutcomeVisuals,
  getRecoveryTip,
  injectKaiwaFxStyles,
  renderAtmosphereSparkSvg,
  renderAudioWaveform,
  renderExpressivePortrait,
  renderRegisterGauge,
  renderVnBackdropSvg,
  resolveBackdropKey
} from './kaiwaVisuals.js';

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

const RESP_REG_STYLE = {
  casual: { cls: 'badge-amber', label: 'Santai / Teman', border: 'var(--color-amber)' },
  teineigo: { cls: 'badge-info', label: 'Teineigo / Rekan', border: 'var(--color-info)' },
  keigo: { cls: 'badge-primary', label: 'Keigo / Atasan & Klien', border: 'var(--color-primary)' }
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
    uchiSotoLabel: 'Uchi (内 · Atasan Internal)',
    registerHint: 'Wajib gunakan Keigo/Kenjōgo yang rapi.',
    openingRuby: 'お疲れさま。<ruby>今週<rt>こんしゅう</rt></ruby>のプロジェクト<ruby>報告書<rt>ほうこくしょ</rt></ruby>の<ruby>進捗<rt>しんちょく</rt></ruby>はどうかな？',
    openingId: 'Terima kasih kerja kerasnya. Bagaimana progres laporan proyek minggu ini?',
    replyChips: [
      { label: 'Minta maaf & status', text: '申し訳ございません。現在確認中でして、15時までに提出いたします。' },
      { label: 'Lapor lancar', text: 'お疲れ様です。順調に進んでおります。本日中に共有いたします。' },
      { label: 'Minta konsultasi', text: 'お忙しいところ恐れ入ります。1点だけご相談よろしいでしょうか。' }
    ]
  },
  {
    id: 'client',
    label: 'Klien Eksternal (Sangat Formal)',
    npc: 'Yamamoto-sama (Klien)',
    uchiSotoLabel: 'Soto (外 · Klien Eksternal)',
    registerHint: 'Gunakan Sonkeigo & Kenjōgo bisnis B2B + aturan Uchi-Soto.',
    openingRuby: 'いつもお<ruby>世話<rt>せわ</rt></ruby>になっております。<ruby>明日<rt>あした</rt></ruby>14<ruby>時<rt>じ</rt></ruby>の<ruby>打<rt>う</rt></ruby>ち<ruby>合<rt>あ</rt></ruby>わせ、よろしくお<ruby>願<rt>ねが</rt></ruby>いいたします。',
    openingId: 'Terima kasih atas kerja samanya. Mohon kerja samanya untuk rapat besok pukul 14:00.',
    replyChips: [
      { label: 'Konfirmasi hadir', text: 'こちらこそいつもお世話になっております。明日14時、心よりお待ちしております。' },
      { label: 'Sebut atasan (Uchi-Soto)', text: '承知いたしました。担当の田中も同席いたしますので、よろしくお願いいたします。' },
      { label: 'Minta izin kirim materi', text: '恐れ入りますが、事前に資料をメールにてお送りしてもよろしいでしょうか。' }
    ]
  },
  {
    id: 'friend',
    label: 'Teman Kantor Sebaya (Kasual / Santai)',
    npc: 'Kenji (Teman Sebaya)',
    uchiSotoLabel: 'Uchi (内 · Teman Sebaya)',
    registerHint: 'Gunakan bahasa santai/kontraksi alami (〜てる, 〜じゃん, 〜ちゃう); jangan terlalu kaku!',
    openingRuby: 'おつかれ〜！<ruby>今日<rt>きょう</rt></ruby>めっちゃ<ruby>忙<rt>いそが</rt></ruby>しかったね。このあと<ruby>飯<rt>めし</rt></ruby><ruby>行<rt>い</rt></ruby>かない？',
    openingId: 'Capek ya hari ini sibuk banget! Habis ini mau makan bareng nggak?',
    replyChips: [
      { label: 'Antusias ikut', text: 'おつかれ！それな、めっちゃ疲れた〜。ラーメン行こうよ！' },
      { label: 'Tolak halus santai', text: 'ごめん、今日はちょっと予定入っちゃってて…また今度行こうね！' },
      { label: 'Tanya tempat', text: 'いいね！どこ行く？駅前の新しい店気になってるんだよね。' }
    ]
  }
];

function stripRubyTags(html) {
  return String(html || '')
    .replace(/<rt>.*?<\/rt>/gi, '')
    .replace(/<[^>]+>/g, '')
    .trim();
}

export default {
  id: 'kaiwa-dojo',
  title: 'Lab Percakapan',
  icon: 'messageCircle',

  async mount(container, appContext) {
    injectKaiwaFxStyles();
    const { store, dataLoader, shortcuts, navigate, routeParams = {} } = appContext;
    const [kaiwaManifest, spectrumList, bizScenarios, realJp] = await Promise.all([
      dataLoader.loadKaiwaManifest(),
      dataLoader.loadRegisterSpectrum(),
      dataLoader.loadBizScenarios(),
      dataLoader.loadRealJapanese()
    ]);

    const firstPackId = kaiwaManifest[0]?.id || 'pamit_salam';
    const initialPackItems = await dataLoader.loadKaiwaPack(firstPackId);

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
      uchi_soto:
        d.mode === 'register_spot'
          ? {
              zone: 'uchi',
              zone_label: 'Uchi (内 · Cek Relasi!)',
              hierarchy: 'up',
              you_label: 'Anda',
              them_label: 'Baca Konteks Situasi',
              tip_id: 'Perhatikan apakah lawan bicara adalah atasan/klien atau teman akrab sebelum memilih register!'
            }
          : {
              zone: 'uchi',
              zone_label: 'Uchi (内 · Teman Sebaya)',
              hierarchy: 'peer',
              you_label: 'Anda',
              them_label: 'Kenji (Teman Dekat)',
              tip_id: 'Teman akrab berada di lingkar Uchi setara: pakai bahasa santai/kontraksi alami, hindari Keigo yang kaku.'
            },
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

    const initialTab = routeParams.tab || (routeParams.scenarioId ? 'sim' : 'responses');
    const state = {
      tab: initialTab, // 'responses' | 'spectrum' | 'sim' | 'slang' | 'ai'
      search: routeParams.query || '',
      savedPhrasesOpen: Boolean(routeParams.openSavedPhrases),
      phraseQuizActive: false,
      phraseQueue: [],
      phraseIdx: 0,
      phraseFlipped: false,
      phraseRemembered: 0,
      phraseDone: false,

      // Tab 1: Cara Membalas (Lazy-Loaded Packs + Click-to-Inspect)
      activePackId: firstPackId, // packId or 'custom'
      packCache: { [firstPackId]: initialPackItems },
      packLoading: false,
      selectedRespId: null, // Click-to-inspect: null until user clicks!
      respMobileOpen: false,
      respRecallMode: false,
      respRevealed: new Set(),

      // Layer 2 & 3: Live Lookup (Tatoeba + On-Demand AI Generator)
      liveToolsOpen: false,
      liveToolMode: 'tatoeba', // 'tatoeba' | 'ai_gen'
      tatoebaQuery: '',
      tatoebaLoading: false,
      tatoebaResults: [],
      tatoebaError: '',
      aiGenPrompt: '',
      aiGenLoading: false,
      aiGenResult: null,
      aiGenError: '',

      // Tab 2: Spektrum 3-Level (Click-to-Inspect)
      spectrumCategory: 'ALL',
      selectedSpectrumId: null,
      spectrumMobileOpen: false,
      recallMode: false,
      revealedCells: new Set(),

      // Tab 3: Simulasi Acak (Multi-Turn)
      simFilter: routeParams.category ? 'business' : 'mixed',
      currentScenarioId: routeParams.scenarioId || (unifiedScenarios[0]?.id || null),
      simTurn: 1,
      selectedChoiceId: null,
      turn1ChoiceId: null,
      showTranslation: false,
      peekTranslation: false,
      blindRegister: true,
      mobileScenarioDrawerOpen: false,

      // Tab 4: Slang & Kontraksi (Click-to-Inspect)
      slangSub: 'slang', // 'slang' | 'contractions' | 'fillers'
      safetyFilter: 'ALL',
      selectedSlangKey: null,
      slangMobileOpen: false,

      // Tab 5: AI Roleplay
      aiPersonaId: AI_PERSONAS[0].id,
      aiMessages: [{ role: 'npc', name: AI_PERSONAS[0].npc, ruby: AI_PERSONAS[0].openingRuby, idText: AI_PERSONAS[0].openingId }],
      aiLoading: false,
      aiError: '',
      aiRomajiMode: true,
      aiInputDraft: '',
      aiDebriefOpen: false,

      // Visual-Novel Studio FX State
      speakingId: null,
      activeGaugeLevel: 'teineigo'
    };

    let speakingStopTimer = null;

    function playWithWaveform(speakKey, text) {
      if (!text) return;
      if (speakingStopTimer) {
        clearTimeout(speakingStopTimer);
        speakingStopTimer = null;
      }
      const startedAt = Date.now();
      state.speakingId = speakKey;
      render();
      const finishWave = () => {
        if (state.speakingId !== speakKey) return;
        const elapsed = Date.now() - startedAt;
        const minVisualMs = 950;
        if (elapsed < minVisualMs) {
          speakingStopTimer = setTimeout(() => {
            if (state.speakingId === speakKey) {
              state.speakingId = null;
              render();
            }
          }, minVisualMs - elapsed);
        } else {
          state.speakingId = null;
          render();
        }
      };
      speakJapanese(text, {
        onEnd: finishWave,
        onError: finishWave
      });
    }

    const totalPackCount = kaiwaManifest.reduce((acc, p) => acc + (Number(p.count) || 0), 0);

    async function selectKaiwaPack(packId) {
      state.activePackId = packId;
      state.selectedRespId = null;
      state.respMobileOpen = false;
      if (packId !== 'custom' && !state.packCache[packId]) {
        state.packLoading = true;
        render();
        state.packCache[packId] = await dataLoader.loadKaiwaPack(packId);
        state.packLoading = false;
      }
      render();
    }

    function getActivePackItems() {
      const base = state.activePackId === 'custom'
        ? (store.getState().customKaiwaCards || [])
        : (state.packCache[state.activePackId] || []);
      const q = state.search.trim().toLowerCase();
      if (!q) return base;
      return base.filter((item) => {
        const hay = [
          item.title_id,
          item.incoming_id,
          stripRubyTags(item.incoming_ruby),
          ...(item.responses || []).map((r) => `${r.intent_id} ${stripRubyTags(r.ruby)} ${r.note_id}`)
        ].join(' ').toLowerCase();
        return hay.includes(q);
      });
    }

    function classifySpectrumItem(item) {
      const t = (item.intent_id || '').toLowerCase();
      if (/maaf|tolak|menolak|salah|terlambat|tidak bisa|keberatan|batal/.test(t)) return 'apology';
      if (/rapat|kantor|lapor|konfirmasi|tunggu|cek|kirim|email|atasan|klien|izin|pulang|bantuan|tanya|mengerti|ok/.test(t)) return 'work';
      return 'daily';
    }

    function pickSceneForSpectrum(item) {
      const c = classifySpectrumItem(item);
      if (c === 'apology') return 'empati_sehat';
      if (c === 'work') return 'rapat_kantor';
      return 'salam_harian';
    }

    function getFilteredSpectrum() {
      const q = state.search.trim().toLowerCase();
      return spectrumList.filter((item) => {
        if (state.spectrumCategory !== 'ALL' && classifySpectrumItem(item) !== state.spectrumCategory) return false;
        if (!q) return true;
        return [item.intent_id, item.casual_ruby, item.teineigo_ruby, item.keigo_ruby].join(' ').toLowerCase().includes(q);
      });
    }

    function getFilteredScenarios() {
      if (state.simFilter === 'business') return unifiedScenarios.filter((s) => s.trackType === 'business');
      if (state.simFilter === 'casual') return unifiedScenarios.filter((s) => s.trackType === 'casual');
      return unifiedScenarios;
    }

    function getCurrentScenario() {
      const pool = getFilteredScenarios();
      return pool.find((s) => s.id === state.currentScenarioId) || pool[0] || null;
    }

    function getActiveTurnData(sc) {
      if (!sc) return null;
      if (state.simTurn === 2 && sc.follow_up) {
        return {
          turn: 2,
          totalTurns: 2,
          npc_line_ruby: sc.follow_up.npc_line_ruby,
          npc_line_id: sc.follow_up.npc_line_id,
          choices: sc.follow_up.choices || []
        };
      }
      return {
        turn: 1,
        totalTurns: sc.follow_up ? 2 : 1,
        npc_line_ruby: sc.npc_line_ruby,
        npc_line_id: sc.npc_line_id,
        choices: sc.choices || []
      };
    }

    function resetScenarioProgress() {
      state.simTurn = 1;
      state.selectedChoiceId = null;
      state.turn1ChoiceId = null;
      state.peekTranslation = false;
    }

    function pickRandomScenario() {
      const pool = getFilteredScenarios();
      if (!pool.length) return;
      const others = pool.length > 1 ? pool.filter((s) => s.id !== state.currentScenarioId) : pool;
      const next = others[Math.floor(Math.random() * others.length)];
      state.currentScenarioId = next.id;
      resetScenarioProgress();
      render();
    }

    function selectChoice(choiceId) {
      const sc = getCurrentScenario();
      const turnData = getActiveTurnData(sc);
      if (!sc || !turnData || state.selectedChoiceId !== null) return;
      const choice = turnData.choices.find((c) => c.id === choiceId);
      if (!choice) return;

      state.selectedChoiceId = choiceId;
      if (state.simTurn === 1) {
        state.turn1ChoiceId = choiceId;
        const isNew = store.markScenarioCompleted(sc.id);
        const xp = choice.politeness === 'optimal' ? (isNew ? 30 : 15) : 10;
        store.awardXp(xp, choice.politeness === 'optimal' ? 'Register Tepat!' : 'Latihan Percakapan');
        store.progressQuest('biz_scenario', 1);
      } else {
        const xp = choice.politeness === 'optimal' ? 25 : 10;
        store.awardXp(xp, choice.politeness === 'optimal' ? 'Multi-Turn Kaiwa Sempurna!' : 'Giliran 2 Selesai');
      }
      render();
    }

    ['1', '2', '3', '4'].forEach((num) => {
      shortcuts.on(num, () => {
        if (state.tab !== 'sim' || state.selectedChoiceId !== null) return false;
        const turnData = getActiveTurnData(getCurrentScenario());
        const ch = turnData?.choices?.[Number(num) - 1];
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

    // Layer 2: Live Tatoeba Example Lookup (0 KB repo size!)
    async function searchTatoeba(query) {
      const q = String(query || '').trim();
      if (!q || state.tatoebaLoading) return;
      state.tatoebaQuery = q;
      state.tatoebaLoading = true;
      state.tatoebaError = '';
      state.tatoebaResults = [];
      render();

      try {
        const url = `https://tatoeba.org/en/api_v0/search?from=jpn&to=eng&query=${encodeURIComponent(q)}&limit=8`;
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const rows = (data.results || []).slice(0, 8).map((r) => {
          const trans = (r.translations || []).flat().find((t) => t && t.text)?.text || '';
          return { id: r.id, jp: r.text || '', trans };
        });
        state.tatoebaResults = rows;
        if (!rows.length) state.tatoebaError = 'Tidak ditemukan contoh kalimat di Tatoeba untuk kata kunci tersebut.';
      } catch {
        state.tatoebaError = 'Tatoeba sedang tidak terjangkau (offline atau dibatasi CORS browser). Anda tetap bisa menggunakan 80+ Katalog Inti offline atau Generator AI.';
      } finally {
        state.tatoebaLoading = false;
        render();
      }
    }

    // Layer 3: On-Demand BYOK Gemini Call-and-Response Generator (0 KB repo size!)
    async function generateCustomKaiwa(situationPrompt) {
      const apiKey = (store.getState().preferences.geminiApiKey || '').trim();
      const q = String(situationPrompt || '').trim();
      if (!apiKey || !q || state.aiGenLoading) return;
      state.aiGenPrompt = q;
      state.aiGenLoading = true;
      state.aiGenError = '';
      state.aiGenResult = null;
      render();

      const prompt = `Pengguna belajar bahasa Jepang dan bertanya cara membalas / berbicara pada situasi berikut:
"${q}"
Buatkan 1 kartu Call-and-Response dalam Bahasa Indonesia & Jepang dengan tag <ruby>漢字<rt>かんじ</rt></ruby> yang rapi.
WAJIB balas JSON valid saja dengan format persis ini:
{"title_id":"...","scene":"meja_chat","incoming_ruby":"...","incoming_id":"...","responses":[{"intent_id":"...","register":"casual","ruby":"...","note_id":"..."},{"intent_id":"...","register":"teineigo","ruby":"...","note_id":"..."},{"intent_id":"...","register":"keigo","ruby":"...","note_id":"..."}]}`;

      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.6, responseMimeType: 'application/json' }
          })
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const raw = (data?.candidates?.[0]?.content?.parts?.[0]?.text || '').replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
        const parsed = JSON.parse(raw);
        if (!parsed.title_id || !Array.isArray(parsed.responses)) throw new Error('Format respons tidak sesuai.');
        state.aiGenResult = parsed;
      } catch (err) {
        state.aiGenError = `Gagal membuat kartu AI: ${err.message}`;
      } finally {
        state.aiGenLoading = false;
        render();
      }
    }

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

    function renderLiveToolsPanel() {
      if (!state.liveToolsOpen) return '';
      const apiKey = (store.getState().preferences.geminiApiKey || '').trim();
      const savedSet = new Set((store.getState().savedPhrases || []).map((p) => p.ruby));

      return `
        <section class="card card-compact mb-4" id="kaiwa-live-tools-panel" style="border-color: var(--color-primary-light);">
          <div class="flex items-center justify-between gap-2 mb-3 flex-wrap">
            <div class="flex items-center gap-2 flex-wrap">
              <strong style="font-size: 14px;">${icon('sparkles', 15)} Ekspansi Tanpa Batas (0 KB di Repo)</strong>
              <div class="tabs">
                <button class="tab-btn ${state.liveToolMode === 'tatoeba' ? 'active' : ''}" data-live-mode="tatoeba">Contoh Live Tatoeba (Gratis)</button>
                <button class="tab-btn ${state.liveToolMode === 'ai_gen' ? 'active' : ''}" data-live-mode="ai_gen">Generator Situasi AI (BYOK)</button>
              </div>
            </div>
            <button id="btn-live-tools-close" class="btn btn-sm btn-ghost">${icon('x', 14)} Tutup</button>
          </div>

          ${
            state.liveToolMode === 'tatoeba'
              ? `<div>
                   <p class="text-xs text-muted mb-2">Cari contoh kalimat nyata langsung dari korpus terbuka <strong>Tatoeba</strong> untuk kata/ungkapan apa saja (mis. <code>気をつけて</code>, <code>お疲れ様</code>, <code>お先に</code>).</p>
                   <form id="form-tatoeba" class="flex gap-2 mb-3">
                     <input id="inp-tatoeba" class="input jp" type="text" value="${escapeHtml(state.tatoebaQuery)}" placeholder="Ketik kata Jepang (mis. 気をつけて)..." />
                     <button type="submit" class="btn btn-primary btn-sm" ${state.tatoebaLoading ? 'disabled' : ''}>${state.tatoebaLoading ? 'Mencari...' : 'Cari Live'}</button>
                   </form>
                   ${state.tatoebaError ? `<div class="callout amber text-xs">${escapeHtml(state.tatoebaError)}</div>` : ''}
                   ${
                     state.tatoebaResults.length
                       ? `<div class="flex flex-col gap-2">
                            ${state.tatoebaResults
                              .map(
                                (r, i) => `
                                <div class="card-inset flex items-start justify-between gap-2" style="padding: 9px 11px;">
                                  <div>
                                    <div class="jp font-bold text-sm">${escapeHtml(r.jp)}</div>
                                    ${r.trans ? `<div class="text-xs text-muted mt-1">${escapeHtml(r.trans)}</div>` : ''}
                                  </div>
                                  <div class="flex items-center gap-1" style="flex-shrink: 0;">
                                    <button class="btn btn-ghost btn-sm" style="font-size: 10.5px; padding: 2px 7px; min-height: 26px;" data-save-tatoeba="${i}" ${savedSet.has(r.jp) ? 'disabled' : ''}>${savedSet.has(r.jp) ? '✓' : '+ Simpan'}</button>
                                    <button class="btn btn-ghost btn-icon" style="width: 26px; height: 26px;" data-speak-tatoeba="${i}" title="Ucapkan">${icon('volume', 13)}</button>
                                  </div>
                                </div>
                              `
                              )
                              .join('')}
                          </div>`
                       : ''
                   }
                 </div>`
              : `<div>
                   ${
                     !apiKey
                       ? `<p class="text-xs text-muted mb-2">Ketik situasi bebas dalam Bahasa Indonesia (mis. <em>"Bos bilang mau cuti 3 hari, balas apa?"</em>) untuk membuat kartu <strong>Cara Membalas 3-Register</strong> dan menyimpannya ke Katalog Pribadi. Membutuhkan Gemini API Key di Pengaturan.</p>
                          <button id="btn-kaiwa-settings" class="btn btn-primary btn-sm">Atur Gemini API Key →</button>`
                       : `<p class="text-xs text-muted mb-2">Tanyakan situasi apa saja di luar 80 katalog inti — AI akan membuatkan kartu 3-register lengkap dengan furigana yang bisa langsung Anda simpan ke <strong>Katalog Pribadi</strong>.</p>
                          <form id="form-ai-gen" class="flex gap-2 mb-3">
                            <input id="inp-ai-gen" class="input" type="text" value="${escapeHtml(state.aiGenPrompt)}" placeholder="Mis. Teman mau naik pesawat, balas apa ya? / Bos mau cuti..." />
                            <button type="submit" class="btn btn-primary btn-sm" ${state.aiGenLoading ? 'disabled' : ''}>${state.aiGenLoading ? 'Membuat...' : 'Buat Kartu'}</button>
                          </form>
                          ${state.aiGenError ? `<div class="callout danger text-xs mb-2">${escapeHtml(state.aiGenError)}</div>` : ''}
                          ${
                            state.aiGenResult
                              ? `<div class="card-inset" style="padding: 12px; background: var(--color-surface);">
                                   <div class="flex items-center justify-between gap-2 mb-2 flex-wrap">
                                     <strong class="text-sm">${escapeHtml(state.aiGenResult.title_id)}</strong>
                                     <button id="btn-save-custom-card" class="btn btn-primary btn-sm">+ Simpan ke Katalog Pribadi</button>
                                   </div>
                                   <div class="dialogue-bubble npc mb-2">
                                     <div class="jp text-sm font-bold">${renderSafeRuby(state.aiGenResult.incoming_ruby)}</div>
                                     <div class="text-xs text-muted">"${escapeHtml(state.aiGenResult.incoming_id)}"</div>
                                   </div>
                                   <div class="flex flex-col gap-2">
                                     ${(state.aiGenResult.responses || [])
                                       .map((r) => {
                                         const st = RESP_REG_STYLE[r.register] || RESP_REG_STYLE.teineigo;
                                         return `<div class="card-inset" style="padding: 8px 10px; border-left: 3px solid ${st.border};">
                                                   <span class="badge ${st.cls}" style="font-size: 10px;">${st.label}</span>
                                                   <span class="text-xs font-bold ml-1">${escapeHtml(r.intent_id)}</span>
                                                   <div class="jp font-bold text-sm mt-1">${renderSafeRuby(r.ruby)}</div>
                                                   <div class="text-xs text-muted mt-1">${escapeHtml(r.note_id)}</div>
                                                 </div>`;
                                       })
                                       .join('')}
                                   </div>
                                 </div>`
                              : ''
                          }`
                   }
                 </div>`
          }
        </section>
      `;
    }

    // TAB 1: CARA MEMBALAS (80+ Lazy-Loaded Situations — Click-to-Inspect Master-Detail)
    function renderResponsesTab() {
      const items = getActivePackItems();
      const customCount = (store.getState().customKaiwaCards || []).length;
      const savedSet = new Set((store.getState().savedPhrases || []).map((p) => p.ruby));
      const selected = items.find((x) => x.id === state.selectedRespId) || null;
      const activePackMeta = kaiwaManifest.find((m) => m.id === state.activePackId);

      const selectedBackdrop = selected
        ? resolveBackdropKey(selected.scene || activePackMeta?.scene || state.activePackId)
        : resolveBackdropKey(activePackMeta?.scene || state.activePackId);
      const selectedRole =
        state.activePackId === 'kantor_horenso'
          ? 'Tanaka-buchō (Atasan)'
          : state.activePackId === 'makan_nongkrong'
          ? 'Kenji (Teman Akrab)'
          : state.activePackId === 'chat_email'
          ? 'Sato-san (Rekan / Klien)'
          : 'Rekan Jepang';
      const isIncSpeaking = state.speakingId === `resp:inc:${selected?.id}`;

      const detailHtml = selected
        ? `
          <div class="kanji-mobile-sheet-bar">
            <strong style="font-size: 13.5px;">Detail Cara Membalas</strong>
            <button id="btn-resp-sheet-close" class="btn btn-sm btn-ghost">${icon('x', 16)} Tutup</button>
          </div>

          <div class="kd-vn-stage">
            <div class="kd-vn-backdrop">${renderVnBackdropSvg(selectedBackdrop, `resp-${selected.id}`)}</div>
            <div class="kd-vn-scrim"></div>
            <div class="kd-vn-stage-inner">
              <div class="kd-vn-topbar">
                <span class="kd-vn-scene-pill"><span class="kd-vn-scene-dot"></span>${escapeHtml(getBackdropLabel(selectedBackdrop))}</span>
                ${
                  state.activePackId === 'custom'
                    ? `<button id="btn-del-custom-card" class="btn btn-ghost btn-sm" style="color: var(--color-danger); background: var(--color-surface-solid);">Hapus</button>`
                    : `<span class="badge badge-primary" style="font-size: 10px; background: var(--color-surface-solid);">${escapeHtml((CATEGORY_VISUAL_META[state.activePackId] || CATEGORY_VISUAL_META.custom).formality)}</span>`
                }
              </div>

              <div class="kd-vn-cast-row">
                ${renderExpressivePortrait(selectedRole, isIncSpeaking ? 'polite_bow' : 'neutral', { compact: true, talking: isIncSpeaking })}
                <div class="kd-vn-dialogue-box">
                  <div class="kd-vn-nameplate">
                    <span class="kd-vn-speaker-name">${escapeHtml(selected.title_id)}</span>
                    <div class="kd-audio-ctrl">
                      ${renderAudioWaveform(isIncSpeaking)}
                      <button id="btn-resp-speak-inc" class="btn btn-ghost btn-icon kd-speak-btn ${isIncSpeaking ? 'is-speaking' : ''}" style="width: 28px; height: 28px; flex-shrink: 0;" title="Ucapkan">${icon('volume', 14)}</button>
                    </div>
                  </div>
                  <div class="jp font-bold" style="font-size: 16px;">${renderSafeRuby(selected.incoming_ruby)}</div>
                  <div class="text-xs text-muted mt-2" style="border-top: 1px dashed var(--color-border-strong); padding-top: 6px;">"${escapeHtml(selected.incoming_id)}"</div>
                </div>
              </div>
            </div>
          </div>

          <div class="flex items-center justify-between gap-2 mb-2">
            <strong style="font-size: 13px;">Pilihan Cara Membalas (${(selected.responses || []).length} variasi)</strong>
            <button id="btn-resp-recall" class="btn btn-ghost btn-sm" style="font-size: 11px; padding: 2px 8px; min-height: 26px;">
              ${icon('eye', 12)} ${state.respRecallMode ? 'Mode Blur: ON' : 'Uji Ingatan'}
            </button>
          </div>

          <div class="flex flex-col gap-2">
            ${(selected.responses || [])
              .map((r, rIdx) => {
                const st = RESP_REG_STYLE[r.register] || RESP_REG_STYLE.teineigo;
                const cellKey = `${selected.id}:${rIdx}`;
                const hidden = state.respRecallMode && !state.respRevealed.has(cellKey);
                const isSaved = savedSet.has(r.ruby);
                const isRespSpeaking = state.speakingId === `resp:item:${selected.id}:${rIdx}`;
                return `
                  <div class="card-inset kd-spectrum-card kd-bubble-animate ${hidden ? 'kaiwa-recall-hidden' : ''}" ${hidden ? `data-resp-reveal="${cellKey}"` : ''} style="border-left: 3px solid ${st.border}; padding: 11px 13px; animation-delay: ${rIdx * 55}ms;">
                    <div class="kaiwa-recall-content">
                      <div class="flex items-center justify-between gap-2 mb-1 flex-wrap">
                        <div class="flex items-center gap-2 flex-wrap">
                          <span class="badge ${st.cls}" style="font-size: 10px;">${st.label}</span>
                          <strong style="font-size: 12.5px;">${escapeHtml(r.intent_id)}</strong>
                        </div>
                        <div class="kd-audio-ctrl">
                          ${renderAudioWaveform(isRespSpeaking)}
                          <button class="btn btn-ghost btn-sm" style="font-size: 10.5px; padding: 1px 7px; min-height: 24px;" data-save-resp="${rIdx}" ${isSaved ? 'disabled' : ''}>
                            ${isSaved ? '✓' : '+ Simpan'}
                          </button>
                          <button class="btn btn-ghost btn-icon kd-speak-btn ${isRespSpeaking ? 'is-speaking' : ''}" style="width: 26px; height: 26px;" data-speak-resp="${rIdx}" title="Ucapkan">${icon('volume', 13)}</button>
                        </div>
                      </div>
                      <div class="jp font-bold mt-1" style="font-size: 15px;">${renderSafeRuby(r.ruby)}</div>
                      <div class="text-xs text-muted mt-1">${escapeHtml(r.note_id)}</div>
                    </div>
                    ${hidden ? `<div class="kaiwa-recall-overlay"><span class="kaiwa-recall-pill">Tap buka balasan ${st.label}</span></div>` : ''}
                  </div>
                `;
              })
              .join('')}
          </div>
        `
        : `
          <div class="empty-state" style="padding: 28px 18px; text-align: center;">
            ${renderKaiwaScene(activePackMeta?.scene || 'pulang_senja')}
            <strong style="font-size: 15px; display: block; margin-bottom: 6px;">Klik salah satu situasi di daftar</strong>
            <p class="text-xs text-muted">Panggung Visual Novel, ekspresi karakter, dan 3 variasi balasan (Santai / Rekan / Atasan) akan muncul di sini setelah Anda memilih salah satu baris.</p>
          </div>
        `;

      return `
        <div class="filter-toolbar">
          <div style="flex: 1; min-width: 200px;">
            <input id="kd-kw-search" class="input" type="text" placeholder="Cari situasi (mis. hari Senin, otsukaresama, hati-hati, kutunggu balasanmu, telat)..." value="${escapeHtml(state.search)}" />
          </div>
          <button id="btn-live-tools-toggle" class="btn btn-sm ${state.liveToolsOpen ? 'btn-primary' : 'btn-soft'}">
            ${icon('sparkles', 14)} Cari Live (Tatoeba / AI)
          </button>
        </div>

        ${renderLiveToolsPanel()}

        <!-- Rich Visual Category Cards with Bespoke SVG Thumbnails, Difficulty & Formality Tags -->
        <div class="kd-cat-grid" role="tablist" aria-label="Kategori Percakapan">
          ${kaiwaManifest
            .map((pack) => {
              const meta = CATEGORY_VISUAL_META[pack.id] || CATEGORY_VISUAL_META.pamit_salam;
              return `
              <button type="button" class="kd-cat-card ${state.activePackId === pack.id ? 'active' : ''}" data-kaiwa-pack="${pack.id}">
                <div class="kd-cat-thumb">
                  ${renderVnBackdropSvg(meta.scene, `cat-${pack.id}`)}
                  <span class="kd-cat-count">${pack.count}</span>
                </div>
                <div class="kd-cat-body">
                  <div class="kd-cat-title">${escapeHtml(pack.title)}</div>
                  <div class="kd-cat-tags">
                    <span class="kd-tag">${escapeHtml(meta.difficulty)}</span>
                    <span class="kd-tag ${meta.formalityTone}">${escapeHtml(meta.formality)}</span>
                  </div>
                </div>
              </button>
            `;
            })
            .join('')}
          <button type="button" class="kd-cat-card ${state.activePackId === 'custom' ? 'active' : ''}" data-kaiwa-pack="custom">
            <div class="kd-cat-thumb">
              ${renderVnBackdropSvg('phone_chat', 'cat-custom')}
              <span class="kd-cat-count">${customCount}</span>
            </div>
            <div class="kd-cat-body">
              <div class="kd-cat-title">${icon('sparkles', 12)} Katalog Pribadi</div>
              <div class="kd-cat-tags">
                <span class="kd-tag">BYOK</span>
                <span class="kd-tag info">3-Register</span>
              </div>
            </div>
          </button>
        </div>

        <div class="kaiwa-master-detail">
          <!-- Compact Scannable List (Click-to-Inspect!) -->
          <div class="kaiwa-list-wrap">
            ${
              state.packLoading
                ? `<div class="card card-compact text-sm text-muted">Memuat paket kategori...</div>`
                : items.length === 0
                ? `<div class="card card-compact text-sm text-muted">Tidak ada situasi yang cocok. Coba kata kunci lain atau klik <strong>Cari Live (Tatoeba / AI)</strong> di atas!</div>`
                : items
                    .map(
                      (item, idx) => `
                      <button class="kaiwa-list-row ${selected?.id === item.id ? 'active' : ''}" data-pick-resp="${escapeHtml(item.id)}">
                        <div style="min-width: 0; flex: 1;">
                          <div class="font-bold text-sm" style="color: var(--color-text);">${idx + 1}. ${escapeHtml(item.title_id)}</div>
                          <div class="text-xs text-muted jp mt-1" style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                            ${escapeHtml(stripRubyTags(item.incoming_ruby))}
                          </div>
                        </div>
                        <span class="badge badge-primary" style="font-size: 10.5px; flex-shrink: 0;">${(item.responses || []).length} balas →</span>
                      </button>
                    `
                    )
                    .join('')
            }
          </div>

          <!-- Desktop Sticky Detail Inspector / Mobile Slide-Up Bottom-Sheet -->
          <div id="kaiwa-resp-detail-host" class="kaiwa-detail-host ${state.respMobileOpen ? 'mobile-open' : ''}">
            <section class="card card-compact kaiwa-detail-panel">
              ${detailHtml}
            </section>
          </div>
        </div>
      `;
    }

    // TAB 2: SPEKTRUM 3-LEVEL (Click-to-Inspect Master-Detail)
    function renderSpectrumTab() {
      const list = getFilteredSpectrum();
      const savedSet = new Set((store.getState().savedPhrases || []).map((p) => p.ruby));
      const selected = list.find((item, idx) => (item.id || `sp-${idx}`) === state.selectedSpectrumId) || null;
      const selIdx = selected ? list.indexOf(selected) : -1;
      const selKey = selected ? (selected.id || `sp-${selIdx}`) : null;

      const detailHtml = selected
        ? (() => {
            const teineiHidden = state.recallMode && !state.revealedCells.has(`${selKey}:teineigo`);
            const keigoHidden = state.recallMode && !state.revealedCells.has(`${selKey}:keigo`);
            const gLevel = state.activeGaugeLevel || 'teineigo';
            const spSpeakCas = state.speakingId === `sp:${selKey}:casual`;
            const spSpeakTei = state.speakingId === `sp:${selKey}:teineigo`;
            const spSpeakKei = state.speakingId === `sp:${selKey}:keigo`;

            return `
              <div class="kanji-mobile-sheet-bar">
                <strong style="font-size: 13.5px;">Detail Spektrum 3-Level</strong>
                <button id="btn-sp-sheet-close" class="btn btn-sm btn-ghost">${icon('x', 16)} Tutup</button>
              </div>
              <div class="flex items-center justify-between gap-2 mb-3 flex-wrap">
                <h2 class="card-title" style="font-size: 16px;">${escapeHtml(selected.intent_id)}</h2>
                <button id="btn-sp-recall" class="btn btn-sm ${state.recallMode ? 'btn-primary' : 'btn-soft'}">
                  ${icon('eye', 13)} ${state.recallMode ? 'Uji Ingatan: ON' : 'Uji Ingatan'}
                </button>
              </div>

              ${renderRegisterGauge(gLevel, { interactive: true })}

              <div class="flex flex-col gap-3">
                <div class="card-inset kd-spectrum-card ${gLevel === 'casual' ? 'is-focused' : 'is-dimmed'}" data-gauge-focus="casual" style="border-left: 3px solid var(--color-amber); padding: 11px 13px; cursor: pointer;">
                  <div class="flex items-center justify-between gap-1 mb-1">
                    <span class="badge badge-amber" style="font-size: 10px;">Tameguchi · Santai / Teman</span>
                    <div class="kd-audio-ctrl">
                      ${renderAudioWaveform(spSpeakCas)}
                      <button class="btn btn-ghost btn-sm" style="font-size: 10.5px; padding: 1px 7px; min-height: 24px;" data-save-sp="casual" ${savedSet.has(selected.casual_ruby) ? 'disabled' : ''}>${savedSet.has(selected.casual_ruby) ? '✓' : '+ Simpan'}</button>
                      <button class="btn btn-ghost btn-icon kd-speak-btn ${spSpeakCas ? 'is-speaking' : ''}" style="width: 26px; height: 26px;" data-speak-sp="casual" title="Ucapkan">${icon('volume', 13)}</button>
                    </div>
                  </div>
                  <div class="jp font-bold" style="font-size: 15.5px;">${renderSafeRuby(selected.casual_ruby)}</div>
                  <div class="text-xs mt-1" style="color: var(--color-hanko-text); font-weight: 600;">${escapeHtml(selected.casual_warn)}</div>
                </div>

                <div class="card-inset kd-spectrum-card ${gLevel === 'teineigo' ? 'is-focused' : 'is-dimmed'} ${teineiHidden ? 'kaiwa-recall-hidden' : ''}" ${teineiHidden ? `data-reveal-cell="${selKey}:teineigo"` : 'data-gauge-focus="teineigo"'} style="border-left: 3px solid var(--color-info); padding: 11px 13px; cursor: pointer;">
                  <div class="kaiwa-recall-content">
                    <div class="flex items-center justify-between gap-1 mb-1">
                      <span class="badge badge-info" style="font-size: 10px;">Teineigo · Sopan / Rekan</span>
                      <div class="kd-audio-ctrl">
                        ${renderAudioWaveform(spSpeakTei)}
                        <button class="btn btn-ghost btn-sm" style="font-size: 10.5px; padding: 1px 7px; min-height: 24px;" data-save-sp="teineigo" ${savedSet.has(selected.teineigo_ruby) ? 'disabled' : ''}>${savedSet.has(selected.teineigo_ruby) ? '✓' : '+ Simpan'}</button>
                        <button class="btn btn-ghost btn-icon kd-speak-btn ${spSpeakTei ? 'is-speaking' : ''}" style="width: 26px; height: 26px;" data-speak-sp="teineigo" title="Ucapkan">${icon('volume', 13)}</button>
                      </div>
                    </div>
                    <div class="jp font-bold" style="font-size: 15.5px;">${renderSafeRuby(selected.teineigo_ruby)}</div>
                    <div class="text-xs text-muted mt-1">${escapeHtml(selected.teineigo_note)}</div>
                  </div>
                  ${teineiHidden ? `<div class="kaiwa-recall-overlay"><span class="kaiwa-recall-pill">Tap buka Teineigo</span></div>` : ''}
                </div>

                <div class="card-inset kd-spectrum-card ${gLevel === 'keigo' ? 'is-focused' : 'is-dimmed'} ${keigoHidden ? 'kaiwa-recall-hidden' : ''}" ${keigoHidden ? `data-reveal-cell="${selKey}:keigo"` : 'data-gauge-focus="keigo"'} style="border-left: 3px solid var(--color-primary); background: var(--color-primary-tint); padding: 11px 13px; cursor: pointer;">
                  <div class="kaiwa-recall-content">
                    <div class="flex items-center justify-between gap-1 mb-1">
                      <span class="badge badge-primary" style="font-size: 10px;">Keigo · Atasan & Klien</span>
                      <div class="kd-audio-ctrl">
                        ${renderAudioWaveform(spSpeakKei)}
                        <button class="btn btn-ghost btn-sm" style="font-size: 10.5px; padding: 1px 7px; min-height: 24px;" data-save-sp="keigo" ${savedSet.has(selected.keigo_ruby) ? 'disabled' : ''}>${savedSet.has(selected.keigo_ruby) ? '✓' : '+ Simpan'}</button>
                        <button class="btn btn-ghost btn-icon kd-speak-btn ${spSpeakKei ? 'is-speaking' : ''}" style="width: 26px; height: 26px;" data-speak-sp="keigo" title="Ucapkan">${icon('volume', 13)}</button>
                      </div>
                    </div>
                    <div class="jp font-bold" style="font-size: 15.5px;">${renderSafeRuby(selected.keigo_ruby)}</div>
                    <div class="text-xs text-muted mt-1">${escapeHtml(selected.keigo_warn)}</div>
                  </div>
                  ${keigoHidden ? `<div class="kaiwa-recall-overlay"><span class="kaiwa-recall-pill">Tap buka Keigo</span></div>` : ''}
                </div>
              </div>
            `;
          })()
        : `
          <div class="empty-state" style="padding: 24px 18px; text-align: center;">
            ${renderRegisterGauge(state.activeGaugeLevel || 'teineigo', { interactive: true })}
            <strong style="font-size: 15px; display: block; margin-bottom: 6px;">Pilih maksud kalimat dari daftar</strong>
            <p class="text-xs text-muted">Klik salah satu baris untuk melihat jarum spektrum <strong>Tameguchi ↔ Teineigo ↔ Keigo</strong>, jarak sosial, dan audio pelafalannya.</p>
          </div>
        `;

      return `
        <div class="filter-toolbar">
          <div style="flex: 1; min-width: 200px;">
            <input id="kd-kw-search" class="input" type="text" placeholder="Cari maksud kalimat (mis. minta maaf, mengerti, menolak, pulang)..." value="${escapeHtml(state.search)}" />
          </div>
          <div class="flex items-center gap-2 flex-wrap">
            <button class="btn btn-sm ${state.spectrumCategory === 'ALL' ? 'btn-primary' : ''}" data-sp-cat="ALL">Semua (${spectrumList.length})</button>
            <button class="btn btn-sm ${state.spectrumCategory === 'work' ? 'btn-primary' : ''}" data-sp-cat="work">Kantor</button>
            <button class="btn btn-sm ${state.spectrumCategory === 'apology' ? 'btn-primary' : ''}" data-sp-cat="apology">Maaf/Tolak</button>
            <button class="btn btn-sm ${state.spectrumCategory === 'daily' ? 'btn-primary' : ''}" data-sp-cat="daily">Harian</button>
          </div>
        </div>

        <div class="kaiwa-master-detail">
          <div class="kaiwa-list-wrap">
            ${list
              .map((item, idx) => {
                const key = item.id || `sp-${idx}`;
                return `
                  <button class="kaiwa-list-row ${selKey === key ? 'active' : ''}" data-pick-sp="${escapeHtml(key)}">
                    <div style="min-width: 0; flex: 1;">
                      <div class="font-bold text-sm" style="color: var(--color-text);">${idx + 1}. ${escapeHtml(item.intent_id)}</div>
                      <div class="text-xs text-muted jp mt-1" style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                        ${escapeHtml(stripRubyTags(item.casual_ruby))} · ${escapeHtml(stripRubyTags(item.keigo_ruby))}
                      </div>
                    </div>
                    <span class="badge" style="font-size: 10.5px; flex-shrink: 0;">3 level →</span>
                  </button>
                `;
              })
              .join('')}
          </div>

          <div id="kaiwa-sp-detail-host" class="kaiwa-detail-host ${state.spectrumMobileOpen ? 'mobile-open' : ''}">
            <section class="card card-compact kaiwa-detail-panel">
              ${detailHtml}
            </section>
          </div>
        </div>
      `;
    }

    function renderUchiSotoCard(us, showTip) {
      if (!us) return '';
      const isSoto = us.zone === 'soto';
      const arrow = us.hierarchy === 'up' ? '↑ Hormati' : '↔ Setara';
      return `
        <div class="card-inset mt-3" style="padding: 10px 12px; border-left: 3px solid ${isSoto ? 'var(--color-hanko)' : 'var(--color-primary)'};">
          <div class="flex items-center justify-between gap-2 mb-2 flex-wrap">
            <span class="text-xs font-bold" style="color: var(--color-text);">Peta Relasi Uchi–Soto</span>
            <span class="badge ${isSoto ? 'badge-hanko' : 'badge-primary'}" style="font-size: 10px;">${escapeHtml(us.zone_label)}</span>
          </div>
          <div class="flex items-center justify-between gap-2 text-xs" style="background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 8px; padding: 7px 9px;">
            <div style="min-width: 0;">
              <div style="font-size: 10px; color: var(--color-text-muted);">Pembicara</div>
              <div class="font-bold">${escapeHtml(us.you_label || 'Anda (Uchi 内)')}</div>
            </div>
            <span class="badge ${us.hierarchy === 'up' ? 'badge-info' : 'badge-amber'}" style="font-size: 10px; white-space: nowrap;">${arrow}</span>
            <div style="text-align: right; min-width: 0;">
              <div style="font-size: 10px; color: var(--color-text-muted);">Lawan Bicara</div>
              <div class="font-bold">${escapeHtml(us.them_label || 'Lawan Bicara')}</div>
            </div>
          </div>
          ${showTip && us.tip_id ? `<div class="text-xs text-muted mt-2">${escapeHtml(us.tip_id)}</div>` : ''}
        </div>
      `;
    }

    // TAB 3: SIMULASI ACAK (Multi-Turn + Uchi-Soto + Scene Illustration)
    function renderSimTab() {
      const pool = getFilteredScenarios();
      const sc = getCurrentScenario();
      const completedSet = new Set(store.getState().completedScenarios || []);
      const savedSet = new Set((store.getState().savedPhrases || []).map((p) => p.ruby));
      if (!sc) return `<div class="card empty-state">Belum ada skenario.</div>`;

      const turnData = getActiveTurnData(sc);
      const reg = REGISTER_INFO[sc.register_target] || REGISTER_INFO.teineigo;
      const chosen = turnData.choices.find((c) => c.id === state.selectedChoiceId) || null;
      const optimal = turnData.choices.find((c) => c.politeness === 'optimal') || turnData.choices[0];
      const pBadge = chosen ? (POLITENESS_BADGES[chosen.politeness] || POLITENESS_BADGES.acceptable) : null;
      const showTransNow = state.showTranslation || state.peekTranslation || chosen !== null;
      const showRegisterSpoiler = !state.blindRegister || chosen !== null || state.simTurn === 2;
      const hasFollowUp = Boolean(sc.follow_up) && state.simTurn === 1;
      const turn1Choice = state.simTurn === 2 ? sc.choices.find((c) => c.id === state.turn1ChoiceId) : null;

      const scenarioListItemsHtml = pool
        .map(
          (item) => `
          <button class="nav-item ${item.id === sc.id ? 'active' : ''}" data-pick-sc="${item.id}" style="padding: 8px 10px;">
            <span style="color: ${completedSet.has(item.id) ? 'var(--color-success)' : 'var(--color-text-muted)'}; display: flex;">
              ${completedSet.has(item.id) ? icon('check', 14) : icon('messageCircle', 14)}
            </span>
            <span class="nav-item-text">
              <span class="nav-item-title" style="font-size: 12.5px;">${escapeHtml(item.title_id)} ${item.follow_up ? '<span class="badge badge-info" style="font-size: 9px; padding: 1px 5px; margin-left: 4px;">2 Giliran</span>' : ''}</span>
              <span class="nav-item-sub">${escapeHtml(item.npc_role)}${!state.blindRegister || completedSet.has(item.id) ? ` · ${escapeHtml((REGISTER_INFO[item.register_target] || REGISTER_INFO.teineigo).short)}` : ''}</span>
            </span>
          </button>
        `
        )
        .join('');

      const simBackdrop = resolveBackdropKey(pickSceneForScenario(sc));
      const outcomeVis = chosen ? getOutcomeVisuals(chosen.politeness, chosen.score) : null;
      const npcMood = chosen ? outcomeVis.mood : state.simTurn === 2 ? 'polite_bow' : 'neutral';
      const isSimNpcSpeaking = state.speakingId === `sim:npc:${sc.id}:${turnData.turn}`;
      const isSimOptSpeaking = state.speakingId === `sim:opt:${sc.id}:${turnData.turn}`;
      const isSimRecSpeaking = state.speakingId === `sim:rec:${sc.id}:${turnData.turn}`;
      const recoveryTip = chosen && chosen.politeness !== 'optimal' ? getRecoveryTip(chosen.politeness, sc.trackType) : null;
      const meterLabel =
        sc.trackType === 'casual'
          ? 'Vibe & Keakraban Teman'
          : (sc.npc_role || '').toLowerCase().includes('klien')
          ? 'Kepercayaan Klien (Soto 外)'
          : 'Persetujuan Atasan (Boss Meter)';

      const simModeCards = [
        { id: 'mixed', title: 'Campuran Acak', count: unifiedScenarios.length, meta: CATEGORY_VISUAL_META.mixed_sim },
        { id: 'business', title: 'Bisnis / Keigo', count: bizScenarios.length, meta: CATEGORY_VISUAL_META.business_sim },
        { id: 'casual', title: 'Obrolan Santai', count: casualScenarios.length, meta: CATEGORY_VISUAL_META.casual_sim }
      ];

      return `
        <div class="kd-sim-mode-grid">
          ${simModeCards
            .map(
              (m) => `
              <button type="button" class="kd-cat-card ${state.simFilter === m.id ? 'active' : ''}" data-sim-filter="${m.id}">
                <div class="kd-cat-thumb" style="height: 52px;">
                  ${renderVnBackdropSvg(m.meta.scene, `sim-mode-${m.id}`)}
                  <span class="kd-cat-count">${m.count}</span>
                </div>
                <div class="kd-cat-body" style="padding: 8px 10px;">
                  <div class="kd-cat-title">${escapeHtml(m.title)}</div>
                  <div class="kd-cat-tags">
                    <span class="kd-tag">${escapeHtml(m.meta.difficulty)}</span>
                    <span class="kd-tag ${m.meta.formalityTone}">${escapeHtml(m.meta.formality)}</span>
                  </div>
                </div>
              </button>
            `
            )
            .join('')}
        </div>

        <div class="filter-toolbar">
          <div class="flex items-center gap-2 flex-wrap">
            <button id="btn-sim-blind" class="btn btn-sm ${state.blindRegister ? 'btn-primary' : ''}">${state.blindRegister ? 'Tanpa Spoiler: ON' : 'Spoiler Register: OFF'}</button>
            <button id="btn-sim-trans" class="btn btn-sm ${state.showTranslation ? 'btn-soft' : ''}">${state.showTranslation ? 'Terjemahan: Tampil' : 'Terjemahan: Sembunyi'}</button>
          </div>
          <div class="flex items-center gap-2 flex-wrap">
            <button id="btn-sim-drawer-open" class="btn btn-soft btn-sm kaiwa-mobile-scenario-trigger">${icon('menu', 14)} Daftar (${pool.length})</button>
            <button id="btn-sim-random" class="btn btn-soft btn-sm">${icon('shuffle', 14)} Acak <kbd class="kbd" style="margin-left: 4px;">R</kbd></button>
          </div>
        </div>

        <div class="split-pane-balanced kaiwa-sim-layout">
          <div class="flex flex-col gap-4 kaiwa-sim-sidebar">
            <section class="card card-compact">
              ${renderKaiwaScene(pickSceneForScenario(sc), true)}
              <div class="flex items-center justify-between gap-2 mb-2">
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="badge ${sc.trackType === 'casual' ? 'badge-amber' : 'badge-primary'}">${sc.trackType === 'casual' ? 'Santai / Campuran' : 'Bisnis Keigo'}</span>
                  <span class="badge">${escapeHtml(sc.difficulty)}</span>
                  ${sc.follow_up ? `<span class="badge badge-info">Multi-Turn 2 Giliran</span>` : ''}
                </div>
                ${completedSet.has(sc.id) ? hankoSeal('済', 'sm', 'circle') : ''}
              </div>
              <h2 class="card-title" style="font-size: 16px;">${escapeHtml(sc.title_id)}</h2>
              <p class="text-sm text-muted mt-2 mb-3">${escapeHtml(sc.context_id)}</p>
              <div class="card-inset">
                <div class="text-xs font-bold" style="color: var(--color-primary);">Lawan Bicara: ${escapeHtml(sc.npc_role)}</div>
                <div class="text-xs text-muted mt-1">
                  Target Register:
                  ${
                    showRegisterSpoiler
                      ? `<strong>${escapeHtml(reg.label)}</strong>`
                      : `<span class="badge" style="font-size: 10.5px;">Tersembunyi — nilai sendiri dari lawan bicara!</span>`
                  }
                </div>
              </div>
              ${renderUchiSotoCard(sc.uchi_soto, showRegisterSpoiler)}
            </section>

            <div id="kaiwa-scenario-drawer-host" class="kaiwa-scenario-drawer-host ${state.mobileScenarioDrawerOpen ? 'mobile-open' : ''}">
              <section class="card card-compact kaiwa-scenario-drawer-panel">
                <div class="kanji-mobile-sheet-bar">
                  <strong style="font-size: 14px;">Pilih Skenario (${pool.length})</strong>
                  <button id="btn-sim-drawer-close" class="btn btn-sm btn-ghost">${icon('x', 16)} Tutup</button>
                </div>
                <div class="flex items-center justify-between mb-2">
                  <strong style="font-size: 13px;">Daftar Skenario (${pool.length})</strong>
                  <span class="text-xs text-muted">${completedSet.size}/${unifiedScenarios.length} selesai</span>
                </div>
                <div style="max-height: 290px; overflow-y: auto; display: flex; flex-direction: column; gap: 3px;">
                  ${scenarioListItemsHtml}
                </div>
              </section>
            </div>
          </div>

          <section class="card kaiwa-sim-stage">
            <div class="kd-vn-stage">
              <div class="kd-vn-backdrop">${renderVnBackdropSvg(simBackdrop, `sim-${sc.id}`)}</div>
              <div class="kd-vn-scrim"></div>
              <div class="kd-vn-stage-inner">
                <div class="kd-vn-topbar">
                  <span class="kd-vn-scene-pill"><span class="kd-vn-scene-dot"></span>${escapeHtml(getBackdropLabel(simBackdrop))}</span>
                  <div class="flex items-center gap-2 flex-wrap">
                    ${sc.uchi_soto ? `<span class="badge ${sc.uchi_soto.zone === 'soto' ? 'badge-hanko' : 'badge-primary'}" style="font-size: 10px; background: var(--color-surface-solid);">${sc.uchi_soto.zone === 'soto' ? 'Soto 外' : 'Uchi 内'}</span>` : ''}
                    ${turnData.totalTurns > 1 ? `<span class="badge badge-info" id="sim-turn-badge" style="background: var(--color-surface-solid);">Giliran ${turnData.turn}/${turnData.totalTurns}</span>` : ''}
                  </div>
                </div>

                ${
                  turn1Choice
                    ? `<div class="card-inset" style="padding: 8px 11px; background: var(--color-surface-solid); opacity: 0.9;">
                         <div class="text-xs text-muted mb-1">Giliran 1 (Anda menjawab):</div>
                         <div class="jp text-sm">${renderSafeRuby(turn1Choice.text_ruby)}</div>
                       </div>`
                    : ''
                }

                <div class="kd-vn-cast-row">
                  ${renderExpressivePortrait(sc.npc_role, npcMood, { talking: isSimNpcSpeaking })}
                  <div class="kd-vn-dialogue-box">
                    <div class="kd-vn-nameplate">
                      <div>
                        <span class="kd-vn-speaker-name">${escapeHtml(sc.npc_role)}</span>
                        <span class="text-xs text-muted ml-1">· ${escapeHtml(sc.title_id)}</span>
                      </div>
                      <div class="kd-audio-ctrl">
                        ${renderAudioWaveform(isSimNpcSpeaking)}
                        <button id="btn-sim-speak" class="btn btn-ghost btn-icon kd-speak-btn ${isSimNpcSpeaking ? 'is-speaking' : ''}" style="width: 30px; height: 30px;" title="Ucapkan">${icon('volume', 15)}</button>
                      </div>
                    </div>
                    <div class="jp" style="font-size: 17px; font-weight: 500;">${renderSafeRuby(turnData.npc_line_ruby)}</div>
                    ${
                      showTransNow
                        ? `<div class="text-xs text-muted mt-2" style="border-top: 1px dashed var(--color-border-strong); padding-top: 7px;">"${escapeHtml(turnData.npc_line_id)}"</div>`
                        : `<div class="mt-2" style="border-top: 1px dashed var(--color-border-strong); padding-top: 7px;">
                             <button id="btn-sim-peek" class="btn btn-ghost btn-sm" style="padding: 2px 8px; min-height: 26px; font-size: 11.5px;">${icon('eye', 12)} Intip terjemahan</button>
                           </div>`
                    }
                  </div>
                </div>
              </div>
            </div>

            <div class="flex flex-col gap-2">
              ${turnData.choices
                .map((c, idx) => {
                  let cls = 'choice-btn kd-choice-juicy';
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
                ? `<div class="kd-impact-panel ${chosen.politeness === 'optimal' ? 'impact-optimal' : 'impact-wrong'}">
                     ${chosen.politeness === 'optimal' ? renderAtmosphereSparkSvg() : ''}
                     <div class="flex items-center justify-between gap-2 mb-2 flex-wrap">
                       <strong style="font-size: 13.5px;">Dampak & Evaluasi Register ${turnData.totalTurns > 1 ? `(Giliran ${turnData.turn}/${turnData.totalTurns})` : ''}</strong>
                       <span class="badge ${pBadge.cls}">${pBadge.label} · ${chosen.score}/100</span>
                     </div>

                     <div class="kd-approval-wrap">
                       <div class="flex items-center justify-between text-xs">
                         <strong style="color: var(--color-text);">${meterLabel}</strong>
                         <span class="font-bold" style="color: ${outcomeVis.meterColor};">${chosen.score}%</span>
                       </div>
                       <div class="kd-approval-track">
                         <div class="kd-approval-fill" style="width: ${Math.max(8, Math.min(100, Number(chosen.score) || 0))}%; background: ${outcomeVis.meterColor};"></div>
                       </div>
                     </div>

                     ${renderRegisterGauge(outcomeVis.gaugeLevel, {
                       interactive: false,
                       customAngle: outcomeVis.gaugeAngle,
                       subtitle: pBadge.label
                     })}

                     <div class="callout ${pBadge.callout}">${escapeHtml(chosen.feedback_id)}</div>

                     ${
                       recoveryTip
                         ? `<div class="kd-recovery-card">
                              <div class="flex items-center justify-between gap-2 flex-wrap mb-1">
                                <span class="text-xs font-bold" style="color: var(--color-amber-text);">${escapeHtml(recoveryTip.title)}</span>
                                <div class="kd-audio-ctrl">
                                  ${renderAudioWaveform(isSimRecSpeaking)}
                                  <button id="btn-sim-speak-recovery" class="btn btn-ghost btn-icon kd-speak-btn ${isSimRecSpeaking ? 'is-speaking' : ''}" style="width: 26px; height: 26px;" title="Ucapkan frasa pemulihan">${icon('volume', 13)}</button>
                                </div>
                              </div>
                              <div class="jp font-bold" style="font-size: 14.5px;">${renderSafeRuby(recoveryTip.ruby)}</div>
                              <div class="text-xs text-muted mt-1">"${escapeHtml(recoveryTip.meaning)}" — ${escapeHtml(recoveryTip.note)}</div>
                            </div>`
                         : ''
                     }

                     ${
                       optimal
                         ? `<div class="mt-3" style="padding: 10px 13px; border-radius: 10px; background: var(--color-surface-solid); border: 1px solid rgba(16,185,129,0.4);">
                              <div class="flex items-center justify-between gap-2 flex-wrap">
                                <div class="text-xs font-bold" style="color: var(--color-success-text);">Respons Optimal (${escapeHtml(reg.short)}):</div>
                                <div class="kd-audio-ctrl">
                                  ${renderAudioWaveform(isSimOptSpeaking)}
                                  <button id="btn-sim-save-opt" class="btn btn-ghost btn-sm" style="padding: 2px 8px; min-height: 26px; font-size: 11px;" ${savedSet.has(optimal.text_ruby) ? 'disabled' : ''}>
                                    ${savedSet.has(optimal.text_ruby) ? '✓ Tersimpan' : '+ Simpan Frasa'}
                                  </button>
                                  <button id="btn-sim-speak-opt" class="btn btn-ghost btn-icon kd-speak-btn ${isSimOptSpeaking ? 'is-speaking' : ''}" style="width: 26px; height: 26px;" title="Ucapkan">${icon('volume', 13)}</button>
                                </div>
                              </div>
                              <div class="jp mt-1" style="font-size: 14.5px;">${renderSafeRuby(optimal.text_ruby)}</div>
                            </div>`
                         : ''
                     }
                     <div class="flex justify-end gap-2 mt-3 flex-wrap">
                       <button id="btn-sim-retry" class="btn btn-sm">Coba Ulang</button>
                       ${
                         hasFollowUp
                           ? `<button id="btn-sim-turn2" class="btn btn-primary btn-sm">Lanjut Giliran 2/2 →</button>`
                           : `<button id="btn-sim-next" class="btn btn-primary btn-sm">Skenario Acak Berikutnya → <kbd class="kbd" style="margin-left: 4px;">R</kbd></button>`
                       }
                     </div>
                   </div>`
                : ''
            }
          </section>
        </div>
      `;
    }

    // TAB 4: SLANG & KONTRAKSI (Click-to-Inspect Master-Detail)
    function renderSlangTab() {
      const q = state.search.trim().toLowerCase();
      const savedSet = new Set((store.getState().savedPhrases || []).map((p) => p.ruby));
      const slang = (realJp.slang || []).filter((s) => {
        if (state.safetyFilter !== 'ALL' && s.safety !== state.safetyFilter) return false;
        if (!q) return true;
        return [s.term, s.reading, s.meaning_id, s.nuance_id, s.safety_label].join(' ').toLowerCase().includes(q);
      });
      const contractions = (realJp.contractions || []).filter((c) => {
        if (!q) return true;
        return [c.textbook_ruby, c.casual_ruby, c.meaning_id, c.example_id].join(' ').toLowerCase().includes(q);
      });
      const fillers = (realJp.fillers || []).filter((f) => {
        if (!q) return true;
        return [f.term, f.role_id, f.example_id, f.nuance_id].join(' ').toLowerCase().includes(q);
      });

      const activeList = state.slangSub === 'slang' ? slang : state.slangSub === 'contractions' ? contractions : fillers;
      const selected = activeList.find((x) => `${state.slangSub}:${x.id}` === state.selectedSlangKey) || null;

      let detailHtml = `
        <div class="empty-state" style="padding: 36px 20px; text-align: center;">
          ${renderKaiwaScene('medsos_santai')}
          <strong style="font-size: 15px; display: block; margin-bottom: 6px;">Pilih item dari daftar</strong>
          <p class="text-xs text-muted">Klik salah satu slang, kontraksi, atau filler untuk melihat contoh kalimat, perbandingan buku teks, audio, dan label keamanan sosialnya.</p>
        </div>
      `;

      if (selected && state.slangSub === 'slang') {
        const st = SAFETY_STYLES[selected.safety] || SAFETY_STYLES.friend_only;
        detailHtml = `
          <div class="kanji-mobile-sheet-bar">
            <strong style="font-size: 13.5px;">Detail Slang & Medsos</strong>
            <button id="btn-slang-sheet-close" class="btn btn-sm btn-ghost">${icon('x', 16)} Tutup</button>
          </div>
          ${renderKaiwaScene('medsos_santai', true)}
          <div class="flex items-start justify-between gap-2 mb-2 flex-wrap">
            <div>
              <span class="jp-serif" style="font-size: 24px; font-weight: 800;">${escapeHtml(selected.term)}</span>
              <span class="text-sm text-muted jp ml-1">(${escapeHtml(selected.reading)})</span>
            </div>
            <span class="badge ${st.cls}">${escapeHtml(selected.safety_label || st.label)}</span>
          </div>
          <div class="text-sm font-bold mb-2" style="color: var(--color-primary);">${escapeHtml(selected.meaning_id)}</div>
          <p class="text-xs text-muted mb-3">${escapeHtml(selected.nuance_id)}</p>
          <div class="card-inset" style="padding: 12px;">
            <div class="flex items-center justify-between gap-2 mb-1">
              <span class="text-xs font-bold text-muted">Contoh Penggunaan:</span>
              <div class="flex items-center gap-1">
                <button class="btn btn-ghost btn-sm" style="font-size: 10.5px; padding: 1px 7px; min-height: 24px;" id="btn-save-slang-sel" ${savedSet.has(selected.example_ruby) ? 'disabled' : ''}>${savedSet.has(selected.example_ruby) ? '✓' : '+ Simpan'}</button>
                <button class="btn btn-ghost btn-icon" style="width: 26px; height: 26px;" id="btn-speak-slang-sel" title="Ucapkan">${icon('volume', 13)}</button>
              </div>
            </div>
            <div class="jp font-bold" style="font-size: 15px;">${renderSafeRuby(selected.example_ruby)}</div>
            <div class="text-xs text-muted mt-1">"${escapeHtml(selected.example_id)}"</div>
          </div>
        `;
      } else if (selected && state.slangSub === 'contractions') {
        detailHtml = `
          <div class="kanji-mobile-sheet-bar">
            <strong style="font-size: 13.5px;">Detail Kontraksi Lisan</strong>
            <button id="btn-slang-sheet-close" class="btn btn-sm btn-ghost">${icon('x', 16)} Tutup</button>
          </div>
          ${renderKaiwaScene('medsos_santai', true)}
          <div class="flex items-center gap-2 mb-2 flex-wrap">
            <span class="badge jp" style="font-size: 13px;">${renderSafeRuby(selected.textbook_ruby)}</span>
            <span>→</span>
            <span class="badge badge-primary jp" style="font-size: 13px;">${renderSafeRuby(selected.casual_ruby)}</span>
          </div>
          <div class="text-sm font-bold mb-3">${escapeHtml(selected.meaning_id)}</div>
          <div class="flex flex-col gap-2 mb-3">
            <div class="card-inset" style="padding: 10px 12px;">
              <div class="flex items-center justify-between mb-1">
                <span class="text-xs text-muted font-bold">Versi Buku Teks</span>
                <button class="btn btn-ghost btn-icon" style="width: 24px; height: 24px;" id="btn-speak-con-tb" title="Ucapkan">${icon('volume', 12)}</button>
              </div>
              <div class="jp text-sm">${renderSafeRuby(selected.example_textbook_ruby || selected.textbook_ruby)}</div>
            </div>
            <div class="card-inset" style="padding: 10px 12px; background: var(--color-primary-tint); border-color: rgba(15, 118, 110, 0.25);">
              <div class="flex items-center justify-between mb-1">
                <span class="text-xs font-bold" style="color: var(--color-primary);">Versi Obrolan Nyata</span>
                <div class="flex items-center gap-1">
                  <button class="btn btn-ghost btn-sm" style="font-size: 10.5px; padding: 1px 7px; min-height: 24px;" id="btn-save-slang-sel" ${savedSet.has(selected.example_casual_ruby) ? 'disabled' : ''}>${savedSet.has(selected.example_casual_ruby) ? '✓' : '+ Simpan'}</button>
                  <button class="btn btn-ghost btn-icon" style="width: 24px; height: 24px;" id="btn-speak-slang-sel" title="Ucapkan">${icon('volume', 12)}</button>
                </div>
              </div>
              <div class="jp font-bold" style="font-size: 15px;">${renderSafeRuby(selected.example_casual_ruby)}</div>
            </div>
          </div>
          <div class="text-xs text-muted">"${escapeHtml(selected.example_id)}" · ${escapeHtml(selected.note_id)}</div>
        `;
      } else if (selected && state.slangSub === 'fillers') {
        detailHtml = `
          <div class="kanji-mobile-sheet-bar">
            <strong style="font-size: 13.5px;">Detail Filler Percakapan</strong>
            <button id="btn-slang-sheet-close" class="btn btn-sm btn-ghost">${icon('x', 16)} Tutup</button>
          </div>
          ${renderKaiwaScene('salam_harian', true)}
          <div class="flex items-center justify-between gap-2 mb-2">
            <strong class="jp" style="font-size: 20px; color: var(--color-primary);">${escapeHtml(selected.term)}</strong>
            <span class="badge badge-info">${escapeHtml(selected.role_id)}</span>
          </div>
          <p class="text-xs text-muted mb-3">${escapeHtml(selected.nuance_id)}</p>
          <div class="card-inset" style="padding: 12px;">
            <div class="flex items-center justify-between mb-1">
              <span class="text-xs font-bold text-muted">Contoh Kalimat:</span>
              <button class="btn btn-ghost btn-icon" style="width: 26px; height: 26px;" id="btn-speak-slang-sel" title="Ucapkan">${icon('volume', 13)}</button>
            </div>
            <div class="jp font-bold" style="font-size: 15px;">${renderSafeRuby(selected.example_ruby)}</div>
            <div class="text-xs text-muted mt-1">"${escapeHtml(selected.example_id)}"</div>
          </div>
        `;
      }

      return `
        <div class="filter-toolbar">
          <div style="flex: 1; min-width: 200px;">
            <input id="kd-kw-search" class="input" type="text" placeholder="Cari slang (やばい, 草, りょ) atau kontraksi (てる, ちゃう, なきゃ)..." value="${escapeHtml(state.search)}" />
          </div>
          <div class="tabs">
            <button class="tab-btn ${state.slangSub === 'slang' ? 'active' : ''}" data-slang-sub="slang">Slang (${(realJp.slang || []).length})</button>
            <button class="tab-btn ${state.slangSub === 'contractions' ? 'active' : ''}" data-slang-sub="contractions">Kontraksi (${(realJp.contractions || []).length})</button>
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
               </div>`
            : ''
        }

        <div class="kaiwa-master-detail">
          <div class="kaiwa-list-wrap">
            ${activeList
              .map((item) => {
                const key = `${state.slangSub}:${item.id}`;
                if (state.slangSub === 'slang') {
                  const st = SAFETY_STYLES[item.safety] || SAFETY_STYLES.friend_only;
                  return `
                    <button class="kaiwa-list-row ${state.selectedSlangKey === key ? 'active' : ''}" data-pick-slang="${escapeHtml(key)}">
                      <div style="min-width: 0; flex: 1;">
                        <div class="font-bold text-sm jp">${escapeHtml(item.term)} <span class="text-xs text-muted">(${escapeHtml(item.reading)})</span></div>
                        <div class="text-xs text-muted mt-1" style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeHtml(item.meaning_id)}</div>
                      </div>
                      <span class="badge ${st.cls}" style="font-size: 10px; flex-shrink: 0;">${escapeHtml(st.label)}</span>
                    </button>
                  `;
                }
                if (state.slangSub === 'contractions') {
                  return `
                    <button class="kaiwa-list-row ${state.selectedSlangKey === key ? 'active' : ''}" data-pick-slang="${escapeHtml(key)}">
                      <div style="min-width: 0; flex: 1;">
                        <div class="font-bold text-sm jp">${escapeHtml(stripRubyTags(item.textbook_ruby))} → ${escapeHtml(stripRubyTags(item.casual_ruby))}</div>
                        <div class="text-xs text-muted mt-1">${escapeHtml(item.meaning_id)}</div>
                      </div>
                      <span class="badge badge-primary" style="font-size: 10px; flex-shrink: 0;">Lihat →</span>
                    </button>
                  `;
                }
                return `
                  <button class="kaiwa-list-row ${state.selectedSlangKey === key ? 'active' : ''}" data-pick-slang="${escapeHtml(key)}">
                    <div style="min-width: 0; flex: 1;">
                      <div class="font-bold text-sm jp" style="color: var(--color-primary);">${escapeHtml(item.term)}</div>
                      <div class="text-xs text-muted mt-1">${escapeHtml(item.role_id)}</div>
                    </div>
                    <span class="badge" style="font-size: 10px; flex-shrink: 0;">Contoh →</span>
                  </button>
                `;
              })
              .join('')}
          </div>

          <div id="kaiwa-slang-detail-host" class="kaiwa-detail-host ${state.slangMobileOpen ? 'mobile-open' : ''}">
            <section class="card card-compact kaiwa-detail-panel">
              ${detailHtml}
            </section>
          </div>
        </div>
      `;
    }

    function renderSavedPhrasesDrawer() {
      if (!state.savedPhrasesOpen) return '';
      const saved = store.getState().savedPhrases || [];

      if (state.phraseQuizActive && saved.length > 0) {
        if (state.phraseDone || state.phraseQueue.length === 0) {
          return `
            <section class="card card-compact mb-4" id="kaiwa-saved-phrases-panel" style="border-color: var(--color-border-glow); background: var(--color-primary-tint); text-align: center;">
              <div class="flex justify-center mb-2">${hankoSeal('済', 'sm', 'circle')}</div>
              <strong style="font-size: 15px;">Latihan Flashcard Frasa Selesai!</strong>
              <p class="text-xs text-muted mt-1 mb-3">${state.phraseRemembered} frasa berhasil diingat.</p>
              <div class="flex justify-center gap-2">
                <button id="btn-phrase-quiz-start" class="btn btn-primary btn-sm">Ulangi Sesi</button>
                <button id="btn-phrase-quiz-exit" class="btn btn-sm">Lihat Daftar Frasa</button>
              </div>
            </section>
          `;
        }

        const item = state.phraseQueue[state.phraseIdx];
        return `
          <section class="card card-compact mb-4" id="kaiwa-saved-phrases-panel" style="border-color: var(--color-border-glow); background: var(--color-primary-tint);">
            <div class="flex items-center justify-between gap-2 mb-3 flex-wrap">
              <strong style="font-size: 13.5px;">${icon('sparkles', 14)} Flashcard Frasa (${state.phraseIdx + 1}/${state.phraseQueue.length})</strong>
              <button id="btn-phrase-quiz-exit" class="btn btn-sm btn-ghost">← Daftar Frasa</button>
            </div>
            <div class="card-inset" style="background: var(--color-surface); padding: 18px 16px; text-align: center;">
              <div class="text-xs text-muted mb-1">${escapeHtml(item.source || 'Lab Percakapan')}</div>
              <div style="font-size: 16px; font-weight: 700; color: var(--color-text);">${escapeHtml(item.meaningId || 'Ucapkan frasa Jepang yang sesuai')}</div>
              ${
                state.phraseFlipped
                  ? `<div class="mt-3 pt-3" style="border-top: 1px dashed var(--color-border-strong);">
                       <div class="jp" style="font-size: 19px; font-weight: 700; color: var(--color-primary);">${renderSafeRuby(item.ruby)}</div>
                       <div class="flex items-center justify-center gap-2 mt-3 flex-wrap">
                         <button id="btn-phrase-quiz-speak" class="btn btn-soft btn-sm">${icon('volume', 13)} Putar Audio</button>
                         <button id="btn-phrase-quiz-again" class="btn btn-sm">Ulangi Lagi</button>
                         <button id="btn-phrase-quiz-good" class="btn btn-primary btn-sm">Sudah Ingat (+6 XP)</button>
                       </div>
                     </div>`
                  : `<div class="mt-4">
                       <button id="btn-phrase-quiz-flip" class="btn btn-primary btn-sm">Tampilkan Frasa Jepang</button>
                     </div>`
              }
            </div>
          </section>
        `;
      }

      return `
        <section class="card card-compact mb-4" id="kaiwa-saved-phrases-panel" style="border-color: var(--color-border-glow); background: var(--color-primary-tint);">
          <div class="flex items-center justify-between gap-2 mb-3 flex-wrap">
            <strong style="font-size: 14px;">${icon('bookmark', 15)} Frasa Percakapan Tersimpan (${saved.length})</strong>
            <div class="flex items-center gap-2">
              ${saved.length > 0 ? `<button id="btn-phrase-quiz-start" class="btn btn-primary btn-sm">${icon('sparkles', 13)} Latih Flashcard (${saved.length})</button>` : ''}
              <button id="btn-saved-phrases-close" class="btn btn-sm btn-ghost">${icon('x', 14)} Tutup</button>
            </div>
          </div>
          ${
            saved.length === 0
              ? `<p class="text-xs text-muted">Belum ada frasa tersimpan. Klik tombol <strong>+ Simpan</strong> di kartu Cara Membalas, Spektrum, Simulasi, atau AI Roleplay.</p>`
              : `<div class="grid-2" style="gap: 8px; max-height: 260px; overflow-y: auto;">
                   ${saved
                     .map(
                       (p) => `
                       <div class="card-inset" style="background: var(--color-surface); padding: 9px 11px;">
                         <div class="flex items-start justify-between gap-2">
                           <div class="jp font-bold" style="font-size: 14px;">${renderSafeRuby(p.ruby)}</div>
                           <div class="flex items-center gap-1" style="flex-shrink: 0;">
                             <button class="btn btn-ghost btn-icon" style="width: 24px; height: 24px;" data-speak-saved="${escapeHtml(p.id)}" title="Ucapkan">${icon('volume', 12)}</button>
                             <button class="btn btn-ghost btn-icon" style="width: 24px; height: 24px; color: var(--color-danger);" data-del-saved="${escapeHtml(p.id)}" title="Hapus">${icon('x', 12)}</button>
                           </div>
                         </div>
                         ${p.meaningId ? `<div class="text-xs text-muted mt-1">${escapeHtml(p.meaningId)}</div>` : ''}
                         <div class="text-xs text-muted mt-1" style="opacity: 0.75;">Sumber: ${escapeHtml(p.source || 'Lab Percakapan')}</div>
                       </div>
                     `
                     )
                     .join('')}
                 </div>`
          }
        </section>
      `;
    }

    function renderAiDebrief(persona) {
      const critiques = state.aiMessages.filter((m) => m.role === 'npc' && m.critique);
      const userTurns = state.aiMessages.filter((m) => m.role === 'user').length;
      const avgScore = critiques.length
        ? Math.round(critiques.reduce((sum, m) => sum + (Number(m.critique.score) || 0), 0) / critiques.length)
        : 0;
      const takeaways = critiques.filter((m) => m.critique.betterRuby);
      const savedSet = new Set((store.getState().savedPhrases || []).map((p) => p.ruby));

      return `
        <div class="card-inset mb-3" id="kaiwa-ai-debrief" style="padding: 14px; border-left: 3px solid var(--color-primary);">
          <div class="flex items-center justify-between gap-2 mb-2 flex-wrap">
            <strong style="font-size: 14px;">${icon('award', 15)} Evaluasi Sesi Roleplay — ${escapeHtml(persona.npc)}</strong>
            <div class="flex items-center gap-2">
              <span class="badge ${avgScore >= 80 ? 'badge-success' : 'badge-amber'}">Rata-rata Register: ${avgScore}/100</span>
              <button id="btn-ai-debrief-close" class="btn btn-ghost btn-sm">${icon('x', 13)} Tutup</button>
            </div>
          </div>
          <div class="text-xs text-muted mb-2">Total giliran Anda: <strong>${userTurns}</strong> · Jumlah evaluasi: <strong>${critiques.length}</strong></div>
          ${
            takeaways.length
              ? `<div class="text-xs font-bold mb-1" style="color: var(--color-primary);">Frasa Natural yang Direkomendasikan:</div>
                 <div class="flex flex-col gap-2">
                   ${takeaways
                     .map((m, i) => {
                       const ruby = m.critique.betterRuby;
                       return `
                       <div class="flex items-center justify-between gap-2" style="background: var(--color-surface); padding: 7px 10px; border-radius: 8px; border: 1px solid var(--color-border);">
                         <div class="jp text-sm">${renderSafeRuby(ruby)}</div>
                         <button class="btn btn-ghost btn-sm" style="font-size: 11px; padding: 2px 8px; min-height: 26px;" data-save-debrief="${i}" ${savedSet.has(ruby) ? 'disabled' : ''}>
                           ${savedSet.has(ruby) ? '✓ Tersimpan' : '+ Simpan'}
                         </button>
                       </div>
                     `;
                     })
                     .join('')}
                 </div>`
              : `<div class="text-xs text-muted">Kirim minimal 1 balasan terlebih dahulu agar ringkasan evaluasi register muncul di sini.</div>`
          }
          <div class="flex justify-end mt-3">
            <button id="btn-ai-reset" class="btn btn-sm btn-soft">Mulai Sesi Baru</button>
          </div>
        </div>
      `;
    }

    function renderAiTab() {
      const apiKey = (store.getState().preferences.geminiApiKey || '').trim();
      const persona = AI_PERSONAS.find((p) => p.id === state.aiPersonaId) || AI_PERSONAS[0];
      const savedSet = new Set((store.getState().savedPhrases || []).map((p) => p.ruby));
      const userTurnCount = state.aiMessages.filter((m) => m.role === 'user').length;
      const liveKana = state.aiRomajiMode && state.aiInputDraft ? romajiToHiragana(state.aiInputDraft, false) : '';

      if (!apiKey) {
        return `
          <div class="card" style="max-width: 680px; margin: 16px auto; padding: 28px;">
            ${renderKaiwaScene('klien_soto', true)}
            <h2 class="card-title mb-2">${icon('sparkles', 18)} AI Roleplay Multi-Persona (BYOK Gemini API)</h2>
            <p class="text-sm text-muted mb-3">Latih percakapan bebas dengan 3 persona (<strong>Atasan Keigo</strong>, <strong>Klien Eksternal Uchi–Soto</strong>, atau <strong>Teman Kantor Santai</strong>) lengkap dengan <em>Reply Hint Chips</em>, bantu ketik <strong>Romaji → ひらがな</strong>, saran kalimat natural, dan <strong>Evaluasi Akhir Sesi</strong>.</p>
            <div class="card-inset mb-4" style="padding: 12px;">
              <div class="text-xs font-bold mb-1" style="color: var(--color-primary);">Pratinjau Persona Tersedia:</div>
              <div class="flex flex-col gap-1 text-xs text-muted">
                ${AI_PERSONAS.map((p) => `<div>• <strong>${escapeHtml(p.npc)}</strong> — ${escapeHtml(p.uchiSotoLabel)} (${escapeHtml(p.registerHint)})</div>`).join('')}
              </div>
            </div>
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
                    <div class="flex items-center gap-2 flex-wrap">
                      <span class="font-bold text-sm">${escapeHtml(p.label)}</span>
                      <span class="badge ${p.id === 'client' ? 'badge-hanko' : p.id === 'friend' ? 'badge-amber' : 'badge-primary'}" style="font-size: 9.5px;">${escapeHtml(p.uchiSotoLabel)}</span>
                    </div>
                    <div class="text-xs text-muted mt-1">${escapeHtml(p.registerHint)}</div>
                  </div>
                </button>
              `
              ).join('')}
            </div>
          </div>

          <div class="card flex flex-col" style="min-height: 460px;">
            ${(() => {
              const aiBackdrop = persona.id === 'client' ? 'client_lounge' : persona.id === 'friend' ? 'izakaya_cafe' : 'office_desk';
              const lastCritique = [...state.aiMessages].reverse().find((m) => m.critique)?.critique || null;
              const aiMood = !lastCritique
                ? 'neutral'
                : lastCritique.score >= 85
                ? 'pleased'
                : lastCritique.score >= 65
                ? 'polite_bow'
                : 'sweat_drop';
              const aiTalking = String(state.speakingId || '').startsWith('ai:');
              return `
                <div class="kd-vn-stage" style="margin-bottom: 12px;">
                  <div class="kd-vn-backdrop">${renderVnBackdropSvg(aiBackdrop, `ai-${persona.id}`)}</div>
                  <div class="kd-vn-scrim"></div>
                  <div class="kd-vn-stage-inner" style="padding: 11px 13px;">
                    <div class="flex items-center justify-between gap-2 flex-wrap">
                      <div class="flex items-center gap-3">
                        ${renderExpressivePortrait(persona.npc, aiMood, { compact: true, talking: aiTalking })}
                        <div>
                          <strong style="font-size: 14px;">${escapeHtml(persona.npc)}</strong>
                          <div class="text-xs text-muted">${escapeHtml(persona.uchiSotoLabel)}</div>
                          <span class="kd-vn-scene-pill mt-1"><span class="kd-vn-scene-dot"></span>${escapeHtml(getBackdropLabel(aiBackdrop))}</span>
                        </div>
                      </div>
                      <div class="flex items-center gap-2">
                        <button id="btn-ai-debrief" class="btn btn-sm btn-soft">${icon('award', 13)} Evaluasi Sesi (${userTurnCount})</button>
                        <span class="badge badge-success">Gemini BYOK</span>
                      </div>
                    </div>
                  </div>
                </div>
              `;
            })()}

            ${state.aiDebriefOpen ? renderAiDebrief(persona) : ''}

            <div class="flex flex-col gap-3 mb-3" style="flex: 1; max-height: 350px; overflow-y: auto;">
              ${state.aiMessages
                .map((m, idx) =>
                  m.role === 'user'
                    ? `<div class="dialogue-bubble user kd-bubble-animate" style="align-self: flex-end; max-width: 85%;"><div class="jp text-sm">${escapeHtml(m.text)}</div></div>`
                    : `<div class="flex flex-col gap-2 kd-bubble-animate" style="max-width: 94%;">
                         ${
                           m.critique
                             ? `<div class="callout ${m.critique.score >= 80 ? 'success' : 'amber'} text-xs">
                                  <div><strong>Skor Register ${m.critique.score}/100:</strong> ${escapeHtml(m.critique.feedbackId)}</div>
                                  ${
                                    m.critique.betterRuby
                                      ? `<div class="mt-2 pt-2" style="border-top: 1px dashed var(--color-border-strong);">
                                           <div class="flex items-center justify-between gap-2 flex-wrap">
                                             <span class="font-bold" style="color: var(--color-primary);">Saran lebih natural:</span>
                                             <div class="kd-audio-ctrl">
                                               ${renderAudioWaveform(state.speakingId === `ai:${idx}:better`)}
                                               <button class="btn btn-ghost btn-sm" style="font-size: 10.5px; padding: 1px 7px; min-height: 24px;" data-save-ai="${idx}:better" ${savedSet.has(m.critique.betterRuby) ? 'disabled' : ''}>${savedSet.has(m.critique.betterRuby) ? '✓' : '+ Simpan'}</button>
                                               <button class="btn btn-ghost btn-icon kd-speak-btn ${state.speakingId === `ai:${idx}:better` ? 'is-speaking' : ''}" style="width: 24px; height: 24px;" data-speak-ai="${idx}:better" title="Ucapkan saran">${icon('volume', 12)}</button>
                                             </div>
                                           </div>
                                           <div class="jp mt-1" style="font-size: 13.5px; color: var(--color-text);">${renderSafeRuby(m.critique.betterRuby)}</div>
                                         </div>`
                                      : ''
                                  }
                                </div>`
                             : ''
                         }
                         <div class="dialogue-bubble npc">
                           <div class="flex items-start justify-between gap-2">
                             <div class="jp">${renderSafeRuby(m.ruby)}</div>
                             <div class="kd-audio-ctrl" style="flex-shrink: 0;">
                               ${renderAudioWaveform(state.speakingId === `ai:${idx}:npc`)}
                               <button class="btn btn-ghost btn-sm" style="font-size: 10.5px; padding: 1px 7px; min-height: 24px;" data-save-ai="${idx}:npc" ${savedSet.has(m.ruby) ? 'disabled' : ''}>${savedSet.has(m.ruby) ? '✓' : '+ Simpan'}</button>
                               <button class="btn btn-ghost btn-icon kd-speak-btn ${state.speakingId === `ai:${idx}:npc` ? 'is-speaking' : ''}" style="width: 26px; height: 26px;" data-speak-ai="${idx}:npc" title="Ucapkan">${icon('volume', 13)}</button>
                             </div>
                           </div>
                           <div class="text-xs text-muted mt-1">"${escapeHtml(m.idText)}"</div>
                         </div>
                       </div>`
                )
                .join('')}
            </div>

            <div class="mb-2">
              <div class="text-xs text-muted mb-1">Bantuan Kerangka Balasan (klik untuk isi cepat):</div>
              <div class="flex items-center gap-1 flex-wrap">
                ${(persona.replyChips || [])
                  .map(
                    (chip, i) => `
                    <button type="button" class="btn btn-soft btn-sm" style="font-size: 11px; padding: 4px 9px; min-height: 28px;" data-ai-chip="${i}" title="${escapeHtml(chip.text)}">
                      ${escapeHtml(chip.label)}
                    </button>
                  `
                  )
                  .join('')}
              </div>
            </div>

            ${state.aiError ? `<div class="callout danger mb-2 text-xs">${escapeHtml(state.aiError)}</div>` : ''}
            <form id="kaiwa-ai-form" class="flex gap-2">
              <input id="kaiwa-ai-input" class="input jp" type="text" value="${escapeHtml(state.aiInputDraft)}" placeholder="${state.aiRomajiMode ? 'Ketik Romaji (mis. shouchi itashimashita) atau langsung Jepang...' : 'Ketik balasan bahasa Jepang Anda...'}" ${state.aiLoading ? 'disabled' : ''} />
              <button type="submit" class="btn btn-primary" ${state.aiLoading ? 'disabled' : ''}>${state.aiLoading ? '...' : 'Kirim'}</button>
            </form>

            <div class="flex items-center justify-between gap-2 mt-2 flex-wrap">
              <button type="button" id="btn-ai-romaji-toggle" class="btn btn-ghost btn-sm" style="font-size: 11px; padding: 2px 8px; min-height: 26px;">
                Romaji → ひらがな: <strong>${state.aiRomajiMode ? 'AKTIF' : 'MATI'}</strong>
              </button>
              <div id="kaiwa-ai-kana-preview" class="text-xs jp" style="color: var(--color-primary);">
                ${liveKana && liveKana !== state.aiInputDraft ? `Pratinjau Kana: <strong>${escapeHtml(liveKana)}</strong> <button type="button" id="btn-ai-apply-kana" class="btn btn-soft btn-sm" style="font-size: 10.5px; padding: 1px 7px; min-height: 22px; margin-left: 4px;">Pakai Kana</button>` : ''}
              </div>
            </div>
          </div>
        </div>
      `;
    }

    function render() {
      const savedCount = (store.getState().savedPhrases || []).length;
      const customCount = (store.getState().customKaiwaCards || []).length;

      container.innerHTML = `
        <div class="page-header" style="margin-bottom: 14px;">
          <div>
            <h1 class="page-title">Lab Percakapan — Keigo ↔ Kasual</h1>
            <p class="page-subtitle">Klik situasi dari daftar untuk melihat ilustrasi & variasi balasan (Santai / Rekan / Atasan), atau cari langsung via Tatoeba & AI.</p>
          </div>
          <div class="page-actions">
            <button id="btn-saved-phrases-toggle" class="btn btn-sm ${state.savedPhrasesOpen ? 'btn-primary' : 'btn-soft'}">
              ${icon('bookmark', 14)} Frasa (${savedCount})
            </button>
            <div class="tabs" role="tablist">
              <button class="tab-btn ${state.tab === 'responses' ? 'active' : ''}" data-kw-tab="responses">Cara Membalas (${totalPackCount + customCount})</button>
              <button class="tab-btn ${state.tab === 'spectrum' ? 'active' : ''}" data-kw-tab="spectrum">Spektrum (${spectrumList.length})</button>
              <button class="tab-btn ${state.tab === 'sim' ? 'active' : ''}" data-kw-tab="sim">Simulasi (${unifiedScenarios.length})</button>
              <button class="tab-btn ${state.tab === 'slang' ? 'active' : ''}" data-kw-tab="slang">Slang & Kontraksi</button>
              <button class="tab-btn ${state.tab === 'ai' ? 'active' : ''}" data-kw-tab="ai">${icon('sparkles', 14)} AI Roleplay</button>
            </div>
          </div>
        </div>

        ${renderSavedPhrasesDrawer()}

        ${
          state.tab === 'responses'
            ? renderResponsesTab()
            : state.tab === 'spectrum'
            ? renderSpectrumTab()
            : state.tab === 'sim'
            ? renderSimTab()
            : state.tab === 'slang'
            ? renderSlangTab()
            : renderAiTab()
        }
      `;

      // Header & Saved Phrases
      container.querySelector('#btn-saved-phrases-toggle')?.addEventListener('click', () => { state.savedPhrasesOpen = !state.savedPhrasesOpen; render(); });
      container.querySelector('#btn-saved-phrases-close')?.addEventListener('click', () => { state.savedPhrasesOpen = false; state.phraseQuizActive = false; render(); });
      container.querySelector('#btn-phrase-quiz-start')?.addEventListener('click', () => {
        const list = store.getState().savedPhrases || [];
        if (list.length === 0) return;
        state.phraseQuizActive = true;
        state.phraseQueue = [...list];
        state.phraseIdx = 0;
        state.phraseFlipped = false;
        state.phraseRemembered = 0;
        state.phraseDone = false;
        render();
      });
      container.querySelector('#btn-phrase-quiz-exit')?.addEventListener('click', () => { state.phraseQuizActive = false; render(); });
      container.querySelector('#btn-phrase-quiz-flip')?.addEventListener('click', () => { state.phraseFlipped = true; render(); });
      container.querySelector('#btn-phrase-quiz-speak')?.addEventListener('click', () => {
        const item = state.phraseQueue[state.phraseIdx];
        if (item) speakJapanese(item.ruby);
      });
      container.querySelector('#btn-phrase-quiz-again')?.addEventListener('click', () => {
        const item = state.phraseQueue[state.phraseIdx];
        if (item) state.phraseQueue.push(item);
        state.phraseIdx += 1;
        state.phraseFlipped = false;
        if (state.phraseIdx >= state.phraseQueue.length) state.phraseDone = true;
        render();
      });
      container.querySelector('#btn-phrase-quiz-good')?.addEventListener('click', () => {
        state.phraseRemembered += 1;
        store.awardXp(6, 'Flashcard Frasa');
        state.phraseIdx += 1;
        state.phraseFlipped = false;
        if (state.phraseIdx >= state.phraseQueue.length) state.phraseDone = true;
        render();
      });
      container.querySelectorAll('[data-speak-saved]').forEach((btn) => btn.addEventListener('click', () => {
        const item = (store.getState().savedPhrases || []).find((p) => p.id === btn.dataset.speakSaved);
        if (item) speakJapanese(item.ruby);
      }));
      container.querySelectorAll('[data-del-saved]').forEach((btn) => btn.addEventListener('click', () => { store.removeSavedPhrase(btn.dataset.delSaved); render(); }));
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

      // Tab 1: Cara Membalas + Live Tools
      container.querySelector('#btn-live-tools-toggle')?.addEventListener('click', () => { state.liveToolsOpen = !state.liveToolsOpen; render(); });
      container.querySelector('#btn-live-tools-close')?.addEventListener('click', () => { state.liveToolsOpen = false; render(); });
      container.querySelectorAll('[data-live-mode]').forEach((btn) => btn.addEventListener('click', () => { state.liveToolMode = btn.dataset.liveMode; render(); }));
      container.querySelector('#form-tatoeba')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const v = container.querySelector('#inp-tatoeba')?.value || '';
        searchTatoeba(v);
      });
      container.querySelectorAll('[data-speak-tatoeba]').forEach((btn) => btn.addEventListener('click', () => {
        const row = state.tatoebaResults[Number(btn.dataset.speakTatoeba)];
        if (row) speakJapanese(row.jp);
      }));
      container.querySelectorAll('[data-save-tatoeba]').forEach((btn) => btn.addEventListener('click', () => {
        const row = state.tatoebaResults[Number(btn.dataset.saveTatoeba)];
        if (row) { store.savePhrase({ ruby: row.jp, meaningId: row.trans, source: 'Tatoeba Live' }); render(); }
      }));
      container.querySelector('#form-ai-gen')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const v = container.querySelector('#inp-ai-gen')?.value || '';
        generateCustomKaiwa(v);
      });
      container.querySelector('#btn-save-custom-card')?.addEventListener('click', () => {
        if (!state.aiGenResult) return;
        const saved = store.addCustomKaiwaCard(state.aiGenResult);
        if (saved) {
          state.activePackId = 'custom';
          state.selectedRespId = saved.id;
          state.aiGenResult = null;
          state.liveToolsOpen = false;
          render();
        }
      });

      container.querySelectorAll('[data-kaiwa-pack]').forEach((btn) => btn.addEventListener('click', () => selectKaiwaPack(btn.dataset.kaiwaPack)));
      container.querySelectorAll('[data-pick-resp]').forEach((btn) => btn.addEventListener('click', () => {
        state.selectedRespId = btn.dataset.pickResp;
        state.respMobileOpen = true;
        state.respRevealed.clear();
        render();
      }));
      container.querySelector('#btn-resp-sheet-close')?.addEventListener('click', () => { state.respMobileOpen = false; render(); });
      container.querySelector('#kaiwa-resp-detail-host')?.addEventListener('click', (e) => {
        if (e.target.id === 'kaiwa-resp-detail-host') { state.respMobileOpen = false; render(); }
      });
      container.querySelector('#btn-resp-recall')?.addEventListener('click', () => { state.respRecallMode = !state.respRecallMode; state.respRevealed.clear(); render(); });
      container.querySelectorAll('[data-resp-reveal]').forEach((el) => el.addEventListener('click', () => { state.respRevealed.add(el.dataset.respReveal); render(); }));
      container.querySelector('#btn-resp-speak-inc')?.addEventListener('click', () => {
        const sel = getActivePackItems().find((x) => x.id === state.selectedRespId);
        if (sel) playWithWaveform(`resp:inc:${sel.id}`, sel.incoming_ruby);
      });
      container.querySelectorAll('[data-speak-resp]').forEach((btn) => btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const sel = getActivePackItems().find((x) => x.id === state.selectedRespId);
        const rIdx = Number(btn.dataset.speakResp);
        const r = sel?.responses?.[rIdx];
        if (sel && r) playWithWaveform(`resp:item:${sel.id}:${rIdx}`, r.ruby);
      }));
      container.querySelectorAll('[data-save-resp]').forEach((btn) => btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const sel = getActivePackItems().find((x) => x.id === state.selectedRespId);
        const r = sel?.responses?.[Number(btn.dataset.saveResp)];
        if (sel && r) { store.savePhrase({ ruby: r.ruby, meaningId: `${sel.title_id} — ${r.intent_id}`, source: 'Cara Membalas' }); render(); }
      }));
      container.querySelector('#btn-del-custom-card')?.addEventListener('click', () => {
        if (!state.selectedRespId) return;
        store.removeCustomKaiwaCard(state.selectedRespId);
        state.selectedRespId = null;
        state.respMobileOpen = false;
        render();
      });

      // Tab 2: Spektrum 3-Level (Click-to-Inspect + Interactive Gauge)
      container.querySelectorAll('[data-gauge-level]').forEach((btn) => btn.addEventListener('click', () => {
        state.activeGaugeLevel = btn.dataset.gaugeLevel;
        render();
      }));
      container.querySelectorAll('[data-gauge-focus]').forEach((el) => el.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        const lvl = el.dataset.gaugeFocus;
        if (lvl && state.activeGaugeLevel !== lvl) {
          state.activeGaugeLevel = lvl;
          render();
        }
      }));
      container.querySelectorAll('[data-sp-cat]').forEach((btn) => btn.addEventListener('click', () => { state.spectrumCategory = btn.dataset.spCat; state.selectedSpectrumId = null; state.spectrumMobileOpen = false; render(); }));
      container.querySelectorAll('[data-pick-sp]').forEach((btn) => btn.addEventListener('click', () => { state.selectedSpectrumId = btn.dataset.pickSp; state.spectrumMobileOpen = true; state.revealedCells.clear(); render(); }));
      container.querySelector('#btn-sp-sheet-close')?.addEventListener('click', () => { state.spectrumMobileOpen = false; render(); });
      container.querySelector('#kaiwa-sp-detail-host')?.addEventListener('click', (e) => { if (e.target.id === 'kaiwa-sp-detail-host') { state.spectrumMobileOpen = false; render(); } });
      container.querySelector('#btn-sp-recall')?.addEventListener('click', () => { state.recallMode = !state.recallMode; state.revealedCells.clear(); render(); });
      container.querySelectorAll('[data-reveal-cell]').forEach((el) => el.addEventListener('click', () => { state.revealedCells.add(el.dataset.revealCell); render(); }));
      container.querySelectorAll('[data-speak-sp]').forEach((btn) => btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const col = btn.dataset.speakSp;
        const list = getFilteredSpectrum();
        const row = list.find((item, idx) => (item.id || `sp-${idx}`) === state.selectedSpectrumId);
        if (row) {
          state.activeGaugeLevel = col;
          playWithWaveform(
            `sp:${state.selectedSpectrumId}:${col}`,
            col === 'casual' ? row.casual_ruby : col === 'teineigo' ? row.teineigo_ruby : row.keigo_ruby
          );
        }
      }));
      container.querySelectorAll('[data-save-sp]').forEach((btn) => btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const col = btn.dataset.saveSp;
        const list = getFilteredSpectrum();
        const row = list.find((item, idx) => (item.id || `sp-${idx}`) === state.selectedSpectrumId);
        if (row) {
          const ruby = col === 'casual' ? row.casual_ruby : col === 'teineigo' ? row.teineigo_ruby : row.keigo_ruby;
          store.savePhrase({ ruby, meaningId: row.intent_id, source: `Spektrum (${col})` });
          render();
        }
      }));

      // Tab 3: Simulasi Acak
      container.querySelectorAll('[data-sim-filter]').forEach((btn) => btn.addEventListener('click', () => {
        state.simFilter = btn.dataset.simFilter;
        resetScenarioProgress();
        const pool = getFilteredScenarios();
        if (pool.length) state.currentScenarioId = pool[0].id;
        render();
      }));
      container.querySelector('#btn-sim-blind')?.addEventListener('click', () => { state.blindRegister = !state.blindRegister; render(); });
      container.querySelector('#btn-sim-trans')?.addEventListener('click', () => { state.showTranslation = !state.showTranslation; render(); });
      container.querySelector('#btn-sim-peek')?.addEventListener('click', () => { state.peekTranslation = true; render(); });
      container.querySelector('#btn-sim-drawer-open')?.addEventListener('click', () => { state.mobileScenarioDrawerOpen = true; render(); });
      container.querySelector('#btn-sim-drawer-close')?.addEventListener('click', () => { state.mobileScenarioDrawerOpen = false; render(); });
      container.querySelector('#kaiwa-scenario-drawer-host')?.addEventListener('click', (e) => { if (e.target.id === 'kaiwa-scenario-drawer-host') { state.mobileScenarioDrawerOpen = false; render(); } });
      container.querySelector('#btn-sim-random')?.addEventListener('click', pickRandomScenario);
      container.querySelector('#btn-sim-next')?.addEventListener('click', pickRandomScenario);
      container.querySelector('#btn-sim-turn2')?.addEventListener('click', () => { state.simTurn = 2; state.selectedChoiceId = null; state.peekTranslation = false; render(); });
      container.querySelector('#btn-sim-retry')?.addEventListener('click', () => { state.selectedChoiceId = null; state.peekTranslation = false; render(); });
      container.querySelector('#btn-sim-speak')?.addEventListener('click', () => {
        const sc = getCurrentScenario();
        const td = getActiveTurnData(sc);
        if (sc && td) playWithWaveform(`sim:npc:${sc.id}:${td.turn}`, td.npc_line_ruby);
      });
      container.querySelector('#btn-sim-speak-opt')?.addEventListener('click', () => {
        const sc = getCurrentScenario();
        const td = getActiveTurnData(sc);
        const opt = td?.choices?.find((c) => c.politeness === 'optimal');
        if (sc && td && opt) playWithWaveform(`sim:opt:${sc.id}:${td.turn}`, opt.text_ruby);
      });
      container.querySelector('#btn-sim-speak-recovery')?.addEventListener('click', () => {
        const sc = getCurrentScenario();
        const td = getActiveTurnData(sc);
        const chosen = td?.choices?.find((c) => c.id === state.selectedChoiceId);
        if (sc && td && chosen) {
          const tip = getRecoveryTip(chosen.politeness, sc.trackType);
          playWithWaveform(`sim:rec:${sc.id}:${td.turn}`, tip.ruby);
        }
      });
      container.querySelector('#btn-sim-save-opt')?.addEventListener('click', () => {
        const sc = getCurrentScenario();
        const td = getActiveTurnData(sc);
        const opt = td?.choices?.find((c) => c.politeness === 'optimal');
        if (sc && opt) { store.savePhrase({ ruby: opt.text_ruby, meaningId: sc.title_id, source: `Simulasi · ${sc.npc_role}` }); render(); }
      });
      container.querySelectorAll('[data-pick-sc]').forEach((btn) => btn.addEventListener('click', () => {
        state.currentScenarioId = btn.dataset.pickSc;
        resetScenarioProgress();
        state.mobileScenarioDrawerOpen = false;
        render();
      }));
      container.querySelectorAll('[data-sim-choice]').forEach((btn) => btn.addEventListener('click', () => selectChoice(btn.dataset.simChoice)));

      // Tab 4: Slang & Kontraksi (Click-to-Inspect)
      container.querySelectorAll('[data-slang-sub]').forEach((btn) => btn.addEventListener('click', () => { state.slangSub = btn.dataset.slangSub; state.selectedSlangKey = null; state.slangMobileOpen = false; render(); }));
      container.querySelectorAll('[data-safety]').forEach((btn) => btn.addEventListener('click', () => { state.safetyFilter = btn.dataset.safety; state.selectedSlangKey = null; render(); }));
      container.querySelectorAll('[data-pick-slang]').forEach((btn) => btn.addEventListener('click', () => { state.selectedSlangKey = btn.dataset.pickSlang; state.slangMobileOpen = true; render(); }));
      container.querySelector('#btn-slang-sheet-close')?.addEventListener('click', () => { state.slangMobileOpen = false; render(); });
      container.querySelector('#kaiwa-slang-detail-host')?.addEventListener('click', (e) => { if (e.target.id === 'kaiwa-slang-detail-host') { state.slangMobileOpen = false; render(); } });
      container.querySelector('#btn-speak-slang-sel')?.addEventListener('click', () => {
        const [sub, id] = String(state.selectedSlangKey || '').split(':');
        if (sub === 'slang') { const x = (realJp.slang || []).find((s) => s.id === id); if (x) speakJapanese(x.example_ruby || x.term); }
        else if (sub === 'contractions') { const x = (realJp.contractions || []).find((c) => c.id === id); if (x) speakJapanese(x.example_casual_ruby); }
        else if (sub === 'fillers') { const x = (realJp.fillers || []).find((f) => f.id === id); if (x) speakJapanese(x.example_ruby || x.term); }
      });
      container.querySelector('#btn-speak-con-tb')?.addEventListener('click', () => {
        const [, id] = String(state.selectedSlangKey || '').split(':');
        const x = (realJp.contractions || []).find((c) => c.id === id);
        if (x) speakJapanese(x.example_textbook_ruby || x.textbook_ruby);
      });
      container.querySelector('#btn-save-slang-sel')?.addEventListener('click', () => {
        const [sub, id] = String(state.selectedSlangKey || '').split(':');
        if (sub === 'slang') {
          const x = (realJp.slang || []).find((s) => s.id === id);
          if (x) { store.savePhrase({ ruby: x.example_ruby, meaningId: `${x.term}: ${x.meaning_id}`, source: 'Slang & Medsos' }); render(); }
        } else if (sub === 'contractions') {
          const x = (realJp.contractions || []).find((c) => c.id === id);
          if (x) { store.savePhrase({ ruby: x.example_casual_ruby, meaningId: x.example_id, source: 'Kontraksi Lisan' }); render(); }
        }
      });

      // Tab 5: AI Roleplay
      container.querySelectorAll('[data-speak-ai]').forEach((btn) => btn.addEventListener('click', () => {
        const [idx, kind] = btn.dataset.speakAi.split(':');
        const msg = state.aiMessages[Number(idx)];
        if (!msg) return;
        if (kind === 'better' && msg.critique?.betterRuby) playWithWaveform(`ai:${idx}:better`, msg.critique.betterRuby);
        else if (msg.ruby) playWithWaveform(`ai:${idx}:npc`, msg.ruby);
      }));
      container.querySelectorAll('[data-save-ai]').forEach((btn) => btn.addEventListener('click', () => {
        const [idx, kind] = btn.dataset.saveAi.split(':');
        const msg = state.aiMessages[Number(idx)];
        const persona = AI_PERSONAS.find((p) => p.id === state.aiPersonaId) || AI_PERSONAS[0];
        if (!msg) return;
        if (kind === 'better' && msg.critique?.betterRuby) { store.savePhrase({ ruby: msg.critique.betterRuby, meaningId: msg.critique.feedbackId, source: `AI Roleplay · ${persona.npc}` }); render(); }
        else if (msg.ruby) { store.savePhrase({ ruby: msg.ruby, meaningId: msg.idText || '', source: `AI Roleplay · ${persona.npc}` }); render(); }
      }));
      container.querySelectorAll('[data-save-debrief]').forEach((btn) => btn.addEventListener('click', () => {
        const takeaways = state.aiMessages.filter((m) => m.role === 'npc' && m.critique?.betterRuby);
        const m = takeaways[Number(btn.dataset.saveDebrief)];
        const persona = AI_PERSONAS.find((p) => p.id === state.aiPersonaId) || AI_PERSONAS[0];
        if (m) { store.savePhrase({ ruby: m.critique.betterRuby, meaningId: m.critique.feedbackId, source: `AI Debrief · ${persona.npc}` }); render(); }
      }));
      container.querySelector('#btn-kaiwa-settings')?.addEventListener('click', () => navigate('settings'));
      container.querySelectorAll('[data-ai-persona]').forEach((btn) => btn.addEventListener('click', () => {
        const p = AI_PERSONAS.find((x) => x.id === btn.dataset.aiPersona);
        if (!p) return;
        state.aiPersonaId = p.id;
        state.aiMessages = [{ role: 'npc', name: p.npc, ruby: p.openingRuby, idText: p.openingId }];
        state.aiDebriefOpen = false;
        state.aiInputDraft = '';
        render();
      }));
      container.querySelector('#btn-ai-debrief')?.addEventListener('click', () => { state.aiDebriefOpen = !state.aiDebriefOpen; render(); });
      container.querySelector('#btn-ai-debrief-close')?.addEventListener('click', () => { state.aiDebriefOpen = false; render(); });
      container.querySelector('#btn-ai-reset')?.addEventListener('click', () => {
        const p = AI_PERSONAS.find((x) => x.id === state.aiPersonaId) || AI_PERSONAS[0];
        state.aiMessages = [{ role: 'npc', name: p.npc, ruby: p.openingRuby, idText: p.openingId }];
        state.aiDebriefOpen = false;
        state.aiInputDraft = '';
        render();
      });
      container.querySelectorAll('[data-ai-chip]').forEach((btn) => btn.addEventListener('click', () => {
        const p = AI_PERSONAS.find((x) => x.id === state.aiPersonaId) || AI_PERSONAS[0];
        const chip = p.replyChips?.[Number(btn.dataset.aiChip)];
        if (!chip) return;
        state.aiInputDraft = chip.text;
        render();
        container.querySelector('#kaiwa-ai-input')?.focus();
      }));
      container.querySelector('#btn-ai-romaji-toggle')?.addEventListener('click', () => { state.aiRomajiMode = !state.aiRomajiMode; render(); });
      const aiInputEl = container.querySelector('#kaiwa-ai-input');
      if (aiInputEl) {
        aiInputEl.addEventListener('input', (e) => {
          state.aiInputDraft = e.target.value;
          const prevEl = container.querySelector('#kaiwa-ai-kana-preview');
          if (prevEl) {
            const converted = state.aiRomajiMode ? romajiToHiragana(state.aiInputDraft, false) : '';
            prevEl.innerHTML =
              converted && converted !== state.aiInputDraft
                ? `Pratinjau Kana: <strong>${escapeHtml(converted)}</strong> <button type="button" id="btn-ai-apply-kana" class="btn btn-soft btn-sm" style="font-size: 10.5px; padding: 1px 7px; min-height: 22px; margin-left: 4px;">Pakai Kana</button>`
                : '';
            prevEl.querySelector('#btn-ai-apply-kana')?.addEventListener('click', () => {
              state.aiInputDraft = romajiToHiragana(state.aiInputDraft, true);
              aiInputEl.value = state.aiInputDraft;
              prevEl.innerHTML = '';
              aiInputEl.focus();
            });
          }
        });
      }
      container.querySelector('#btn-ai-apply-kana')?.addEventListener('click', () => {
        state.aiInputDraft = romajiToHiragana(state.aiInputDraft, true);
        render();
        container.querySelector('#kaiwa-ai-input')?.focus();
      });
      container.querySelector('#kaiwa-ai-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const inp = container.querySelector('#kaiwa-ai-input');
        if (inp && inp.value.trim()) {
          const raw = inp.value.trim();
          const finalMsg = state.aiRomajiMode && /^[\x20-\x7E]+$/.test(raw) ? romajiToHiragana(raw, true) : raw;
          state.aiInputDraft = '';
          inp.value = '';
          sendAiMessage(finalMsg);
        }
      });
    }

    render();
  },

  unmount() {
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // ignore speech cancellation errors
    }
  },

  getSummaryStats(store) {
    const done = (store.getState().completedScenarios || []).length;
    return { label: 'Percakapan', value: `${done} skenario`, progress: Math.min(100, done * 4) };
  }
};
