/**
 * Canvas 2D Visual Calligraphy Game: Shodō Rush (T15.2 + T16.2 Blind Mode)
 * - Normal Mode: ghost stroke guide + active start dot
 * - Blind / Tanpa Hint Mode: hides ALL ghost strokes, active hints & start dot (1.5× XP, Hanko 無双/極)
 * - Responsive ResizeObserver for both desktop & narrow mobile viewports
 * - Strictly cleans up RAF, timer, ResizeObserver, and pointer listeners on destroy()
 */
import { getKanjiStrokes } from '../../core/kanjiStrokeService.js';
import { evaluateUserStroke } from '../../core/strokeMatcher.js';
import { playSfx } from '../../core/sfx.js';

const ROLLER_H = 24;
const PAD_X = 28;

export function createShodoRushEngine({
  canvas,
  pool,
  durationSec = 60,
  blindMode = false,
  sfxEnabled = true,
  onHudUpdate,
  onGameOver
}) {
  const ctx = canvas.getContext('2d');
  let width = 420;
  let height = 440;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  let rafId = null;
  let timerId = null;
  let resizeObs = null;
  let destroyed = false;
  let sfxOn = sfxEnabled;

  let timeLeft = durationSec;
  let score = 0;
  let combo = 0;
  let maxCombo = 0;
  let completedKanji = 0;
  let totalStrokesTried = 0;
  let accSum = 0;

  let currentKanji = null;
  let strokeData = null;
  let strokeIdx = 0;
  let completedPaths = [];
  let kanjiAccList = [];
  let loadingKanji = false;

  let isDrawing = false;
  let currentPts = [];
  let currentPts109 = [];
  let lastPt = null;
  let lastTime = 0;

  const particles = [];
  let hankoAnim = null;
  let feedbackText = null;
  let shakeTime = 0;
  let paperFibers = [];

  function initPaperFibers() {
    paperFibers = [];
    for (let i = 0; i < 60; i++) {
      paperFibers.push({
        x: Math.random(),
        y: Math.random(),
        len: 6 + Math.random() * 18,
        angle: Math.random() * Math.PI,
        alpha: 0.03 + Math.random() * 0.04
      });
    }
  }

  function resize() {
    if (destroyed) return;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(270, Math.round(rect.width || 420));
    const h = Math.min(460, Math.max(320, Math.round(w + 26)));
    width = w;
    height = h;
    canvas.style.height = `${height}px`;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function getBox() {
    const availW = width - PAD_X * 2;
    const availH = height - ROLLER_H * 2 - 20;
    const size = Math.min(availW, availH);
    const x = (width - size) / 2;
    const y = ROLLER_H + (height - ROLLER_H * 2 - size) / 2;
    return { x, y, size };
  }

  function to109(cx, cy) {
    const box = getBox();
    return {
      x: ((cx - box.x) / box.size) * 109,
      y: ((cy - box.y) / box.size) * 109
    };
  }

  function spawnParticles(x, y, color, count = 14, speed = 2.6, size = 3.2) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.4 + Math.random()) * speed;
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: (0.5 + Math.random() * 0.8) * size,
        color,
        alpha: 1,
        decay: 0.022 + Math.random() * 0.02
      });
    }
  }

  async function pickNextKanji() {
    if (destroyed || !pool || pool.length === 0) return;
    loadingKanji = true;
    for (let attempt = 0; attempt < 10; attempt++) {
      const candidate = pool[Math.floor(Math.random() * pool.length)];
      const data = await getKanjiStrokes(candidate.char);
      if (destroyed) return;
      if (data && data.strokes && data.strokes.length > 0) {
        currentKanji = candidate;
        strokeData = data;
        strokeIdx = 0;
        completedPaths = [];
        kanjiAccList = [];
        loadingKanji = false;
        canvas.dataset.blindMode = String(blindMode);
        emitHud();
        return;
      }
    }
    loadingKanji = false;
  }

  function emitHud() {
    if (!onHudUpdate) return;
    const avgAcc = totalStrokesTried > 0 ? Math.round(accSum / totalStrokesTried) : 100;
    onHudUpdate({
      timeLeft,
      score,
      combo,
      maxCombo,
      completedKanji,
      avgAcc,
      kanji: currentKanji,
      strokeIdx,
      totalStrokes: strokeData?.strokes?.length || 0,
      blindMode
    });
  }

  function getPointerPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  }

  function onPointerDown(e) {
    if (destroyed || loadingKanji || !strokeData || timeLeft <= 0) return;
    e.preventDefault();
    canvas.setPointerCapture?.(e.pointerId);
    const pos = getPointerPos(e);
    isDrawing = true;
    lastPt = pos;
    lastTime = performance.now();
    currentPts = [{ x: pos.x, y: pos.y, w: 9.5 }];
    currentPts109 = [to109(pos.x, pos.y)];
    playSfx('brush', sfxOn);
  }

  function onPointerMove(e) {
    if (!isDrawing || destroyed) return;
    e.preventDefault();
    const pos = getPointerPos(e);
    const now = performance.now();
    const dt = Math.max(1, now - lastTime);
    const d = Math.hypot(pos.x - lastPt.x, pos.y - lastPt.y);
    if (d < 2.2) return;

    const vel = d / dt;
    const w = Math.max(4.2, Math.min(13.5, 12.2 - vel * 5.2));
    currentPts.push({ x: pos.x, y: pos.y, w });
    currentPts109.push(to109(pos.x, pos.y));

    if (vel > 0.9 && Math.random() < 0.35) {
      particles.push({
        x: pos.x + (Math.random() - 0.5) * 14,
        y: pos.y + (Math.random() - 0.5) * 14,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6,
        r: 1.2 + Math.random() * 1.8,
        color: '#1E293B',
        alpha: 0.55,
        decay: 0.015
      });
    }

    lastPt = pos;
    lastTime = now;
  }

  function onPointerUp(e) {
    if (!isDrawing || destroyed) return;
    isDrawing = false;
    canvas.releasePointerCapture?.(e.pointerId);

    if (!strokeData || !strokeData.strokes[strokeIdx]) {
      currentPts = [];
      currentPts109 = [];
      return;
    }

    const expected = strokeData.strokes[strokeIdx];
    const evalRes = evaluateUserStroke(currentPts109, expected, blindMode ? 'blind' : 'lenient');
    totalStrokesTried += 1;

    const endPos = currentPts[currentPts.length - 1] || { x: width / 2, y: height / 2 };

    if (evalRes.ok) {
      accSum += evalRes.score;
      kanjiAccList.push(evalRes.score);
      completedPaths.push(expected.d);
      strokeIdx += 1;

      const isPerfect = evalRes.score >= 82;
      spawnParticles(endPos.x, endPos.y, isPerfect ? '#F59E0B' : '#10B981', isPerfect ? 16 : 10, 2.8, 3.0);
      playSfx('chime', sfxOn);

      if (strokeIdx >= strokeData.strokes.length) {
        completedKanji += 1;
        combo += 1;
        maxCombo = Math.max(maxCombo, combo);
        const mult = combo >= 8 ? 5 : combo >= 5 ? 3 : combo >= 3 ? 2 : 1;
        const kanjiAvg = kanjiAccList.length
          ? Math.round(kanjiAccList.reduce((a, b) => a + b, 0) / kanjiAccList.length)
          : 85;
        const blindMult = blindMode ? 1.5 : 1;
        const ptsGain = Math.round((40 + kanjiAvg * 0.6) * mult * blindMult);
        score += ptsGain;

        const grade = blindMode ? (kanjiAvg >= 85 ? '無双' : '極') : (kanjiAvg >= 88 ? '極' : kanjiAvg >= 74 ? '良' : '可');
        if (kanjiAvg >= 85) {
          timeLeft = Math.min(durationSec + 15, timeLeft + 3);
        }

        const box = getBox();
        hankoAnim = { text: grade, scale: 2.3, alpha: 1, t: 0 };
        feedbackText = {
          text: `+${ptsGain} pts${blindMode ? ' (1.5× Blind)' : ''}${kanjiAvg >= 85 ? ' · +3s!' : ''}`,
          color: '#0F766E',
          y: box.y + 18,
          alpha: 1
        };
        spawnParticles(box.x + box.size * 0.78, box.y + box.size * 0.76, '#D9483B', 22, 3.4, 3.6);
        playSfx('hanko', sfxOn);

        emitHud();
        setTimeout(() => {
          if (!destroyed && timeLeft > 0) pickNextKanji();
        }, 420);
      } else {
        emitHud();
      }
    } else {
      combo = 0;
      shakeTime = 10;
      feedbackText = {
        text: 'Urutan/arah kurang tepat — coba lagi',
        color: '#DC2626',
        y: ROLLER_H + 28,
        alpha: 1
      };
      playSfx('hit', sfxOn);
      emitHud();
    }

    currentPts = [];
    currentPts109 = [];
  }

  function drawScrollBackground() {
    ctx.fillStyle = '#EFECE4';
    ctx.fillRect(0, 0, width, height);

    const grad = ctx.createLinearGradient(0, ROLLER_H, 0, height - ROLLER_H);
    grad.addColorStop(0, '#FAF7F0');
    grad.addColorStop(0.5, '#FFFDF8');
    grad.addColorStop(1, '#F5EFE2');
    ctx.fillStyle = grad;
    ctx.fillRect(10, ROLLER_H, width - 20, height - ROLLER_H * 2);

    ctx.save();
    ctx.strokeStyle = '#9C8B70';
    ctx.lineWidth = 1;
    for (const f of paperFibers) {
      ctx.globalAlpha = f.alpha;
      const fx = 14 + f.x * (width - 28);
      const fy = ROLLER_H + f.y * (height - ROLLER_H * 2);
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx + Math.cos(f.angle) * f.len, fy + Math.sin(f.angle) * f.len);
      ctx.stroke();
    }
    ctx.restore();

    if (combo >= 3) {
      // Dynamic Anime Speed-Lines Background during Combo Streak
      ctx.save();
      const lineCount = combo >= 5 ? 24 : 14;
      const tShift = performance.now() * 0.002;
      ctx.strokeStyle = combo >= 5 ? 'rgba(200, 75, 49, 0.16)' : 'rgba(15, 118, 110, 0.14)';
      ctx.lineWidth = combo >= 5 ? 1.8 : 1.2;
      for (let i = 0; i < lineCount; i++) {
        const ang = (Math.PI * 2 * i) / lineCount + Math.sin(tShift + i) * 0.02;
        const rInner = Math.min(width, height) * 0.36;
        const rOuter = Math.max(width, height) * 0.72;
        ctx.beginPath();
        ctx.moveTo(width / 2 + Math.cos(ang) * rInner, height / 2 + Math.sin(ang) * rInner);
        ctx.lineTo(width / 2 + Math.cos(ang) * rOuter, height / 2 + Math.sin(ang) * rOuter);
        ctx.stroke();
      }
      ctx.strokeStyle = combo >= 5 ? 'rgba(200, 75, 49, 0.55)' : 'rgba(15, 118, 110, 0.45)';
      ctx.lineWidth = 4;
      ctx.strokeRect(12, ROLLER_H + 2, width - 24, height - ROLLER_H * 2 - 4);
      ctx.restore();
    }

    const drawRoller = (ry) => {
      const rGrad = ctx.createLinearGradient(0, ry, 0, ry + ROLLER_H);
      rGrad.addColorStop(0, '#5C3A21');
      rGrad.addColorStop(0.45, '#8B5A3C');
      rGrad.addColorStop(1, '#3E2513');
      ctx.fillStyle = rGrad;
      ctx.fillRect(4, ry, width - 8, ROLLER_H);
      ctx.fillStyle = '#D4AF37';
      ctx.fillRect(0, ry + 3, 12, ROLLER_H - 6);
      ctx.fillRect(width - 12, ry + 3, 12, ROLLER_H - 6);
    };
    drawRoller(0);
    drawRoller(height - ROLLER_H);

    const box = getBox();
    ctx.save();
    ctx.strokeStyle = blindMode ? 'rgba(217, 72, 59, 0.25)' : 'rgba(15, 23, 42, 0.14)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(box.x, box.y, box.size, box.size);

    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.09)';
    ctx.beginPath();
    ctx.moveTo(box.x + box.size / 2, box.y);
    ctx.lineTo(box.x + box.size / 2, box.y + box.size);
    ctx.moveTo(box.x, box.y + box.size / 2);
    ctx.lineTo(box.x + box.size, box.y + box.size / 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawKanjiTemplate() {
    if (!strokeData || !strokeData.strokes) return;
    const box = getBox();
    const scale = box.size / 109;

    ctx.save();
    ctx.translate(box.x, box.y);
    ctx.scale(scale, scale);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // In Blind Mode, DO NOT render ghost paths or active hints!
    if (!blindMode) {
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.11)';
      ctx.lineWidth = 4.6;
      for (const s of strokeData.strokes) {
        ctx.stroke(new Path2D(s.d));
      }
    }

    // Completed strokes in Sumi Ink
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 6.2;
    for (const dStr of completedPaths) {
      ctx.stroke(new Path2D(dStr));
    }

    if (!blindMode) {
      const active = strokeData.strokes[strokeIdx];
      if (active) {
        ctx.strokeStyle = 'rgba(15, 118, 110, 0.28)';
        ctx.lineWidth = 5.4;
        ctx.stroke(new Path2D(active.d));

        if (active.start) {
          const pulse = 3.2 + Math.sin(performance.now() * 0.008) * 1.1;
          ctx.fillStyle = '#D9483B';
          ctx.beginPath();
          ctx.arc(active.start.x, active.start.y, pulse, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  function drawActiveBrush() {
    if (currentPts.length < 2) return;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (combo >= 2) {
      ctx.shadowColor = combo >= 5 ? 'rgba(200, 75, 49, 0.55)' : 'rgba(15, 118, 110, 0.45)';
      ctx.shadowBlur = combo >= 5 ? 14 : 9;
    }
    ctx.strokeStyle = '#111827';
    for (let i = 1; i < currentPts.length; i++) {
      const p0 = currentPts[i - 1];
      const p1 = currentPts[i];
      ctx.lineWidth = p1.w;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawFx() {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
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

    if (hankoAnim) {
      hankoAnim.t += 1;
      hankoAnim.scale += (1 - hankoAnim.scale) * 0.28;
      if (hankoAnim.t > 24) hankoAnim.alpha -= 0.05;
      const box = getBox();
      const hx = box.x + box.size * 0.8;
      const hy = box.y + box.size * 0.78;
      ctx.save();
      ctx.translate(hx, hy);
      ctx.rotate(-0.14);
      ctx.scale(hankoAnim.scale, hankoAnim.scale);
      ctx.globalAlpha = Math.max(0, hankoAnim.alpha);
      ctx.fillStyle = 'rgba(217, 72, 59, 0.14)';
      ctx.strokeStyle = '#D9483B';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-26, -26, 52, 52, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#D9483B';
      ctx.font = `700 ${hankoAnim.text.length > 1 ? 20 : 28}px "Shippori Mincho", serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(hankoAnim.text, 0, 2);
      ctx.restore();
      if (hankoAnim.alpha <= 0) hankoAnim = null;
    }

    if (feedbackText) {
      feedbackText.y -= 0.45;
      feedbackText.alpha -= 0.018;
      ctx.save();
      ctx.globalAlpha = Math.max(0, feedbackText.alpha);
      ctx.fillStyle = feedbackText.color;
      ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(feedbackText.text, width / 2, feedbackText.y);
      ctx.restore();
      if (feedbackText.alpha <= 0) feedbackText = null;
    }

    if (timeLeft <= 10 && timeLeft > 0) {
      const pulse = 0.12 + 0.1 * Math.abs(Math.sin(performance.now() * 0.008));
      const vGrad = ctx.createRadialGradient(width / 2, height / 2, width * 0.28, width / 2, height / 2, width * 0.72);
      vGrad.addColorStop(0, 'rgba(220, 38, 38, 0)');
      vGrad.addColorStop(1, `rgba(220, 38, 38, ${pulse})`);
      ctx.fillStyle = vGrad;
      ctx.fillRect(0, ROLLER_H, width, height - ROLLER_H * 2);
    }
  }

  function frame() {
    if (destroyed) return;
    ctx.save();
    if (shakeTime > 0) {
      shakeTime -= 1;
      ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 4);
    }
    drawScrollBackground();
    drawKanjiTemplate();
    drawActiveBrush();
    drawFx();
    ctx.restore();

    rafId = requestAnimationFrame(frame);
  }

  function finish() {
    destroy();
    playSfx('fanfare', sfxOn);
    const avgAcc = totalStrokesTried > 0 ? Math.round(accSum / totalStrokesTried) : 0;
    const rank = score >= 600 ? 'S' : score >= 350 ? 'A' : score >= 160 ? 'B' : 'C';
    if (onGameOver) {
      onGameOver({ score, completedKanji, maxCombo, avgAcc, rank, blindMode });
    }
  }

  function destroy() {
    destroyed = true;
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
    if (resizeObs) {
      resizeObs.disconnect();
      resizeObs = null;
    }
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerup', onPointerUp);
    canvas.removeEventListener('pointercancel', onPointerUp);
  }

  initPaperFibers();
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
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);

  pickNextKanji();
  timerId = setInterval(() => {
    if (destroyed) return;
    timeLeft -= 1;
    emitHud();
    if (timeLeft <= 0) finish();
  }, 1000);
  rafId = requestAnimationFrame(frame);

  return {
    destroy,
    skipKanji: () => {
      combo = 0;
      pickNextKanji();
    },
    setSfx: (val) => {
      sfxOn = Boolean(val);
    }
  };
}
