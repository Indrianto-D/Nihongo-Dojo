/**
 * Guided Learning Path Engine & Monthly Goal Pace Calculator (Advisory Only — Never Locking!)
 * Evaluates user's live progress across the 5-step study cycle:
 *  1. Pengenalan Kanji (SRS in kanji-dojo)
 *  2. Latihan Tulis & Ketik Kalimat (kanji-writing)
 *  3. Tata Bahasa & Buku Teks (curriculum)
 *  4. Konteks Percakapan Formal/Santai (kaiwa-dojo)
 *  5. Tes Asesmen Kenaikan Tingkat (diagnostic check)
 */

export const JLPT_TIERS = ['N5', 'N4', 'N3', 'N2', 'N1'];

export function evaluateGuidedRoadmap(state, { kanjiItems = [], grammarList = [] } = {}) {
  const recommendedTier = state.roadmap?.recommendedTier || 'N5';
  const srsMap = state.srs || {};
  const completedGrammar = new Set(state.completedGrammar || []);
  const completedScenarios = state.completedScenarios || [];
  const typingStats = state.typingStats || { sentencesCompleted: 0, kanjiWritten: 0 };
  const tierAssessment = state.roadmap?.assessments?.[recommendedTier] || null;

  // Compute tier-specific milestones (realistic, achievable targets)
  const tierKanji = kanjiItems.filter((k) => k.jlpt === recommendedTier);
  const tierKanjiTracked = tierKanji.filter((k) => Boolean(srsMap[k.char])).length;
  const kanjiTarget = Math.min(tierKanji.length || 30, recommendedTier === 'N5' ? 30 : 50);

  const writingTotal = (typingStats.kanjiWritten || 0) + (typingStats.sentencesCompleted || 0);
  const writingTarget = 8;

  const tierGrammar = grammarList.filter((g) => g.jlpt === recommendedTier);
  const tierGrammarDone = tierGrammar.filter((g) => completedGrammar.has(g.id)).length;
  const grammarTarget = Math.max(3, tierGrammar.length || 6);

  const scenarioTarget = 4;
  const scenarioDone = completedScenarios.length;

  const rawSteps = [
    {
      id: 'step-kanji',
      stepNum: 1,
      title: `Pengenalan Kanji ${recommendedTier}`,
      desc: `${tierKanjiTracked} / ${kanjiTarget} kanji target masuk SRS`,
      progressPct: Math.min(100, Math.round((tierKanjiTracked / Math.max(1, kanjiTarget)) * 100)),
      done: tierKanjiTracked >= kanjiTarget,
      moduleId: 'kanji-dojo',
      params: { jlpt: recommendedTier },
      cta: 'Buka Kanji Dojo'
    },
    {
      id: 'step-writing',
      stepNum: 2,
      title: 'Latihan Tulis & Ketik Kalimat',
      desc: `${writingTotal} / ${writingTarget} sesi tulis/ketik selesai`,
      progressPct: Math.min(100, Math.round((writingTotal / writingTarget) * 100)),
      done: writingTotal >= writingTarget,
      moduleId: 'kanji-writing',
      params: {},
      cta: 'Buka Studio Tulis'
    },
    {
      id: 'step-grammar',
      stepNum: 3,
      title: `Tata Bahasa & Buku Teks ${recommendedTier}`,
      desc: `${tierGrammarDone} / ${grammarTarget} unit dikuasai`,
      progressPct: Math.min(100, Math.round((tierGrammarDone / Math.max(1, grammarTarget)) * 100)),
      done: tierGrammarDone >= grammarTarget,
      moduleId: 'curriculum',
      params: { jlpt: recommendedTier },
      cta: 'Buka Kurikulum'
    },
    {
      id: 'step-kaiwa',
      stepNum: 4,
      title: 'Konteks Percakapan (Formal/Santai)',
      desc: `${Math.min(scenarioDone, scenarioTarget)} / ${scenarioTarget} skenario selesai`,
      progressPct: Math.min(100, Math.round((scenarioDone / scenarioTarget) * 100)),
      done: scenarioDone >= scenarioTarget,
      moduleId: 'kaiwa-dojo',
      params: {},
      cta: 'Buka Lab Percakapan'
    },
    {
      id: 'step-assessment',
      stepNum: 5,
      title: `Tes Asesmen Kenaikan ${recommendedTier}`,
      desc: tierAssessment?.passed
        ? `Lulus (${tierAssessment.pct}%) · Siap naik tingkat!`
        : 'Cek diagnostik 12 soal (~5 mnt) · Opsional / bisa langsung coba',
      progressPct: tierAssessment?.passed ? 100 : (tierAssessment ? tierAssessment.pct : 0),
      done: Boolean(tierAssessment?.passed),
      action: 'assessment',
      cta: 'Mulai Asesmen'
    }
  ];

  // Assign non-locking advisory status: first undone step is 'Direkomendasikan', others 'Opsional / Bisa Lompat'
  let foundRecommended = false;
  const steps = rawSteps.map((s) => {
    if (s.done) {
      return { ...s, status: 'done', badgeText: 'Selesai', badgeCls: 'badge-success' };
    }
    if (!foundRecommended) {
      foundRecommended = true;
      return { ...s, status: 'recommended', badgeText: 'Direkomendasikan', badgeCls: 'badge-primary' };
    }
    return { ...s, status: 'optional', badgeText: 'Opsional / Bisa Lompat', badgeCls: 'badge' };
  });

  return {
    recommendedTier,
    steps,
    completedSteps: steps.filter((s) => s.done).length,
    totalSteps: steps.length
  };
}

/**
 * Computes required daily pace and real-time schedule status for the active Monthly Goal Plan.
 */
export function evaluateMonthlyPlan(plan, state) {
  if (!plan || !Array.isArray(plan.milestones) || plan.milestones.length === 0) {
    return null;
  }

  const now = new Date();
  now.setHours(0, 0, 0, 0);

  const currentKanji = Object.keys(state.srs || {}).length;
  const currentGrammar = (state.completedGrammar || []).length;
  const currentScenarios = (state.completedScenarios || []).length;

  // Pick the first milestone whose targetDate is today or in the future (or last milestone)
  const parsedMilestones = plan.milestones.map((m) => {
    const targetDt = new Date(`${m.targetDate}T00:00:00`);
    const daysRemaining = Math.max(1, Math.ceil((targetDt - now) / (1000 * 60 * 60 * 24)));
    const kPct = m.kanjiTarget ? Math.min(100, Math.round((currentKanji / m.kanjiTarget) * 100)) : 100;
    const gPct = m.grammarTarget ? Math.min(100, Math.round((currentGrammar / m.grammarTarget) * 100)) : 100;
    const sPct = m.scenarioTarget ? Math.min(100, Math.round((currentScenarios / m.scenarioTarget) * 100)) : 100;
    const overallPct = Math.round((kPct + gPct + sPct) / 3);
    return { ...m, targetDt, daysRemaining, kPct, gPct, sPct, overallPct };
  });

  const active = parsedMilestones.find((m) => m.overallPct < 100) || parsedMilestones[parsedMilestones.length - 1];

  const remKanji = Math.max(0, (active.kanjiTarget || 0) - currentKanji);
  const remGrammar = Math.max(0, (active.grammarTarget || 0) - currentGrammar);
  const remScenarios = Math.max(0, (active.scenarioTarget || 0) - currentScenarios);

  const kanjiPerDay = remKanji > 0 ? Math.max(1, Math.ceil(remKanji / active.daysRemaining)) : 0;
  const grammarPerWeek = remGrammar > 0 ? Math.max(1, Math.ceil((remGrammar / active.daysRemaining) * 7)) : 0;

  // Calculate expected progress based on elapsed time since plan.startDate
  const startDt = new Date(`${plan.startDate || active.targetDate}T00:00:00`);
  const totalSpanDays = Math.max(1, Math.round((active.targetDt - startDt) / (1000 * 60 * 60 * 24)));
  const elapsedDays = Math.max(0, Math.round((now - startDt) / (1000 * 60 * 60 * 24)));
  const expectedPct = Math.min(100, Math.round((elapsedDays / totalSpanDays) * 100));

  let statusLabel = 'Sesuai Jadwal';
  let statusCls = 'badge-success';
  if (active.overallPct >= expectedPct + 10) {
    statusLabel = 'Lebih Cepat';
    statusCls = 'badge-primary';
  } else if (expectedPct - active.overallPct >= 12) {
    const behindDays = Math.max(1, Math.round(((expectedPct - active.overallPct) / 100) * totalSpanDays));
    statusLabel = `Tertinggal ${behindDays} hari`;
    statusCls = 'badge-amber';
  }

  return {
    title: plan.title || 'Target Belajar Bulanan',
    activeMilestone: active,
    milestones: parsedMilestones,
    currentKanji,
    currentGrammar,
    currentScenarios,
    kanjiPerDay,
    grammarPerWeek,
    remScenarios,
    statusLabel,
    statusCls,
    dailyPaceText:
      remKanji === 0 && remGrammar === 0
        ? 'Target milestone ini sudah tercapai! Anda bisa lanjut ke milestone berikutnya.'
        : `Butuh ~${kanjiPerDay} Kanji baru/hari + ${grammarPerWeek} unit tata bahasa/minggu untuk tepat waktu (${active.daysRemaining} hari tersisa).`
  };
}
