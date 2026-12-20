/**
 * Bespoke Multi-Layered Inline SVG Illustrations & Sprites for Arena & Games.
 * All SVGs use CSS custom properties from tokens.css + ordered Japanese arcade accents
 * so both Light and Dark modes look crisp, layered, and expressive.
 */

const GAME_EMBLEMS = {
  forge: `
    <svg class="qa-card-svg" viewBox="0 0 180 96" fill="none" aria-hidden="true">
      <g class="qa-layer-bg">
        <ellipse cx="90" cy="78" rx="64" ry="14" fill="var(--color-hanko)" opacity="0.16"/>
        <circle cx="90" cy="48" r="34" fill="var(--color-amber)" opacity="0.14"/>
      </g>
      <g class="qa-layer-mid">
        <!-- Anvil -->
        <path d="M46 58h86l-10 14H56l-10-14z" fill="var(--color-text-secondary)" opacity="0.9"/>
        <path d="M34 52h104c4 0 6 4 2 6H44l-10-6z" fill="var(--color-text)" opacity="0.88"/>
        <rect x="64" y="72" width="52" height="9" rx="3" fill="var(--color-text)" opacity="0.82"/>
        <!-- Glowing Ingot -->
        <rect x="74" y="42" width="32" height="10" rx="3" fill="var(--color-hanko)"/>
        <rect x="78" y="44" width="24" height="4" rx="2" fill="#FDE68A" opacity="0.9"/>
      </g>
      <g class="qa-layer-fg">
        <!-- Hammer -->
        <g transform="rotate(-24 116 32)">
          <rect x="108" y="14" width="28" height="14" rx="3" fill="var(--color-primary)"/>
          <rect x="119" y="28" width="6" height="32" rx="2" fill="var(--color-amber)"/>
        </g>
        <!-- Sparks -->
        <circle class="qa-spark" cx="68" cy="34" r="2.5" fill="var(--color-amber-bright)"/>
        <circle class="qa-spark" cx="96" cy="24" r="2" fill="var(--color-hanko)"/>
        <circle class="qa-spark" cx="56" cy="42" r="1.8" fill="var(--color-primary-light)"/>
        <text x="22" y="34" font-family="var(--font-jp-serif)" font-size="22" font-weight="700" fill="var(--color-primary)" opacity="0.85">鍛</text>
      </g>
    </svg>
  `,

  konbini: `
    <svg class="qa-card-svg" viewBox="0 0 180 96" fill="none" aria-hidden="true">
      <g class="qa-layer-bg">
        <rect x="18" y="26" width="144" height="58" rx="8" fill="var(--color-primary-tint)" stroke="var(--color-border-strong)" stroke-width="1.2"/>
        <!-- Awning stripes -->
        <path d="M16 26h148v14H16z" fill="var(--color-primary)" opacity="0.9"/>
        <path d="M40 26h20v14H40zM80 26h20v14H80zM120 26h20v14h-20z" fill="var(--color-hanko)" opacity="0.85"/>
      </g>
      <g class="qa-layer-mid">
        <!-- Counter & Cash Register -->
        <rect x="26" y="62" width="128" height="18" rx="4" fill="var(--color-surface-solid)" stroke="var(--color-border-strong)" stroke-width="1.2"/>
        <rect x="106" y="46" width="32" height="16" rx="3" fill="var(--color-text-secondary)"/>
        <rect x="111" y="50" width="22" height="6" rx="1.5" fill="var(--color-primary-light)"/>
        <!-- Noren / Lantern -->
        <ellipse cx="52" cy="52" rx="11" ry="13" fill="var(--color-hanko)"/>
        <path d="M44 48h16M43 53h18M45 58h14" stroke="#FEF3C7" stroke-width="1" opacity="0.7"/>
      </g>
      <g class="qa-layer-fg">
        <rect x="68" y="44" width="30" height="14" rx="4" fill="var(--color-surface-solid)" stroke="var(--color-primary)" stroke-width="1.2"/>
        <text x="83" y="54" text-anchor="middle" font-family="var(--font-jp-serif)" font-size="10" font-weight="700" fill="var(--color-primary)">営業中</text>
        <circle class="qa-spark" cx="146" cy="44" r="3" fill="var(--color-amber-bright)"/>
      </g>
    </svg>
  `,

  defense: `
    <svg class="qa-card-svg" viewBox="0 0 180 96" fill="none" aria-hidden="true">
      <g class="qa-layer-bg">
        <rect x="14" y="10" width="152" height="76" rx="10" fill="#0B132B" opacity="0.92"/>
        <circle cx="144" cy="24" r="10" fill="#FEF3C7" opacity="0.85"/>
        <circle cx="42" cy="22" r="1.5" fill="#94A3B8"/><circle cx="74" cy="18" r="1.2" fill="#94A3B8"/><circle cx="112" cy="20" r="1.5" fill="#94A3B8"/>
      </g>
      <g class="qa-layer-mid">
        <!-- Torii Turret Gate -->
        <path d="M54 68h72v5H54z" fill="#C84B31"/>
        <rect x="64" y="72" width="7" height="14" fill="#C84B31"/>
        <rect x="109" y="72" width="7" height="14" fill="#C84B31"/>
        <!-- Energy Shield Arc -->
        <path d="M46 72c12-16 76-16 88 0" stroke="#2AB3A6" stroke-width="2" stroke-dasharray="4 3" opacity="0.8"/>
      </g>
      <g class="qa-layer-fg">
        <!-- Laser Slash Beam -->
        <path d="M90 66L122 32" stroke="#5EEAD4" stroke-width="3" stroke-linecap="round"/>
        <!-- Falling Glowing Kanji Meteor -->
        <circle cx="124" cy="30" r="14" fill="#C84B31" opacity="0.28"/>
        <circle cx="124" cy="30" r="10" fill="#1E293B" stroke="#2AB3A6" stroke-width="1.6"/>
        <text x="124" y="34" text-anchor="middle" font-family="var(--font-jp-serif)" font-size="13" font-weight="700" fill="#F8FAFC">守</text>
        <circle cx="54" cy="36" r="9" fill="#1E293B" stroke="#E06C53" stroke-width="1.4"/>
        <text x="54" y="40" text-anchor="middle" font-family="var(--font-jp-serif)" font-size="11" font-weight="700" fill="#FEF3C7">火</text>
      </g>
    </svg>
  `,

  shiritori: `
    <svg class="qa-card-svg" viewBox="0 0 180 96" fill="none" aria-hidden="true">
      <g class="qa-layer-bg">
        <circle cx="90" cy="48" r="34" fill="var(--color-primary)" opacity="0.10"/>
      </g>
      <g class="qa-layer-mid">
        <!-- Crossed Katanas -->
        <path d="M44 74L134 20" stroke="var(--color-text-secondary)" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M136 74L46 20" stroke="var(--color-primary)" stroke-width="3.5" stroke-linecap="round"/>
        <rect x="46" y="65" width="12" height="4" rx="1" transform="rotate(-31 46 65)" fill="var(--color-hanko)"/>
        <rect x="124" y="60" width="12" height="4" rx="1" transform="rotate(31 124 60)" fill="var(--color-amber)"/>
      </g>
      <g class="qa-layer-fg">
        <!-- Word Chain Speech Bubbles -->
        <rect x="20" y="18" width="44" height="24" rx="7" fill="var(--color-surface-solid)" stroke="var(--color-primary)" stroke-width="1.5"/>
        <text x="42" y="34" text-anchor="middle" font-family="var(--font-jp)" font-size="12" font-weight="700" fill="var(--color-primary)">りんご</text>
        <rect x="116" y="54" width="44" height="24" rx="7" fill="var(--color-surface-solid)" stroke="var(--color-hanko)" stroke-width="1.5"/>
        <text x="138" y="70" text-anchor="middle" font-family="var(--font-jp)" font-size="12" font-weight="700" fill="var(--color-hanko)">ごりら</text>
        <circle class="qa-spark" cx="90" cy="47" r="6" fill="var(--color-amber-bright)" opacity="0.9"/>
      </g>
    </svg>
  `,

  detective: `
    <svg class="qa-card-svg" viewBox="0 0 180 96" fill="none" aria-hidden="true">
      <g class="qa-layer-bg">
        <!-- Dossier Folder -->
        <path d="M26 24h36l8 8h84v50H26V24z" rx="6" fill="var(--color-surface-subtle)" stroke="var(--color-border-strong)" stroke-width="1.4"/>
      </g>
      <g class="qa-layer-mid">
        <!-- Evidence Text Lines & Red Pin Thread -->
        <rect x="40" y="42" width="42" height="6" rx="3" fill="var(--color-border-strong)"/>
        <rect x="88" y="42" width="22" height="6" rx="3" fill="var(--color-hanko)"/>
        <rect x="40" y="56" width="68" height="6" rx="3" fill="var(--color-border-strong)"/>
        <path d="M99 45L124 62" stroke="var(--color-hanko)" stroke-width="1.4" stroke-dasharray="3 2"/>
        <circle cx="99" cy="45" r="3" fill="var(--color-hanko)"/>
      </g>
      <g class="qa-layer-fg">
        <!-- Glowing Magnifying Glass -->
        <circle cx="122" cy="54" r="16" fill="var(--color-primary-tint)" stroke="var(--color-primary)" stroke-width="3"/>
        <line x1="134" y1="66" x2="148" y2="80" stroke="var(--color-primary)" stroke-width="4.5" stroke-linecap="round"/>
        <text x="122" y="59" text-anchor="middle" font-family="var(--font-jp-serif)" font-size="15" font-weight="700" fill="var(--color-primary)">を</text>
      </g>
    </svg>
  `,

  shodo: `
    <svg class="qa-card-svg" viewBox="0 0 180 96" fill="none" aria-hidden="true">
      <g class="qa-layer-bg">
        <!-- Washi Scroll -->
        <rect x="26" y="16" width="128" height="64" rx="4" fill="#FAF6EE" stroke="var(--color-border-strong)" stroke-width="1.3"/>
        <rect x="18" y="12" width="10" height="72" rx="4" fill="#7C4D2B"/>
        <rect x="152" y="12" width="10" height="72" rx="4" fill="#7C4D2B"/>
      </g>
      <g class="qa-layer-mid">
        <!-- Calligraphic Brush Stroke & Lightning -->
        <path d="M52 54c18-16 42-22 66-10" stroke="#161C24" stroke-width="6" stroke-linecap="round"/>
        <path d="M88 26l-10 22h16l-12 24" stroke="var(--color-primary)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <g class="qa-layer-fg">
        <!-- Vermilion Hanko Stamp -->
        <rect x="118" y="48" width="24" height="24" rx="4" fill="rgba(200,75,49,0.16)" stroke="#C84B31" stroke-width="2"/>
        <text x="130" y="65" text-anchor="middle" font-family="var(--font-jp-serif)" font-size="14" font-weight="700" fill="#C84B31">極</text>
      </g>
    </svg>
  `,

  impostor: `
    <svg class="qa-card-svg" viewBox="0 0 180 96" fill="none" aria-hidden="true">
      <g class="qa-layer-bg">
        <!-- Spotlight Cone -->
        <path d="M90 6L52 86h76L90 6z" fill="var(--color-primary)" opacity="0.13"/>
      </g>
      <g class="qa-layer-mid">
        <!-- Lineup Cards -->
        <rect x="24" y="34" width="36" height="44" rx="7" fill="var(--color-surface-solid)" stroke="var(--color-border-strong)" stroke-width="1.3"/>
        <text x="42" y="63" text-anchor="middle" font-family="var(--font-jp-serif)" font-size="22" font-weight="700" fill="var(--color-text-muted)">待</text>
        <rect x="120" y="34" width="36" height="44" rx="7" fill="var(--color-surface-solid)" stroke="var(--color-border-strong)" stroke-width="1.3"/>
        <text x="138" y="63" text-anchor="middle" font-family="var(--font-jp-serif)" font-size="22" font-weight="700" fill="var(--color-text-muted)">待</text>
      </g>
      <g class="qa-layer-fg">
        <!-- Highlighted Impostor Suspect -->
        <rect x="70" y="24" width="40" height="52" rx="8" fill="var(--color-surface-solid)" stroke="var(--color-hanko)" stroke-width="2.2"/>
        <text x="90" y="58" text-anchor="middle" font-family="var(--font-jp-serif)" font-size="26" font-weight="700" fill="var(--color-hanko)">持</text>
        <circle cx="106" cy="26" r="8" fill="var(--color-hanko)"/>
        <text x="106" y="30" text-anchor="middle" font-size="10" font-weight="800" fill="#FFF">!</text>
      </g>
    </svg>
  `,

  arcade: `
    <svg class="qa-card-svg" viewBox="0 0 180 96" fill="none" aria-hidden="true">
      <g class="qa-layer-bg">
        <circle cx="90" cy="48" r="34" fill="var(--color-primary)" opacity="0.12"/>
        <circle cx="90" cy="48" r="24" stroke="var(--color-primary)" stroke-width="1.5" stroke-dasharray="4 4" opacity="0.55"/>
      </g>
      <g class="qa-layer-mid">
        <polygon points="94,16 66,52 88,52 82,82 114,44 92,44" fill="var(--color-primary)"/>
      </g>
      <g class="qa-layer-fg">
        <text x="34" y="42" font-family="var(--font-jp-serif)" font-size="18" font-weight="700" fill="var(--color-text-secondary)">問</text>
        <text x="132" y="72" font-family="var(--font-jp-serif)" font-size="18" font-weight="700" fill="var(--color-hanko)">答</text>
      </g>
    </svg>
  `,

  mock: `
    <svg class="qa-card-svg" viewBox="0 0 180 96" fill="none" aria-hidden="true">
      <g class="qa-layer-bg">
        <rect x="34" y="14" width="112" height="68" rx="8" fill="var(--color-surface-solid)" stroke="var(--color-border-strong)" stroke-width="1.4"/>
        <rect x="34" y="14" width="112" height="10" rx="4" fill="var(--color-primary)"/>
      </g>
      <g class="qa-layer-mid">
        <rect x="46" y="34" width="54" height="6" rx="3" fill="var(--color-text-muted)" opacity="0.5"/>
        <rect x="46" y="48" width="44" height="6" rx="3" fill="var(--color-text-muted)" opacity="0.35"/>
        <rect x="46" y="62" width="64" height="6" rx="3" fill="var(--color-text-muted)" opacity="0.35"/>
      </g>
      <g class="qa-layer-fg">
        <circle cx="122" cy="54" r="16" fill="var(--color-hanko-soft)" stroke="var(--color-hanko)" stroke-width="2"/>
        <text x="122" y="59" text-anchor="middle" font-family="var(--font-jp-serif)" font-size="13" font-weight="800" fill="var(--color-hanko)">合格</text>
      </g>
    </svg>
  `
};

export function getGameEmblemSvg(gameId) {
  return GAME_EMBLEMS[gameId] || GAME_EMBLEMS.arcade;
}

/**
 * Animated Customer Silhouette Sprite for Shift Konbini / Izakaya.
 * mood: 'happy' | 'sweating' | 'angry'
 */
export function konbiniCustomerSvg(mood = 'happy', venue = 'Konbini') {
  const accent = mood === 'angry' ? '#C84B31' : mood === 'sweating' ? '#B46A28' : '#0F766E';
  const bg = mood === 'angry' ? 'rgba(200,75,49,0.14)' : mood === 'sweating' ? 'rgba(180,106,40,0.14)' : 'rgba(15,118,110,0.12)';
  const face =
    mood === 'happy'
      ? '<path d="M27 32c2 2.4 6 2.4 8 0" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
      : mood === 'sweating'
      ? '<path d="M27 33h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path class="qa-sweat-drop" d="M44 19c1.8 3 2.5 5 0 7.2-2.5-2.2-1.8-4.2 0-7.2z" fill="#3D5A6C"/>'
      : '<path d="M27 35c2-2.4 6-2.4 8 0" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M23 23l4.5 2M39 23l-4.5 2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path class="qa-anger-vein" d="M44 14l4 4m0-4l-4 4" stroke="#C84B31" stroke-width="2" stroke-linecap="round"/>';

  return `
    <svg class="qa-customer-svg qa-mood-${mood}" width="62" height="62" viewBox="0 0 62 62" fill="none" style="color: ${accent}; flex-shrink: 0;" aria-hidden="true">
      <rect x="2" y="2" width="58" height="58" rx="14" fill="${bg}" stroke="${accent}" stroke-width="1.8"/>
      <circle cx="31" cy="27" r="12" stroke="currentColor" stroke-width="2"/>
      <circle cx="26.5" cy="26.5" r="1.6" fill="currentColor"/>
      <circle cx="35.5" cy="26.5" r="1.6" fill="currentColor"/>
      ${face}
      <path d="M16 54c3-8 8.5-11 15-11s12 3 15 11" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      ${venue === 'Izakaya' ? '<circle cx="13" cy="14" r="4" fill="#C84B31" opacity="0.7"/>' : '<rect x="9" y="10" width="9" height="6" rx="2" fill="#0F766E" opacity="0.65"/>'}
    </svg>
  `;
}

/**
 * Fighting-Game Style Fighter Emblem for Shiritori Duel (Player vs Bot).
 */
export function shiritoriFighterSvg(side = 'player', lunging = false) {
  const isPlayer = side === 'player';
  const col = isPlayer ? 'var(--color-primary)' : 'var(--color-hanko)';
  const kanji = isPlayer ? '挑' : '鬼';
  return `
    <svg class="qa-fighter-svg ${lunging ? (isPlayer ? 'qa-lunge-right' : 'qa-lunge-left') : ''}" width="52" height="52" viewBox="0 0 52 52" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="48" height="48" rx="12" fill="var(--color-surface-subtle)" stroke="${col}" stroke-width="2"/>
      <circle cx="26" cy="26" r="18" fill="${col}" opacity="0.14"/>
      <text x="26" y="33" text-anchor="middle" font-family="var(--font-jp-serif)" font-size="22" font-weight="800" fill="${col}">${kanji}</text>
    </svg>
  `;
}
