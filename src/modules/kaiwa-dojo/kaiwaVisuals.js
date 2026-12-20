/**
 * Visual-Novel Roleplay Studio Assets & Scoped FX Styles for Kaiwa Dojo.
 * Strictly isolated inside src/modules/kaiwa-dojo/ — zero external dependencies,
 * theme-adaptive (Light Neo-Washi & Dark Sumi), crisp SVG vector art.
 */

export const CATEGORY_VISUAL_META = {
  pamit_salam: {
    scene: 'bowing_hallway',
    difficulty: 'N5–N4',
    formality: 'Kasual ↔ Keigo',
    formalityTone: 'primary',
    badgeLabel: 'Sapaan & Pulang',
    accent: '#D97706'
  },
  kantor_horenso: {
    scene: 'office_desk',
    difficulty: 'N4–N2',
    formality: 'Keigo / Hōrensō',
    formalityTone: 'primary',
    badgeLabel: 'Kantor & Rapat',
    accent: '#0F766E'
  },
  chat_email: {
    scene: 'phone_chat',
    difficulty: 'N4–N3',
    formality: 'Teineigo ↔ Bisnis',
    formalityTone: 'info',
    badgeLabel: 'Chat & Email',
    accent: '#0284C7'
  },
  makan_nongkrong: {
    scene: 'izakaya_cafe',
    difficulty: 'N5–N3',
    formality: 'Kasual / Akrab',
    formalityTone: 'amber',
    badgeLabel: 'Kafe & Izakaya',
    accent: '#C84B31'
  },
  maaf_empati: {
    scene: 'bowing_hallway',
    difficulty: 'N4–N2',
    formality: 'Empati & Keigo',
    formalityTone: 'hanko',
    badgeLabel: 'Maaf & Empati',
    accent: '#10B981'
  },
  custom: {
    scene: 'phone_chat',
    difficulty: 'BYOK',
    formality: '3-Register',
    formalityTone: 'info',
    badgeLabel: 'Katalog Pribadi',
    accent: '#0F766E'
  },
  business_sim: {
    scene: 'office_desk',
    difficulty: 'N3–N1',
    formality: 'Sonkeigo / Kenjōgo',
    formalityTone: 'primary',
    badgeLabel: 'Roleplay Bisnis',
    accent: '#0F766E'
  },
  casual_sim: {
    scene: 'izakaya_cafe',
    difficulty: 'N4–N3',
    formality: 'Tameguchi / Real JP',
    formalityTone: 'amber',
    badgeLabel: 'Roleplay Santai',
    accent: '#B46A28'
  },
  mixed_sim: {
    scene: 'client_lounge',
    difficulty: 'N5–N1',
    formality: 'Campuran Acak',
    formalityTone: 'info',
    badgeLabel: 'Semua Situasi',
    accent: '#3D5A6C'
  }
};

export function injectKaiwaFxStyles() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('kaiwa-dojo-fx-css')) return;

  const style = document.createElement('style');
  style.id = 'kaiwa-dojo-fx-css';
  style.textContent = `
    /* ========================================================================
       Kaiwa Dojo — Interactive Visual-Novel Roleplay Studio Scoped Styles
       ======================================================================== */

    /* --- 1. Rich Category & Scenario Cards --- */
    .kd-cat-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(195px, 1fr));
      gap: 10px;
      margin-bottom: 14px;
    }

    .kd-cat-card {
      position: relative;
      display: flex;
      flex-direction: column;
      text-align: left;
      padding: 0;
      border-radius: 12px;
      border: 1.5px solid var(--color-border);
      background: var(--color-surface);
      overflow: hidden;
      cursor: pointer;
      transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1),
                  border-color 200ms ease,
                  box-shadow 200ms ease;
      color: var(--color-text);
    }

    .kd-cat-card:hover {
      transform: translateY(-2px);
      border-color: var(--color-border-glow);
      box-shadow: var(--shadow-hover-glow);
    }

    .kd-cat-card.active {
      border-color: var(--color-primary);
      box-shadow: 0 0 0 2px var(--color-primary-soft), var(--shadow-sm);
      background: var(--color-surface-solid);
    }

    .kd-cat-thumb {
      position: relative;
      width: 100%;
      height: 62px;
      overflow: hidden;
      border-bottom: 1px solid var(--color-border-subtle);
      background: var(--color-surface-subtle);
    }

    .kd-cat-thumb svg {
      width: 100%;
      height: 100%;
      display: block;
    }

    .kd-cat-count {
      position: absolute;
      top: 6px;
      right: 6px;
      font-size: 10px;
      font-weight: 800;
      padding: 2px 7px;
      border-radius: 999px;
      background: var(--color-surface-solid);
      color: var(--color-text);
      border: 1px solid var(--color-border);
      box-shadow: var(--shadow-xs);
    }

    .kd-cat-card.active .kd-cat-count {
      background: var(--color-primary);
      color: #FFFFFF;
      border-color: transparent;
    }

    .kd-cat-body {
      padding: 9px 10px 10px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      flex: 1;
    }

    .kd-cat-title {
      font-size: 12.5px;
      font-weight: 700;
      line-height: 1.3;
      color: var(--color-text);
    }

    .kd-cat-tags {
      display: flex;
      align-items: center;
      gap: 4px;
      flex-wrap: wrap;
      margin-top: auto;
    }

    .kd-tag {
      font-size: 9.5px;
      font-weight: 700;
      padding: 2px 6px;
      border-radius: 5px;
      line-height: 1.2;
      border: 1px solid var(--color-border);
      background: var(--color-surface-subtle);
      color: var(--color-text-secondary);
    }

    .kd-tag.primary {
      background: var(--color-primary-soft);
      color: var(--color-primary);
      border-color: rgba(15, 118, 110, 0.22);
    }

    .kd-tag.amber {
      background: var(--color-amber-soft);
      color: var(--color-amber-text);
      border-color: rgba(180, 106, 40, 0.24);
    }

    .kd-tag.info {
      background: var(--color-info-soft);
      color: var(--color-info-text);
      border-color: rgba(61, 90, 108, 0.24);
    }

    .kd-tag.hanko {
      background: var(--color-hanko-soft);
      color: var(--color-hanko-text);
      border-color: rgba(200, 75, 49, 0.24);
    }

    [data-theme="dark"] .kd-tag.amber { color: #F5B971; }
    [data-theme="dark"] .kd-tag.info { color: #93C5FD; }
    [data-theme="dark"] .kd-tag.hanko { color: #FCA5A5; }

    /* Compact Business/Casual Filter Cards in Simulasi */
    .kd-sim-mode-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 10px;
      margin-bottom: 12px;
    }

    @media (max-width: 720px) {
      .kd-sim-mode-grid {
        grid-template-columns: 1fr;
      }
    }

    /* --- 2. Visual Novel Stage & Layered Ambient Backdrop --- */
    .kd-vn-stage {
      position: relative;
      border-radius: 14px;
      overflow: hidden;
      border: 1px solid var(--color-border-strong);
      background: var(--color-surface-solid);
      margin-bottom: 14px;
      box-shadow: var(--shadow-sm);
    }

    .kd-vn-backdrop {
      position: absolute;
      inset: 0;
      z-index: 0;
      pointer-events: none;
      overflow: hidden;
    }

    .kd-vn-backdrop svg {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      opacity: 0.92;
    }

    [data-theme="dark"] .kd-vn-backdrop svg {
      opacity: 0.52;
      filter: saturate(0.88) brightness(0.75);
    }

    .kd-vn-scrim {
      position: absolute;
      inset: 0;
      z-index: 1;
      pointer-events: none;
      background: linear-gradient(
        180deg,
        rgba(255, 255, 255, 0.14) 0%,
        rgba(255, 255, 255, 0.72) 48%,
        rgba(255, 255, 255, 0.94) 100%
      );
    }

    [data-theme="dark"] .kd-vn-scrim {
      background: linear-gradient(
        180deg,
        rgba(14, 20, 30, 0.22) 0%,
        rgba(16, 23, 34, 0.76) 48%,
        rgba(16, 23, 34, 0.95) 100%
      );
    }

    .kd-vn-stage-inner {
      position: relative;
      z-index: 2;
      padding: 14px 16px 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .kd-vn-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
    }

    .kd-vn-scene-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 10.5px;
      font-weight: 700;
      padding: 3px 9px;
      border-radius: 999px;
      background: var(--color-surface-solid);
      color: var(--color-text);
      border: 1px solid var(--color-border-strong);
      box-shadow: var(--shadow-xs);
    }

    .kd-vn-scene-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--color-primary);
      display: inline-block;
    }

    .kd-vn-cast-row {
      display: flex;
      align-items: flex-end;
      gap: 14px;
    }

    @media (max-width: 560px) {
      .kd-vn-cast-row {
        flex-direction: column;
        align-items: flex-start;
        gap: 10px;
      }
    }

    /* --- Expressive SVG Character Portrait --- */
    .kd-vn-portrait-wrap {
      position: relative;
      flex-shrink: 0;
      width: 90px;
      height: 94px;
      border-radius: 14px;
      background: var(--color-surface-solid);
      border: 2px solid var(--color-border-strong);
      box-shadow: var(--shadow-sm);
      display: flex;
      align-items: flex-end;
      justify-content: center;
      overflow: hidden;
      transition: border-color 240ms ease, box-shadow 240ms ease;
    }

    .kd-vn-portrait-wrap.compact {
      width: 74px;
      height: 78px;
      border-radius: 12px;
    }

    .kd-vn-portrait-wrap.mood-pleased {
      border-color: var(--color-success);
      box-shadow: 0 0 0 3px var(--color-success-soft), var(--shadow-sm);
    }

    .kd-vn-portrait-wrap.mood-polite_bow {
      border-color: var(--color-primary);
      box-shadow: 0 0 0 3px var(--color-primary-soft), var(--shadow-sm);
    }

    .kd-vn-portrait-wrap.mood-sweat_drop {
      border-color: var(--color-danger);
      box-shadow: 0 0 0 3px var(--color-danger-soft), var(--shadow-sm);
    }

    .kd-vn-portrait-wrap.mood-surprised {
      border-color: var(--color-amber);
      box-shadow: 0 0 0 3px var(--color-amber-soft), var(--shadow-sm);
    }

    .kd-vn-portrait-wrap.is-talking {
      border-color: var(--color-primary);
      box-shadow: 0 0 0 4px var(--color-primary-soft), var(--shadow-md);
    }

    .kd-vn-portrait-svg {
      width: 100%;
      height: 100%;
      display: block;
    }

    .kd-mood-chip {
      position: absolute;
      bottom: 4px;
      left: 50%;
      transform: translateX(-50%);
      font-size: 9px;
      font-weight: 800;
      padding: 1px 6px;
      border-radius: 999px;
      background: var(--color-surface-solid);
      color: var(--color-text);
      border: 1px solid var(--color-border);
      white-space: nowrap;
      box-shadow: var(--shadow-xs);
    }

    /* Portrait Keyframes */
    .kd-char-body {
      transform-origin: 50px 88px;
    }
    .kd-vn-portrait-wrap.mood-neutral .kd-char-body {
      animation: kd-breathe 3.4s ease-in-out infinite;
    }
    .kd-vn-portrait-wrap.mood-polite_bow .kd-char-body {
      animation: kd-bow 1.4s cubic-bezier(0.22, 1, 0.36, 1) 1 forwards;
    }
    .kd-vn-portrait-wrap.mood-pleased .kd-char-body {
      animation: kd-happy-hop 0.75s cubic-bezier(0.34, 1.56, 0.64, 1) 1;
    }
    .kd-vn-portrait-wrap.mood-surprised .kd-char-body {
      animation: kd-startle 0.45s cubic-bezier(0.22, 1, 0.36, 1) 1;
    }
    .kd-vn-portrait-wrap.mood-sweat_drop .kd-char-body {
      animation: kd-awkward-shake 0.55s ease-in-out 1;
    }
    .kd-sweat-drop-el {
      animation: kd-sweat-fall 1.4s ease-in-out infinite;
    }
    .kd-sparkle-el {
      transform-origin: center;
      animation: kd-sparkle-twinkle 1.6s ease-in-out infinite;
    }
    .kd-vn-portrait-wrap.is-talking .kd-talk-ring {
      animation: kd-talk-pulse 1.1s ease-out infinite;
    }

    @keyframes kd-breathe {
      0%, 100% { transform: translateY(0px) scale(1); }
      50% { transform: translateY(-1.5px) scale(1.012); }
    }
    @keyframes kd-bow {
      0% { transform: rotate(0deg) translateY(0); }
      35% { transform: rotate(10deg) translateY(4px); }
      70% { transform: rotate(10deg) translateY(4px); }
      100% { transform: rotate(3deg) translateY(1px); }
    }
    @keyframes kd-happy-hop {
      0% { transform: translateY(0); }
      40% { transform: translateY(-6px) scale(1.03); }
      75% { transform: translateY(1px) scale(0.99); }
      100% { transform: translateY(0); }
    }
    @keyframes kd-startle {
      0% { transform: scale(1); }
      30% { transform: translateY(-5px) scale(1.06); }
      100% { transform: translateY(0) scale(1); }
    }
    @keyframes kd-awkward-shake {
      0%, 100% { transform: translateX(0); }
      20% { transform: translateX(-3px) rotate(-1.5deg); }
      45% { transform: translateX(3px) rotate(1.5deg); }
      70% { transform: translateX(-2px); }
    }
    @keyframes kd-sweat-fall {
      0% { transform: translateY(-2px); opacity: 0.4; }
      45% { transform: translateY(4px); opacity: 1; }
      100% { transform: translateY(8px); opacity: 0.25; }
    }
    @keyframes kd-sparkle-twinkle {
      0%, 100% { opacity: 0.45; transform: scale(0.85); }
      50% { opacity: 1; transform: scale(1.15); }
    }
    @keyframes kd-talk-pulse {
      0% { opacity: 0.7; transform: scale(0.94); }
      100% { opacity: 0; transform: scale(1.14); }
    }

    /* --- Visual Novel Dialogue Box --- */
    .kd-vn-dialogue-box {
      flex: 1;
      min-width: 0;
      background: var(--color-surface-solid);
      border: 1.5px solid var(--color-border-strong);
      border-radius: 14px;
      padding: 13px 15px;
      box-shadow: var(--shadow-sm);
      animation: kd-bubble-in 320ms cubic-bezier(0.22, 1, 0.36, 1) both;
    }

    @keyframes kd-bubble-in {
      from {
        opacity: 0;
        transform: translateY(8px) scale(0.985);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }

    .kd-bubble-animate {
      animation: kd-bubble-in 280ms cubic-bezier(0.22, 1, 0.36, 1) both;
    }

    .kd-vn-nameplate {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 6px;
      flex-wrap: wrap;
    }

    .kd-vn-speaker-name {
      font-size: 12px;
      font-weight: 800;
      color: var(--color-primary);
      letter-spacing: 0.01em;
    }

    /* --- 3. Live Audio Waveform Visualizer --- */
    .kd-audio-ctrl {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .kd-waveform {
      display: inline-flex;
      align-items: center;
      gap: 2.5px;
      height: 18px;
      padding: 0 7px;
      border-radius: 999px;
      background: var(--color-primary-soft);
      border: 1px solid rgba(15, 118, 110, 0.25);
    }

    .kd-wave-bar {
      width: 2.5px;
      height: 12px;
      border-radius: 99px;
      background: var(--color-primary);
      transform-origin: center;
      animation: kd-wave-bounce 0.72s ease-in-out infinite;
    }

    .kd-wave-bar:nth-child(1) { animation-delay: 0.00s; height: 7px; }
    .kd-wave-bar:nth-child(2) { animation-delay: 0.14s; height: 13px; }
    .kd-wave-bar:nth-child(3) { animation-delay: 0.28s; height: 10px; }
    .kd-wave-bar:nth-child(4) { animation-delay: 0.42s; height: 14px; }
    .kd-wave-bar:nth-child(5) { animation-delay: 0.18s; height: 8px; }

    @keyframes kd-wave-bounce {
      0%, 100% { transform: scaleY(0.32); opacity: 0.65; }
      50% { transform: scaleY(1.05); opacity: 1; }
    }

    .kd-speak-btn.is-speaking {
      background: var(--color-primary-soft) !important;
      color: var(--color-primary) !important;
      border-color: var(--color-primary) !important;
    }

    /* --- 4. Interactive Politeness / Register Spectrum Gauge --- */
    .kd-gauge-card {
      background: var(--color-surface-subtle);
      border: 1px solid var(--color-border-strong);
      border-radius: 13px;
      padding: 13px 14px;
      margin-bottom: 12px;
    }

    .kd-gauge-layout {
      display: flex;
      align-items: center;
      gap: 16px;
      flex-wrap: wrap;
    }

    .kd-gauge-dial-wrap {
      flex-shrink: 0;
      width: 176px;
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .kd-gauge-svg {
      width: 176px;
      height: 102px;
      display: block;
      overflow: visible;
    }

    .kd-gauge-needle {
      transform-origin: 90px 84px;
      transition: transform 480ms cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .kd-gauge-info {
      flex: 1;
      min-width: 190px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .kd-gauge-stops {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
    }

    .kd-gauge-stop {
      font-size: 11px;
      font-weight: 700;
      padding: 5px 10px;
      border-radius: 8px;
      border: 1.5px solid var(--color-border);
      background: var(--color-surface-solid);
      color: var(--color-text-secondary);
      cursor: pointer;
      transition: all 180ms ease;
    }

    .kd-gauge-stop:hover {
      border-color: var(--color-border-glow);
      color: var(--color-text);
    }

    .kd-gauge-stop.active-casual {
      background: var(--color-amber-soft);
      border-color: var(--color-amber);
      color: var(--color-amber-text);
    }
    .kd-gauge-stop.active-teineigo {
      background: var(--color-info-soft);
      border-color: var(--color-info);
      color: var(--color-info-text);
    }
    .kd-gauge-stop.active-keigo {
      background: var(--color-primary-soft);
      border-color: var(--color-primary);
      color: var(--color-primary);
    }

    [data-theme="dark"] .kd-gauge-stop.active-casual { color: #F5B971; }
    [data-theme="dark"] .kd-gauge-stop.active-teineigo { color: #93C5FD; }

    .kd-spectrum-card {
      transition: transform 200ms ease, box-shadow 200ms ease, border-color 200ms ease, opacity 200ms ease;
    }

    .kd-spectrum-card.is-focused {
      transform: translateX(3px);
      box-shadow: var(--shadow-hover-glow);
    }

    .kd-spectrum-card.is-dimmed {
      opacity: 0.72;
    }

    /* --- 5. Roleplay Choice Juice & Impact Feedback --- */
    .kd-choice-juicy {
      position: relative;
      transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1),
                  border-color 180ms ease,
                  box-shadow 180ms ease !important;
    }

    .kd-choice-juicy:not(:disabled):hover {
      transform: translateX(4px);
      border-color: var(--color-primary) !important;
      box-shadow: var(--shadow-hover-glow);
    }

    .kd-choice-juicy.correct {
      animation: kd-choice-pop 380ms cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .kd-choice-juicy.wrong {
      animation: kd-awkward-shake 420ms ease-in-out;
    }

    @keyframes kd-choice-pop {
      0% { transform: scale(0.98); }
      50% { transform: scale(1.018); }
      100% { transform: scale(1); }
    }

    .kd-impact-panel {
      position: relative;
      overflow: hidden;
      border-radius: 13px;
      padding: 15px;
      margin-top: 14px;
      background: var(--color-surface-subtle);
      border: 1.5px solid var(--color-border-strong);
      animation: kd-bubble-in 320ms cubic-bezier(0.22, 1, 0.36, 1) both;
    }

    .kd-impact-panel.impact-optimal {
      border-color: rgba(15, 118, 110, 0.45);
      background: linear-gradient(135deg, var(--color-primary-tint) 0%, var(--color-surface-subtle) 100%);
    }

    .kd-impact-panel.impact-wrong {
      border-color: rgba(200, 75, 49, 0.42);
    }

    .kd-approval-wrap {
      margin: 10px 0 12px;
      padding: 10px 12px;
      border-radius: 10px;
      background: var(--color-surface-solid);
      border: 1px solid var(--color-border);
    }

    .kd-approval-track {
      height: 10px;
      border-radius: 999px;
      background: var(--color-surface-inset);
      overflow: hidden;
      margin-top: 6px;
      position: relative;
    }

    .kd-approval-fill {
      height: 100%;
      border-radius: 999px;
      transform-origin: left center;
      transition: transform 600ms cubic-bezier(0.22, 1, 0.36, 1);
      animation: kd-meter-grow 580ms cubic-bezier(0.22, 1, 0.36, 1) both;
    }

    @keyframes kd-meter-grow {
      from { transform: scaleX(0); }
      to { transform: scaleX(1); }
    }

    .kd-recovery-card {
      margin-top: 10px;
      padding: 11px 13px;
      border-radius: 10px;
      background: var(--color-surface-solid);
      border: 1px dashed var(--color-amber);
      border-left: 3.5px solid var(--color-amber);
    }

    .kd-spark-burst {
      position: absolute;
      top: -6px;
      right: -6px;
      width: 52px;
      height: 52px;
      pointer-events: none;
      opacity: 0.55;
      z-index: 0;
      animation: kd-spark-pop 700ms cubic-bezier(0.22, 1, 0.36, 1) both;
    }

    .kd-impact-panel > *:not(.kd-spark-burst) {
      position: relative;
      z-index: 1;
    }

    @keyframes kd-spark-pop {
      0% { transform: scale(0.3) rotate(-20deg); opacity: 0; }
      60% { transform: scale(1.12) rotate(6deg); opacity: 1; }
      100% { transform: scale(1) rotate(0deg); opacity: 0.9; }
    }

    /* --- 6. Crisp Furigana (<ruby>) Spacing in Both Light & Dark Modes --- */
    .kd-vn-stage ruby,
    .kd-vn-dialogue-box ruby,
    .kd-choice-juicy ruby,
    .kd-impact-panel ruby,
    .kd-spectrum-card ruby,
    .kd-recovery-card ruby {
      ruby-align: center;
    }

    .kd-vn-dialogue-box .jp,
    .kd-choice-juicy .jp,
    .kd-spectrum-card .jp,
    .kd-impact-panel .jp,
    .kd-recovery-card .jp {
      line-height: 2.15;
    }

    .kd-vn-stage rt,
    .kd-vn-dialogue-box rt,
    .kd-choice-juicy rt,
    .kd-impact-panel rt,
    .kd-spectrum-card rt,
    .kd-recovery-card rt {
      font-size: 0.58em;
      font-weight: 600;
      color: var(--color-text-secondary);
      letter-spacing: 0.02em;
    }

    [data-theme="dark"] .kd-vn-stage rt,
    [data-theme="dark"] .kd-vn-dialogue-box rt,
    [data-theme="dark"] .kd-choice-juicy rt,
    [data-theme="dark"] .kd-impact-panel rt,
    [data-theme="dark"] .kd-spectrum-card rt,
    [data-theme="dark"] .kd-recovery-card rt {
      color: #CBD5E1;
    }
  `;
  document.head.appendChild(style);
}

/**
 * Resolve a Visual-Novel backdrop key from a packId, scene name, or scenario object.
 */
export function resolveBackdropKey(hint = '') {
  const s = String(hint || '').toLowerCase();
  if (s.includes('kantor') || s.includes('rapat') || s.includes('meeting') || s.includes('horenso') || s.includes('boss')) {
    return 'office_desk';
  }
  if (s.includes('makan') || s.includes('kafe') || s.includes('izakaya') || s.includes('nongkrong') || s.includes('casual') || s.includes('medsos')) {
    return 'izakaya_cafe';
  }
  if (s.includes('chat') || s.includes('email') || s.includes('meja_chat') || s.includes('custom')) {
    return 'phone_chat';
  }
  if (s.includes('klien') || s.includes('soto') || s.includes('client')) {
    return 'client_lounge';
  }
  if (s.includes('stasiun') || s.includes('pulang') || s.includes('pamit') || s.includes('senja')) {
    return 'station_twilight';
  }
  return 'bowing_hallway';
}

const BACKDROP_LABELS = {
  office_desk: 'Ruang Kerja · Meja Hōrensō',
  izakaya_cafe: 'Izakaya & Kafe · Suasana Akrab',
  phone_chat: 'Layar Chat & Email Bisnis',
  bowing_hallway: 'Lorong Kantor · Salam & Etika',
  client_lounge: 'Ruang Tamu Klien · Zona Soto 外',
  station_twilight: 'Perjalanan Pulang · Senja Tokyo'
};

export function getBackdropLabel(key) {
  return BACKDROP_LABELS[key] || BACKDROP_LABELS.office_desk;
}

/**
 * Layered SVG Ambient Backdrops for Visual Novel Stage & Category Cards.
 */
export function renderVnBackdropSvg(backdropKey = 'office_desk', uid = 'vn') {
  const k = BACKDROP_LABELS[backdropKey] ? backdropKey : 'office_desk';
  const g = `kd-g-${k}-${uid}`;

  if (k === 'office_desk') {
    return `
      <svg viewBox="0 0 420 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#E6F4F1" />
            <stop offset="100%" stop-color="#DCE7EC" />
          </linearGradient>
        </defs>
        <rect width="420" height="180" fill="url(#${g})" />
        <!-- Shoji / Office window grid -->
        <rect x="24" y="14" width="150" height="86" rx="6" fill="#FFFFFF" fill-opacity="0.72" stroke="#0F766E" stroke-opacity="0.24" stroke-width="1.5" />
        <line x1="74" y1="14" x2="74" y2="100" stroke="#0F766E" stroke-opacity="0.18" stroke-width="1.2" />
        <line x1="124" y1="14" x2="124" y2="100" stroke="#0F766E" stroke-opacity="0.18" stroke-width="1.2" />
        <line x1="24" y1="56" x2="174" y2="56" stroke="#0F766E" stroke-opacity="0.18" stroke-width="1.2" />
        <!-- Whiteboard with Horenso chart -->
        <rect x="228" y="18" width="164" height="76" rx="7" fill="#FFFFFF" fill-opacity="0.82" stroke="#3D5A6C" stroke-opacity="0.28" stroke-width="1.5" />
        <path d="M248 72 L284 48 L318 58 L366 32" fill="none" stroke="#0F766E" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity="0.7" />
        <circle cx="366" cy="32" r="4" fill="#C84B31" opacity="0.85" />
        <text x="244" y="34" font-size="10" font-weight="800" fill="#0F766E" opacity="0.72">報・連・相</text>
        <!-- Desk surface + laptop + tea mug -->
        <rect x="0" y="122" width="420" height="58" fill="#0F766E" fill-opacity="0.14" />
        <line x1="0" y1="122" x2="420" y2="122" stroke="#0F766E" stroke-opacity="0.26" stroke-width="1.5" />
        <rect x="282" y="96" width="66" height="36" rx="4" fill="#3D5A6C" fill-opacity="0.35" />
        <rect x="272" y="130" width="86" height="6" rx="3" fill="#3D5A6C" fill-opacity="0.42" />
        <rect x="366" y="114" width="16" height="20" rx="3" fill="#FFFFFF" stroke="#0F766E" stroke-opacity="0.45" stroke-width="1.4" />
        <path d="M382 119 C388 119 388 129 382 129" fill="none" stroke="#0F766E" stroke-opacity="0.45" stroke-width="1.4" />
      </svg>
    `;
  }

  if (k === 'izakaya_cafe') {
    return `
      <svg viewBox="0 0 420 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FDF3E3" />
            <stop offset="100%" stop-color="#F8E2CC" />
          </linearGradient>
        </defs>
        <rect width="420" height="180" fill="url(#${g})" />
        <!-- Noren curtain -->
        <g fill="#C84B31" fill-opacity="0.22" stroke="#C84B31" stroke-opacity="0.28">
          <rect x="18" y="0" width="56" height="44" rx="2" />
          <rect x="78" y="0" width="56" height="44" rx="2" />
          <rect x="138" y="0" width="56" height="44" rx="2" />
        </g>
        <!-- Warm Paper Lanterns (Chochin) -->
        <g transform="translate(274, 12)">
          <line x1="20" y1="-12" x2="20" y2="4" stroke="#8C511D" stroke-width="1.5" />
          <ellipse cx="20" cy="26" rx="18" ry="22" fill="#F59E0B" fill-opacity="0.28" stroke="#B46A28" stroke-opacity="0.5" stroke-width="1.4" />
          <text x="20" y="30" text-anchor="middle" font-size="11" font-weight="800" fill="#8C511D" opacity="0.8">乾杯</text>
        </g>
        <g transform="translate(342, 18)">
          <line x1="16" y1="-18" x2="16" y2="2" stroke="#8C511D" stroke-width="1.5" />
          <ellipse cx="16" cy="20" rx="14" ry="18" fill="#C84B31" fill-opacity="0.22" stroke="#C84B31" stroke-opacity="0.45" stroke-width="1.4" />
          <text x="16" y="24" text-anchor="middle" font-size="9.5" font-weight="800" fill="#A63B24" opacity="0.8">酒</text>
        </g>
        <!-- Wooden counter + ramen bowl & mug -->
        <rect x="0" y="126" width="420" height="54" fill="#B46A28" fill-opacity="0.16" />
        <line x1="0" y1="126" x2="420" y2="126" stroke="#B46A28" stroke-opacity="0.32" stroke-width="1.6" />
        <path d="M292 122 H346 C344 139 332 146 319 146 C306 146 294 139 292 122 Z" fill="#C84B31" fill-opacity="0.6" />
        <path d="M306 112 Q308 104 304 99 M319 110 Q321 102 317 97 M332 112 Q334 104 330 99" fill="none" stroke="#B46A28" stroke-opacity="0.55" stroke-width="1.8" stroke-linecap="round" />
      </svg>
    `;
  }

  if (k === 'phone_chat') {
    return `
      <svg viewBox="0 0 420 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#E4F1F8" />
            <stop offset="100%" stop-color="#E6F4F1" />
          </linearGradient>
        </defs>
        <rect width="420" height="180" fill="url(#${g})" />
        <!-- Floating chat bubbles -->
        <rect x="24" y="22" width="128" height="32" rx="12" fill="#FFFFFF" fill-opacity="0.84" stroke="#3D5A6C" stroke-opacity="0.22" stroke-width="1.4" />
        <line x1="38" y1="34" x2="118" y2="34" stroke="#3D5A6C" stroke-opacity="0.35" stroke-width="3" stroke-linecap="round" />
        <line x1="38" y1="44" x2="88" y2="44" stroke="#3D5A6C" stroke-opacity="0.2" stroke-width="3" stroke-linecap="round" />

        <rect x="52" y="64" width="124" height="32" rx="12" fill="#0F766E" fill-opacity="0.18" stroke="#0F766E" stroke-opacity="0.3" stroke-width="1.4" />
        <line x1="66" y1="76" x2="148" y2="76" stroke="#0F766E" stroke-opacity="0.55" stroke-width="3" stroke-linecap="round" />
        <line x1="66" y1="86" x2="118" y2="86" stroke="#0F766E" stroke-opacity="0.32" stroke-width="3" stroke-linecap="round" />

        <!-- Phone / Mail frame on right -->
        <rect x="276" y="16" width="114" height="148" rx="16" fill="#FFFFFF" fill-opacity="0.82" stroke="#3D5A6C" stroke-opacity="0.3" stroke-width="1.8" />
        <rect x="316" y="24" width="34" height="4" rx="2" fill="#3D5A6C" fill-opacity="0.25" />
        <rect x="290" y="38" width="86" height="22" rx="8" fill="#E6F4F1" />
        <rect x="304" y="68" width="72" height="22" rx="8" fill="#0F766E" fill-opacity="0.22" />
        <rect x="290" y="98" width="78" height="20" rx="8" fill="#FDF3E3" />
        <circle cx="384" cy="24" r="10" fill="#C84B31" fill-opacity="0.85" />
        <text x="384" y="28" text-anchor="middle" font-size="10" font-weight="800" fill="#FFFFFF">1</text>
      </svg>
    `;
  }

  if (k === 'client_lounge') {
    return `
      <svg viewBox="0 0 420 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#EEF5F4" />
            <stop offset="100%" stop-color="#F9EBEA" />
          </linearGradient>
        </defs>
        <rect width="420" height="180" fill="url(#${g})" />
        <!-- Uchi / Soto architectural divider -->
        <rect x="22" y="18" width="166" height="110" rx="10" fill="#0F766E" fill-opacity="0.08" stroke="#0F766E" stroke-opacity="0.26" stroke-dasharray="5 4" />
        <text x="105" y="38" text-anchor="middle" font-size="10" font-weight="800" fill="#0F766E" opacity="0.72">UCHI 内 · INTERNAL</text>
        <rect x="232" y="18" width="166" height="110" rx="10" fill="#C84B31" fill-opacity="0.08" stroke="#C84B31" stroke-opacity="0.28" />
        <text x="315" y="38" text-anchor="middle" font-size="10" font-weight="800" fill="#C84B31" opacity="0.78">SOTO 外 · KLIEN</text>
        <path d="M196 72 L224 72" stroke="#C84B31" stroke-opacity="0.55" stroke-width="2.2" stroke-linecap="round" />
        <polyline points="218,66 224,72 218,78" fill="none" stroke="#C84B31" stroke-opacity="0.55" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
        <rect x="0" y="138" width="420" height="42" fill="#3D5A6C" fill-opacity="0.10" />
      </svg>
    `;
  }

  if (k === 'station_twilight') {
    return `
      <svg viewBox="0 0 420 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FCEFD7" />
            <stop offset="55%" stop-color="#F6E5D4" />
            <stop offset="100%" stop-color="#DCEEEB" />
          </linearGradient>
        </defs>
        <rect width="420" height="180" fill="url(#${g})" />
        <circle cx="332" cy="48" r="28" fill="#F59E0B" fill-opacity="0.45" />
        <!-- City skyline -->
        <rect x="26" y="64" width="38" height="72" rx="3" fill="#0F766E" fill-opacity="0.18" />
        <rect x="70" y="42" width="48" height="94" rx="3" fill="#0F766E" fill-opacity="0.24" />
        <rect x="124" y="72" width="34" height="64" rx="3" fill="#0F766E" fill-opacity="0.16" />
        <rect x="262" y="54" width="44" height="82" rx="3" fill="#3D5A6C" fill-opacity="0.18" />
        <rect x="352" y="68" width="42" height="68" rx="3" fill="#0F766E" fill-opacity="0.2" />
        <!-- Lit windows -->
        <g fill="#FEF3C7" fill-opacity="0.9">
          <rect x="80" y="54" width="8" height="8" rx="1" /><rect x="96" y="54" width="8" height="8" rx="1" />
          <rect x="80" y="68" width="8" height="8" rx="1" /><rect x="96" y="68" width="8" height="8" rx="1" />
          <rect x="272" y="66" width="7" height="7" rx="1" /><rect x="286" y="66" width="7" height="7" rx="1" />
        </g>
        <path d="M0 132 Q110 120 220 132 T420 128 L420 180 L0 180 Z" fill="#0F766E" fill-opacity="0.15" />
      </svg>
    `;
  }

  // bowing_hallway (default)
  return `
    <svg viewBox="0 0 420 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#EDF7F4" />
          <stop offset="100%" stop-color="#F6EFE6" />
        </linearGradient>
      </defs>
      <rect width="420" height="180" fill="url(#${g})" />
      <!-- Corridor perspective lines & sliding shoji/office doors -->
      <line x1="0" y1="142" x2="128" y2="96" stroke="#0F766E" stroke-opacity="0.18" stroke-width="1.4" />
      <line x1="420" y1="142" x2="292" y2="96" stroke="#0F766E" stroke-opacity="0.18" stroke-width="1.4" />
      <rect x="128" y="20" width="164" height="76" rx="4" fill="#FFFFFF" fill-opacity="0.72" stroke="#0F766E" stroke-opacity="0.22" stroke-width="1.4" />
      <line x1="210" y1="20" x2="210" y2="96" stroke="#0F766E" stroke-opacity="0.22" stroke-width="1.4" />
      <circle cx="210" cy="56" r="18" fill="#C84B31" fill-opacity="0.12" />
      <text x="210" y="60" text-anchor="middle" font-size="11" font-weight="800" fill="#0F766E" opacity="0.72">礼</text>
      <!-- Subtle potted bamboo on right -->
      <rect x="352" y="96" width="22" height="24" rx="4" fill="#B46A28" fill-opacity="0.35" />
      <path d="M363 96 V58 M363 82 L352 72 M363 74 L375 64" stroke="#0F766E" stroke-opacity="0.45" stroke-width="2.2" stroke-linecap="round" />
    </svg>
  `;
}

/**
 * Determine character archetype from speaker/NPC role name.
 */
export function resolveCharacterArchetype(roleText = '') {
  const r = String(roleText || '').toLowerCase();
  if (r.includes('klien') || r.includes('yamamoto') || r.includes('sama') || r.includes('soto')) {
    return {
      key: 'client',
      suit: '#1E3A5F',
      tie: '#C84B31',
      hair: '#1F2937',
      skin: '#FDE4CF',
      glasses: true,
      badge: 'Klien'
    };
  }
  if (r.includes('teman') || r.includes('kenji') || r.includes('santai') || r.includes('akrab')) {
    return {
      key: 'friend',
      suit: '#B46A28',
      tie: '#FEF3C7',
      hair: '#3F2E26',
      skin: '#FDE4CF',
      glasses: false,
      casual: true,
      badge: 'Teman'
    };
  }
  if (r.includes('senpai') || r.includes('rekan') || r.includes('sato') || r.includes('suzuki')) {
    return {
      key: 'colleague',
      suit: '#0F766E',
      tie: '#14B8A6',
      hair: '#27272A',
      skin: '#FDE4CF',
      glasses: false,
      badge: 'Rekan'
    };
  }
  // Default: Boss / Tanaka-buchō / Formal Japanese speaker
  return {
    key: 'boss',
    suit: '#263241',
    tie: '#0F766E',
    hair: '#334155',
    skin: '#FDE4CF',
    glasses: true,
    badge: 'Atasan'
  };
}

const MOOD_LABELS = {
  neutral: 'Menyimak',
  polite_bow: 'Hormat',
  pleased: 'Terpuji!',
  surprised: 'Kaget!',
  sweat_drop: 'Canggung...'
};

/**
 * Animated Expressive SVG Speaker Portrait.
 * @param {string} roleText - Speaker role name
 * @param {'neutral'|'polite_bow'|'pleased'|'surprised'|'sweat_drop'} mood
 * @param {object} opts - { compact?: boolean, talking?: boolean }
 */
export function renderExpressivePortrait(roleText = '', mood = 'neutral', opts = {}) {
  const { compact = false, talking = false } = opts;
  const char = resolveCharacterArchetype(roleText);
  const validMood = MOOD_LABELS[mood] ? mood : 'neutral';

  // Eyes & eyebrows per mood
  let eyesSvg = `
    <circle cx="42" cy="43" r="2.4" fill="#1E293B" />
    <circle cx="58" cy="43" r="2.4" fill="#1E293B" />
    <path d="M38 37 Q42 35.5 46 37" stroke="#1E293B" stroke-width="1.5" fill="none" stroke-linecap="round" />
    <path d="M54 37 Q58 35.5 62 37" stroke="#1E293B" stroke-width="1.5" fill="none" stroke-linecap="round" />
  `;
  let mouthSvg = talking
    ? `<ellipse cx="50" cy="54" rx="4.2" ry="3.2" fill="#C84B31" opacity="0.85" />`
    : `<path d="M45 53 Q50 56 55 53" stroke="#7C2D12" stroke-width="1.7" fill="none" stroke-linecap="round" />`;
  let fxSvg = '';

  if (validMood === 'pleased') {
    eyesSvg = `
      <path d="M38 43 Q42 38.5 46 43" stroke="#1E293B" stroke-width="2" fill="none" stroke-linecap="round" />
      <path d="M54 43 Q58 38.5 62 43" stroke="#1E293B" stroke-width="2" fill="none" stroke-linecap="round" />
      <circle cx="37" cy="48" r="3" fill="#FCA5A5" opacity="0.55" />
      <circle cx="63" cy="48" r="3" fill="#FCA5A5" opacity="0.55" />
    `;
    mouthSvg = `<path d="M44 52 Q50 58.5 56 52" stroke="#9A3412" stroke-width="2" fill="none" stroke-linecap="round" />`;
    fxSvg = `
      <g class="kd-sparkle-el" fill="#F59E0B">
        <path d="M18 20 L20 14 L22 20 L28 22 L22 24 L20 30 L18 24 L12 22 Z" />
        <path d="M80 16 L81.5 11.5 L83 16 L87.5 17.5 L83 19 L81.5 23.5 L80 19 L75.5 17.5 Z" />
      </g>
    `;
  } else if (validMood === 'polite_bow') {
    eyesSvg = `
      <path d="M38 44 Q42 46.5 46 44" stroke="#1E293B" stroke-width="1.9" fill="none" stroke-linecap="round" />
      <path d="M54 44 Q58 46.5 62 44" stroke="#1E293B" stroke-width="1.9" fill="none" stroke-linecap="round" />
    `;
    mouthSvg = `<path d="M46 54 Q50 56.5 54 54" stroke="#7C2D12" stroke-width="1.6" fill="none" stroke-linecap="round" />`;
    fxSvg = `
      <g class="kd-sparkle-el" fill="#0F766E" opacity="0.8">
        <circle cx="82" cy="22" r="2.5" />
        <circle cx="19" cy="26" r="2" />
      </g>
    `;
  } else if (validMood === 'surprised') {
    eyesSvg = `
      <circle cx="42" cy="43" r="3.4" fill="#FFFFFF" stroke="#1E293B" stroke-width="1.6" />
      <circle cx="42" cy="43" r="1.4" fill="#1E293B" />
      <circle cx="58" cy="43" r="3.4" fill="#FFFFFF" stroke="#1E293B" stroke-width="1.6" />
      <circle cx="58" cy="43" r="1.4" fill="#1E293B" />
      <path d="M38 35 Q42 33 46 35" stroke="#1E293B" stroke-width="1.5" fill="none" stroke-linecap="round" />
      <path d="M54 35 Q58 33 62 35" stroke="#1E293B" stroke-width="1.5" fill="none" stroke-linecap="round" />
    `;
    mouthSvg = `<ellipse cx="50" cy="54" rx="3.4" ry="4.2" fill="#C84B31" opacity="0.82" />`;
    fxSvg = `
      <g fill="#D97706" font-weight="900" font-size="14">
        <text x="77" y="25">!</text>
        <text x="15" y="26">?</text>
      </g>
    `;
  } else if (validMood === 'sweat_drop') {
    eyesSvg = `
      <line x1="38" y1="42" x2="45" y2="44" stroke="#1E293B" stroke-width="1.8" stroke-linecap="round" />
      <line x1="62" y1="42" x2="55" y2="44" stroke="#1E293B" stroke-width="1.8" stroke-linecap="round" />
      <circle cx="42" cy="44" r="1.8" fill="#1E293B" />
      <circle cx="58" cy="44" r="1.8" fill="#1E293B" />
    `;
    mouthSvg = `<path d="M44 55 Q47 52 50 55 T56 55" stroke="#9A3412" stroke-width="1.8" fill="none" stroke-linecap="round" />`;
    fxSvg = `
      <g class="kd-sweat-drop-el">
        <path d="M74 24 C74 24 80 33 80 37 C80 40.5 77.3 43 74 43 C70.7 43 68 40.5 68 37 C68 33 74 24 74 24 Z" fill="#38BDF8" stroke="#0284C7" stroke-width="1.2" />
        <ellipse cx="72" cy="36" rx="1.4" ry="2.4" fill="#FFFFFF" opacity="0.75" />
      </g>
    `;
  }

  const glassesSvg = char.glasses
    ? `<g stroke="#334155" stroke-width="1.3" fill="rgba(255,255,255,0.22)">
         <rect x="35" y="39" width="13" height="8" rx="2.5" />
         <rect x="52" y="39" width="13" height="8" rx="2.5" />
         <line x1="48" y1="43" x2="52" y2="43" />
       </g>`
    : '';

  const outfitSvg = char.casual
    ? `<path d="M22 92 C22 70 34 65 50 65 C66 65 78 70 78 92 Z" fill="${char.suit}" />
       <path d="M41 65 L50 75 L59 65" fill="#FFFFFF" opacity="0.92" />`
    : `<path d="M20 92 C20 69 33 65 50 65 C67 65 80 69 80 92 Z" fill="${char.suit}" />
       <polygon points="43,65 57,65 50,82" fill="#FFFFFF" />
       <polygon points="48,69 52,69 53,84 50,87 47,84" fill="${char.tie}" />`;

  return `
    <div class="kd-vn-portrait-wrap ${compact ? 'compact' : ''} mood-${validMood} ${talking ? 'is-talking' : ''}" aria-label="${char.badge} (${MOOD_LABELS[validMood]})">
      <svg class="kd-vn-portrait-svg" viewBox="0 0 100 98" role="img" aria-hidden="true">
        ${talking ? `<circle class="kd-talk-ring" cx="50" cy="48" r="40" fill="none" stroke="#0F766E" stroke-width="2" opacity="0.4" />` : ''}
        <g class="kd-char-body">
          ${outfitSvg}
          <!-- Neck -->
          <rect x="44" y="57" width="12" height="11" rx="4" fill="${char.skin}" />
          <!-- Head -->
          <ellipse cx="50" cy="43" rx="19" ry="20" fill="${char.skin}" stroke="rgba(15,23,42,0.12)" stroke-width="1" />
          <!-- Hair -->
          <path d="M30 41 C30 24 40 19 50 19 C60 19 70 24 70 41 C67 32 61 29 50 29 C39 29 33 32 30 41 Z" fill="${char.hair}" />
          ${eyesSvg}
          ${glassesSvg}
          ${mouthSvg}
        </g>
        ${fxSvg}
      </svg>
      <span class="kd-mood-chip">${MOOD_LABELS[validMood]}</span>
    </div>
  `;
}

/**
 * Live Audio Waveform Visualizer bars (rendered when TTS is active).
 */
export function renderAudioWaveform(active = false) {
  if (!active) return '';
  return `
    <span class="kd-waveform" aria-label="Memutar audio">
      <span class="kd-wave-bar"></span>
      <span class="kd-wave-bar"></span>
      <span class="kd-wave-bar"></span>
      <span class="kd-wave-bar"></span>
      <span class="kd-wave-bar"></span>
    </span>
  `;
}

const GAUGE_ZONES = {
  casual: {
    angle: -58,
    label: 'Tameguchi (タメ口)',
    distance: 'Uchi 内 · Akrab & Setara',
    desc: 'Cocok untuk teman dekat, sebaya, atau obrolan santai. Hindari untuk atasan atau klien.',
    color: '#B46A28'
  },
  teineigo: {
    angle: 0,
    label: 'Teineigo (丁寧語)',
    distance: 'Netral · Sopan Standar',
    desc: 'Aman untuk rekan kantor, kenalan baru, pelayan toko, dan situasi sehari-hari yang rapi.',
    color: '#3D5A6C'
  },
  keigo: {
    angle: 58,
    label: 'Keigo (敬語 · Sonkei/Kenjō)',
    distance: 'Soto 外 · Hormat & Formal',
    desc: 'Wajib untuk atasan, klien eksternal, rapat penting, email resmi, dan permintaan maaf serius.',
    color: '#0F766E'
  }
};

/**
 * Interactive Semi-Circular Register / Politeness Spectrum Gauge.
 * @param {'casual'|'teineigo'|'keigo'} activeLevel
 * @param {object} opts - { interactive?: boolean, customAngle?: number, subtitle?: string }
 */
export function renderRegisterGauge(activeLevel = 'teineigo', opts = {}) {
  const { interactive = true, customAngle = null, subtitle = '' } = opts;
  const zone = GAUGE_ZONES[activeLevel] || GAUGE_ZONES.teineigo;
  const angle = customAngle !== null ? customAngle : zone.angle;

  return `
    <div class="kd-gauge-card">
      <div class="kd-gauge-layout">
        <div class="kd-gauge-dial-wrap">
          <svg class="kd-gauge-svg" viewBox="0 0 180 104" role="img" aria-label="Spektrum Kesopanan: ${zone.label}">
            <!-- Track background -->
            <path d="M 20 84 A 70 70 0 0 1 160 84" fill="none" stroke="var(--color-border-strong)" stroke-width="14" stroke-linecap="round" />
            <!-- Zone 1: Tameguchi (Left arc) -->
            <path d="M 20 84 A 70 70 0 0 1 56 23" fill="none" stroke="#D97706" stroke-width="12" stroke-linecap="round" opacity="${activeLevel === 'casual' ? '1' : '0.45'}" />
            <!-- Zone 2: Teineigo (Top arc) -->
            <path d="M 64 19 A 70 70 0 0 1 116 19" fill="none" stroke="#3D5A6C" stroke-width="12" stroke-linecap="round" opacity="${activeLevel === 'teineigo' ? '1' : '0.45'}" />
            <!-- Zone 3: Keigo (Right arc) -->
            <path d="M 124 23 A 70 70 0 0 1 160 84" fill="none" stroke="#0F766E" stroke-width="12" stroke-linecap="round" opacity="${activeLevel === 'keigo' ? '1' : '0.45'}" />

            <!-- Labels on arc -->
            <text x="16" y="99" font-size="8.5" font-weight="800" fill="var(--color-text-muted)">Tameguchi</text>
            <text x="90" y="9" text-anchor="middle" font-size="8.5" font-weight="800" fill="var(--color-text-muted)">Teineigo</text>
            <text x="166" y="99" text-anchor="end" font-size="8.5" font-weight="800" fill="var(--color-text-muted)">Keigo</text>

            <!-- Animated Needle -->
            <g class="kd-gauge-needle" style="transform: rotate(${angle}deg);">
              <line x1="90" y1="84" x2="90" y2="28" stroke="var(--color-text)" stroke-width="3" stroke-linecap="round" />
              <circle cx="90" cy="28" r="3.5" fill="${zone.color}" />
            </g>
            <circle cx="90" cy="84" r="7" fill="var(--color-surface-solid)" stroke="var(--color-text)" stroke-width="2.5" />
            <circle cx="90" cy="84" r="2.8" fill="${zone.color}" />
          </svg>
        </div>

        <div class="kd-gauge-info">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <strong style="font-size: 13px; color: var(--color-text);">${zone.label}</strong>
            <span class="badge" style="font-size: 10px;">${subtitle || zone.distance}</span>
          </div>
          <p class="text-xs text-muted" style="margin: 0; line-height: 1.45;">${zone.desc}</p>
          ${
            interactive
              ? `<div class="kd-gauge-stops" role="group" aria-label="Pilih level kesopanan">
                   <button type="button" class="kd-gauge-stop ${activeLevel === 'casual' ? 'active-casual' : ''}" data-gauge-level="casual">Tameguchi</button>
                   <button type="button" class="kd-gauge-stop ${activeLevel === 'teineigo' ? 'active-teineigo' : ''}" data-gauge-level="teineigo">Teineigo</button>
                   <button type="button" class="kd-gauge-stop ${activeLevel === 'keigo' ? 'active-keigo' : ''}" data-gauge-level="keigo">Keigo</button>
                 </div>`
              : ''
          }
        </div>
      </div>
    </div>
  `;
}

/**
 * Celebratory SVG spark burst for optimal choice feedback.
 */
export function renderAtmosphereSparkSvg() {
  return `
    <svg class="kd-spark-burst" viewBox="0 0 60 60" aria-hidden="true">
      <path d="M30 6 L33.5 22.5 L50 26 L33.5 29.5 L30 46 L26.5 29.5 L10 26 L26.5 22.5 Z" fill="#0F766E" opacity="0.22" />
      <path d="M44 10 L46 16 L52 18 L46 20 L44 26 L42 20 L36 18 L42 16 Z" fill="#F59E0B" opacity="0.88" />
      <circle cx="15" cy="14" r="2.5" fill="#14B8A6" />
      <circle cx="48" cy="40" r="2.2" fill="#C84B31" opacity="0.75" />
    </svg>
  `;
}

/**
 * Polite-recovery tip suggestions when the user picks a non-optimal register.
 */
export function getRecoveryTip(politeness, trackType = 'business') {
  if (politeness === 'too_casual') {
    return {
      title: 'Tips Pemulihan Cepat (Polite Recovery)',
      ruby: '<ruby>大変<rt>たいへん</rt></ruby><ruby>失礼<rt>しつれい</rt></ruby>いたしました。',
      meaning: 'Mohon maaf sebesar-besarnya atas ketidaksopanan saya.',
      note: 'Jika keceplosan terlalu kasual ke atasan/klien, langsung ucapkan frasa ini dengan membungkuk ringan lalu ulangi kalimat dalam Keigo.'
    };
  }
  if (politeness === 'over_polite') {
    return {
      title: 'Tips Cairkan Suasana (Casual Recovery)',
      ruby: 'あ、なんか<ruby>堅苦<rt>かたくる</rt></ruby>しくなっちゃった！ごめんごめん。',
      meaning: 'Eh, kok aku jadi kaku banget ya! Sori-sori.',
      note: trackType === 'casual'
        ? 'Kalau keceplosan terlalu formal ke teman akrab, cukup tertawa ringan dan cairkan dengan kalimat ini agar tidak terasa menjaga jarak.'
        : 'Keigo berlebihan (二重敬語) bisa terdengar kaku. Sederhanakan ke bentuk standar seperti 承知いたしました atau かしこまりました.'
    };
  }
  return {
    title: 'Tips Naik Level ke Register Optimal',
    ruby: '<ruby>恐<rt>おそ</rt></ruby>れ<ruby>入<rt>い</rt></ruby>りますが、もう<ruby>一度<rt>いちど</rt></ruby>よろしいでしょうか。',
    meaning: 'Mohon maaf merepotkan, bolehkah sekali lagi?',
    note: 'Tambahkan bantalan sopan (クッション言葉) seperti 恐れ入りますが atau お手数ですが di awal kalimat untuk langsung menaikkan kesan profesional.'
  };
}

/**
 * Map a Simulasi politeness evaluation result to an expressive portrait mood & gauge angle.
 */
export function getOutcomeVisuals(politeness, score = 80) {
  if (politeness === 'optimal') {
    return { mood: 'pleased', gaugeLevel: 'keigo', gaugeAngle: 42, meterColor: 'var(--color-success)' };
  }
  if (politeness === 'acceptable') {
    return { mood: 'polite_bow', gaugeLevel: 'teineigo', gaugeAngle: 0, meterColor: 'var(--color-amber)' };
  }
  if (politeness === 'too_casual') {
    return { mood: 'sweat_drop', gaugeLevel: 'casual', gaugeAngle: -64, meterColor: 'var(--color-danger)' };
  }
  if (politeness === 'over_polite') {
    return { mood: 'surprised', gaugeLevel: 'keigo', gaugeAngle: 76, meterColor: 'var(--color-danger)' };
  }
  return { mood: score >= 80 ? 'pleased' : 'neutral', gaugeLevel: 'teineigo', gaugeAngle: 0, meterColor: 'var(--color-primary)' };
}
