/**
 * Module: Dashboard & Gamification Hub (dashboard)
 * Asymmetric Neo-Washi Bento Grid with:
 * - Seigaiha hero banner, calligraphic Shippori Mincho rank, glowing SVG Daily XP ring
 * - Non-Locking 5-Step Guided Learning Roadmap + Diagnostic Level Assessment launcher
 * - Monthly Goal & Milestone Planner (3 presets + custom editable milestones + live daily pace math)
 * - 90-day Activity Heatmap + 3 Daily Quests + Track Mastery Breakdown
 */
import { buildHeatmapDays, calculateLevelInfo } from '../../core/gamification.js';
import { getCardStatus, getDueCards } from '../../core/srs.js';
import { escapeHtml, makeRuby } from '../../core/furigana.js';
import { hankoSeal, icon } from '../../core/icons.js';
import { evaluateGuidedRoadmap, evaluateMonthlyPlan, JLPT_TIERS } from '../../core/roadmapEngine.js';
import { openAssessmentModal } from '../../core/assessmentModal.js';
import { openQuickSessionModal } from '../../core/quickSessionModal.js';
import { createStarterMonthlyPlan } from '../../core/store.js';

let unsubStore = null;

function renderXpRing(dailyXp, goal) {
  const pct = Math.min(100, Math.round((dailyXp / Math.max(1, goal)) * 100));
  const r = 37;
  const c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;
  return `
    <div style="position: relative; width: 92px; height: 92px; flex-shrink: 0;">
      <svg width="92" height="92" viewBox="0 0 92 92" style="transform: rotate(-90deg); filter: drop-shadow(0 2px 8px rgba(15, 118, 110, 0.2));">
        <defs>
          <linearGradient id="xpRingGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="var(--color-primary)"/>
            <stop offset="100%" stop-color="var(--color-success)"/>
          </linearGradient>
        </defs>
        <circle cx="46" cy="46" r="${r}" fill="none" stroke="var(--color-border-strong)" stroke-opacity="0.45" stroke-width="7"></circle>
        <circle cx="46" cy="46" r="${r}" fill="none" stroke="url(#xpRingGrad)" stroke-width="7.5"
          stroke-dasharray="${c}" stroke-dashoffset="${offset}" stroke-linecap="round"
          style="transition: stroke-dashoffset 450ms cubic-bezier(0.22, 1, 0.36, 1);"></circle>
      </svg>
      <div style="position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center;">
        <strong style="font-size: 16px; font-weight: 800; color: var(--color-text); line-height: 1;">${pct}%</strong>
        <span style="font-size: 10px; font-weight: 600; color: var(--color-text-muted); margin-top: 2px;">Harian</span>
      </div>
    </div>
  `;
}

export default {
  id: 'dashboard',
  title: 'Dashboard',
  icon: 'home',

  async mount(container, appContext) {
    const { store, dataLoader, navigate, showToast } = appContext;

    const [kanjiPayload, grammarList, bizList] = await Promise.all([
      dataLoader.loadKanji(),
      dataLoader.loadGrammar(),
      dataLoader.loadBizScenarios()
    ]);

    const kanjiItems = kanjiPayload.items || [];
    let showPlanModal = false;

    function render() {
      const state = store.getState();
      const { profile, preferences, srs, completedGrammar, completedScenarios, dailyQuests, monthlyPlan } = state;
      const track = preferences.activeTrack || 'jlpt';
      const levelInfo = calculateLevelInfo(profile.xp);
      const dueCards = getDueCards(srs);
      const trackedCount = Object.keys(srs).length;
      const masteredCount = Object.values(srs).filter((c) => getCardStatus(c) === 'mastered').length;
      const heatmapDays = buildHeatmapDays(profile.activityLog, 91);
      const activeDaysCount = heatmapDays.filter((d) => d.xp > 0).length;
      const dailyGoalMet = (profile.dailyXp || 0) >= (profile.dailyXpGoal || 100);

      const roadmap = evaluateGuidedRoadmap(state, { kanjiItems, grammarList });
      const planEval = evaluateMonthlyPlan(monthlyPlan, state);

      // Track breakdown rows
      let breakdownTitle = 'Penguasaan Jalur JLPT (N5 → N1)';
      let breakdownRows = [];

      if (track === 'school') {
        breakdownTitle = 'Kurikulum Sekolah Jepang (SD 1–6 & SMP/SMA)';
        const tiers = [
          { key: 'SD-1', label: 'SD Kelas 1', tag: 'Kyōiku G1' },
          { key: 'SD-2', label: 'SD Kelas 2', tag: 'Kyōiku G2' },
          { key: 'SD-3', label: 'SD Kelas 3', tag: 'Kyōiku G3' },
          { key: 'SD-4', label: 'SD Kelas 4', tag: 'Kyōiku G4' },
          { key: 'SD-5', label: 'SD Kelas 5', tag: 'Kyōiku G5' },
          { key: 'SD-6', label: 'SD Kelas 6', tag: 'Kyōiku G6' },
          { key: 'SMP-SMA', label: 'SMP & SMA', tag: 'Jōyō Lanjutan' }
        ];
        breakdownRows = tiers.map((t) => {
          const subset = kanjiItems.filter((k) => k.school_tier === t.key);
          const learned = subset.filter((k) => Boolean(srs[k.char])).length;
          const pct = subset.length ? Math.round((learned / subset.length) * 100) : 0;
          return { badge: t.key, badgeCls: 'badge-primary', label: `${t.label} · ${t.tag}`, meta: `${learned}/${subset.length} kanji`, pct, moduleId: 'kanji-dojo', params: { school_tier: t.key } };
        });
      } else if (track === 'business') {
        breakdownTitle = 'Penguasaan Bahasa Bisnis & Lab Percakapan';
        const bizKanji = kanjiItems.filter((k) => (k.tags || []).includes('business'));
        const learnedBiz = bizKanji.filter((k) => Boolean(srs[k.char])).length;
        const categories = [
          { key: 'horenso', badge: '報連相', label: 'Hōrensō (Laporan, Kontak, Konsultasi)' },
          { key: 'meetings', badge: '会議', label: 'Rapat & Penjadwalan (Meetings)' },
          { key: 'apologies', badge: '謝罪', label: 'Permintaan Maaf & Eskalasi Masalah' },
          { key: 'client-keigo', badge: '敬語', label: 'Keigo Klien & Atasan (Sonkeigo/Kenjōgo)' }
        ];
        breakdownRows = [
          { badge: '漢字', badgeCls: 'badge-primary', label: 'Kanji Inti Bisnis & Kantor', meta: `${learnedBiz}/${bizKanji.length} kanji`, pct: bizKanji.length ? Math.round((learnedBiz / bizKanji.length) * 100) : 0, moduleId: 'kanji-dojo', params: { businessOnly: true } },
          ...categories.map((cat) => {
            const total = bizList.filter((s) => s.category === cat.key).length;
            const done = bizList.filter((s) => s.category === cat.key && completedScenarios.includes(s.id)).length;
            return { badge: cat.badge, badgeCls: 'badge-amber', label: cat.label, meta: `${done}/${total} skenario`, pct: total ? Math.round((done / total) * 100) : 0, moduleId: 'kaiwa-dojo', params: { category: cat.key } };
          })
        ];
      } else {
        breakdownRows = JLPT_TIERS.map((lvl) => {
          const kSub = kanjiItems.filter((k) => k.jlpt === lvl);
          const kLearned = kSub.filter((k) => Boolean(srs[k.char])).length;
          const gSub = grammarList.filter((g) => g.jlpt === lvl);
          const gDone = gSub.filter((g) => completedGrammar.includes(g.id)).length;
          const totalUnits = kSub.length + gSub.length;
          const doneUnits = kLearned + gDone;
          return { badge: lvl, badgeCls: `badge-jlpt-${lvl}`, label: `Sertifikasi JLPT ${lvl}`, meta: `Kanji ${kLearned}/${kSub.length} · Grammar ${gDone}/${gSub.length}`, pct: totalUnits ? Math.round((doneUnits / totalUnits) * 100) : 0, moduleId: 'kanji-dojo', params: { jlpt: lvl } };
        });
      }

      const enabledSet = new Set(preferences.enabledModules || []);
      const quickActions = [
        {
          id: 'kanji-dojo',
          featured: true,
          title: dueCards.length > 0 ? `Review ${dueCards.length} Kartu SRS` : 'Mulai Latihan Kanji Dojo',
          desc: dueCards.length > 0 ? 'Antrean SM-2 jatuh tempo siap direview sekarang' : `${kanjiPayload.total.toLocaleString('id-ID')} Jōyō Kanji SD–SMA & JLPT N5–N1`,
          badge: dueCards.length > 0 ? `${dueCards.length} Due` : 'Fokus Utama',
          iconName: 'book-open',
          params: dueCards.length > 0 ? { mode: 'srs' } : {}
        },
        {
          id: 'quiz-arena',
          featured: false,
          title: 'Arena & Games',
          desc: 'Mock JLPT 60 soal, Shodō Rush & Defense',
          badge: 'Arcade',
          badgeClass: 'badge-amber',
          iconName: 'zap',
          params: {}
        },
        {
          id: 'kaiwa-dojo',
          featured: false,
          title: 'Lab Percakapan',
          desc: 'Spektrum Keigo ↔ Kasual & Slang',
          badge: `${completedScenarios.length}/${bizList.length}`,
          badgeClass: 'badge-info',
          iconName: 'messageCircle',
          params: {}
        },
        {
          id: 'kanji-writing',
          featured: false,
          title: 'Studio Tulis & Ketik',
          desc: 'Goresan KanjiVG & Ketik Kalimat QWERTY',
          badge: 'Studio',
          badgeClass: 'badge-jlpt-N2',
          iconName: 'pen',
          params: {}
        }
      ].filter((a) => enabledSet.has(a.id));

      container.innerHTML = `
        ${
          !preferences.onboardingDismissed && (profile.xp || 0) === 0
            ? `<section id="onboarding-welcome-banner" class="card mb-4" style="border-left: 4px solid var(--color-primary); background: var(--color-primary-tint);">
                 <div class="flex items-start justify-between gap-4 flex-wrap">
                   <div style="flex: 1; min-width: 240px;">
                     <span class="badge badge-primary mb-2">Selamat Datang · Mulai dalam 30 Detik</span>
                     <h2 class="card-title" style="font-size: 17px;">Pilih Jalur & Preferensi Furigana Anda</h2>
                     <p class="text-xs text-muted mt-1">Semua fitur tetap terbuka kapan saja. Pilih titik awal ternyaman Anda:</p>
                     <div class="flex items-center gap-2 flex-wrap mt-3">
                       <button class="btn btn-sm ${track === 'jlpt' ? 'btn-primary' : ''}" data-onb-track="jlpt">Sertifikasi JLPT (N5–N1)</button>
                       <button class="btn btn-sm ${track === 'school' ? 'btn-primary' : ''}" data-onb-track="school">Sekolah Jepang (SD–SMA)</button>
                       <button class="btn btn-sm ${track === 'business' ? 'btn-primary' : ''}" data-onb-track="business">Bisnis & Keigo</button>
                     </div>
                     <div class="flex items-center gap-2 flex-wrap mt-2">
                       <span class="text-xs text-muted">Furigana:</span>
                       <button class="btn btn-sm ${preferences.furiganaMode === 'always' ? 'btn-soft' : 'btn-ghost'}" data-onb-furi="always">Selalu Tampil</button>
                       <button class="btn btn-sm ${preferences.furiganaMode === 'hover' ? 'btn-soft' : 'btn-ghost'}" data-onb-furi="hover">Hover / Ketuk</button>
                       <button class="btn btn-sm ${preferences.furiganaMode === 'off' ? 'btn-soft' : 'btn-ghost'}" data-onb-furi="off">Sembunyikan</button>
                     </div>
                   </div>
                   <button id="btn-dismiss-onboarding" class="btn btn-primary btn-sm">Mulai Belajar ✓</button>
                 </div>
               </section>`
            : ''
        }

        <!-- Neo-Washi Hero Banner -->
        <section class="hero-washi mb-4">
          <div class="flex items-center justify-between flex-wrap gap-5">
            <div style="flex: 1; min-width: 280px;">
              <div class="flex items-center gap-2 mb-2 flex-wrap">
                <span class="badge badge-primary">Level ${levelInfo.level} · ${escapeHtml(levelInfo.rank.title)}</span>
                <span class="badge jp-serif" style="font-size: 12px; padding: 2px 10px;">${makeRuby(levelInfo.rank.jp, levelInfo.rank.reading)}</span>
                <span class="badge badge-jlpt-${escapeHtml(roadmap.recommendedTier)}">Rekomendasi: JLPT ${escapeHtml(roadmap.recommendedTier)}</span>
              </div>
              <h1 class="page-title" style="font-size: 24px;">Selamat datang di <span class="jp-serif" style="color: var(--color-primary);">日本語道場</span></h1>
              <p class="page-subtitle">
                Total <strong>${profile.xp.toLocaleString('id-ID')} XP</strong> · Butuh <strong>${levelInfo.nextLevelXp - levelInfo.currentLevelXp} XP</strong> lagi menuju Level ${levelInfo.level + 1}.
              </p>
              <div style="max-width: 400px; margin-top: 10px;">
                <div class="flex justify-between text-xs text-muted mb-1">
                  <span>Progres Level ${levelInfo.level}</span>
                  <strong>${levelInfo.currentLevelXp} / ${levelInfo.nextLevelXp} XP (${levelInfo.progressPct}%)</strong>
                </div>
                <div class="progress-track">
                  <div class="progress-fill" style="width: ${levelInfo.progressPct}%;"></div>
                </div>
              </div>
              <div class="flex items-center gap-2 flex-wrap mt-3">
                <button id="btn-quick-session-5m" class="btn btn-primary">
                  ${icon('zap', 15)} Mulai Sesi Cepat (5 Menit)
                </button>
                <span class="text-xs text-muted">5 Kanji SRS + 3 Drill + 1 Kaiwa · <strong>+50 XP</strong></span>
              </div>
            </div>

            <div class="flex items-center gap-4">
              ${renderXpRing(profile.dailyXp || 0, profile.dailyXpGoal || 100)}
              <div class="flex flex-col gap-1">
                <div class="text-xs text-muted font-bold">XP HARI INI</div>
                <div style="font-size: 22px; font-weight: 800; color: var(--color-primary); line-height: 1.1;">
                  ${profile.dailyXp || 0} <span class="text-sm text-muted" style="font-weight: 500;">/ ${profile.dailyXpGoal || 100}</span>
                </div>
                <div class="flex items-center gap-2 mt-1">
                  <span class="badge badge-amber">${icon('flame', 12)} ${profile.streak || 0} hari</span>
                  <span class="badge badge-success">${masteredCount} dikuasai</span>
                </div>
              </div>
              ${dailyGoalMet ? hankoSeal('達成', 'sm') : ''}
            </div>
          </div>
        </section>

        <!-- Asymmetric Bento Quick-Launch Row -->
        <section class="bento-actions mb-4">
          ${quickActions
            .map((a, i) => {
              if (a.featured) {
                return `
                  <button class="bento-tile featured" data-quick-idx="${i}">
                    <div class="flex items-center justify-between gap-2 mb-3">
                      <span style="width: 36px; height: 36px; border-radius: 10px; background: rgba(255,255,255,0.16); color: #FFFFFF; display: flex; align-items: center; justify-content: center;">
                        ${icon(a.iconName, 18)}
                      </span>
                      <span class="badge" style="background: rgba(255,255,255,0.2); color: #FFFFFF; border-color: rgba(255,255,255,0.25);">${escapeHtml(a.badge)}</span>
                    </div>
                    <div>
                      <div style="font-weight: 800; font-size: 15px; color: #FFFFFF;">${escapeHtml(a.title)}</div>
                      <div class="text-xs mt-1" style="color: rgba(255,255,255,0.82);">${escapeHtml(a.desc)}</div>
                    </div>
                  </button>
                `;
              }
              return `
                <button class="bento-tile" data-quick-idx="${i}">
                  <div class="flex items-center justify-between gap-2 mb-3">
                    <span style="width: 34px; height: 34px; border-radius: 9px; background: var(--color-primary-tint); color: var(--color-primary); display: flex; align-items: center; justify-content: center;">
                      ${icon(a.iconName, 17)}
                    </span>
                    <span class="badge ${a.badgeClass}">${escapeHtml(a.badge)}</span>
                  </div>
                  <div>
                    <div style="font-weight: 700; font-size: 14px; color: var(--color-text);">${escapeHtml(a.title)}</div>
                    <div class="text-xs text-muted mt-1">${escapeHtml(a.desc)}</div>
                  </div>
                </button>
              `;
            })
            .join('')}
        </section>

        <!-- Main Asymmetric Bento Split -->
        <div class="grid-dashboard-main">
          <!-- Left Column: Guided 5-Step Roadmap + Monthly Goal Planner + Track Mastery + 90-Day Heatmap -->
          <div class="flex flex-col gap-4">
            <!-- Guided Learning Roadmap (Strictly Non-Locking!) -->
            <section class="card card-compact">
              <div class="card-header" style="margin-bottom: 10px;">
                <div>
                  <h2 class="card-title">${icon('map', 16)} Alur Belajar Terpandu · JLPT ${escapeHtml(roadmap.recommendedTier)}</h2>
                  <p class="card-subtitle">Panduan 5 langkah (bebas lompat ke level mana saja — tidak ada kunci/padlock).</p>
                </div>
                <button id="btn-dash-assessment" class="btn btn-soft btn-sm">Tes Asesmen ${escapeHtml(roadmap.recommendedTier)} →</button>
              </div>
              <div class="flex flex-col gap-2">
                ${roadmap.steps
                  .map(
                    (s) => `
                    <div class="card-inset flex items-center justify-between gap-3 flex-wrap" style="padding: 9px 12px; border-color: ${s.status === 'recommended' ? 'var(--color-primary)' : 'var(--color-border)'}; background: ${s.status === 'recommended' ? 'var(--color-primary-tint)' : 'var(--color-surface-subtle)'};">
                      <div class="flex items-center gap-3" style="flex: 1; min-width: 220px;">
                        <span class="badge ${s.done ? 'badge-success' : s.status === 'recommended' ? 'badge-primary' : ''}" style="min-width: 26px; justify-content: center;">${s.done ? '✓' : s.stepNum}</span>
                        <div style="min-width: 0; flex: 1;">
                          <div class="flex items-center gap-2 flex-wrap">
                            <strong style="font-size: 13px;">${escapeHtml(s.title)}</strong>
                            <span class="badge ${s.badgeCls}" style="font-size: 10px;">${escapeHtml(s.badgeText)}</span>
                          </div>
                          <div class="text-xs text-muted">${escapeHtml(s.desc)}</div>
                        </div>
                      </div>
                      <button class="btn btn-sm ${s.status === 'recommended' ? 'btn-primary' : ''}" data-roadmap-step="${s.id}">${escapeHtml(s.cta)}</button>
                    </div>
                  `
                  )
                  .join('')}
              </div>
            </section>

            <!-- Monthly Goal & Milestone Planner -->
            ${
              planEval
                ? `<section class="card card-compact">
                     <div class="card-header" style="margin-bottom: 10px;">
                       <div>
                         <div class="flex items-center gap-2 flex-wrap">
                           <h2 class="card-title">${icon('clock', 16)} Target Belajar Bulanan</h2>
                           <span class="badge ${planEval.statusCls}">${escapeHtml(planEval.statusLabel)}</span>
                         </div>
                         <p class="card-subtitle">${escapeHtml(planEval.title)} · Target aktif: <strong>${escapeHtml(planEval.activeMilestone.label)}</strong></p>
                       </div>
                       <button id="btn-open-planner" class="btn btn-sm">Atur Target</button>
                     </div>

                     <div class="callout mb-3 text-xs">
                       <strong>Kecepatan Harian Dibutuhkan:</strong> ${escapeHtml(planEval.dailyPaceText)}
                     </div>

                     <div class="grid-3" style="gap: 10px;">
                       <div class="card-inset" style="padding: 9px 11px;">
                         <div class="flex justify-between text-xs mb-1"><span class="text-muted">Kanji SRS</span><strong>${planEval.currentKanji}/${planEval.activeMilestone.kanjiTarget}</strong></div>
                         <div class="progress-track"><div class="progress-fill" style="width: ${planEval.activeMilestone.kPct}%;"></div></div>
                       </div>
                       <div class="card-inset" style="padding: 9px 11px;">
                         <div class="flex justify-between text-xs mb-1"><span class="text-muted">Tata Bahasa</span><strong>${planEval.currentGrammar}/${planEval.activeMilestone.grammarTarget}</strong></div>
                         <div class="progress-track"><div class="progress-fill success" style="width: ${planEval.activeMilestone.gPct}%;"></div></div>
                       </div>
                       <div class="card-inset" style="padding: 9px 11px;">
                         <div class="flex justify-between text-xs mb-1"><span class="text-muted">Percakapan</span><strong>${planEval.currentScenarios}/${planEval.activeMilestone.scenarioTarget}</strong></div>
                         <div class="progress-track"><div class="progress-fill amber" style="width: ${planEval.activeMilestone.sPct}%;"></div></div>
                       </div>
                     </div>
                   </section>`
                : ''
            }

            <!-- Track Mastery Breakdown -->
            <section class="card card-compact">
              <div class="card-header" style="margin-bottom: 10px;">
                <div>
                  <h2 class="card-title">${escapeHtml(breakdownTitle)}</h2>
                  <p class="card-subtitle">Klik level mana saja untuk langsung berlatih.</p>
                </div>
                <span class="badge badge-primary">${trackedCount} di SRS</span>
              </div>
              <div class="flex flex-col gap-2">
                ${breakdownRows
                  .map(
                    (row, idx) => `
                    <div data-breakdown-idx="${idx}" style="padding: 9px 12px; border-radius: 10px; border: 1px solid var(--color-border); background: var(--color-surface-subtle); cursor: pointer;">
                      <div class="flex items-center justify-between gap-2 mb-1">
                        <div class="flex items-center gap-2">
                          <span class="badge ${row.badgeCls}" style="min-width: 44px; justify-content: center;">${escapeHtml(row.badge)}</span>
                          <strong style="font-size: 13px;">${escapeHtml(row.label)}</strong>
                        </div>
                        <span class="text-xs text-muted">${escapeHtml(row.meta)} · <strong>${row.pct}%</strong></span>
                      </div>
                      <div class="progress-track">
                        <div class="progress-fill ${row.pct >= 75 ? 'success' : ''}" style="width: ${row.pct}%;"></div>
                      </div>
                    </div>
                  `
                  )
                  .join('')}
              </div>
            </section>

            <!-- 90-Day Activity Heatmap -->
            <section class="card card-compact">
              <div class="card-header" style="margin-bottom: 10px;">
                <div>
                  <h2 class="card-title">Peta Aktivitas 90 Hari</h2>
                  <p class="card-subtitle">Aktif pada <strong>${activeDaysCount} hari</strong> dalam 13 minggu terakhir.</p>
                </div>
                <div class="flex items-center gap-1 text-xs text-muted">
                  <span>Sedikit</span>
                  <span class="heatmap-cell" style="width:12px;height:12px;" data-level="0"></span>
                  <span class="heatmap-cell" style="width:12px;height:12px;" data-level="1"></span>
                  <span class="heatmap-cell" style="width:12px;height:12px;" data-level="2"></span>
                  <span class="heatmap-cell" style="width:12px;height:12px;" data-level="3"></span>
                  <span class="heatmap-cell" style="width:12px;height:12px;" data-level="4"></span>
                  <span>Banyak</span>
                </div>
              </div>
              <div class="flex items-center justify-between gap-4 flex-wrap">
                <div class="heatmap-grid" aria-label="Activity Heatmap 90 Hari">
                  ${heatmapDays.map((d) => `<div class="heatmap-cell" data-level="${d.level}" title="${escapeHtml(d.label)}"></div>`).join('')}
                </div>
                <div class="flex flex-col gap-2" style="flex: 1; min-width: 170px;">
                  <div class="card-inset" style="padding: 9px 12px;">
                    <div class="text-xs text-muted">Total XP 90 Hari</div>
                    <div style="font-size: 17px; font-weight: 800; color: var(--color-primary);">${heatmapDays.reduce((s, d) => s + d.xp, 0).toLocaleString('id-ID')} XP</div>
                  </div>
                  <div class="card-inset" style="padding: 9px 12px;">
                    <div class="text-xs text-muted">Konsistensi Belajar</div>
                    <div style="font-size: 15px; font-weight: 800;">${activeDaysCount} / 91 hari <span class="text-xs text-muted">(${Math.round((activeDaysCount / 91) * 100)}%)</span></div>
                  </div>
                </div>
              </div>
            </section>
          </div>

          <!-- Right Column: Daily Quests + Compact Snapshot -->
          <div class="flex flex-col gap-4">
            <section class="card card-compact">
              <div class="card-header" style="margin-bottom: 10px;">
                <div>
                  <h2 class="card-title">${icon('trophy', 16)} Misi Harian</h2>
                  <p class="card-subtitle">Selesaikan untuk bonus XP & konsistensi.</p>
                </div>
                <span class="badge badge-amber">${(dailyQuests.items || []).filter((q) => q.claimed).length}/3 Selesai</span>
              </div>
              <div class="flex flex-col gap-2">
                ${(dailyQuests.items || [])
                  .map((q) => {
                    const pct = Math.min(100, Math.round(((q.progress || 0) / q.target) * 100));
                    const canGo = enabledSet.has(q.moduleId);
                    return `
                      <div style="padding: 11px 13px; border-radius: 11px; border: 1px solid ${q.claimed ? 'rgba(16, 185, 129, 0.35)' : 'var(--color-border)'}; background: ${q.claimed ? 'var(--color-success-soft)' : 'var(--color-surface-subtle)'};">
                        <div class="flex items-center justify-between gap-2 mb-1">
                          <strong style="font-size: 13px;">${escapeHtml(q.title)}</strong>
                          <span class="badge ${q.claimed ? 'badge-success' : 'badge-amber'}">${q.claimed ? 'Selesai ✓' : `+${q.rewardXp} XP`}</span>
                        </div>
                        <div class="flex items-center justify-between gap-3 mt-2">
                          <div style="flex: 1;">
                            <div class="progress-track">
                              <div class="progress-fill ${q.claimed ? 'success' : 'amber'}" style="width: ${pct}%;"></div>
                            </div>
                          </div>
                          <span class="text-xs font-bold">${q.progress || 0}/${q.target}</span>
                          ${!q.claimed && canGo ? `<button class="btn btn-sm btn-soft" data-quest-nav="${q.moduleId}">Mulai</button>` : ''}
                        </div>
                      </div>
                    `;
                  })
                  .join('')}
              </div>
            </section>

            <section class="card card-compact">
              <div class="card-header" style="margin-bottom: 10px;">
                <h2 class="card-title">Ringkasan Progres Dojo</h2>
              </div>
              <div class="grid-2" style="gap: 10px;">
                <div class="card-inset" style="padding: 11px 13px;">
                  <div class="text-xs text-muted">Kanji di SRS</div>
                  <div style="font-size: 20px; font-weight: 800; margin-top: 2px;">${trackedCount}</div>
                  <div class="text-xs text-muted">${dueCards.length} jatuh tempo</div>
                </div>
                <div class="card-inset" style="padding: 11px 13px;">
                  <div class="text-xs text-muted">Tata Bahasa</div>
                  <div style="font-size: 20px; font-weight: 800; margin-top: 2px;">${completedGrammar.length}<span class="text-sm text-muted" style="font-weight: 500;">/${grammarList.length}</span></div>
                  <div class="text-xs text-muted">JLPT N5–N1</div>
                </div>
                <div class="card-inset" style="padding: 11px 13px;">
                  <div class="text-xs text-muted">Lab Percakapan</div>
                  <div style="font-size: 20px; font-weight: 800; margin-top: 2px;">${completedScenarios.length}<span class="text-sm text-muted" style="font-weight: 500;">/${bizList.length}</span></div>
                  <div class="text-xs text-muted">Skenario selesai</div>
                </div>
                <div class="card-inset" style="padding: 11px 13px;">
                  <div class="text-xs text-muted">Rekor Game</div>
                  <div style="font-size: 20px; font-weight: 800; margin-top: 2px;">${Math.max(state.highScores?.shodoRush || 0, state.highScores?.kanjiDefense || 0)}</div>
                  <div class="text-xs text-muted">Skor tertinggi</div>
                </div>
              </div>
            </section>
          </div>
        </div>

        <!-- Monthly Goal Planner Configuration Modal -->
        ${
          showPlanModal && monthlyPlan
            ? `<div id="planner-modal-backdrop" class="modal-backdrop" role="dialog" aria-modal="true" aria-label="Pengaturan Target Belajar Bulanan">
                 <div class="modal-dialog" style="max-width: 640px; padding: 24px;">
                   <div class="flex items-center justify-between mb-3">
                     <h3 class="card-title" style="font-size: 17px;">Pengaturan Target Belajar Bulanan</h3>
                     <button id="btn-close-planner" class="btn btn-ghost btn-icon">${icon('x', 16)}</button>
                   </div>

                   <div class="text-xs font-bold text-muted mb-2">PRESET CEPAT (1-KLIK)</div>
                   <div class="grid-3 mb-4" style="gap: 8px;">
                     <button class="btn btn-sm ${monthlyPlan.presetId === 'santai-6m' ? 'btn-primary' : ''}" data-plan-preset="santai-6m">Santai 6 Bulan N5→N4</button>
                     <button class="btn btn-sm ${monthlyPlan.presetId === 'intensif-3m' ? 'btn-primary' : ''}" data-plan-preset="intensif-3m">Intensif 3 Bulan JLPT</button>
                     <button class="btn btn-sm ${monthlyPlan.presetId === 'bisnis-2m' ? 'btn-primary' : ''}" data-plan-preset="bisnis-2m">Fokus Kerja 2 Bulan</button>
                   </div>

                   <div class="text-xs font-bold text-muted mb-2">SESUAIKAN MILESTONE BULANAN</div>
                   <div class="flex flex-col gap-2 mb-4" style="max-height: 280px; overflow-y: auto;">
                     ${monthlyPlan.milestones
                       .map(
                         (m, i) => `
                         <div class="card-inset" style="padding: 10px 12px;">
                           <div class="flex items-center gap-2 mb-2">
                             <input class="input" data-ms-field="label" data-ms-idx="${i}" value="${escapeHtml(m.label)}" style="flex: 1.5; padding: 6px 9px; font-size: 12.5px;" />
                             <input class="input" type="date" data-ms-field="targetDate" data-ms-idx="${i}" value="${escapeHtml(m.targetDate)}" style="width: 140px; padding: 6px 8px; font-size: 12px;" />
                           </div>
                           <div class="grid-3" style="gap: 8px;">
                             <label class="text-xs text-muted">Kanji SRS
                               <input class="input mt-1" type="number" min="10" max="2136" data-ms-field="kanjiTarget" data-ms-idx="${i}" value="${m.kanjiTarget}" style="padding: 5px 8px;" />
                             </label>
                             <label class="text-xs text-muted">Tata Bahasa
                               <input class="input mt-1" type="number" min="1" max="30" data-ms-field="grammarTarget" data-ms-idx="${i}" value="${m.grammarTarget}" style="padding: 5px 8px;" />
                             </label>
                             <label class="text-xs text-muted">Percakapan
                               <input class="input mt-1" type="number" min="1" max="30" data-ms-field="scenarioTarget" data-ms-idx="${i}" value="${m.scenarioTarget}" style="padding: 5px 8px;" />
                             </label>
                           </div>
                         </div>
                       `
                       )
                       .join('')}
                   </div>

                   <div class="flex justify-end gap-2">
                     <button id="btn-cancel-planner" class="btn">Batal</button>
                     <button id="btn-save-planner" class="btn btn-primary">Simpan Target Bulanan</button>
                   </div>
                 </div>
               </div>`
            : ''
        }
      `;

      // Bind Onboarding Welcome Banner & Quick 5-Minute Session
      container.querySelectorAll('[data-onb-track]').forEach((btn) => {
        btn.addEventListener('click', () => {
          store.setPreference('activeTrack', btn.dataset.onbTrack);
        });
      });
      container.querySelectorAll('[data-onb-furi]').forEach((btn) => {
        btn.addEventListener('click', () => {
          store.setPreference('furiganaMode', btn.dataset.onbFuri);
        });
      });
      container.querySelector('#btn-dismiss-onboarding')?.addEventListener('click', () => {
        store.setPreference('onboardingDismissed', true);
        showToast('Pengaturan awal tersimpan! Selamat berlatih.', 'success');
      });

      container.querySelector('#btn-quick-session-5m')?.addEventListener('click', () => {
        openQuickSessionModal({ appContext, onComplete: () => render() });
      });

      // Bind Quick Actions
      container.querySelectorAll('[data-quick-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = quickActions[Number(btn.dataset.quickIdx)];
          if (item) navigate(item.id, item.params);
        });
      });

      // Bind Guided Roadmap steps & Assessment
      container.querySelector('#btn-dash-assessment')?.addEventListener('click', () => {
        openAssessmentModal({ tier: roadmap.recommendedTier, appContext, onComplete: () => render() });
      });

      container.querySelectorAll('[data-roadmap-step]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const step = roadmap.steps.find((s) => s.id === btn.dataset.roadmapStep);
          if (!step) return;
          if (step.action === 'assessment') {
            openAssessmentModal({ tier: roadmap.recommendedTier, appContext, onComplete: () => render() });
          } else if (enabledSet.has(step.moduleId)) {
            navigate(step.moduleId, step.params);
          }
        });
      });

      // Bind Planner Modal
      container.querySelector('#btn-open-planner')?.addEventListener('click', () => {
        showPlanModal = true;
        render();
      });
      container.querySelector('#btn-close-planner')?.addEventListener('click', () => { showPlanModal = false; render(); });
      container.querySelector('#btn-cancel-planner')?.addEventListener('click', () => { showPlanModal = false; render(); });
      container.querySelectorAll('[data-plan-preset]').forEach((btn) => {
        btn.addEventListener('click', () => {
          store.setMonthlyPlan(createStarterMonthlyPlan(btn.dataset.planPreset));
          showToast('Preset target bulanan diterapkan!');
          render();
        });
      });
      container.querySelector('#btn-save-planner')?.addEventListener('click', () => {
        const updated = JSON.parse(JSON.stringify(store.getState().monthlyPlan));
        container.querySelectorAll('[data-ms-field]').forEach((inp) => {
          const i = Number(inp.dataset.msIdx);
          const field = inp.dataset.msField;
          if (!updated.milestones[i]) return;
          updated.milestones[i][field] = inp.type === 'number' ? Math.max(1, Number(inp.value) || 1) : inp.value;
        });
        updated.presetId = 'custom';
        store.setMonthlyPlan(updated);
        showPlanModal = false;
        showToast('Target Belajar Bulanan disimpan!');
        render();
      });

      // Bind breakdown rows & quests
      container.querySelectorAll('[data-breakdown-idx]').forEach((el) => {
        el.addEventListener('click', () => {
          const row = breakdownRows[Number(el.dataset.breakdownIdx)];
          if (row && enabledSet.has(row.moduleId)) navigate(row.moduleId, row.params);
        });
      });

      container.querySelectorAll('[data-quest-nav]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const targetId = btn.dataset.questNav;
          navigate(targetId, targetId === 'kanji-dojo' ? { mode: 'srs' } : {});
        });
      });
    }

    render();
    unsubStore = store.subscribe(() => render());
  },

  unmount() {
    if (unsubStore) {
      unsubStore();
      unsubStore = null;
    }
  },

  getSummaryStats(store) {
    const profile = store.getState().profile;
    return {
      label: 'Total XP',
      value: `${profile.xp || 0} XP`,
      progress: Math.min(100, Math.round(((profile.dailyXp || 0) / (profile.dailyXpGoal || 100)) * 100))
    };
  }
};
