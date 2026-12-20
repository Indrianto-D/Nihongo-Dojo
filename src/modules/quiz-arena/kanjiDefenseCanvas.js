/**
 * Canvas 2D Visual Arcade Game: Kanji Defense (T15.3 + T16.1 Root-Cause Fix)
 * - 60fps requestAnimationFrame on crisp DPR <canvas> with ResizeObserver (mobile + desktop)
 * - Every enemy accepts ALL valid normalized Hiragana readings + Hepburn/Kunrei Romaji variants
 * - Real-time prefix lock-on highlight + instant auto-destroy on exact Kana OR Romaji match
 * - Optional Hint Mode reveals reading pill when enemy descends past 50% height
 * - Strictly cleans up RAF & ResizeObserver on destroy()
 */
import { getRandomFont } from '../../core/fontManager.js';
import { playSfx } from '../../core/sfx.js';
import {
  hiraganaToRomajiVariants,
  katakanaToHiragana,
  normalizeReading,
  romajiToHiragana
} from '../../core/romajiIme.js';

export const DEFENSE_DIFFICULTIES = {
  easy: {
    id: 'easy',
    label: 'Easy (Pemula)',
    baseSpeed: 13,
    waveSpeedStep: 2.2,
    spawnInterval: 3.6,
    minInterval: 2.0,
    maxEnemies: 2,
    scoreMult: 1.0,
    bossEvery: 7,
    bossSpeedFactor: 0.65,
    bossTier: 'easy'
  },
  normal: {
    id: 'normal',
    label: 'Normal (Standar)',
    baseSpeed: 20,
    waveSpeedStep: 3.2,
    spawnInterval: 2.9,
    minInterval: 1.65,
    maxEnemies: 3,
    scoreMult: 1.5,
    bossEvery: 6,
    bossSpeedFactor: 0.7,
    bossTier: 'normal'
  },
  hard: {
    id: 'hard',
    label: 'Hard (Menantang)',
    baseSpeed: 28,
    waveSpeedStep: 4.4,
    spawnInterval: 2.3,
    minInterval: 1.35,
    maxEnemies: 4,
    scoreMult: 2.0,
    bossEvery: 5,
    bossSpeedFactor: 0.75,
    bossTier: 'hard'
  },
  expert: {
    id: 'expert',
    label: 'Expert (Pro)',
    baseSpeed: 37,
    waveSpeedStep: 5.5,
    spawnInterval: 1.85,
    minInterval: 1.1,
    maxEnemies: 5,
    scoreMult: 3.0,
    bossEvery: 5,
    bossSpeedFactor: 0.8,
    bossTier: 'expert'
  },
  extreme: {
    id: 'extreme',
    label: 'Extremely Hard (Oni)',
    baseSpeed: 48,
    waveSpeedStep: 6.8,
    spawnInterval: 1.45,
    minInterval: 0.9,
    maxEnemies: 6,
    scoreMult: 4.0,
    bossEvery: 4,
    bossSpeedFactor: 0.85,
    bossTier: 'extreme'
  }
};

const BOSS_TIERS = {
  easy: [
    { display: '日本', readings: ['にほん', 'にっぽん'], meaning: 'Jepang' },
    { display: '先生', readings: ['せんせい'], meaning: 'Guru' },
    { display: '学校', readings: ['がっこう'], meaning: 'Sekolah' },
    { display: '会社', readings: ['かいしゃ'], meaning: 'Perusahaan' },
    { display: '元気', readings: ['げんき'], meaning: 'Sehat / Semangat' },
    { display: '毎日', readings: ['まいにち'], meaning: 'Setiap Hari' },
    { display: '時間', readings: ['じかん'], meaning: 'Waktu' },
    { display: '天気', readings: ['てんき'], meaning: 'Cuaca' }
  ],
  normal: [
    { display: '確認', readings: ['かくにん'], meaning: 'Konfirmasi' },
    { display: '会議', readings: ['かいぎ'], meaning: 'Rapat' },
    { display: '連絡', readings: ['れんらく'], meaning: 'Menghubungi' },
    { display: '準備', readings: ['じゅんび'], meaning: 'Persiapan' },
    { display: '図書館', readings: ['としょかん'], meaning: 'Perpustakaan' },
    { display: '新幹線', readings: ['しんかんせん'], meaning: 'Kereta Peluru' },
    { display: '約束', readings: ['やくそく'], meaning: 'Janji' }
  ],
  hard: [
    { display: '報連相', readings: ['ほうれんそう'], meaning: 'Lapor-Hubungi-Konsultasi' },
    { display: 'お疲れ様', readings: ['おつかれさま'], meaning: 'Terima kasih kerja kerasnya' },
    { display: '確認済', readings: ['かくにんずみ'], meaning: 'Sudah dikonfirmasi' },
    { display: '申し訳ない', readings: ['もうしわけない'], meaning: 'Mohon maaf sebesar-besarnya' },
    { display: '納期厳守', readings: ['のうきげんしゅ'], meaning: 'Patuh tenggat waktu' },
    { display: '日本語能力', readings: ['にほんごのうりょく'], meaning: 'Kemampuan Bahasa Jepang' },
    { display: '一生懸命', readings: ['いっしょうけんめい'], meaning: 'Dengan sekuat tenaga' }
  ]
};

export function createKanjiDefenseEngine({
  canvas,
  wordPool,
  difficulty = 'easy',
  randomFontChaos = false,
  hintMode = false,
  sfxEnabled = true,
  onHudUpdate,
  onGameOver
}) {
  const preset = DEFENSE_DIFFICULTIES[difficulty] || DEFENSE_DIFFICULTIES.easy;
  const ctx = canvas.getContext('2d');
  let width = 820;
  let height = 430;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  let rafId = null;
  let resizeObs = null;
  let destroyed = false;
  let paused = false;
  let sfxOn = sfxEnabled;

  // Game state
  let lives = 3;
  let score = 0;
  let wave = 1;
  let combo = 0;
  let maxCombo = 0;
  let defeated = 0;
  let elapsedSec = 0;

  let rawInput = '';
  let kanaLive = '';
  let kanaFlush = '';

  let enemies = [];
  let spawnCount = 0;
  let spawnTimer = 0;
  let lastFrameTs = performance.now();

  // FX collections
  const particles = [];
  const slashes = [];
  const beams = [];
  const floatTexts = [];
  let waveBanner = { text: `WAVE 1 · ${preset.label.toUpperCase()}`, alpha: 1, t: 0 };
  let shakeFrames = 0;
  let hitFlash = 0;

  const stars = Array.from({ length: 38 }, () => ({
    x: Math.random(),
    y: Math.random() * 0.55,
    r: 0.7 + Math.random() * 1.4,
    phase: Math.random() * Math.PI * 2
  }));
  const petals = Array.from({ length: 18 }, () => ({
    x: Math.random() * 820,
    y: Math.random() * 430,
    vx: -0.35 - Math.random() * 0.45,
    vy: 0.3 + Math.random() * 0.5,
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 0.04,
    size: 4 + Math.random() * 3.5
  }));

  function syncCanvasTargetsDataset() {
    try {
      canvas.dataset.activeTargets = JSON.stringify(
        enemies.map((e) => ({
          display: e.display,
          primaryReading: e.primaryReading,
          readings: e.readings,
          romaji: e.romajiVariants[0] || ''
        }))
      );
    } catch {
      // Ignore dataset errors
    }
  }

  function resize() {
    if (destroyed) return;
    const rect = canvas.getBoundingClientRect();
    const isNarrow = (rect.width || window.innerWidth) < 520;
    width = Math.max(280, Math.round(rect.width || 820));
    height = isNarrow ? 340 : Math.max(360, Math.round(rect.height || 430));
    if (isNarrow) canvas.style.height = `${height}px`;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function getEscalationMultiplier() {
    const timeBonus = Math.floor(elapsedSec / 25) * 0.25;
    const waveBonus = (wave - 1) * 0.2;
    return Number((preset.scoreMult * (1 + timeBonus + waveBonus)).toFixed(2));
  }

  function emitHud() {
    if (onHudUpdate) {
      onHudUpdate({
        lives,
        score,
        wave,
        combo,
        maxCombo,
        defeated,
        paused,
        difficultyLabel: preset.label,
        liveMultiplier: getEscalationMultiplier()
      });
    }
  }

  function pickBossWord() {
    let tierKey = preset.bossTier;
    if (tierKey === 'easy') {
      if (wave >= 5) tierKey = 'hard';
      else if (wave >= 3) tierKey = 'normal';
      else tierKey = 'easy';
    } else if (tierKey === 'normal') {
      tierKey = wave >= 4 ? 'hard' : 'normal';
    } else {
      tierKey = 'hard';
    }
    const list = BOSS_TIERS[tierKey] || BOSS_TIERS.easy;
    return list[Math.floor(Math.random() * list.length)];
  }

  function buildEnemyReadings(item) {
    const baseList = Array.isArray(item.readings) && item.readings.length > 0
      ? item.readings
      : [item.reading || ''];
    const normSet = new Set();
    for (const r of baseList) {
      const clean = normalizeReading(r).replace(/[^ぁ-ゖー]/g, '');
      if (clean.length >= 1) normSet.add(clean);
    }
    const readings = [...normSet];
    const romajiSet = new Set();
    for (const r of readings) {
      for (const rv of hiraganaToRomajiVariants(r)) {
        romajiSet.add(rv);
      }
    }
    return {
      readings,
      primaryReading: readings[0] || '',
      romajiVariants: [...romajiSet]
    };
  }

  function spawnEnemy() {
    if (!wordPool || wordPool.length === 0) return;
    spawnCount += 1;
    const isBoss = spawnCount % preset.bossEvery === 0;
    const lanes = width < 440 ? 3 : 4;
    const marginX = width < 440 ? 44 : 60;
    const laneIdx = Math.floor(Math.random() * lanes);
    const laneW = Math.max(40, (width - marginX * 2) / lanes);
    const baseX = marginX + laneW * laneIdx + laneW / 2;

    const rawItem = isBoss
      ? pickBossWord()
      : wordPool[Math.floor(Math.random() * wordPool.length)];

    const { readings, primaryReading, romajiVariants } = buildEnemyReadings(rawItem);
    if (readings.length === 0) return;

    const fontFam = randomFontChaos
      ? getRandomFont().family
      : '"Shippori Mincho", "Noto Sans JP", serif';

    const progressiveSpeed = elapsedSec * 0.12;
    const waveSpeed = preset.baseSpeed + (wave - 1) * preset.waveSpeedStep + progressiveSpeed;
    const speedBase = isBoss ? waveSpeed * preset.bossSpeedFactor : waveSpeed;

    enemies.push({
      id: spawnCount,
      display: rawItem.display,
      readings,
      primaryReading,
      romajiVariants,
      meaning: rawItem.meaning || '',
      isBoss,
      fontFam,
      baseX,
      x: baseX,
      y: -36,
      vy: speedBase,
      swayPhase: Math.random() * Math.PI * 2,
      swayAmp: isBoss ? 5 : (width < 440 ? 7 : 12)
    });

    syncCanvasTargetsDataset();

    if (isBoss) {
      waveBanner = { text: 'BOSS SCROLL (巻物) MENDATANG!', alpha: 1, t: 0 };
    }
  }

  function spawnExplosion(x, y, isBoss) {
    const colors = isBoss ? ['#F59E0B', '#FBBF24', '#F97316', '#FEF3C7'] : ['#14B8A6', '#F59E0B', '#FB7185', '#FFFFFF'];
    const count = isBoss ? 34 : 20;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.4 + Math.random() * (isBoss ? 5.2 : 3.8);
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.8,
        r: 1.8 + Math.random() * 3.2,
        color: colors[i % colors.length],
        alpha: 1,
        decay: 0.02 + Math.random() * 0.022
      });
    }
  }

  function enemyMatchesExact(e, cleanRaw, liveKana, flushKana) {
    if (liveKana && e.readings.includes(liveKana)) return true;
    if (flushKana && e.readings.includes(flushKana)) return true;
    if (cleanRaw && e.romajiVariants.includes(cleanRaw)) return true;
    return false;
  }

  function enemyMatchedPrefixKana(e, cleanRaw, liveKana, flushKana) {
    let bestReading = null;
    let bestPrefixLen = 0;

    for (const r of e.readings) {
      if (flushKana && r.startsWith(flushKana) && flushKana.length > bestPrefixLen) {
        bestReading = r;
        bestPrefixLen = flushKana.length;
      } else if (liveKana && r.startsWith(liveKana) && liveKana.length > bestPrefixLen) {
        bestReading = r;
        bestPrefixLen = liveKana.length;
      }
    }

    if (!bestReading && cleanRaw) {
      for (const rv of e.romajiVariants) {
        if (rv.startsWith(cleanRaw)) {
          // Estimate matched kana prefix from converted live kana
          return { reading: e.primaryReading, prefix: liveKana || cleanRaw };
        }
      }
    }

    if (bestReading) {
      return { reading: bestReading, prefix: bestReading.slice(0, bestPrefixLen) };
    }
    return null;
  }

  function destroyTarget(target) {
    enemies = enemies.filter((e) => e.id !== target.id);
    syncCanvasTargetsDataset();
    defeated += 1;
    combo += 1;
    maxCombo = Math.max(maxCombo, combo);
    const mult = combo >= 8 ? 4 : combo >= 5 ? 3 : combo >= 3 ? 2 : 1;
    const escMult = getEscalationMultiplier();
    const pts = Math.round((target.isBoss ? 60 : 25) * mult * escMult);
    score += pts;

    const nextWave = Math.floor(defeated / 5) + 1;
    if (nextWave > wave) {
      wave = nextWave;
      waveBanner = { text: `WAVE ${wave} — KECEPATAN MENINGKAT!`, alpha: 1, t: 0 };
      playSfx('fanfare', sfxOn);
    } else {
      playSfx('slash', sfxOn);
    }

    slashes.push({ x: target.x, y: target.y, life: 16, maxLife: 16, isBoss: target.isBoss });
    spawnExplosion(target.x, target.y, target.isBoss);
    floatTexts.push({
      x: target.x,
      y: target.y - 12,
      text: `+${pts}${mult > 1 ? ` (x${mult})` : ''}`,
      color: target.isBoss ? '#FCD34D' : '#5EEAD4',
      alpha: 1
    });

    beams.push({
      x0: width / 2,
      y0: height - 56,
      x1: target.x,
      y1: target.y,
      isBoss: target.isBoss,
      life: 14,
      maxLife: 14
    });

    rawInput = '';
    kanaLive = '';
    kanaFlush = '';
    emitHud();
  }

  function setInputRaw(raw) {
    if (destroyed || paused) return false;
    rawInput = String(raw || '').trim().toLowerCase();
    if (!rawInput) {
      kanaLive = '';
      kanaFlush = '';
      return false;
    }

    kanaLive = normalizeReading(romajiToHiragana(rawInput, false));
    kanaFlush = normalizeReading(romajiToHiragana(rawInput, true));

    const exactMatches = enemies
      .filter((e) => enemyMatchesExact(e, rawInput, kanaLive, kanaFlush))
      .sort((a, b) => b.y - a.y);

    if (exactMatches.length > 0) {
      destroyTarget(exactMatches[0]);
      return true;
    }
    return false;
  }

  function findLockedTarget() {
    if (!rawInput && !kanaLive) return null;
    const candidates = enemies
      .map((e) => ({ enemy: e, match: enemyMatchedPrefixKana(e, rawInput, kanaLive, kanaFlush) }))
      .filter((x) => x.match !== null)
      .sort((a, b) => b.enemy.y - a.enemy.y);
    return candidates[0] || null;
  }

  function drawBackdrop(nowSec) {
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, '#0B132B');
    sky.addColorStop(0.62, '#1C2541');
    sky.addColorStop(1, '#2B2D42');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    for (const s of stars) {
      const tw = 0.35 + 0.55 * Math.abs(Math.sin(nowSec * 1.4 + s.phase));
      ctx.fillStyle = `rgba(248, 250, 252, ${tw})`;
      ctx.beginPath();
      ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.fillStyle = 'rgba(254, 243, 199, 0.9)';
    ctx.shadowColor = 'rgba(254, 243, 199, 0.45)';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(width - 60, 48, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#0F1833';
    ctx.beginPath();
    ctx.arc(width - 52, 43, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const tx = width / 2;
    const ty = height - 68;
    ctx.save();
    ctx.fillStyle = 'rgba(185, 56, 48, 0.28)';
    ctx.fillRect(tx - 58, ty - 68, 10, 68);
    ctx.fillRect(tx + 48, ty - 68, 10, 68);
    ctx.fillRect(tx - 82, ty - 78, 164, 11);
    ctx.fillRect(tx - 68, ty - 54, 136, 7);
    ctx.restore();

    ctx.save();
    ctx.fillStyle = 'rgba(251, 207, 232, 0.45)';
    for (const p of petals) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    const gateY = height - 44;
    // Castle / Torii HP Energy Shield Pulse
    const shieldPulse = 0.25 + 0.2 * Math.sin(nowSec * (lives === 1 ? 8 : 3.2));
    const shieldColor = lives === 3 ? `rgba(42, 179, 166, ${shieldPulse})` : lives === 2 ? `rgba(217, 149, 82, ${shieldPulse + 0.1})` : `rgba(224, 108, 83, ${shieldPulse + 0.22})`;
    ctx.save();
    ctx.strokeStyle = shieldColor;
    ctx.lineWidth = lives === 1 ? 3.5 : 2.5;
    ctx.shadowColor = lives === 3 ? '#2AB3A6' : lives === 2 ? '#D99552' : '#E06C53';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.moveTo(12, gateY - 2);
    ctx.quadraticCurveTo(width / 2, gateY - 26, width - 12, gateY - 2);
    ctx.stroke();
    ctx.restore();

    const barGrad = ctx.createLinearGradient(0, gateY, 0, height);
    barGrad.addColorStop(0, '#3B2618');
    barGrad.addColorStop(1, '#1E120A');
    ctx.fillStyle = barGrad;
    ctx.fillRect(0, gateY, width, 44);
    ctx.fillStyle = '#B93830';
    ctx.fillRect(0, gateY, width, 4);

    for (let i = 0; i < 3; i++) {
      const lx = width / 2 + (i - 1) * 52;
      const ly = gateY + 23;
      const alive = i < lives;
      ctx.save();
      if (alive) {
        ctx.shadowColor = '#F59E0B';
        ctx.shadowBlur = 14;
        ctx.fillStyle = '#FBBF24';
      } else {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.22)';
      }
      ctx.beginPath();
      ctx.arc(lx, ly, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = alive ? '#FEF3C7' : 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawEnemies(locked) {
    const compact = width < 440;
    for (const e of enemies) {
      const isLocked = locked && locked.enemy.id === e.id;
      ctx.save();
      ctx.translate(e.x, e.y);

      if (e.isBoss) {
        const bw = Math.max(compact ? 116 : 150, e.display.length * (compact ? 22 : 28) + 34);
        const bh = compact ? 54 : 62;
        ctx.shadowColor = isLocked ? '#14B8A6' : 'rgba(245, 158, 11, 0.45)';
        ctx.shadowBlur = isLocked ? 18 : 12;

        ctx.fillStyle = '#FFFBEB';
        ctx.strokeStyle = isLocked ? '#14B8A6' : '#D97706';
        ctx.lineWidth = isLocked ? 3 : 2.2;
        ctx.beginPath();
        ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 6);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;

        ctx.fillStyle = '#78350F';
        ctx.fillRect(-bw / 2 - 6, -bh / 2 - 3, 7, bh + 6);
        ctx.fillRect(bw / 2 - 1, -bh / 2 - 3, 7, bh + 6);

        ctx.fillStyle = '#B45309';
        ctx.font = '700 9.5px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('BOSS · 巻物', 0, -bh / 2 + 12);

        ctx.fillStyle = '#0F172A';
        ctx.font = `700 ${compact ? 19 : 23}px ${e.fontFam}`;
        ctx.textBaseline = 'middle';
        ctx.fillText(e.display, 0, 3);

        ctx.fillStyle = '#64748B';
        ctx.font = '600 9.5px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(e.meaning.slice(0, 20), 0, bh / 2 - 10);
      } else {
        const lw = compact ? 70 : 86;
        const lh = compact ? 58 : 68;
        ctx.shadowColor = isLocked ? '#2DD4BF' : 'rgba(251, 146, 60, 0.35)';
        ctx.shadowBlur = isLocked ? 18 : 12;

        const lGrad = ctx.createRadialGradient(0, 0, 6, 0, 0, 44);
        lGrad.addColorStop(0, '#FFFBEB');
        lGrad.addColorStop(1, '#FDE68A');
        ctx.fillStyle = lGrad;
        ctx.strokeStyle = isLocked ? '#14B8A6' : '#D9483B';
        ctx.lineWidth = isLocked ? 3 : 2;
        ctx.beginPath();
        ctx.roundRect(-lw / 2, -lh / 2, lw, lh, 20);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;

        ctx.fillStyle = '#1E293B';
        ctx.fillRect(-16, -lh / 2 - 4, 32, 5);
        ctx.fillRect(-14, lh / 2 - 1, 28, 4);

        ctx.fillStyle = '#0F172A';
        ctx.font = `700 ${compact ? 24 : 30}px ${e.fontFam}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(e.display, 0, -3);

        if (e.meaning) {
          ctx.fillStyle = '#475569';
          ctx.font = '600 9.5px "Plus Jakarta Sans", sans-serif';
          ctx.fillText(e.meaning.slice(0, 12), 0, lh / 2 - 10);
        }
      }

      if (isLocked && locked.match) {
        ctx.strokeStyle = '#2DD4BF';
        ctx.lineWidth = 2.2;
        const r = e.isBoss ? 44 : 38;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();

        const full = locked.match.reading;
        const pref = locked.match.prefix;
        const rem = full.slice(pref.length);
        const pillW = Math.max(72, full.length * 14 + 24);
        ctx.fillStyle = '#0F172A';
        ctx.beginPath();
        ctx.roundRect(-pillW / 2, 34, pillW, 20, 10);
        ctx.fill();
        ctx.strokeStyle = '#2DD4BF';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.font = '700 11.5px "Noto Sans JP", sans-serif';
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'center';
        const label = rem ? `${pref}·${rem}` : pref;
        ctx.fillStyle = '#5EEAD4';
        ctx.fillText(label, 0, 44);
      } else if (hintMode && e.y > height * 0.5) {
        const pillW = Math.max(60, e.primaryReading.length * 13 + 18);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
        ctx.beginPath();
        ctx.roundRect(-pillW / 2, 34, pillW, 18, 9);
        ctx.fill();
        ctx.fillStyle = '#FDE68A';
        ctx.font = '700 11px "Noto Sans JP", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(e.primaryReading, 0, 43);
      }

      ctx.restore();
    }
  }

  function drawFx() {
    // Laser / Projectile Trails from Torii Turret to Destroyed Kanji
    for (let i = beams.length - 1; i >= 0; i--) {
      const b = beams[i];
      const ratio = b.life / b.maxLife;
      ctx.save();
      ctx.globalAlpha = ratio;
      ctx.strokeStyle = b.isBoss ? '#FCD34D' : '#5EEAD4';
      ctx.lineWidth = (b.isBoss ? 6 : 3.5) * ratio;
      ctx.shadowColor = b.isBoss ? '#F59E0B' : '#2AB3A6';
      ctx.shadowBlur = 16;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(b.x0, b.y0);
      ctx.lineTo(b.x1, b.y1);
      ctx.stroke();
      ctx.restore();
      b.life -= 1;
      if (b.life <= 0) beams.splice(i, 1);
    }

    for (let i = slashes.length - 1; i >= 0; i--) {
      const s = slashes[i];
      const prog = 1 - s.life / s.maxLife;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(-0.55);
      ctx.globalAlpha = s.life / s.maxLife;
      ctx.strokeStyle = s.isBoss ? '#FCD34D' : '#5EEAD4';
      ctx.lineWidth = (s.isBoss ? 7 : 5) * (s.life / s.maxLife);
      ctx.shadowColor = s.isBoss ? '#F59E0B' : '#14B8A6';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      const span = 55 + prog * 35;
      ctx.moveTo(-span, 0);
      ctx.quadraticCurveTo(0, -18, span, 0);
      ctx.stroke();
      ctx.restore();

      s.life -= 1;
      if (s.life <= 0) slashes.splice(i, 1);
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.06;
      p.alpha -= p.decay;
      if (p.alpha <= 0) {
        particles.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const ft = floatTexts[i];
      ft.y -= 0.9;
      ft.alpha -= 0.02;
      if (ft.alpha <= 0) {
        floatTexts.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = ft.alpha;
      ctx.fillStyle = ft.color;
      ctx.font = '800 15px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    if (waveBanner) {
      waveBanner.t += 1;
      if (waveBanner.t > 85) waveBanner.alpha -= 0.03;
      ctx.save();
      ctx.globalAlpha = Math.max(0, waveBanner.alpha);
      const bw = Math.min(width - 24, 330);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.beginPath();
      ctx.roundRect(width / 2 - bw / 2, 16, bw, 32, 16);
      ctx.fill();
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.65)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#FEF3C7';
      ctx.font = '700 12.5px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(waveBanner.text, width / 2, 32);
      ctx.restore();
      if (waveBanner.alpha <= 0) waveBanner = null;
    }

    if (hitFlash > 0) {
      ctx.fillStyle = `rgba(220, 38, 38, ${hitFlash * 0.28})`;
      ctx.fillRect(0, 0, width, height);
      hitFlash = Math.max(0, hitFlash - 0.06);
    }

    if (paused) {
      ctx.fillStyle = 'rgba(11, 19, 43, 0.72)';
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 24px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('DIJEDA (PAUSED)', width / 2, height / 2 - 10);
      ctx.fillStyle = '#CBD5E1';
      ctx.font = '500 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Tekan Esc atau klik Lanjutkan untuk bermain kembali', width / 2, height / 2 + 20);
    }
  }

  function step(ts) {
    if (destroyed) return;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastFrameTs) / 1000));
    lastFrameTs = ts;
    const nowSec = ts / 1000;

    if (!paused) {
      elapsedSec += dt;
      for (const p of petals) {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;
        if (p.x < -10) p.x = width + 10;
        if (p.y > height - 45) {
          p.y = -10;
          p.x = Math.random() * width;
        }
      }

      const interval = Math.max(preset.minInterval, preset.spawnInterval - (wave - 1) * 0.18);
      spawnTimer += dt;
      if (enemies.length === 0 || (spawnTimer >= interval && enemies.length < preset.maxEnemies)) {
        spawnTimer = 0;
        spawnEnemy();
      }

      const gateY = height - 64;
      for (let i = enemies.length - 1; i >= 0; i--) {
        const e = enemies[i];
        e.y += e.vy * dt;
        e.x = e.baseX + Math.sin(nowSec * 2.0 + e.swayPhase) * e.swayAmp;

        if (e.y >= gateY) {
          enemies.splice(i, 1);
          syncCanvasTargetsDataset();
          lives = Math.max(0, lives - 1);
          combo = 0;
          shakeFrames = 14;
          hitFlash = 1;
          playSfx('hit', sfxOn);
          floatTexts.push({
            x: Math.max(60, Math.min(width - 60, e.x)),
            y: gateY - 12,
            text: `MISS! (${e.primaryReading})`,
            color: '#FCA5A5',
            alpha: 1
          });
          emitHud();
          if (lives <= 0) {
            destroy();
            if (onGameOver) onGameOver({ score, wave, defeated, maxCombo });
            return;
          }
        }
      }
    }

    ctx.save();
    if (shakeFrames > 0) {
      shakeFrames -= 1;
      ctx.translate((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 6);
    }
    drawBackdrop(nowSec);
    drawEnemies(findLockedTarget());
    drawFx();
    ctx.restore();

    rafId = requestAnimationFrame(step);
  }

  function togglePause() {
    if (destroyed) return;
    paused = !paused;
    lastFrameTs = performance.now();
    emitHud();
  }

  function destroy() {
    destroyed = true;
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (resizeObs) {
      resizeObs.disconnect();
      resizeObs = null;
    }
  }

  resize();
  if (typeof ResizeObserver !== 'undefined' && canvas.parentElement) {
    resizeObs = new ResizeObserver(() => {
      if (destroyed) return;
      requestAnimationFrame(() => {
        if (!destroyed) resize();
      });
    });
    resizeObs.observe(canvas.parentElement);
  }
  emitHud();
  spawnEnemy();
  rafId = requestAnimationFrame(step);

  return {
    destroy,
    setInputRaw,
    setInputKana: setInputRaw,
    getActiveEnemies: () => enemies.map((e) => ({ display: e.display, readings: e.readings, primaryReading: e.primaryReading })),
    togglePause,
    isPaused: () => paused,
    setSfx: (val) => {
      sfxOn = Boolean(val);
    }
  };
}
