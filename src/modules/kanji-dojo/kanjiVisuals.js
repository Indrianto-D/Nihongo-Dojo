/**
 * Visual Decomposition, Radical Breakdown, Mnemonic Art, Lookalikes,
 * JLPT SRS Progress Rings & Tactile Hanko Stamp helpers for Kanji Dojo.
 * Strictly isolated inside src/modules/kanji-dojo/.
 */
import { escapeHtml } from '../../core/furigana.js';
import { getCardStatus } from '../../core/srs.js';

export const RADICAL_MEANINGS = {
  '一': 'Satu / Garis langit atau tanah',
  '丨': 'Garis tegak / Tiang menembus',
  '丿': 'Sapuan miring / Pisau kecil',
  '丶': 'Titik / Tetesan',
  '亅': 'Kait vertikal',
  '二': 'Dua / Langit & bumi',
  '亠': 'Tutup / Topi / Atap atas',
  '人': 'Orang (berdiri)',
  '亻': 'Orang (radikal samping kiri)',
  '儿': 'Sepasang kaki manusia',
  '入': 'Masuk',
  '八': 'Delapan / Membelah dua',
  '丷': 'Percikan / Tanduk kecil',
  '冂': 'Bingkai terbuka / Ruang',
  '冖': 'Penutup / Tudung',
  '冫': 'Es / Dingin',
  '几': 'Meja kecil',
  '刀': 'Pedang / Pisau',
  '刂': 'Pisau (radikal kanan)',
  '力': 'Tenaga / Kekuatan',
  '十': 'Sepuluh / Persimpangan',
  '卜': 'Ramalan / Tanda arah',
  '厂': 'Tebing',
  '又': 'Tangan kanan / Lagi',
  '口': 'Mulut / Lubang / Kotak',
  '囗': 'Dinding tertutup / Wilayah',
  '土': 'Tanah / Bumi',
  '士': 'Ksatria / Ahli',
  '夕': 'Sore / Bulan sabit',
  '大': 'Besar / Orang merentangkan tangan',
  '女': 'Perempuan / Ibu',
  '子': 'Anak',
  '宀': 'Atap rumah',
  '寸': 'Jempol / Ukuran / Aturan',
  '小': 'Kecil',
  '尸': 'Tubuh / Atap miring',
  '山': 'Gunung',
  '川': 'Sungai mengalir',
  '工': 'Karya / Pertukangan',
  '己': 'Diri sendiri',
  '巾': 'Kain / Bendera',
  '广': 'Bangunan luas / Gudang',
  '彳': 'Langkah kaki / Jalan',
  '心': 'Hati / Perasaan',
  '忄': 'Hati (radikal samping kiri)',
  '戈': 'Tombak / Senjata',
  '戸': 'Pintu rumah',
  '手': 'Tangan',
  '扌': 'Tangan (radikal samping kiri)',
  '文': 'Tulisan / Pola',
  '日': 'Matahari / Hari',
  '曰': 'Berkata',
  '月': 'Bulan / Bagian tubuh',
  '木': 'Pohon / Kayu',
  '止': 'Berhenti / Telapak kaki',
  '水': 'Air',
  '氵': 'Air / Cairan (radikal kiri)',
  '火': 'Api',
  '灬': 'Api membara (radikal bawah)',
  '牛': 'Sapi',
  '犬': 'Anjing',
  '犭': 'Hewan (radikal kiri)',
  '王': 'Raja / Permata',
  '生': 'Hidup / Tumbuh',
  '田': 'Sawah / Ladang',
  '白': 'Putih / Cerah',
  '目': 'Mata / Melihat',
  '石': 'Batu',
  '示': 'Altar / Tanda',
  '礻': 'Ritual / Roh (radikal kiri)',
  '禾': 'Padi / Tanaman biji',
  '立': 'Berdiri tegak',
  '竹': 'Bambu',
  '米': 'Beras',
  '糸': 'Benang sutra / Ikatan',
  '耳': 'Telinga',
  '草': 'Rumput',
  '艹': 'Tumbuhan / Rumput (radikal atas)',
  '虫': 'Serangga',
  '行': 'Pergi / Barisan',
  '衣': 'Pakaian',
  '衤': 'Pakaian (radikal kiri)',
  '見': 'Melihat',
  '言': 'Kata / Ucapan',
  '訁': 'Ucapan (radikal kiri)',
  '貝': 'Kerang / Uang / Nilai',
  '足': 'Kaki',
  '車': 'Kereta / Kendaraan',
  '辶': 'Jalan / Pergerakan',
  '金': 'Emas / Logam / Uang',
  '釒': 'Logam (radikal kiri)',
  '門': 'Gerbang',
  '雨': 'Hujan / Cuaca',
  '青': 'Biru / Segar (bunyi セイ)',
  '頁': 'Kepala / Halaman',
  '食': 'Makanan',
  '飠': 'Makan (radikal kiri)',
  '馬': 'Kuda',
  '鳥': 'Burung',
  '寺': 'Kuil (bunyi ジ/シ)',
  '五': 'Lima',
  '七': 'Tujuh',
  '九': 'Sembilan',
  '本': 'Akar / Asal / Buku',
  '毎': 'Setiap',
  '方': 'Arah / Cara',
  '反': 'Berlawanan',
  '交': 'Persimpangan / Pertukaran',
  '官': 'Pejabat / Pemerintah',
  '令': 'Perintah',
  '化': 'Berubah',
  '相': 'Saling / Wujud',
  '皮': 'Kulit'
};

export function injectKanjiDojoFxStyles() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('kanji-dojo-fx-css')) return;

  const style = document.createElement('style');
  style.id = 'kanji-dojo-fx-css';
  style.textContent = `
    /* =====================================================================
       Kanji Dojo — Scoped Visual Decomposition, Mnemonic Art & Hanko FX
       ===================================================================== */

    /* 1. Genkōyōshi Calligraphy Inspection Card */
    .kd-genko-card {
      position: relative;
      border-radius: 14px;
      padding: 14px;
      border: 1px solid var(--color-border-strong);
      background-color: var(--color-surface-subtle);
      background-image:
        linear-gradient(to right, rgba(15, 118, 110, 0.06) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(15, 118, 110, 0.06) 1px, transparent 1px);
      background-size: 20px 20px;
      transition: border-color 180ms ease, box-shadow 180ms ease;
    }

    [data-theme="dark"] .kd-genko-card {
      background-image:
        linear-gradient(to right, rgba(45, 212, 191, 0.07) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(45, 212, 191, 0.07) 1px, transparent 1px);
    }

    .kd-genko-hero-wrap {
      perspective: 700px;
      width: 92px;
      height: 92px;
      flex-shrink: 0;
      cursor: pointer;
    }

    .kd-genko-flipper {
      position: relative;
      width: 100%;
      height: 100%;
      transform-style: preserve-3d;
      transition: transform 420ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .kd-genko-hero-wrap:hover .kd-genko-flipper,
    .kd-genko-hero-wrap.flipped .kd-genko-flipper {
      transform: rotateY(180deg);
    }

    .kd-genko-face {
      position: absolute;
      inset: 0;
      backface-visibility: hidden;
      border-radius: 12px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      border: 1.5px solid var(--color-border-strong);
      background: var(--color-surface);
      box-shadow: var(--shadow-sm);
    }

    .kd-genko-front {
      background-image:
        linear-gradient(to right, transparent 49.2%, rgba(217, 72, 59, 0.22) 49.2%, rgba(217, 72, 59, 0.22) 50.8%, transparent 50.8%),
        linear-gradient(to bottom, transparent 49.2%, rgba(217, 72, 59, 0.22) 49.2%, rgba(217, 72, 59, 0.22) 50.8%, transparent 50.8%);
    }

    .kd-genko-char {
      font-family: var(--font-kanji, 'Shippori Mincho', serif);
      font-size: 56px;
      line-height: 1;
      color: var(--color-text);
      -webkit-font-smoothing: antialiased;
    }

    .kd-genko-back {
      transform: rotateY(180deg);
      background: var(--color-primary-tint);
      border-color: var(--color-primary);
      padding: 6px;
      text-align: center;
    }

    /* Color-Coded Visual Chips for Onyomi vs Kunyomi */
    .kd-reading-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
      margin-top: 6px;
    }

    .kd-reading-chip {
      display: inline-flex;
      align-items: center;
      padding: 3px 9px;
      border-radius: 999px;
      font-size: 12.5px;
      font-weight: 700;
      line-height: 1.3;
      border: 1px solid transparent;
    }

    .kd-reading-chip.on {
      background: rgba(15, 118, 110, 0.13);
      color: var(--color-primary);
      border-color: rgba(15, 118, 110, 0.28);
    }

    .kd-reading-chip.kun {
      background: rgba(217, 119, 6, 0.14);
      color: var(--color-amber-text, #B45309);
      border-color: rgba(217, 119, 6, 0.30);
    }

    [data-theme="dark"] .kd-reading-chip.on {
      background: rgba(45, 212, 191, 0.16);
      color: #5EEAD4;
      border-color: rgba(45, 212, 191, 0.35);
    }

    [data-theme="dark"] .kd-reading-chip.kun {
      background: rgba(251, 191, 36, 0.16);
      color: #FCD34D;
      border-color: rgba(251, 191, 36, 0.35);
    }

    /* 2. Interactive Radical Breakdown Diagram */
    .kd-rad-diagram {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
      padding: 8px 0 4px;
    }

    .kd-rad-node {
      position: relative;
      display: inline-flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-width: 44px;
      padding: 5px 10px;
      border-radius: 10px;
      border: 1.5px solid var(--color-border-strong);
      background: var(--color-surface);
      color: var(--color-text);
      cursor: pointer;
      transition: transform 160ms ease, border-color 160ms ease, box-shadow 160ms ease, background 160ms ease;
    }

    .kd-rad-node:hover,
    .kd-rad-node.active {
      border-color: var(--color-primary);
      background: var(--color-primary-tint);
      transform: translateY(-2px);
      box-shadow: 0 0 0 3px rgba(15, 118, 110, 0.18);
      animation: kdNodePulse 1.1s ease-in-out infinite;
    }

    .kd-rad-node.result-node {
      border-color: var(--color-hanko, #D9483B);
      background: rgba(217, 72, 59, 0.08);
      cursor: default;
      animation: none;
    }

    .kd-rad-node-char {
      font-family: var(--font-kanji, 'Shippori Mincho', serif);
      font-size: 20px;
      font-weight: 700;
      line-height: 1.1;
    }

    .kd-rad-connector {
      font-size: 13px;
      font-weight: 800;
      color: var(--color-text-muted);
      user-select: none;
    }

    .kd-rad-tooltip {
      margin-top: 8px;
      padding: 7px 10px;
      border-radius: 8px;
      background: var(--color-surface);
      border: 1px dashed var(--color-primary-light, var(--color-primary));
      font-size: 12px;
      color: var(--color-text);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    @keyframes kdNodePulse {
      0%, 100% { box-shadow: 0 0 0 2px rgba(15, 118, 110, 0.16); }
      50% { box-shadow: 0 0 0 5px rgba(20, 184, 166, 0.28); }
    }

    /* 3. Illustrated Mnemonic Story Card */
    .kd-story-card {
      position: relative;
      overflow: hidden;
      border-radius: 12px;
      padding: 12px 14px;
      border: 1px solid rgba(217, 119, 6, 0.30);
      background: linear-gradient(135deg, var(--color-surface) 0%, rgba(245, 158, 11, 0.07) 100%);
    }

    [data-theme="dark"] .kd-story-card {
      border-color: rgba(251, 191, 36, 0.28);
      background: linear-gradient(135deg, var(--color-surface) 0%, rgba(251, 191, 36, 0.08) 100%);
    }

    .kd-story-motif {
      position: absolute;
      right: 8px;
      bottom: 4px;
      opacity: 0.16;
      pointer-events: none;
    }

    .kd-story-icon-badge {
      width: 30px;
      height: 30px;
      border-radius: 9px;
      background: rgba(217, 119, 6, 0.14);
      color: var(--color-amber-text, #B45309);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    [data-theme="dark"] .kd-story-icon-badge {
      color: #FCD34D;
    }

    /* 4. Animated JLPT N5-N1 SRS Progress Rings Bar */
    .kd-jlpt-rings-bar {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 8px;
      margin-bottom: 12px;
    }

    @media (max-width: 640px) {
      .kd-jlpt-rings-bar {
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 5px;
      }
    }

    .kd-ring-card {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 10px;
      border-radius: 12px;
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      cursor: pointer;
      text-align: left;
      transition: border-color 160ms ease, transform 160ms ease, box-shadow 160ms ease;
    }

    .kd-ring-card:hover {
      border-color: var(--color-primary-light);
      transform: translateY(-1px);
    }

    .kd-ring-card.active {
      border-color: var(--color-primary);
      background: var(--color-primary-tint);
      box-shadow: var(--shadow-xs);
    }

    @media (max-width: 640px) {
      .kd-ring-card {
        flex-direction: column;
        text-align: center;
        padding: 7px 4px;
        gap: 4px;
      }
    }

    .kd-ring-progress {
      transition: stroke-dashoffset 600ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    /* 5. Lookalikes ("Spot the Difference") Visual Mode */
    .kd-lookalike-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 14px;
    }

    @media (max-width: 820px) {
      .kd-lookalike-grid {
        grid-template-columns: 1fr;
      }
    }

    .kd-lk-pair-card {
      border-radius: 14px;
      padding: 14px;
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      box-shadow: var(--shadow-xs);
      transition: border-color 180ms ease, box-shadow 180ms ease;
    }

    .kd-lk-pair-card:hover {
      border-color: var(--color-primary-light);
      box-shadow: var(--shadow-sm);
    }

    .kd-lk-sides {
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      align-items: stretch;
      gap: 10px;
      margin-top: 10px;
    }

    .kd-lk-tile {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: 12px 10px;
      border-radius: 12px;
      border: 1.5px solid var(--color-border);
      background: var(--color-surface-subtle);
      cursor: pointer;
      transition: transform 180ms ease, border-color 180ms ease, box-shadow 180ms ease;
    }

    .kd-lk-tile:hover {
      transform: translateY(-2px);
      border-color: var(--color-primary);
      box-shadow: 0 4px 14px rgba(15, 118, 110, 0.14);
    }

    .kd-lk-focus-ring {
      position: relative;
      width: 72px;
      height: 72px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--color-surface);
      border: 2px dashed rgba(15, 118, 110, 0.38);
      margin-bottom: 8px;
      transition: border-color 180ms ease, transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .kd-lk-tile:hover .kd-lk-focus-ring {
      border-color: var(--color-hanko, #D9483B);
      border-style: solid;
      transform: scale(1.06);
    }

    .kd-lk-char {
      font-family: var(--font-kanji, 'Shippori Mincho', serif);
      font-size: 42px;
      line-height: 1;
      color: var(--color-text);
    }

    .kd-lk-vs {
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      font-weight: 800;
      color: var(--color-hanko, #D9483B);
      letter-spacing: 0.06em;
    }

    .kd-lk-masked {
      filter: blur(6px);
      opacity: 0.35;
      user-select: none;
      transition: filter 180ms ease, opacity 180ms ease;
    }

    /* 6. Tactile Hanko Stamp Slam Animation */
    .kd-hanko-slam-wrap {
      position: fixed;
      inset: 0;
      z-index: 90;
      display: flex;
      align-items: center;
      justify-content: center;
      pointer-events: none;
    }

    .kd-hanko-slam-stamp {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      width: 116px;
      height: 116px;
      border-radius: 50%;
      border: 4px solid #D9483B;
      background: rgba(255, 250, 248, 0.94);
      color: #D9483B;
      box-shadow: 0 12px 32px rgba(217, 72, 59, 0.30), inset 0 0 0 3px rgba(217, 72, 59, 0.25);
      animation: kdHankoSlam 950ms cubic-bezier(0.18, 0.89, 0.32, 1.28) forwards;
    }

    [data-theme="dark"] .kd-hanko-slam-stamp {
      background: rgba(30, 18, 18, 0.95);
      border-color: #F87171;
      color: #F87171;
    }

    .kd-hanko-slam-kanji {
      font-family: 'Shippori Mincho', serif;
      font-size: 36px;
      font-weight: 800;
      line-height: 1.05;
    }

    .kd-hanko-slam-sub {
      font-size: 10.5px;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      margin-top: 2px;
    }

    @keyframes kdHankoSlam {
      0% { opacity: 0; transform: scale(2.1) rotate(-18deg); }
      28% { opacity: 1; transform: scale(0.92) rotate(-6deg); }
      45% { opacity: 1; transform: scale(1.03) rotate(-8deg); }
      78% { opacity: 1; transform: scale(1) rotate(-7deg); }
      100% { opacity: 0; transform: scale(0.94) translateY(-10px) rotate(-7deg); }
    }

    @media (prefers-reduced-motion: reduce) {
      .kd-genko-flipper, .kd-rad-node, .kd-ring-progress, .kd-hanko-slam-stamp {
        animation: none !important;
        transition: none !important;
      }
    }
  `;
  document.head.appendChild(style);
}

export function triggerHankoStamp(kanjiLabel = '済', subLabel = 'Dikuasai!') {
  if (typeof document === 'undefined') return;
  document.getElementById('kd-hanko-slam-live')?.remove();
  const wrap = document.createElement('div');
  wrap.id = 'kd-hanko-slam-live';
  wrap.className = 'kd-hanko-slam-wrap';
  wrap.setAttribute('aria-hidden', 'true');
  wrap.innerHTML = `
    <div class="kd-hanko-slam-stamp">
      <span class="kd-hanko-slam-kanji">${escapeHtml(kanjiLabel)}</span>
      <span class="kd-hanko-slam-sub">${escapeHtml(subLabel)}</span>
    </div>
  `;
  document.body.appendChild(wrap);
  setTimeout(() => wrap.remove(), 1000);
}

export function renderJlptProgressRings(allKanji, srsMap, activeJlpt) {
  const levels = ['N5', 'N4', 'N3', 'N2', 'N1'];
  const colors = {
    N5: '#10B981',
    N4: '#0F766E',
    N3: '#0284C7',
    N2: '#6366F1',
    N1: '#D9483B'
  };
  const r = 15;
  const circ = 2 * Math.PI * r;

  return `
    <div class="kd-jlpt-rings-bar" aria-label="Progres SRS per Tingkat JLPT">
      ${levels
        .map((lv) => {
          const inLevel = allKanji.filter((k) => k.jlpt === lv);
          const total = inLevel.length || 1;
          let tracked = 0;
          let mastered = 0;
          for (const k of inLevel) {
            const st = getCardStatus(srsMap[k.char]);
            if (st !== 'untracked') tracked += 1;
            if (st === 'mastered') mastered += 1;
          }
          const pct = Math.round(((mastered + tracked * 0.35) / total) * 100);
          const clamped = Math.min(100, pct);
          const offset = circ * (1 - clamped / 100);
          const isActive = activeJlpt === lv;
          return `
            <button class="kd-ring-card ${isActive ? 'active' : ''}" data-jlpt-ring="${lv}" title="Filter JLPT ${lv}: ${mastered} dikuasai, ${tracked} di SRS dari ${total} kanji">
              <svg width="38" height="38" viewBox="0 0 38 38" style="flex-shrink: 0;">
                <circle cx="19" cy="19" r="${r}" fill="none" stroke="var(--color-border-strong)" stroke-width="3.2" opacity="0.35" />
                <circle cx="19" cy="19" r="${r}" fill="none" stroke="${colors[lv]}" stroke-width="3.2" stroke-linecap="round"
                  stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"
                  transform="rotate(-90 19 19)" class="kd-ring-progress" />
                <text x="19" y="22.5" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--color-text)">${lv}</text>
              </svg>
              <div style="min-width: 0;">
                <div style="font-size: 12px; font-weight: 800; color: var(--color-text);">${mastered}/${total}</div>
                <div class="text-xs text-muted" style="font-size: 10.5px;">${tracked} SRS</div>
              </div>
            </button>
          `;
        })
        .join('')}
    </div>
  `;
}

export function renderRadicalBreakdownDiagram(kanjiChar, parts = [], activeIdx = 0) {
  const safeParts = Array.isArray(parts) && parts.length > 0 ? parts : [kanjiChar];
  const idx = Math.max(0, Math.min(safeParts.length - 1, activeIdx));
  const activePart = safeParts[idx];
  const meaning = RADICAL_MEANINGS[activePart] || 'Komponen penyusun visual kanji ini';

  return `
    <div class="card-inset mt-3" style="padding: 10px 12px;">
      <div class="flex items-center justify-between gap-2 mb-1 flex-wrap">
        <strong style="font-size: 12.5px;">Diagram Dekomposisi Radikal</strong>
        <span class="text-xs text-muted">Klik / arahkan bagian untuk arti</span>
      </div>
      <div class="kd-rad-diagram" role="list">
        ${safeParts
          .map(
            (part, i) => `
            ${i > 0 ? '<span class="kd-rad-connector">+</span>' : ''}
            <button type="button" class="kd-rad-node ${i === idx ? 'active' : ''}" data-rad-idx="${i}" title="${escapeHtml(RADICAL_MEANINGS[part] || part)}">
              <span class="kd-rad-node-char">${escapeHtml(part)}</span>
            </button>
          `
          )
          .join('')}
        <span class="kd-rad-connector">→</span>
        <span class="kd-rad-node result-node" aria-label="Hasil Kanji ${escapeHtml(kanjiChar)}">
          <span class="kd-rad-node-char">${escapeHtml(kanjiChar)}</span>
        </span>
      </div>
      <div class="kd-rad-tooltip" id="kd-rad-tooltip">
        <span><strong class="jp-serif" style="font-size: 15px; color: var(--color-primary);">${escapeHtml(activePart)}</strong> · ${escapeHtml(meaning)}</span>
        <span class="badge" style="font-size: 10px;">Bagian ${idx + 1}/${safeParts.length}</span>
      </div>
    </div>
  `;
}

function getMnemonicMotifSvg(type) {
  if (type === 'piktograf') {
    return `<svg width="64" height="64" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2"><circle cx="46" cy="18" r="7"/><path d="M6 52 L22 24 L34 42 L44 30 L58 52 Z"/></svg>`;
  }
  if (type === 'ideograf') {
    return `<svg width="64" height="64" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2"><circle cx="32" cy="32" r="22"/><line x1="32" y1="6" x2="32" y2="58"/><line x1="6" y1="32" x2="58" y2="32"/></svg>`;
  }
  return `<svg width="64" height="64" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2"><rect x="10" y="10" width="20" height="20" rx="4"/><rect x="34" y="34" width="20" height="20" rx="4"/><path d="M30 20 H44 V34 M20 30 V44 H34"/></svg>`;
}

export function renderMnemonicStoryCard(kanjiChar, trickInfo) {
  if (!trickInfo) return '';
  const iconSvg = trickInfo.rawType === 'piktograf'
    ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 18l6-10 5 7 3-4 4 7H3z"/><circle cx="17" cy="6" r="2"/></svg>'
    : trickInfo.rawType === 'ideograf'
    ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18"/></svg>'
    : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/><path d="M11 7h6v6"/></svg>';

  return `
    <div class="kd-story-card mt-3">
      <div class="kd-story-motif">${getMnemonicMotifSvg(trickInfo.rawType)}</div>
      <div class="flex items-start gap-2" style="position: relative; z-index: 1;">
        <span class="kd-story-icon-badge" aria-hidden="true">${iconSvg}</span>
        <div style="flex: 1; min-width: 0;">
          <div class="flex items-center justify-between gap-2 flex-wrap mb-1">
            <strong style="font-size: 12.5px; color: var(--color-text);">Cerita Visual & Mnemonik</strong>
            <span class="badge badge-amber" style="font-size: 10px;">${escapeHtml(trickInfo.typeLabel)}</span>
          </div>
          <p class="text-xs" style="margin: 0; line-height: 1.6; color: var(--color-text);">${escapeHtml(trickInfo.trick)}</p>
        </div>
      </div>
    </div>
  `;
}

export function renderLookalikesView(lookalikes, state, kanjiByChar) {
  const q = (state.lkSearch || '').trim().toLowerCase();
  const filtered = (lookalikes || []).filter((pair) => {
    if (state.lkLevel !== 'ALL' && pair.level !== state.lkLevel) return false;
    if (!q) return true;
    const hay = (pair.items || []).map((i) => `${i.char} ${i.reading} ${i.meaning_id}`).join(' ').toLowerCase();
    return hay.includes(q);
  });

  return `
    <div class="filter-toolbar" style="gap: 8px;">
      <div style="flex: 1; min-width: 180px;">
        <input id="kd-lk-search" class="input" type="text" placeholder="Cari kanji kembar (mis. 待, 持, 土, 士, 未, 末)..." value="${escapeHtml(state.lkSearch || '')}" />
      </div>
      <div class="flex items-center gap-1 flex-wrap">
        ${['ALL', 'N5', 'N4', 'N3', 'N2', 'N1']
          .map(
            (lv) => `<button class="btn btn-sm ${state.lkLevel === lv ? 'btn-primary' : ''}" data-lk-level="${lv}">${lv === 'ALL' ? 'Semua' : lv}</button>`
          )
          .join('')}
      </div>
      <button id="btn-lk-quiz-toggle" class="btn btn-sm ${state.lkQuizMode ? 'btn-primary' : 'btn-soft'}" title="Sembunyikan arti & bacaan untuk menguji ketelitian visual Anda">
        ${state.lkQuizMode ? 'Mode Kuis Tebak: ON' : 'Mode Kuis Tebak'}
      </button>
    </div>

    <div class="text-xs text-muted mb-3">
      Menampilkan <strong>${filtered.length}</strong> pasang kanji mirip (*Spot the Difference*). ${state.lkQuizMode ? 'Klik kartu untuk membuka arti & bacaannya!' : 'Klik kartu kanji mana saja untuk membuka detail goresannya di Penjelajah.'}
    </div>

    ${
      filtered.length === 0
        ? `<div class="card empty-state">Tidak ada pasangan kanji kembar yang cocok dengan pencarian Anda.</div>`
        : `<div class="kd-lookalike-grid">
            ${filtered
              .map((pair) => {
                const a = pair.items?.[0];
                const b = pair.items?.[1];
                if (!a || !b) return '';
                const ka = kanjiByChar.get(a.char);
                const kb = kanjiByChar.get(b.char);
                const revealed = !state.lkQuizMode || state.lkRevealed.has(pair.id);
                const strokeDiff = ka && kb ? `${ka.strokes} vs ${kb.strokes} goresan` : '';

                return `
                  <article class="kd-lk-pair-card">
                    <div class="flex items-center justify-between gap-2">
                      <div class="flex items-center gap-2">
                        <span class="badge badge-jlpt-${escapeHtml(pair.level)}">JLPT ${escapeHtml(pair.level)}</span>
                        ${strokeDiff ? `<span class="text-xs text-muted">${strokeDiff}</span>` : ''}
                      </div>
                      ${
                        state.lkQuizMode
                          ? `<button class="btn btn-ghost btn-sm" style="font-size: 11px; padding: 2px 8px; min-height: 26px;" data-lk-reveal="${escapeHtml(pair.id)}">${revealed ? 'Sembunyikan' : 'Buka Jawaban'}</button>`
                          : `<span class="text-xs text-muted">Bandingkan detail goresan</span>`
                      }
                    </div>

                    <div class="kd-lk-sides">
                      ${[a, b]
                        .map((item, idx) => {
                          const kObj = idx === 0 ? ka : kb;
                          return `
                            ${idx === 1 ? '<div class="kd-lk-vs">VS</div>' : ''}
                            <button type="button" class="kd-lk-tile" data-lk-inspect="${escapeHtml(item.char)}" data-lk-pair="${escapeHtml(pair.id)}" title="Klik untuk inspeksi ${escapeHtml(item.char)}">
                              <div class="kd-lk-focus-ring">
                                <span class="kd-lk-char">${escapeHtml(item.char)}</span>
                              </div>
                              <div class="${revealed ? '' : 'kd-lk-masked'}">
                                <div class="font-bold text-sm" style="color: var(--color-text);">${escapeHtml(item.meaning_id)}</div>
                                <div class="jp text-xs mt-1" style="color: var(--color-primary); font-weight: 600;">${escapeHtml(item.reading)}</div>
                                ${kObj ? `<div class="text-xs text-muted mt-1" style="font-size: 10.5px;">${kObj.strokes} goresan · ${escapeHtml(kObj.school_tier)}</div>` : ''}
                              </div>
                            </button>
                          `;
                        })
                        .join('')}
                    </div>
                  </article>
                `;
              })
              .join('')}
          </div>`
    }
  `;
}
