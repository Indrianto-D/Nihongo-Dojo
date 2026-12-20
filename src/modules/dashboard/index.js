/**
 * Module: Dashboard & Gamification Hub (dashboard)
 * Living Dojo Command Center with:
 * - Animated SVG Dojo Rank Emblem + Obi Belt + XP Ring + Dynamic Streak Lantern + Daily Goal Ring
 * - 4-Card Visual Quick-Launch Command Bento (Daily Review, Quick Session, Weakest Skill, Next Roadmap Lesson)
 * - Guided 5-Step Roadmap + Diagnostic Assessment + Monthly Goal & Milestone Planner
 * - Animated Track Mastery Breakdown + 90-Day Activity Heatmap with Floating Tooltips & 7-Day Sparkline
 * - Daily Quests + Quick Play Mini-Games + Compact Dojo Snapshot
 */
import { buildHeatmapDays, calculateLevelInfo } from '../../core/gamification.js';
import { getCardStatus, getDueCards } from '../../core/srs.js';
import { escapeHtml, makeRuby } from '../../core/furigana.js';
import { hankoSeal, icon, svgHeroOrnaments, svgKanjiWatermark } from '../../core/icons.js';
import { evaluateGuidedRoadmap, evaluateMonthlyPlan, JLPT_TIERS } from '../../core/roadmapEngine.js';
import { openAssessmentModal } from '../../core/assessmentModal.js';
import { openQuickSessionModal } from '../../core/quickSessionModal.js';
import { createStarterMonthlyPlan } from '../../core/store.js';
import {
  ensureDashboardStyles,
  getRankVisualMeta,
  svgActionIllustration,
  svgDailyGoalRing,
  svgDojoRankEmblem,
  svgMiniRadialPct,
  svgStreakLantern,
  svgWeeklySparkBars
} from './dashboardVisuals.js';

let unsubStore = null;
let tooltipEl = null;

function formatIndoDate(dateStr) {
  try {
    const dt = new Date(`${dateStr}T00:00:00`);
    return dt.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return dateStr;
  }
}

function getIntensityLabel(level) {
  if (level >= 4) return 'Sangat Aktif';
  if (level === 3) return 'Aktif';
  if (level === 2) return 'Stabil';
  if (level === 1) return 'Ringan';
  return 'Istirahat';
}

function getOrCreateTooltip() {
  if (tooltipEl && document.body.contains(tooltipEl)) return tooltipEl;
  tooltipEl = document.createElement('div');
  tooltipEl.id = 'dash-floating-tooltip';
  tooltipEl.className = 'dash-tooltip';
  tooltipEl.setAttribute('role', 'tooltip');
  document.body.appendChild(tooltipEl);
  return tooltipEl;
}

function hideTooltip() {
  if (tooltipEl) tooltipEl.classList.remove('visible');
}

function positionTooltip(targetEl, html) {
  const tip = getOrCreateTooltip();
  tip.innerHTML = html;
  const rect = targetEl.getBoundingClientRect();
  const x = Math.max(84, Math.min(window.innerWidth - 84, rect.left + rect.width / 2));
  const y = Math.max(46, rect.top);
  tip.style.left = `${x}px`;
  tip.style.top = `${y}px`;
  tip.classList.add('visible');
}

export default {
  id: 'dashboard',
  title: 'Dashboard',
  icon: 'home',

  async mount(container, appContext) {
    const { store, dataLoader, navigate, showToast } = appContext;
    ensureDashboardStyles();

    const [kanjiPayload, grammarList, bizList] = await Promise.all([
      dataLoader.loadKanji(),
      dataLoader.loadGrammar(),
      dataLoader.loadBizScenarios()
    ]);

    const kanjiItems = kanjiPayload.items || [];
    let showPlanModal = false;

    function resolveWeakestAction(state, roadmap, enabledSet, mistakeCount, leechCount) {
      if (mistakeCount > 0 && enabledSet.has('quiz-arena')) {
        return {
          badge: `${mistakeCount} keliru`,
          badgeCls: 'alert',
          pulse: true,
          isAlert: true,
          title: 'Klinik Kelemahan',
          sub: 'Latih ulang soal kuis yang pernah keliru',
          cta: 'Perbaiki Sekarang',
          run: () => navigate('quiz-arena', { tab: 'clinic', quickStart: true })
        };
      }
      if (leechCount > 0 && enabledSet.has('kanji-writing')) {
        return {
          badge: `${leechCount} leech`,
          badgeCls: 'alert',
          pulse: true,
          isAlert: true,
          title: 'Kanji Sulit (Leech)',
          sub: 'Latih tulis kanji yang paling sering terlupa',
          cta: 'Tulis Kanji Sulit',
          run: () => navigate('kanji-writing', { filter: 'LEECH' })
        };
      }
      const candidates = roadmap.steps.filter((s) => !s.done && (s.action === 'assessment' || enabledSet.has(s.moduleId)));
      const weakest = candidates.sort((a, b) => (a.progressPct || 0) - (b.progressPct || 0))[0] || roadmap.steps[0];
      return {
        badge: `${weakest.progressPct || 0}%`,
        badgeCls: 'amber',
        pulse: false,
        isAlert: false,
        title: 'Fokus Keterampilan',
        sub: weakest.title,
        cta: weakest.cta,
        run: () => {
          if (weakest.action === 'assessment') {
            openAssessmentModal({ tier: roadmap.recommendedTier, appContext, onComplete: () => render() });
          } else if (enabledSet.has(weakest.moduleId)) {
            navigate(weakest.moduleId, weakest.params);
          }
        }
      };
    }

    function render() {
      hideTooltip();
      const state = store.getState();
      const { profile, preferences, srs, completedGrammar, completedScenarios, dailyQuests, monthlyPlan } = state;
      const track = preferences.activeTrack || 'jlpt';
      const levelInfo = calculateLevelInfo(profile.xp);
      const rankMeta = getRankVisualMeta(levelInfo.level);
      const dueCards = getDueCards(srs);
      const trackedCount = Object.keys(srs).length;
      const masteredCount = Object.values(srs).filter((c) => getCardStatus(c) === 'mastered').length;
      const heatmapDays = buildHeatmapDays(profile.activityLog, 91);
      const activeDaysCount = heatmapDays.filter((d) => d.xp > 0).length;
      const dailyGoalMet = (profile.dailyXp || 0) >= (profile.dailyXpGoal || 100);

      const roadmap = evaluateGuidedRoadmap(state, { kanjiItems, grammarList });
      const planEval = evaluateMonthlyPlan(monthlyPlan, state);
      const enabledSet = new Set(preferences.enabledModules || []);
      const mistakeCount = (state.mistakeBank || []).length;
      const leechCount = Object.values(srs).filter((c) => (c.lapses || 0) >= 3).length;

      const weakestAction = resolveWeakestAction(state, roadmap, enabledSet, mistakeCount, leechCount);
      const nextRoadmapStep = roadmap.steps.find((s) => s.status === 'recommended') || roadmap.steps[roadmap.steps.length - 1];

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
          return {
            badge: t.key,
            badgeCls: 'badge-primary',
            label: `${t.label} · ${t.tag}`,
            meta: `${learned}/${subset.length} kanji`,
            tipDetail: `${learned} dari ${subset.length} kanji dipelajari`,
            pct,
            moduleId: 'kanji-dojo',
            params: { school_tier: t.key }
          };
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
          {
            badge: '漢字',
            badgeCls: 'badge-primary',
            label: 'Kanji Inti Bisnis & Kantor',
            meta: `${learnedBiz}/${bizKanji.length} kanji`,
            tipDetail: `${learnedBiz} dari ${bizKanji.length} kanji bisnis di SRS`,
            pct: bizKanji.length ? Math.round((learnedBiz / bizKanji.length) * 100) : 0,
            moduleId: 'kanji-dojo',
            params: { businessOnly: true }
          },
          ...categories.map((cat) => {
            const total = bizList.filter((s) => s.category === cat.key).length;
            const done = bizList.filter((s) => s.category === cat.key && completedScenarios.includes(s.id)).length;
            return {
              badge: cat.badge,
              badgeCls: 'badge-amber',
              label: cat.label,
              meta: `${done}/${total} skenario`,
              tipDetail: `${done} dari ${total} skenario percakapan selesai`,
              pct: total ? Math.round((done / total) * 100) : 0,
              moduleId: 'kaiwa-dojo',
              params: { category: cat.key }
            };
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
          return {
            badge: lvl,
            badgeCls: `badge-jlpt-${lvl}`,
            label: `Sertifikasi JLPT ${lvl}`,
            meta: `Kanji ${kLearned}/${kSub.length} · Grammar ${gDone}/${gSub.length}`,
            tipDetail: `Kanji ${kLearned}/${kSub.length} · Tata Bahasa ${gDone}/${gSub.length}`,
            pct: totalUnits ? Math.round((doneUnits / totalUnits) * 100) : 0,
            moduleId: 'kanji-dojo',
            params: { jlpt: lvl }
          };
        });
      }

      const avgTrackPct = breakdownRows.length
        ? Math.round(breakdownRows.reduce((acc, r) => acc + r.pct, 0) / breakdownRows.length)
        : 0;

      const nowMs = Date.now();
      const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
      const needsBackupReminder =
        ((profile.xp || 0) >= 150 || trackedCount >= 20) &&
        (!preferences.lastBackupAt || nowMs - preferences.lastBackupAt > sevenDaysMs) &&
        (!preferences.backupReminderDismissedAt || nowMs - preferences.backupReminderDismissedAt > sevenDaysMs);

      const miniGames = [
        { id: 'forge', kanji: '鍛', title: 'Kanji Forge', sub: 'Rakit Radikal', grad: 'linear-gradient(135deg, #13857C, #0C5C56)' },
        { id: 'konbini', kanji: '客', title: 'Shift Konbini', sub: 'Respon Keigo', grad: 'linear-gradient(135deg, #C84B31, #A63B24)' },
        { id: 'defense', kanji: '防', title: 'Typing Defense', sub: 'Ketik Kana', grad: 'linear-gradient(135deg, #3D5A6C, #273C49)' },
        { id: 'shiritori', kanji: '尻', title: 'Shiritori Duel', sub: 'Sambung Kata', grad: 'linear-gradient(135deg, #0F766E, #1E4E5A)' },
        { id: 'detective', kanji: '助', title: 'Detektif Partikel', sub: 'Cari Salah', grad: 'linear-gradient(135deg, #2D4554, #1B2D38)' },
        { id: 'shodo', kanji: '書', title: 'Shodō Rush', sub: 'Tulis Cepat', grad: 'linear-gradient(135deg, #B46A28, #8C511D)' }
      ];

      const total90Xp = heatmapDays.reduce((s, d) => s + d.xp, 0);
      const dailyRemaining = Math.max(0, (profile.dailyXpGoal || 100) - (profile.dailyXp || 0));

      container.innerHTML = `
        <div class="dash-cc">
          ${
            !preferences.onboardingDismissed && (profile.xp || 0) === 0
              ? `<section id="onboarding-welcome-banner" class="card mb-4 tab-stage-enter" style="border-left: 3px solid var(--color-primary);">
                   <div class="flex items-start justify-between gap-4 flex-wrap">
                     <div style="flex: 1; min-width: 240px;">
                       <div class="text-xs font-bold" style="color: var(--color-primary); letter-spacing: 0.04em;">SELAMAT DATANG</div>
                       <h2 class="card-title mt-1" style="font-size: 16px;">Atur tampilan Furigana sebelum mulai</h2>
                       <p class="text-xs text-muted mt-1">Gunakan pemilih jalur di bilah atas kapan saja untuk beralih antara SD–SMA, JLPT, atau Bisnis.</p>
                       <div class="flex items-center gap-2 flex-wrap mt-3">
                         <span class="text-xs text-muted">Furigana:</span>
                         <button class="btn btn-sm ${preferences.furiganaMode === 'always' ? 'btn-primary' : ''}" data-onb-furi="always">Selalu Tampil</button>
                         <button class="btn btn-sm ${preferences.furiganaMode === 'hover' ? 'btn-primary' : ''}" data-onb-furi="hover">Hover / Ketuk</button>
                         <button class="btn btn-sm ${preferences.furiganaMode === 'off' ? 'btn-primary' : ''}" data-onb-furi="off">Sembunyikan</button>
                       </div>
                     </div>
                     <button id="btn-dismiss-onboarding" class="btn btn-primary btn-sm">Mulai Belajar ✓</button>
                   </div>
                 </section>`
              : ''
          }

          ${
            needsBackupReminder
              ? `<section class="card card-compact mb-4 flex items-center justify-between gap-3 flex-wrap" style="border-left: 3px solid var(--color-amber);">
                   <div>
                     <strong style="font-size: 13.5px;">Cadangkan Progres Belajar Anda</strong>
                     <div class="text-xs text-muted">Data tersimpan lokal (${profile.xp} XP · ${trackedCount} kanji SRS). Ekspor JSON secara berkala.</div>
                   </div>
                   <div class="flex items-center gap-2">
                     <button id="btn-dash-backup-go" class="btn btn-primary btn-sm">Backup Sekarang</button>
                     <button id="btn-dash-backup-dismiss" class="btn btn-ghost btn-sm">Nanti</button>
                   </div>
                 </section>`
              : ''
          }

          <!-- Living Dojo Command Hero -->
          <section class="hero-washi mb-4 tab-stage-enter">
            ${svgHeroOrnaments()}
            ${svgKanjiWatermark('道')}
            <div class="dash-hero-grid">
              <div class="dash-hero-identity">
                ${svgDojoRankEmblem(levelInfo)}
                <div class="dash-hero-meta">
                  <div class="dash-hero-kicker">
                    <strong style="color: var(--color-text);">${escapeHtml(levelInfo.rank.title)}</strong>
                    <span class="jp-serif" style="color: var(--color-primary); font-size: 13.5px; font-weight: 700;">${makeRuby(levelInfo.rank.jp, levelInfo.rank.reading)}</span>
                    <span class="dash-belt-tag">${escapeHtml(rankMeta.beltName)}</span>
                    <span>· Target JLPT ${escapeHtml(roadmap.recommendedTier)}</span>
                  </div>
                  <h1 class="page-title" style="font-size: 24px; margin: 0;">Komando <span class="jp-serif" style="color: var(--color-primary);">日本語道場</span></h1>
                  <div class="dash-hero-xp-bar">
                    <div class="flex justify-between text-xs text-muted mb-1">
                      <span>${levelInfo.currentLevelXp} / ${levelInfo.nextLevelXp} XP ke Lv.${levelInfo.level + 1}</span>
                      <strong>${masteredCount} kanji dikuasai · ${levelInfo.progressPct}%</strong>
                    </div>
                    <div class="dash-hero-xp-track">
                      <div class="dash-hero-xp-fill" style="width: ${levelInfo.progressPct}%;"></div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="dash-hero-right">
                ${svgStreakLantern(profile.streak, preferences.vacationMode)}
                ${svgDailyGoalRing(profile.dailyXp, profile.dailyXpGoal)}
                ${dailyGoalMet ? hankoSeal('達成', 'md') : ''}
              </div>
            </div>
          </section>

          <!-- 4-Card Visual Quick-Launch Command Bento -->
          <section class="dash-cmd-grid mb-4 stagger-in" aria-label="Aksi Cepat Dojo">
            <button id="btn-hero-review" class="dash-cmd-card is-primary">
              <div class="dash-cmd-top">
                ${svgActionIllustration('review')}
                <span class="dash-pulse-badge ${dueCards.length > 0 ? 'alert' : ''}">
                  ${dueCards.length > 0 ? '<span class="dash-pulse-dot"></span>' : ''}
                  ${dueCards.length > 0 ? `${dueCards.length} jatuh tempo` : 'Siap belajar'}
                </span>
              </div>
              <div class="dash-cmd-body">
                <div class="dash-cmd-title">${dueCards.length > 0 ? 'Review Harian SRS' : 'Mulai Latihan Kanji'}</div>
                <div class="dash-cmd-sub">${dueCards.length > 0 ? 'Segarkan ingatan kartu SRS yang jatuh tempo hari ini.' : `${trackedCount} kanji aktif di dek SRS Anda.`}</div>
              </div>
              <div class="dash-cmd-foot">
                <span>Buka Kanji Dojo</span>
                <span class="dash-cmd-arrow">→</span>
              </div>
            </button>

            <button id="btn-quick-session-5m" class="dash-cmd-card">
              <div class="dash-cmd-top">
                ${svgActionIllustration('quick')}
                <span class="dash-pulse-badge amber">${dailyRemaining > 0 ? `+${dailyRemaining} XP lagi` : 'Target tercapai'}</span>
              </div>
              <div class="dash-cmd-body">
                <div class="dash-cmd-title">Sesi Cepat 5 Menit</div>
                <div class="dash-cmd-sub">Latihan kilat campuran Kanji, Grammar & Kosakata.</div>
              </div>
              <div class="dash-cmd-foot">
                <span>Mulai Sesi Kilat</span>
                <span class="dash-cmd-arrow">→</span>
              </div>
            </button>

            <button id="btn-cmd-weakest" class="dash-cmd-card ${weakestAction.isAlert ? 'is-alert' : ''}">
              <div class="dash-cmd-top">
                ${svgActionIllustration('weakest')}
                <span class="dash-pulse-badge ${weakestAction.badgeCls}">
                  ${weakestAction.pulse ? '<span class="dash-pulse-dot"></span>' : ''}
                  ${escapeHtml(weakestAction.badge)}
                </span>
              </div>
              <div class="dash-cmd-body">
                <div class="dash-cmd-title">${escapeHtml(weakestAction.title)}</div>
                <div class="dash-cmd-sub">${escapeHtml(weakestAction.sub)}</div>
              </div>
              <div class="dash-cmd-foot">
                <span>${escapeHtml(weakestAction.cta)}</span>
                <span class="dash-cmd-arrow">→</span>
              </div>
            </button>

            <button id="btn-cmd-next-roadmap" class="dash-cmd-card">
              <div class="dash-cmd-top">
                ${svgActionIllustration('roadmap')}
                <span class="dash-pulse-badge">Langkah ${nextRoadmapStep.stepNum}/${roadmap.totalSteps}</span>
              </div>
              <div class="dash-cmd-body">
                <div class="dash-cmd-title">${escapeHtml(nextRoadmapStep.title)}</div>
                <div class="dash-cmd-sub">${escapeHtml(nextRoadmapStep.desc)}</div>
              </div>
              <div class="dash-cmd-foot">
                <span>${escapeHtml(nextRoadmapStep.cta)}</span>
                <span class="dash-cmd-arrow">→</span>
              </div>
            </button>
          </section>

          <!-- Asymmetric 2-Column Command Grid (65% Left Focus, 35% Right Rail) -->
          <div class="grid-dashboard-main tab-stage-enter">
            <!-- Left Column (65%) -->
            <div class="flex flex-col gap-4 stagger-in">
              <!-- Guided 5-Step Roadmap -->
              <section class="card card-compact section-banner-asanoha">
                ${svgKanjiWatermark('歩')}
                <div class="card-header" style="margin-bottom: 10px;">
                  <div>
                    <h2 class="card-title">${icon('map', 16)} Alur Belajar · JLPT ${escapeHtml(roadmap.recommendedTier)}</h2>
                    <p class="card-subtitle">${roadmap.completedSteps}/${roadmap.totalSteps} langkah selesai untuk target saat ini.</p>
                  </div>
                  <button id="btn-dash-assessment" class="btn btn-soft btn-sm">Tes Asesmen ${escapeHtml(roadmap.recommendedTier)} →</button>
                </div>
                <div class="flex flex-col gap-2">
                  ${roadmap.steps
                    .map(
                      (s, idx) => `
                      <div class="card-inset card-interactive flex items-center justify-between gap-3 flex-wrap" style="padding: 10px 13px; border-color: ${s.status === 'recommended' ? 'var(--color-border-glow)' : 'var(--color-border)'}; background: ${s.status === 'recommended' ? 'var(--color-primary-tint)' : 'var(--color-surface-subtle)'};">
                        <div class="flex items-center gap-3" style="flex: 1; min-width: 210px;">
                          ${
                            s.done
                              ? hankoSeal('済', 'sm', 'circle')
                              : `<span class="text-xs font-bold" style="width: 26px; height: 26px; border-radius: 7px; display: inline-flex; align-items: center; justify-content: center; background: ${s.status === 'recommended' ? 'var(--grad-primary)' : 'var(--color-surface)'}; color: ${s.status === 'recommended' ? '#FFFFFF' : 'var(--color-text-muted)'}; border: 1px solid ${s.status === 'recommended' ? 'transparent' : 'var(--color-border)'};">${s.stepNum}</span>`
                          }
                          <div style="min-width: 0; flex: 1;">
                            <div class="flex items-center gap-2 flex-wrap">
                              <strong style="font-size: 13px;">${escapeHtml(s.title)}</strong>
                              ${s.statusLabel ? `<span class="text-xs" style="color: ${s.status === 'recommended' || s.done ? 'var(--color-primary)' : 'var(--color-text-muted)'}; font-weight: 600;">· ${escapeHtml(s.statusLabel)}</span>` : ''}
                            </div>
                            <div class="flex items-center gap-2 mt-1">
                              <div class="progress-track" style="flex: 1; max-width: 180px; height: 5px;">
                                <div class="progress-fill dash-bar-anim ${s.done ? 'success' : ''}" style="width: ${s.progressPct || 0}%; --bar-delay: ${idx * 60}ms;"></div>
                              </div>
                              <span class="text-xs text-muted">${escapeHtml(s.desc)}</span>
                            </div>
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
                             <h2 class="card-title">${icon('clock', 16)} Target Bulanan</h2>
                             <span class="badge ${planEval.statusCls}">${escapeHtml(planEval.statusLabel)}</span>
                           </div>
                           <p class="card-subtitle">${escapeHtml(planEval.title)} · <strong>${escapeHtml(planEval.activeMilestone.label)}</strong></p>
                         </div>
                         <button id="btn-open-planner" class="btn btn-sm">Atur Target</button>
                       </div>

                       <div class="callout mb-3 text-xs">
                         <strong>Kecepatan Harian:</strong> ${escapeHtml(planEval.dailyPaceText)}
                       </div>

                       <div class="grid-3" style="gap: 10px;">
                         <div class="card-inset" style="padding: 9px 11px;">
                           <div class="flex justify-between text-xs mb-1"><span class="text-muted">Kanji SRS</span><strong>${planEval.currentKanji}/${planEval.activeMilestone.kanjiTarget}</strong></div>
                           <div class="progress-track"><div class="progress-fill dash-bar-anim" style="width: ${planEval.activeMilestone.kPct}%; --bar-delay: 40ms;"></div></div>
                         </div>
                         <div class="card-inset" style="padding: 9px 11px;">
                           <div class="flex justify-between text-xs mb-1"><span class="text-muted">Tata Bahasa</span><strong>${planEval.currentGrammar}/${planEval.activeMilestone.grammarTarget}</strong></div>
                           <div class="progress-track"><div class="progress-fill success dash-bar-anim" style="width: ${planEval.activeMilestone.gPct}%; --bar-delay: 100ms;"></div></div>
                         </div>
                         <div class="card-inset" style="padding: 9px 11px;">
                           <div class="flex justify-between text-xs mb-1"><span class="text-muted">Percakapan</span><strong>${planEval.currentScenarios}/${planEval.activeMilestone.scenarioTarget}</strong></div>
                           <div class="progress-track"><div class="progress-fill amber dash-bar-anim" style="width: ${planEval.activeMilestone.sPct}%; --bar-delay: 160ms;"></div></div>
                         </div>
                       </div>
                     </section>`
                  : ''
              }

              <!-- Track Mastery Breakdown -->
              <section class="card card-compact">
                <div class="card-header" style="margin-bottom: 10px;">
                  <div class="flex items-center gap-3">
                    ${svgMiniRadialPct(avgTrackPct, 42)}
                    <div>
                      <h2 class="card-title">${escapeHtml(breakdownTitle)}</h2>
                      <p class="card-subtitle">Klik level mana saja untuk langsung berlatih.</p>
                    </div>
                  </div>
                  <span class="badge badge-primary">${trackedCount} di SRS</span>
                </div>
                <div class="flex flex-col gap-2">
                  ${breakdownRows
                    .map(
                      (row, idx) => `
                      <div
                        class="dash-mastery-row"
                        data-breakdown-idx="${idx}"
                        data-tip-title="${escapeHtml(row.label)}"
                        data-tip-detail="${escapeHtml(row.tipDetail)}"
                        data-tip-pct="${row.pct}"
                      >
                        <div class="flex items-center justify-between gap-2 mb-1">
                          <div class="flex items-center gap-2">
                            <span class="badge ${row.badgeCls}" style="min-width: 44px; justify-content: center;">${escapeHtml(row.badge)}</span>
                            <strong style="font-size: 13px;">${escapeHtml(row.label)}</strong>
                          </div>
                          <span class="text-xs text-muted">${escapeHtml(row.meta)} · <strong style="color: var(--color-text);">${row.pct}%</strong></span>
                        </div>
                        <div class="progress-track">
                          <div class="progress-fill dash-bar-anim ${row.pct >= 75 ? 'success' : ''}" style="width: ${row.pct}%; --bar-delay: ${idx * 65}ms;"></div>
                        </div>
                      </div>
                    `
                    )
                    .join('')}
                </div>
              </section>

              <!-- 90-Day Activity Heatmap + 7-Day Sparkline -->
              <section class="card card-compact dash-heatmap-shell">
                <div class="card-header" style="margin-bottom: 10px;">
                  <div>
                    <h2 class="card-title">Peta Aktivitas 90 Hari</h2>
                    <p class="card-subtitle">Aktif <strong>${activeDaysCount} hari</strong> dalam 13 minggu terakhir · Arahkan kursor untuk detail.</p>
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
                <div class="flex items-start justify-between gap-4 flex-wrap">
                  <div class="heatmap-grid" aria-label="Activity Heatmap 90 Hari">
                    ${heatmapDays
                      .map(
                        (d, idx) =>
                          `<div class="heatmap-cell dash-heatmap-cell" style="--cell-delay: ${Math.min(idx * 4, 340)}ms;" data-level="${d.level}" data-tip-date="${escapeHtml(d.date)}" data-tip-xp="${d.xp}" data-tip-level="${d.level}" aria-label="${escapeHtml(d.label)}"></div>`
                      )
                      .join('')}
                  </div>
                  <div class="flex flex-col gap-2" style="flex: 1; min-width: 195px;">
                    ${svgWeeklySparkBars(heatmapDays)}
                    <div class="grid-2" style="gap: 8px;">
                      <div class="card-inset" style="padding: 8px 10px;">
                        <div class="text-xs text-muted">XP 90 Hari</div>
                        <div style="font-size: 15px; font-weight: 800; color: var(--color-primary);">${total90Xp.toLocaleString('id-ID')}</div>
                      </div>
                      <div class="card-inset" style="padding: 8px 10px;">
                        <div class="text-xs text-muted">Konsistensi</div>
                        <div style="font-size: 15px; font-weight: 800;">${Math.round((activeDaysCount / 91) * 100)}%</div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            </div>

            <!-- Right Column (35%): Daily Quests + Quick Play Mini-Games + Snapshot -->
            <div class="flex flex-col gap-4 stagger-in">
              <section class="card card-compact section-banner-asanoha">
                ${svgKanjiWatermark('任')}
                <div class="card-header" style="margin-bottom: 10px;">
                  <div>
                    <h2 class="card-title">${icon('trophy', 16)} Misi Harian</h2>
                    <p class="card-subtitle">Bonus XP & stempel harian.</p>
                  </div>
                  <span class="badge badge-amber">${(dailyQuests.items || []).filter((q) => q.claimed).length}/3</span>
                </div>
                <div class="flex flex-col gap-2">
                  ${(dailyQuests.items || [])
                    .map((q, idx) => {
                      const pct = Math.min(100, Math.round(((q.progress || 0) / q.target) * 100));
                      const canGo = enabledSet.has(q.moduleId);
                      return `
                        <div class="card-inset" style="padding: 11px 13px; border-color: ${q.claimed ? 'rgba(20, 184, 166, 0.42)' : 'var(--color-border)'}; background: ${q.claimed ? 'var(--color-primary-tint)' : 'var(--color-surface-subtle)'};">
                          <div class="flex items-center justify-between gap-2 mb-1">
                            <strong style="font-size: 13px;">${escapeHtml(q.title)}</strong>
                            ${q.claimed ? hankoSeal('完', 'sm', 'circle') : `<span class="badge badge-amber">+${q.rewardXp} XP</span>`}
                          </div>
                          <div class="flex items-center justify-between gap-3 mt-2">
                            <div style="flex: 1;">
                              <div class="progress-track">
                                <div class="progress-fill dash-bar-anim ${q.claimed ? 'success' : 'amber'}" style="width: ${pct}%; --bar-delay: ${idx * 70}ms;"></div>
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

              ${
                enabledSet.has('quiz-arena')
                  ? `<section class="card card-compact section-banner-asanoha">
                       ${svgKanjiWatermark('遊')}
                       <div class="card-header" style="margin-bottom: 10px;">
                         <div>
                           <h2 class="card-title">${icon('zap', 16)} Quick Play Mini-Games</h2>
                           <p class="card-subtitle">Latihan aktif 1-klik langsung masuk arena.</p>
                         </div>
                         <button id="btn-dash-all-games" class="btn btn-ghost btn-sm" style="padding: 3px 8px; font-size: 11.5px;">Semua →</button>
                       </div>
                       <div class="quick-game-grid">
                         ${miniGames
                           .map(
                             (g) => `
                             <button class="quick-game-btn" data-quick-game="${g.id}">
                               <span class="quick-game-icon" style="background: ${g.grad};">${g.kanji}</span>
                               <span style="min-width: 0; flex: 1;">
                                 <div style="font-size: 12.5px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeHtml(g.title)}</div>
                                 <div class="text-xs text-muted" style="font-size: 10.5px;">${escapeHtml(g.sub)}</div>
                               </span>
                             </button>
                           `
                           )
                           .join('')}
                       </div>
                     </section>`
                  : ''
              }

              <section class="card card-compact">
                <div class="card-header" style="margin-bottom: 10px;">
                  <h2 class="card-title">Ringkasan Progres Dojo</h2>
                </div>
                <div class="grid-2" style="gap: 10px;">
                  <div class="dash-stat-tile">
                    <div class="text-xs text-muted">Kanji di SRS</div>
                    <div style="font-size: 20px; font-weight: 800; margin-top: 2px;">${trackedCount}</div>
                    <div class="text-xs text-muted">${dueCards.length} jatuh tempo</div>
                  </div>
                  <div class="dash-stat-tile">
                    <div class="text-xs text-muted">Tata Bahasa</div>
                    <div style="font-size: 20px; font-weight: 800; margin-top: 2px;">${completedGrammar.length}<span class="text-sm text-muted" style="font-weight: 500;">/${grammarList.length}</span></div>
                    <div class="text-xs text-muted">JLPT N5–N1</div>
                  </div>
                  <div class="dash-stat-tile">
                    <div class="text-xs text-muted">Lab Percakapan</div>
                    <div style="font-size: 20px; font-weight: 800; margin-top: 2px;">${completedScenarios.length}<span class="text-sm text-muted" style="font-weight: 500;">/${bizList.length}</span></div>
                    <div class="text-xs text-muted">Skenario selesai</div>
                  </div>
                  <div class="dash-stat-tile">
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
        </div>
      `;

      // Bind Onboarding Welcome Banner
      container.querySelectorAll('[data-onb-furi]').forEach((btn) => {
        btn.addEventListener('click', () => {
          store.setPreference('furiganaMode', btn.dataset.onbFuri);
        });
      });
      container.querySelector('#btn-dismiss-onboarding')?.addEventListener('click', () => {
        store.setPreference('onboardingDismissed', true);
        showToast('Pengaturan awal tersimpan! Selamat berlatih.', 'success');
      });

      // Bind Backup Reminder
      container.querySelector('#btn-dash-backup-go')?.addEventListener('click', () => {
        navigate('settings');
      });
      container.querySelector('#btn-dash-backup-dismiss')?.addEventListener('click', () => {
        store.setPreference('backupReminderDismissedAt', Date.now());
      });

      // Bind 4-Card Quick-Launch Command Bento
      container.querySelector('#btn-hero-review')?.addEventListener('click', () => {
        navigate('kanji-dojo', dueCards.length > 0 ? { mode: 'srs' } : {});
      });

      container.querySelector('#btn-quick-session-5m')?.addEventListener('click', () => {
        openQuickSessionModal({ appContext, onComplete: () => render() });
      });

      container.querySelector('#btn-cmd-weakest')?.addEventListener('click', () => {
        weakestAction.run();
      });

      container.querySelector('#btn-cmd-next-roadmap')?.addEventListener('click', () => {
        if (nextRoadmapStep.action === 'assessment') {
          openAssessmentModal({ tier: roadmap.recommendedTier, appContext, onComplete: () => render() });
        } else if (enabledSet.has(nextRoadmapStep.moduleId)) {
          navigate(nextRoadmapStep.moduleId, nextRoadmapStep.params);
        }
      });

      // Bind Quick Play Mini-Games launcher
      container.querySelector('#btn-dash-all-games')?.addEventListener('click', () => {
        navigate('quiz-arena', { tab: 'hub' });
      });
      container.querySelectorAll('[data-quick-game]').forEach((btn) => {
        btn.addEventListener('click', () => {
          navigate('quiz-arena', { tab: btn.dataset.quickGame, quickStart: true });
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

      // Bind Rich Hover Tooltips for Heatmap Cells, 7-Day Spark Bars & Mastery Rows
      container.querySelectorAll('[data-tip-date]').forEach((el) => {
        el.addEventListener('mouseenter', () => {
          const dt = formatIndoDate(el.dataset.tipDate);
          const xp = Number(el.dataset.tipXp || 0);
          const lvl = Number(el.dataset.tipLevel || 0);
          positionTooltip(
            el,
            `<div><strong>${escapeHtml(dt)}</strong></div><div><span class="dash-tooltip-xp">${xp} XP</span> · ${escapeHtml(getIntensityLabel(lvl))}</div>`
          );
        });
        el.addEventListener('mouseleave', hideTooltip);
      });

      container.querySelectorAll('.dash-mastery-row[data-tip-title]').forEach((el) => {
        el.addEventListener('mouseenter', () => {
          positionTooltip(
            el,
            `<div><strong>${escapeHtml(el.dataset.tipTitle)}</strong> · <span class="dash-tooltip-xp">${escapeHtml(el.dataset.tipPct)}%</span></div><div>${escapeHtml(el.dataset.tipDetail)} · Klik untuk berlatih</div>`
          );
        });
        el.addEventListener('mouseleave', hideTooltip);
      });
    }

    render();
    unsubStore = store.subscribe(() => render());
  },

  unmount() {
    hideTooltip();
    if (tooltipEl && tooltipEl.parentNode) {
      tooltipEl.parentNode.removeChild(tooltipEl);
      tooltipEl = null;
    }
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
