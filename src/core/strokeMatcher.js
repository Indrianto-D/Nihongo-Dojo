/**
 * Client-Side Kanji Stroke Matching Engine (109x109 KanjiVG coordinate space).
 * Validates user pointer strokes against expected KanjiVG stroke templates using:
 *  1. Start & end anchor proximity
 *  2. Overall direction vector cosine similarity (catches backwards strokes!)
 *  3. Uniformly resampled point-to-point Euclidean distance
 * Forgiving enough for touchscreen finger/mouse input, strict enough to catch wrong order/direction.
 */

function dist(a, b) {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

export function resamplePoints(points, n = 24) {
  if (!points || points.length === 0) return [];
  if (points.length === 1) return Array.from({ length: n }, () => ({ ...points[0] }));

  let totalLen = 0;
  for (let i = 0; i < points.length - 1; i++) {
    totalLen += dist(points[i], points[i + 1]);
  }
  if (totalLen < 0.001) {
    return Array.from({ length: n }, () => ({ ...points[0] }));
  }

  const interval = totalLen / (n - 1);
  const out = [{ ...points[0] }];
  let acc = 0;
  let curr = { ...points[0] };
  let i = 1;

  while (i < points.length && out.length < n) {
    const next = points[i];
    const d = dist(curr, next);
    if (d > 0 && acc + d >= interval) {
      const t = (interval - acc) / d;
      const interp = {
        x: curr.x + t * (next.x - curr.x),
        y: curr.y + t * (next.y - curr.y)
      };
      out.push(interp);
      curr = interp;
      acc = 0;
    } else {
      acc += d;
      curr = next;
      i++;
    }
  }

  while (out.length < n) {
    out.push({ ...points[points.length - 1] });
  }
  return out;
}

/**
 * Evaluates a user stroke (normalized to 109x109 viewBox) against a KanjiVG analyzed stroke.
 * Returns { ok: boolean, score: 0..100, reason: string }
 */
export function evaluateUserStroke(userPoints109, templateStroke, toleranceLevel = 'normal') {
  if (!userPoints109 || userPoints109.length < 2 || !templateStroke || !templateStroke.samples?.length) {
    return { ok: false, score: 0, reason: 'Goresan terlalu pendek. Tarik garis lebih jelas.' };
  }

  const n = templateStroke.samples.length;
  const uResampled = resamplePoints(userPoints109, n);
  const tSamples = templateStroke.samples;

  const uStart = uResampled[0];
  const uEnd = uResampled[n - 1];
  const tStart = tSamples[0];
  const tEnd = tSamples[n - 1];

  const startDist = dist(uStart, tStart);
  const endDist = dist(uEnd, tEnd);

  // Compute user stroke length
  let uLen = 0;
  for (let i = 0; i < uResampled.length - 1; i++) {
    uLen += dist(uResampled[i], uResampled[i + 1]);
  }

  // Average point-to-point distance
  let sumErr = 0;
  for (let i = 0; i < n; i++) {
    sumErr += dist(uResampled[i], tSamples[i]);
  }
  const avgErr = sumErr / n;

  // Direction cosine check (catches reversed strokes)
  const ux = uEnd.x - uStart.x;
  const uy = uEnd.y - uStart.y;
  const tx = tEnd.x - tStart.x;
  const ty = tEnd.y - tStart.y;
  const uMag = Math.hypot(ux, uy);
  const tMag = Math.hypot(tx, ty);
  let dirCos = 1;
  if (uMag > 6 && tMag > 6) {
    dirCos = (ux * tx + uy * ty) / (uMag * tMag);
  }

  // Tolerance thresholds on 109x109 canvas
  const scale = toleranceLevel === 'blind' ? 1.38 : toleranceLevel === 'lenient' ? 1.2 : 1.0;
  const maxStartDist = 28 * scale;
  const maxEndDist = 34 * scale;
  const maxAvgErr = 24 * scale;

  // Short dot strokes (like top of 学 or 語) need gentler direction check
  const isShortDot = templateStroke.length < 18;
  const minDirCos = isShortDot ? -0.1 : 0.25;

  if (!isShortDot && dirCos < minDirCos) {
    return {
      ok: false,
      score: Math.max(10, Math.round((dirCos + 1) * 25)),
      reason: 'Arah goresan terbalik atau melenceng! Ikuti arah panah dari titik awal.'
    };
  }

  if (startDist > maxStartDist) {
    return {
      ok: false,
      score: Math.max(15, Math.round(100 - startDist * 1.8)),
      reason: 'Titik awal goresan meleset. Mulai dari posisi nomor goresan yang benar.'
    };
  }

  if (avgErr > maxAvgErr || endDist > maxEndDist) {
    return {
      ok: false,
      score: Math.max(25, Math.round(100 - avgErr * 2.1)),
      reason: 'Bentuk atau panjang goresan belum tepat. Coba ikuti jalur panduan.'
    };
  }

  const rawScore = Math.round(100 - avgErr * 1.6 - startDist * 0.45);
  const score = Math.max(65, Math.min(100, rawScore));
  return { ok: true, score, reason: score >= 90 ? 'Goresan sangat presisi!' : 'Goresan tepat!' };
}
