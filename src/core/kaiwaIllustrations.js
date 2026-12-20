/**
 * Bespoke Neo-Washi SVG Scene Illustrations for Lab Percakapan (kaiwa-dojo).
 * 10 lightweight, theme-adaptive inline SVG scenes (~10 KB total, 100% offline).
 */

const SCENE_META = {
  pulang_senja: {
    label: 'Pulang Kantor · Senja',
    accent: '#D97706',
    svg: `
      <rect width="320" height="108" rx="12" fill="url(#g-senja)" />
      <circle cx="246" cy="40" r="22" fill="#F59E0B" opacity="0.88" />
      <rect x="20" y="54" width="32" height="54" rx="3" fill="#0F766E" opacity="0.22" />
      <rect x="58" y="38" width="40" height="70" rx="3" fill="#0F766E" opacity="0.30" />
      <rect x="104" y="58" width="28" height="50" rx="3" fill="#0F766E" opacity="0.22" />
      <g fill="#FEF3C7" opacity="0.85">
        <rect x="66" y="48" width="6" height="6" rx="1" /><rect x="78" y="48" width="6" height="6" rx="1" />
        <rect x="66" y="60" width="6" height="6" rx="1" /><rect x="78" y="60" width="6" height="6" rx="1" />
        <rect x="28" y="64" width="5" height="5" rx="1" /><rect x="38" y="64" width="5" height="5" rx="1" />
      </g>
      <path d="M0 94 Q80 86 160 94 T320 92 L320 108 L0 108 Z" fill="#0F766E" opacity="0.20" />
      <g transform="translate(178,46)">
        <circle cx="14" cy="12" r="8" fill="#0F766E" />
        <path d="M4 44 C4 28 24 28 24 44 Z" fill="#0F766E" />
        <rect x="26" y="30" width="14" height="11" rx="2" fill="#D9483B" opacity="0.85" />
        <path d="M29 30 V27 H37 V30" stroke="#D9483B" stroke-width="1.8" fill="none" />
      </g>
      <g transform="translate(230,52)">
        <circle cx="12" cy="11" r="7" fill="#14B8A6" />
        <path d="M3 40 C3 26 21 26 21 40 Z" fill="#14B8A6" />
        <path d="M18 26 L26 16" stroke="#14B8A6" stroke-width="3" stroke-linecap="round" />
      </g>
      <defs>
        <linearGradient id="g-senja" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FEF3C7" stop-opacity="0.45" />
          <stop offset="100%" stop-color="#CCFBF1" stop-opacity="0.35" />
        </linearGradient>
      </defs>`
  },

  stasiun_jalan: {
    label: 'Stasiun & Perjalanan',
    accent: '#0F766E',
    svg: `
      <rect width="320" height="108" rx="12" fill="url(#g-stasiun)" />
      <line x1="0" y1="84" x2="320" y2="84" stroke="#0F766E" stroke-width="2" opacity="0.3" />
      <rect x="22" y="18" width="90" height="20" rx="4" fill="#FFFFFF" stroke="#0F766E" stroke-width="1.5" />
      <rect x="22" y="28" width="90" height="4" fill="#10B981" />
      <text x="67" y="26" text-anchor="middle" font-size="8" font-weight="700" fill="#0F172A">東京 · 駅</text>
      <g transform="translate(112,38)">
        <rect x="0" y="8" width="176" height="36" rx="10" fill="#FFFFFF" stroke="#0F766E" stroke-width="2" />
        <rect x="0" y="27" width="176" height="6" fill="#0F766E" opacity="0.85" />
        <rect x="16" y="14" width="24" height="10" rx="2" fill="#CCFBF1" />
        <rect x="48" y="14" width="24" height="10" rx="2" fill="#CCFBF1" />
        <rect x="80" y="14" width="24" height="10" rx="2" fill="#CCFBF1" />
        <rect x="112" y="14" width="24" height="10" rx="2" fill="#CCFBF1" />
        <rect x="144" y="14" width="20" height="10" rx="2" fill="#FEF3C7" />
        <circle cx="24" cy="46" r="5" fill="#0F172A" opacity="0.55" />
        <circle cx="148" cy="46" r="5" fill="#0F172A" opacity="0.55" />
      </g>
      <circle cx="52" cy="58" r="7" fill="#D9483B" opacity="0.85" />
      <path d="M42 84 C42 68 62 68 62 84 Z" fill="#D9483B" opacity="0.85" />
      <defs>
        <linearGradient id="g-stasiun" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#E0F2FE" stop-opacity="0.5" />
          <stop offset="100%" stop-color="#CCFBF1" stop-opacity="0.4" />
        </linearGradient>
      </defs>`
  },

  rapat_kantor: {
    label: 'Ruang Rapat & Hōrensō',
    accent: '#0F766E',
    svg: `
      <rect width="320" height="108" rx="12" fill="url(#g-rapat)" />
      <rect x="34" y="16" width="110" height="54" rx="6" fill="#FFFFFF" stroke="#0F766E" stroke-width="1.6" />
      <path d="M50 54 L72 38 L94 46 L124 26" stroke="#0F766E" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <circle cx="124" cy="26" r="3.5" fill="#D9483B" />
      <rect x="46" y="76" width="228" height="16" rx="6" fill="#0F766E" opacity="0.22" />
      <g transform="translate(178,34)">
        <circle cx="16" cy="14" r="9" fill="#0F766E" />
        <path d="M4 46 C4 28 28 28 28 46 Z" fill="#0F766E" />
      </g>
      <g transform="translate(228,34)">
        <circle cx="16" cy="14" r="9" fill="#14B8A6" />
        <path d="M4 46 C4 28 28 28 28 46 Z" fill="#14B8A6" />
      </g>
      <rect x="196" y="14" width="66" height="18" rx="9" fill="#FFFFFF" stroke="#14B8A6" stroke-width="1.4" />
      <text x="229" y="26" text-anchor="middle" font-size="8.5" font-weight="700" fill="#0F766E">報・連・相</text>
      <defs>
        <linearGradient id="g-rapat" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#F0FDFA" stop-opacity="0.7" />
          <stop offset="100%" stop-color="#E2E8F0" stop-opacity="0.4" />
        </linearGradient>
      </defs>`
  },

  meja_chat: {
    label: 'Chat, Email & Konfirmasi',
    accent: '#0284C7',
    svg: `
      <rect width="320" height="108" rx="12" fill="url(#g-chat)" />
      <rect x="28" y="20" width="118" height="68" rx="8" fill="#FFFFFF" stroke="#0284C7" stroke-width="1.6" />
      <path d="M28 26 L87 56 L146 26" stroke="#0284C7" stroke-width="1.6" fill="none" opacity="0.55" />
      <circle cx="144" cy="22" r="9" fill="#D9483B" />
      <text x="144" y="25" text-anchor="middle" font-size="9" font-weight="800" fill="#FFFFFF">1</text>
      <g transform="translate(174,18)">
        <rect x="0" y="0" width="114" height="28" rx="10" fill="#FFFFFF" stroke="#0F766E" stroke-width="1.4" />
        <line x1="12" y1="10" x2="88" y2="10" stroke="#0F766E" stroke-width="2.5" stroke-linecap="round" opacity="0.5" />
        <line x1="12" y1="18" x2="62" y2="18" stroke="#0F766E" stroke-width="2.5" stroke-linecap="round" opacity="0.3" />
        <rect x="18" y="38" width="102" height="30" rx="10" fill="#0F766E" />
        <line x1="30" y1="49" x2="104" y2="49" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" opacity="0.9" />
        <line x1="30" y1="58" x2="80" y2="58" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" opacity="0.65" />
      </g>
      <defs>
        <linearGradient id="g-chat" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#E0F2FE" stop-opacity="0.55" />
          <stop offset="100%" stop-color="#F0FDFA" stop-opacity="0.55" />
        </linearGradient>
      </defs>`
  },

  klien_soto: {
    label: 'Klien Eksternal · Uchi–Soto',
    accent: '#D9483B',
    svg: `
      <rect width="320" height="108" rx="12" fill="url(#g-soto)" />
      <rect x="24" y="18" width="114" height="72" rx="10" fill="#0F766E" opacity="0.12" stroke="#0F766E" stroke-dasharray="4 3" />
      <text x="81" y="34" text-anchor="middle" font-size="9" font-weight="800" fill="#0F766E">UCHI 内 (Internal)</text>
      <circle cx="81" cy="54" r="9" fill="#0F766E" />
      <path d="M68 82 C68 68 94 68 94 82 Z" fill="#0F766E" />
      <path d="M144 54 L176 54" stroke="#D9483B" stroke-width="2.2" stroke-linecap="round" />
      <polyline points="170,48 176,54 170,60" fill="none" stroke="#D9483B" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="182" y="18" width="114" height="72" rx="10" fill="#D9483B" opacity="0.10" stroke="#D9483B" />
      <text x="239" y="34" text-anchor="middle" font-size="9" font-weight="800" fill="#D9483B">SOTO 外 (Klien)</text>
      <circle cx="239" cy="54" r="9" fill="#D9483B" />
      <path d="M226 82 C226 68 252 68 252 82 Z" fill="#D9483B" />
      <defs>
        <linearGradient id="g-soto" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#F0FDFA" stop-opacity="0.6" />
          <stop offset="100%" stop-color="#FEE2E2" stop-opacity="0.45" />
        </linearGradient>
      </defs>`
  },

  makan_kafe: {
    label: 'Makan, Kafe & Nongkrong',
    accent: '#D97706',
    svg: `
      <rect width="320" height="108" rx="12" fill="url(#g-makan)" />
      <g transform="translate(56,30)">
        <path d="M8 26 H72 C70 50 56 60 40 60 C24 60 10 50 8 26 Z" fill="#D9483B" opacity="0.88" />
        <ellipse cx="40" cy="26" rx="32" ry="7" fill="#FEF3C7" stroke="#D9483B" stroke-width="1.5" />
        <path d="M26 14 Q28 6 24 2 M40 12 Q42 4 38 0 M54 14 Q56 6 52 2" stroke="#D97706" stroke-width="2" fill="none" stroke-linecap="round" />
        <line x1="56" y1="22" x2="88" y2="10" stroke="#78350F" stroke-width="2.5" stroke-linecap="round" />
        <line x1="58" y1="26" x2="90" y2="16" stroke="#78350F" stroke-width="2.5" stroke-linecap="round" />
      </g>
      <g transform="translate(194,28)">
        <rect x="10" y="18" width="38" height="40" rx="6" fill="#FFFFFF" stroke="#0F766E" stroke-width="1.8" />
        <path d="M48 26 C58 26 58 46 48 46" fill="none" stroke="#0F766E" stroke-width="2.2" />
        <rect x="14" y="24" width="30" height="10" rx="3" fill="#10B981" opacity="0.4" />
        <circle cx="72" cy="46" r="14" fill="#F59E0B" opacity="0.28" />
        <text x="72" y="50" text-anchor="middle" font-size="11" font-weight="800" fill="#B45309">乾杯</text>
      </g>
      <defs>
        <linearGradient id="g-makan" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FEF3C7" stop-opacity="0.55" />
          <stop offset="100%" stop-color="#FFEDD5" stop-opacity="0.45" />
        </linearGradient>
      </defs>`
  },

  medsos_santai: {
    label: 'Obrolan Santai & Medsos',
    accent: '#0F766E',
    svg: `
      <rect width="320" height="108" rx="12" fill="url(#g-medsos)" />
      <rect x="122" y="14" width="76" height="80" rx="12" fill="#FFFFFF" stroke="#0F766E" stroke-width="1.8" />
      <rect x="132" y="26" width="56" height="14" rx="6" fill="#CCFBF1" />
      <rect x="142" y="46" width="46" height="14" rx="6" fill="#FEF3C7" />
      <rect x="132" y="66" width="42" height="12" rx="6" fill="#E0F2FE" />
      <circle cx="68" cy="52" r="22" fill="#F59E0B" opacity="0.2" />
      <text x="68" y="56" text-anchor="middle" font-size="12" font-weight="800" fill="#B45309">それな!</text>
      <circle cx="252" cy="52" r="22" fill="#10B981" opacity="0.2" />
      <text x="252" y="56" text-anchor="middle" font-size="12" font-weight="800" fill="#0F766E">マジで?</text>
      <defs>
        <linearGradient id="g-medsos" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#CCFBF1" stop-opacity="0.45" />
          <stop offset="100%" stop-color="#FEF3C7" stop-opacity="0.45" />
        </linearGradient>
      </defs>`
  },

  empati_sehat: {
    label: 'Maaf, Empati & Kesehatan',
    accent: '#10B981',
    svg: `
      <rect width="320" height="108" rx="12" fill="url(#g-empati)" />
      <g transform="translate(86,24)">
        <path d="M36 56 C36 56 8 38 8 20 C8 10 16 4 24 4 C30 4 34 8 36 12 C38 8 42 4 48 4 C56 4 64 10 64 20 C64 38 36 56 36 56 Z" fill="#D9483B" opacity="0.82" />
        <path d="M36 22 V38 M28 30 H44" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" />
      </g>
      <g transform="translate(174,28)">
        <rect x="0" y="6" width="96" height="44" rx="12" fill="#FFFFFF" stroke="#10B981" stroke-width="1.6" />
        <text x="48" y="26" text-anchor="middle" font-size="11" font-weight="800" fill="#0F766E">お大事に</text>
        <text x="48" y="40" text-anchor="middle" font-size="8.5" fill="#64748B">Semoga lekas baik</text>
      </g>
      <defs>
        <linearGradient id="g-empati" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ECFDF5" stop-opacity="0.7" />
          <stop offset="100%" stop-color="#FEE2E2" stop-opacity="0.35" />
        </linearGradient>
      </defs>`
  },

  pujian_selamat: {
    label: 'Pujian & Perayaan',
    accent: '#D97706',
    svg: `
      <rect width="320" height="108" rx="12" fill="url(#g-pujian)" />
      <g fill="#F59E0B" opacity="0.85">
        <polygon points="62,22 66,32 76,32 68,38 71,48 62,42 53,48 56,38 48,32 58,32" />
        <polygon points="258,24 261,32 269,32 263,37 265,45 258,40 251,45 253,37 247,32 255,32" />
      </g>
      <circle cx="160" cy="54" r="32" fill="#FFFFFF" stroke="#D9483B" stroke-width="2.4" />
      <text x="160" y="52" text-anchor="middle" font-size="15" font-weight="800" fill="#D9483B">祝</text>
      <text x="160" y="68" text-anchor="middle" font-size="8.5" font-weight="700" fill="#0F766E">おめでとう!</text>
      <defs>
        <linearGradient id="g-pujian" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FEF3C7" stop-opacity="0.65" />
          <stop offset="100%" stop-color="#FCE7F3" stop-opacity="0.4" />
        </linearGradient>
      </defs>`
  },

  salam_harian: {
    label: 'Salam & Sapaan Sehari-hari',
    accent: '#0F766E',
    svg: `
      <rect width="320" height="108" rx="12" fill="url(#g-salam)" />
      <circle cx="160" cy="56" r="34" fill="#F59E0B" opacity="0.22" />
      <path d="M110 84 Q160 44 210 84" fill="#0F766E" opacity="0.22" />
      <g transform="translate(88,42)">
        <circle cx="16" cy="12" r="9" fill="#0F766E" />
        <path d="M4 44 C4 26 28 26 28 44 Z" fill="#0F766E" />
      </g>
      <g transform="translate(200,42)">
        <circle cx="16" cy="12" r="9" fill="#14B8A6" />
        <path d="M4 44 C4 26 28 26 28 44 Z" fill="#14B8A6" />
      </g>
      <rect x="122" y="18" width="76" height="22" rx="11" fill="#FFFFFF" stroke="#0F766E" stroke-width="1.4" />
      <text x="160" y="32" text-anchor="middle" font-size="9" font-weight="800" fill="#0F766E">こんにちは!</text>
      <defs>
        <linearGradient id="g-salam" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#CCFBF1" stop-opacity="0.55" />
          <stop offset="100%" stop-color="#FEF3C7" stop-opacity="0.4" />
        </linearGradient>
      </defs>`
  }
};

export function renderKaiwaScene(sceneKey = 'salam_harian', compact = false) {
  const meta = SCENE_META[sceneKey] || SCENE_META.salam_harian;
  const h = compact ? 84 : 108;
  return `
    <div class="kaiwa-scene-banner" style="position: relative; border-radius: 12px; overflow: hidden; border: 1px solid var(--color-border); margin-bottom: 12px;">
      <svg viewBox="0 0 320 108" width="100%" height="${h}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${meta.label}" style="display: block;">
        ${meta.svg}
      </svg>
      <span class="badge" style="position: absolute; bottom: 8px; left: 8px; font-size: 10px; background: var(--color-surface); opacity: 0.94;">${meta.label}</span>
    </div>
  `;
}

export function pickSceneForScenario(sc) {
  if (!sc) return 'rapat_kantor';
  const cat = (sc.category || '').toLowerCase();
  const role = (sc.npc_role || '').toLowerCase();
  if (cat === 'casual') return 'medsos_santai';
  if (cat === 'client-keigo' || role.includes('klien')) return 'klien_soto';
  if (cat === 'apologies') return 'empati_sehat';
  if (cat === 'meetings') return 'rapat_kantor';
  return 'meja_chat';
}
