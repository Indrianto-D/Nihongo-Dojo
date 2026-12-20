/**
 * Nihongo Dojo — Main Application Bootstrap
 * Wires EventBus, Store, DataLoader, Shortcuts, Furigana, Router, Sidebar, Topbar, and Quick Search.
 */
import { createEventBus } from './core/eventBus.js';
import { createStore } from './core/store.js';
import { createDataLoader } from './core/dataLoader.js';
import { createShortcutManager } from './core/shortcuts.js';
import { createRouter } from './core/router.js';
import { calculateLevelInfo } from './core/gamification.js';
import {
  applyFuriganaMode,
  bindRubyTapReveal,
  escapeHtml,
  FURIGANA_LABELS,
  nextFuriganaMode,
  renderSafeRuby
} from './core/furigana.js';
import { icon, svgFlameAnimated } from './core/icons.js';
import { applyKanjiFont } from './core/fontManager.js';
import { observeCustomSelects } from './core/customSelect.js';
import { bindAudioTriggers, triggerStateGlow } from './core/uiPrimitives.js';

const TRACK_LABELS = {
  school: 'Sekolah Jepang (SD 1–6 & SMP/SMA)',
  jlpt: 'Sertifikasi JLPT (N5–N1)',
  business: 'Bahasa Bisnis & Keigo (Hōrensō)'
};

function showToast(message, variant = 'default', onClick = null) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const el = document.createElement('div');
  el.className = `toast ${variant !== 'default' ? `toast-${variant}` : ''}`;
  el.textContent = message;
  if (typeof onClick === 'function') {
    el.style.cursor = 'pointer';
    el.addEventListener('click', onClick);
  }
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(8px)';
    el.style.transition = 'transform 180ms ease, opacity 180ms ease';
    setTimeout(() => el.remove(), 200);
  }, onClick ? 6000 : 2800);
}

// Top-level runtime error boundary (resilience against unexpected exceptions)
window.addEventListener('error', (event) => {
  console.error('[NihongoDojo] Runtime error:', event.error || event.message);
  showToast('Terjadi gangguan ringan — tampilan tetap aman.', 'error');
});

window.addEventListener('unhandledrejection', (event) => {
  console.error('[NihongoDojo] Unhandled rejection:', event.reason);
});

async function registerServiceWorker() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  if (location.protocol !== 'http:' && location.protocol !== 'https:') return;
  try {
    const reg = await navigator.serviceWorker.register('./sw.js', { scope: './' });
    reg.addEventListener('updatefound', () => {
      const worker = reg.installing;
      if (!worker) return;
      worker.addEventListener('statechange', () => {
        if (worker.state === 'installed' && navigator.serviceWorker.controller) {
          showToast('Versi baru tersedia — Ketuk di sini untuk Muat Ulang', 'xp', () => {
            worker.postMessage({ type: 'SKIP_WAITING' });
            location.reload();
          });
        }
      });
    });
  } catch (err) {
    console.warn('[SW] Registration skipped:', err.message);
  }
}

async function bootstrap() {
  const eventBus = createEventBus();
  const store = createStore(eventBus);
  const dataLoader = createDataLoader();
  const shortcuts = createShortcutManager();

  // Load modular plugin registry
  const modulesConfig = await dataLoader.loadModulesConfig();

  // DOM References
  const appShell = document.getElementById('app-shell');
  const sidebarNav = document.getElementById('sidebar-nav');
  const moduleRoot = document.getElementById('module-root');
  const btnToggleSidebar = document.getElementById('btn-toggle-sidebar');
  const trackSwitcher = document.getElementById('track-switcher');
  const btnFurigana = document.getElementById('btn-furigana-toggle');
  const btnThemeToggle = document.getElementById('btn-theme-toggle');
  const furiganaLabel = document.getElementById('furigana-mode-label');
  const topbarLevelBadge = document.getElementById('topbar-level-badge');
  const topbarXpFill = document.getElementById('topbar-xp-fill');
  const topbarXpText = document.getElementById('topbar-xp-text');
  const topbarStreakCount = document.getElementById('topbar-streak-count');

  // Inject crisp inline SVG icons into shell chrome
  btnToggleSidebar.innerHTML = icon('sidebar', 18);
  document.getElementById('search-icon-slot').innerHTML = icon('search', 15);
  document.getElementById('furigana-icon-slot').innerHTML = icon('eye', 15);
  document.getElementById('streak-icon-slot').innerHTML = svgFlameAnimated(16);
  document.getElementById('modal-search-icon').innerHTML = icon('search', 18);

  // Enable click-to-reveal on <ruby> tags in hover mode, audio triggers & auto-upgrade <select>
  bindRubyTapReveal();
  bindAudioTriggers(moduleRoot);
  observeCustomSelects(moduleRoot);

  // Router reference (assigned right after creation)
  let router;

  const appContext = {
    eventBus,
    store,
    dataLoader,
    shortcuts,
    modulesConfig,
    showToast,
    navigate: (moduleId, params = {}) => router.navigate(moduleId, params)
  };

  router = createRouter({
    container: moduleRoot,
    appContext,
    modulesConfig,
    onRouteChange: (activeId) => {
      updateSidebarActive(activeId);
      updateMobileNavActive(activeId);
      triggerStateGlow('study', 0);
    }
  });

  // Mobile Bottom Nav & "Lainnya" Drawer
  const mobileBottomNav = document.getElementById('mobile-bottom-nav');
  const mobileDrawer = document.getElementById('mobile-more-drawer');
  const mobileDrawerModules = document.getElementById('mobile-drawer-modules');
  const btnCloseDrawer = document.getElementById('btn-close-mobile-drawer');
  const PRIMARY_MOBILE_IDS = ['dashboard', 'curriculum', 'kanji-dojo', 'quiz-arena'];

  function openMobileDrawer() {
    if (mobileDrawer) mobileDrawer.classList.remove('hidden');
  }
  function closeMobileDrawer() {
    if (mobileDrawer) mobileDrawer.classList.add('hidden');
  }

  function renderMobileNav() {
    if (!mobileBottomNav) return;
    const enabled = router.getEnabledConfigs();
    const activeId = router.getCurrentModuleId();
    const primary = PRIMARY_MOBILE_IDS
      .map((id) => enabled.find((m) => m.id === id))
      .filter(Boolean);
    const shortLabels = {
      dashboard: 'Home',
      curriculum: 'Kurikulum',
      'kanji-dojo': 'Kanji',
      'quiz-arena': 'Arena'
    };

    const moreMods = enabled.filter((m) => !PRIMARY_MOBILE_IDS.includes(m.id));
    const isMoreActive = moreMods.some((m) => m.id === activeId);

    mobileBottomNav.innerHTML = [
      ...primary.map(
        (m) => `
          <button class="mobile-nav-btn ${m.id === activeId ? 'active' : ''}" data-mobile-mod="${m.id}">
            ${icon(m.icon, 19)}
            <span>${shortLabels[m.id] || m.title}</span>
          </button>
        `
      ),
      `<button id="btn-mobile-more" class="mobile-nav-btn ${isMoreActive ? 'active' : ''}">
         ${icon('layers', 19)}
         <span>Lainnya</span>
       </button>`
    ].join('');

    mobileBottomNav.querySelectorAll('[data-mobile-mod]').forEach((btn) => {
      btn.addEventListener('click', () => {
        closeMobileDrawer();
        router.navigate(btn.dataset.mobileMod);
      });
    });

    mobileBottomNav.querySelector('#btn-mobile-more')?.addEventListener('click', openMobileDrawer);

    if (mobileDrawerModules) {
      mobileDrawerModules.innerHTML = (moreMods.length ? moreMods : enabled)
        .map(
          (m) => `
            <button class="nav-item ${m.id === activeId ? 'active' : ''}" data-drawer-mod="${m.id}" style="border: 1px solid var(--color-border); padding: 11px 12px;">
              <span class="nav-item-icon">${icon(m.icon, 18)}</span>
              <span class="nav-item-text">
                <span class="nav-item-title">${escapeHtml(m.title)}</span>
                <span class="nav-item-sub">${escapeHtml(m.subtitle || '')}</span>
              </span>
            </button>
          `
        )
        .join('');

      mobileDrawerModules.querySelectorAll('[data-drawer-mod]').forEach((btn) => {
        btn.addEventListener('click', () => {
          closeMobileDrawer();
          router.navigate(btn.dataset.drawerMod);
        });
      });
    }
  }

  function updateMobileNavActive(activeId) {
    renderMobileNav();
  }

  btnCloseDrawer?.addEventListener('click', closeMobileDrawer);
  mobileDrawer?.addEventListener('click', (e) => {
    if (e.target === mobileDrawer) closeMobileDrawer();
  });
  document.querySelectorAll('[data-mobile-track]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tr = btn.dataset.mobileTrack;
      store.setPreference('activeTrack', tr);
      showToast(`Jalur aktif: ${TRACK_LABELS[tr]}`);
      closeMobileDrawer();
    });
  });

  // Render Sidebar Navigation based on enabled modules
  function renderSidebar() {
    const enabled = router.getEnabledConfigs();
    const activeId = router.getCurrentModuleId();
    sidebarNav.innerHTML = enabled
      .map((mod) => `
        <button
          class="nav-item ${mod.id === activeId ? 'active' : ''}"
          data-module-id="${mod.id}"
          title="${escapeHtml(mod.title)} — ${escapeHtml(mod.subtitle || '')}"
        >
          <span class="nav-item-icon">${icon(mod.icon, 18)}</span>
          <span class="nav-item-text">
            <span class="nav-item-title">${escapeHtml(mod.title)}</span>
            <span class="nav-item-sub">${escapeHtml(mod.subtitle || '')}</span>
          </span>
        </button>
      `)
      .join('');

    sidebarNav.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        router.navigate(btn.dataset.moduleId);
      });
    });
  }

  function updateSidebarActive(activeId) {
    sidebarNav.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.moduleId === activeId);
    });
  }

  // Sync Topbar, Theme, Furigana & Sidebar State from Store
  function syncChrome(state) {
    const { preferences, profile } = state;

    // Theme & Real-World Kanji Font
    const isDark = preferences.theme === 'dark';
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', isDark ? '#0B0D13' : '#F7F5F0');
    if (btnThemeToggle) {
      btnThemeToggle.innerHTML = icon(isDark ? 'sun' : 'moon', 16);
      btnThemeToggle.title = isDark ? 'Beralih ke Mode Terang (Frosted Washi)' : 'Beralih ke Mode Gelap (Sumi Bioluminescence)';
    }
    applyKanjiFont(preferences.kanjiFont || 'shippori-mincho');

    // Sidebar collapse
    appShell.classList.toggle('sidebar-collapsed', Boolean(preferences.sidebarCollapsed));

    // Furigana
    const fMode = applyFuriganaMode(preferences.furiganaMode);
    furiganaLabel.textContent = FURIGANA_LABELS[fMode] || 'Hover';

    // Track switcher
    const track = preferences.activeTrack || 'jlpt';
    trackSwitcher.querySelectorAll('.track-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.track === track);
    });
    document.querySelectorAll('[data-mobile-track]').forEach((btn) => {
      btn.classList.toggle('btn-primary', btn.dataset.mobileTrack === track);
    });

    // Level, Daily XP & Streak
    const levelInfo = calculateLevelInfo(profile.xp);
    topbarLevelBadge.textContent = `Lv.${levelInfo.level}`;
    const goal = Math.max(20, Number(profile.dailyXpGoal) || 100);
    const pct = Math.min(100, Math.round(((profile.dailyXp || 0) / goal) * 100));
    topbarXpFill.style.width = `${pct}%`;
    topbarXpText.textContent = `${profile.dailyXp || 0} / ${goal} XP`;
    topbarStreakCount.textContent = `${profile.streak || 0} hari`;
  }

  // Shell Interactive Bindings
  btnToggleSidebar.addEventListener('click', () => {
    const collapsed = !store.getState().preferences.sidebarCollapsed;
    store.setPreference('sidebarCollapsed', collapsed);
  });

  trackSwitcher.addEventListener('click', (e) => {
    const btn = e.target.closest('.track-btn');
    if (!btn) return;
    const track = btn.dataset.track;
    store.setPreference('activeTrack', track);
    showToast(`Jalur aktif: ${TRACK_LABELS[track]}`);
  });

  function cycleFurigana() {
    const current = store.getState().preferences.furiganaMode;
    const next = nextFuriganaMode(current);
    store.setPreference('furiganaMode', next);
    showToast(`Furigana: ${FURIGANA_LABELS[next]}`);
  }

  btnFurigana.addEventListener('click', cycleFurigana);
  btnThemeToggle?.addEventListener('click', () => {
    const nextTheme = store.getState().preferences.theme === 'dark' ? 'light' : 'dark';
    store.setPreference('theme', nextTheme);
    showToast(nextTheme === 'dark' ? 'Mode Gelap: Sumi & Bioluminescence' : 'Mode Terang: Frosted Washi');
  });

  // React to Store & Gamification Events
  store.subscribe(syncChrome);

  eventBus.on('modules:updated', () => {
    renderSidebar();
    renderMobileNav();
    const currentId = router.getCurrentModuleId();
    if (currentId && !router.isModuleEnabled(currentId)) {
      router.navigate('dashboard');
    }
  });

  eventBus.on('xp:awarded', ({ amount, reason, leveledUp, levelInfo }) => {
    triggerStateGlow('correct', 1000);
    const suffix = reason ? ` · ${reason}` : '';
    showToast(`+${amount} XP${suffix}`, 'xp');
    if (leveledUp) {
      setTimeout(() => {
        showToast(`Naik Level ${levelInfo.level}! Peringkat: ${levelInfo.rank.title} (${levelInfo.rank.jp})`, 'level');
      }, 450);
    }
  });

  eventBus.on('answer:wrong', () => {
    triggerStateGlow('wrong', 900);
  });

  eventBus.on('quest:completed', (q) => {
    showToast(`Misi selesai: ${q.title} (+${q.rewardXp} XP)`, 'level');
  });

  // =========================================================================
  // Global Quick Search Modal (Ctrl+K)
  // =========================================================================
  const modal = document.getElementById('quick-search-modal');
  const searchInput = document.getElementById('quick-search-input');
  const searchResultsEl = document.getElementById('quick-search-results');
  const btnQuickSearch = document.getElementById('btn-quick-search');

  let searchOpen = false;
  let searchItems = [];
  let selectedResultIdx = 0;
  let cachedKanjiIndex = null;
  let cachedLingIdx = null;
  let searchDebounceTimer = null;

  function getKanjiSearchPool(kanjiList) {
    if (cachedKanjiIndex && cachedKanjiIndex.source === kanjiList) return cachedKanjiIndex;
    const enrichedSorted = [...kanjiList].sort((a, b) => (b.meanings_id?.length || 0) - (a.meanings_id?.length || 0));
    const entries = kanjiList.map((k) => ({
      k,
      hay: [
        k.char,
        k.school_tier,
        k.jlpt,
        ...(k.onyomi || []),
        ...(k.kunyomi || []),
        ...(k.meanings_id || []),
        ...(k.meanings_en || []),
        ...(k.tags || [])
      ]
        .join(' ')
        .toLowerCase()
    }));
    cachedKanjiIndex = { source: kanjiList, enrichedSorted, entries };
    return cachedKanjiIndex;
  }

  async function openQuickSearch() {
    searchOpen = true;
    modal.classList.remove('hidden');
    searchInput.value = '';
    selectedResultIdx = 0;
    searchInput.focus();
    await renderQuickSearchResults('');
  }

  function closeQuickSearch() {
    searchOpen = false;
    modal.classList.add('hidden');
  }

  async function renderQuickSearchResults(query) {
    const q = query.trim().toLowerCase();
    const [kanjiData, grammarList, bizList, realJp, particlesData, onoList, coreExpList] = await Promise.all([
      dataLoader.loadKanji(),
      dataLoader.loadGrammar(),
      dataLoader.loadBizScenarios(),
      dataLoader.loadRealJapanese(),
      dataLoader.loadParticles(),
      dataLoader.loadOnomatopoeia(),
      dataLoader.loadCoreExpressions()
    ]);

    const groups = [];

    // 1. Kanji matches (memoized haystack, prioritize enriched Indonesian entries)
    if (router.isModuleEnabled('kanji-dojo')) {
      const idxPool = getKanjiSearchPool(kanjiData.items || []);
      const items = [];
      if (!q) {
        for (const k of idxPool.enrichedSorted.slice(0, 6)) {
          const meaning = (k.meanings_id && k.meanings_id.length ? k.meanings_id : k.meanings_en || []).slice(0, 3).join(', ');
          items.push({
            type: 'Kanji',
            badgeClass: `badge-jlpt-${k.jlpt}`,
            badgeText: k.jlpt,
            lead: `<span class="jp-serif" style="font-size: 20px; font-weight: 700; width: 32px; text-align: center; color: var(--color-primary);">${escapeHtml(k.char)}</span>`,
            title: `${meaning || 'Kanji'}`,
            meta: `${k.school_tier} · ${(k.onyomi || []).slice(0, 2).join(' / ') || (k.kunyomi || []).slice(0, 2).join(' / ')}`,
            moduleId: 'kanji-dojo',
            params: { char: k.char }
          });
        }
      } else {
        for (const { k, hay } of idxPool.entries) {
          if (items.length >= 6) break;
          if (hay.includes(q)) {
            const meaning = (k.meanings_id && k.meanings_id.length ? k.meanings_id : k.meanings_en || []).slice(0, 3).join(', ');
            items.push({
              type: 'Kanji',
              badgeClass: `badge-jlpt-${k.jlpt}`,
              badgeText: k.jlpt,
              lead: `<span class="jp-serif" style="font-size: 20px; font-weight: 700; width: 32px; text-align: center; color: var(--color-primary);">${escapeHtml(k.char)}</span>`,
              title: `${meaning || 'Kanji'}`,
              meta: `${k.school_tier} · ${(k.onyomi || []).slice(0, 2).join(' / ') || (k.kunyomi || []).slice(0, 2).join(' / ')}`,
              moduleId: 'kanji-dojo',
              params: { char: k.char }
            });
          }
        }
      }
      if (items.length) groups.push({ label: 'Kanji Dojo', items });
    }

    // 2. Grammar, Particles, Onomatopoeia & Core Expressions matches
    if (router.isModuleEnabled('curriculum')) {
      const items = [];
      for (const g of grammarList || []) {
        if (items.length >= 4) break;
        const hay = [g.pattern, g.jlpt, g.meaning_id, g.nuance_id, ...(g.textbook_ref || [])].join(' ').toLowerCase();
        if (!q || hay.includes(q)) {
          items.push({
            type: 'Tata Bahasa',
            badgeClass: `badge-jlpt-${g.jlpt}`,
            badgeText: g.jlpt,
            lead: `<span class="badge badge-jlpt-${g.jlpt}" style="min-width: 34px; justify-content: center;">${escapeHtml(g.jlpt)}</span>`,
            title: `${g.pattern} — ${g.meaning_id}`,
            meta: `${(g.textbook_ref || [])[0] || 'Kurikulum JLPT'}`,
            moduleId: 'curriculum',
            params: { mainTab: 'grammar', grammarId: g.id }
          });
        }
      }
      if (q) {
        for (const p of particlesData?.particles || []) {
          if (items.length >= 8) break;
          const hay = `${p.particle} ${p.role} ${p.explanation_id}`.toLowerCase();
          if (hay.includes(q)) {
            items.push({
              type: 'Partikel',
              badgeClass: 'badge-primary',
              badgeText: 'Partikel',
              lead: `<span class="badge badge-primary jp" style="min-width: 34px; justify-content: center;">${escapeHtml(p.particle.split(' ')[0])}</span>`,
              title: `${p.particle} — ${p.role}`,
              meta: p.explanation_id.slice(0, 68),
              moduleId: 'curriculum',
              params: { mainTab: 'particles' }
            });
          }
        }
        for (const o of onoList || []) {
          if (items.length >= 10) break;
          const hay = `${o.word} ${o.meaning_id} ${o.nuance_id}`.toLowerCase();
          if (hay.includes(q)) {
            items.push({
              type: 'Onomatope',
              badgeClass: 'badge-amber',
              badgeText: 'Onomatope',
              lead: `<span class="badge badge-amber" style="min-width: 34px; justify-content: center;">擬</span>`,
              title: `${o.word} — ${o.meaning_id}`,
              meta: `Onomatope (${o.category})`,
              moduleId: 'curriculum',
              params: { mainTab: 'onomatopoeia', query: o.word }
            });
          }
        }
        for (const ce of coreExpList || []) {
          if (items.length >= 12) break;
          const hay = `${ce.word} ${ce.reading} ${ce.meaning_id} ${ce.nuance_id}`.toLowerCase();
          if (hay.includes(q)) {
            items.push({
              type: 'Kata Wajib',
              badgeClass: 'badge-success',
              badgeText: 'Kata Wajib',
              lead: `<span class="badge badge-success" style="min-width: 34px; justify-content: center;">語</span>`,
              title: `${ce.word} — ${ce.meaning_id}`,
              meta: `Frekuensi Tinggi (${ce.category})`,
              moduleId: 'curriculum',
              params: { mainTab: 'expressions', query: ce.word }
            });
          }
        }
        if (!cachedLingIdx) {
          try {
            const mod = await import('./modules/curriculum/linguisticsLabTab.js');
            cachedLingIdx = mod.getLinguisticsSearchIndex();
          } catch {
            cachedLingIdx = { synonyms: [], pitch: [], counters: [] };
          }
        }
        const lingIdx = cachedLingIdx;
        for (const entry of [...lingIdx.synonyms, ...lingIdx.pitch, ...lingIdx.counters]) {
          if (items.length >= 14) break;
          if (entry.hay.includes(q)) {
            items.push({
              type: 'Lab Linguistik',
              badgeClass: 'badge-primary',
              badgeText: 'Linguistik',
              lead: `<span class="badge badge-primary" style="min-width: 34px; justify-content: center;">研</span>`,
              title: entry.title,
              meta: entry.meta,
              moduleId: 'curriculum',
              params: { mainTab: 'linguistics', lingSub: entry.sub }
            });
          }
        }
      }
      if (items.length) groups.push({ label: 'Kurikulum & Lab Bahasa', items });
    }

    // 3. Unified Lab Percakapan (Business scenarios + Slang)
    if (router.isModuleEnabled('kaiwa-dojo')) {
      const catNames = { horenso: 'Hōrensō', meetings: 'Rapat & Jadwal', apologies: 'Maaf & Eskalasi', 'client-keigo': 'Keigo Klien' };
      const regNames = { kenjougo: 'Kenjōgo', sonkeigo: 'Sonkeigo', teineigo: 'Teineigo' };
      const items = [];
      for (const b of bizList || []) {
        if (items.length >= 4) break;
        const hay = [b.title_id, b.category, catNames[b.category] || '', b.register_target, regNames[b.register_target] || '', b.context_id, ...(b.key_vocab || [])].join(' ').toLowerCase();
        if (!q || hay.includes(q)) {
          items.push({
            type: 'Percakapan',
            badgeClass: 'badge-amber',
            badgeText: catNames[b.category] || 'Bisnis',
            lead: `<span style="width: 32px; height: 28px; border-radius: 7px; background: var(--color-amber-soft); color: var(--color-amber-text); display: inline-flex; align-items: center; justify-content: center;">${icon('briefcase', 14)}</span>`,
            title: b.title_id,
            meta: `${catNames[b.category] || b.category} · Target: ${regNames[b.register_target] || b.register_target}`,
            moduleId: 'kaiwa-dojo',
            params: { tab: 'sim', scenarioId: b.id }
          });
        }
      }
      for (const s of realJp?.slang || []) {
        if (items.length >= 8) break;
        const hay = [s.term, s.reading, s.meaning_id, s.safety_label].join(' ').toLowerCase();
        if (!q || hay.includes(q)) {
          items.push({
            type: 'Slang',
            badgeClass: s.safety === 'never_boss' ? 'badge-hanko' : 'badge-success',
            badgeText: s.safety_label,
            lead: `<span style="width: 32px; height: 28px; border-radius: 7px; background: var(--color-primary-tint); color: var(--color-primary); display: inline-flex; align-items: center; justify-content: center;">${icon('messageCircle', 14)}</span>`,
            title: `${s.term} — ${s.meaning_id}`,
            meta: `Slang / Kasual · ${s.safety_label}`,
            moduleId: 'kaiwa-dojo',
            params: { tab: 'slang', query: s.term }
          });
        }
      }
      for (const p of store.getState().savedPhrases || []) {
        if (items.length >= 10) break;
        const hay = `${p.ruby} ${p.meaningId || ''} ${p.source || ''}`.toLowerCase();
        if (q && hay.includes(q)) {
          items.push({
            type: 'Frasa Tersimpan',
            badgeClass: 'badge-primary',
            badgeText: 'Frasa',
            lead: `<span style="width: 32px; height: 28px; border-radius: 7px; background: var(--color-primary-tint); color: var(--color-primary); display: inline-flex; align-items: center; justify-content: center;">${icon('bookmark', 14)}</span>`,
            title: p.ruby,
            meta: `${p.meaningId || 'Frasa tersimpan'} · ${p.source || 'Lab Percakapan'}`,
            moduleId: 'kaiwa-dojo',
            params: { openSavedPhrases: true }
          });
        }
      }
      if (items.length) groups.push({ label: 'Lab Percakapan (Keigo ↔ Kasual)', items });
    }

    const flatMatches = groups.flatMap((g) => g.items);
    searchItems = flatMatches;
    selectedResultIdx = Math.min(selectedResultIdx, Math.max(0, flatMatches.length - 1));

    if (flatMatches.length === 0) {
      searchResultsEl.innerHTML = `<div class="empty-state" style="padding: 28px;">Tidak ada hasil untuk "<strong>${escapeHtml(query)}</strong>".</div>`;
      return;
    }

    let runningIdx = 0;
    searchResultsEl.innerHTML = groups
      .map((grp) => {
        const rowsHtml = grp.items
          .map((item) => {
            const idx = runningIdx++;
            return `
              <button class="nav-item ${idx === selectedResultIdx ? 'active' : ''}" data-search-idx="${idx}" style="padding: 9px 11px;">
                ${item.lead}
                <span class="nav-item-text">
                  <span class="nav-item-title jp" style="line-height: 1.4;">${renderSafeRuby(item.title)}</span>
                  <span class="nav-item-sub">${escapeHtml(item.meta)}</span>
                </span>
                <span class="badge ${item.badgeClass}">${escapeHtml(item.badgeText)}</span>
              </button>
            `;
          })
          .join('');
        return `<div class="cmd-group-label">${escapeHtml(grp.label)}</div>${rowsHtml}`;
      })
      .join('');

    searchResultsEl.querySelectorAll('[data-search-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = searchItems[Number(btn.dataset.searchIdx)];
        if (chosen) {
          closeQuickSearch();
          router.navigate(chosen.moduleId, chosen.params);
        }
      });
    });
  }

  btnQuickSearch.addEventListener('click', openQuickSearch);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeQuickSearch();
  });

  searchInput.addEventListener('input', () => {
    selectedResultIdx = 0;
    if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
    searchDebounceTimer = setTimeout(() => {
      renderQuickSearchResults(searchInput.value);
    }, 80);
  });

  searchInput.addEventListener('keydown', (e) => {
    if (!searchOpen) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (searchItems.length) {
        selectedResultIdx = (selectedResultIdx + 1) % searchItems.length;
        updateSearchSelection();
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (searchItems.length) {
        selectedResultIdx = (selectedResultIdx - 1 + searchItems.length) % searchItems.length;
        updateSearchSelection();
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const chosen = searchItems[selectedResultIdx];
      if (chosen) {
        closeQuickSearch();
        router.navigate(chosen.moduleId, chosen.params);
      }
    }
  });

  function updateSearchSelection() {
    searchResultsEl.querySelectorAll('[data-search-idx]').forEach((btn, idx) => {
      btn.classList.toggle('active', idx === selectedResultIdx);
      if (idx === selectedResultIdx) {
        btn.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  // Global Keyboard Shortcuts
  shortcuts.onGlobal('ctrl+k', () => {
    if (searchOpen) closeQuickSearch();
    else openQuickSearch();
  });

  shortcuts.onGlobal('escape', () => {
    if (searchOpen) {
      closeQuickSearch();
      return true;
    }
    return false;
  });

  shortcuts.onGlobal('f', () => {
    if (searchOpen) return false;
    cycleFurigana();
  });

  for (let i = 1; i <= 8; i++) {
    shortcuts.onGlobal(`alt+${i}`, () => {
      const enabled = router.getEnabledConfigs();
      const target = enabled[i - 1];
      if (target) router.navigate(target.id);
    });
  }

  window.addEventListener('hashchange', () => {
    const hashId = router.getModuleFromHash();
    if (hashId !== router.getCurrentModuleId()) {
      router.navigate(hashId);
    }
  });

  // Initial Render
  syncChrome(store.getState());
  renderSidebar();
  renderMobileNav();
  await router.navigate(router.getModuleFromHash());

  if (store.wasRecoveredFromCorruption()) {
    showToast('Data localStorage sempat rusak; dicadangkan & dipulihkan ke setelan aman.', 'error');
  }
  registerServiceWorker();
}

bootstrap().catch((err) => {
  console.error('[NihongoDojo] Fatal bootstrap error:', err);
  const root = document.getElementById('module-root');
  if (root) {
    root.innerHTML = `<div class="workspace-inner"><div class="card"><h2>Gagal memulai aplikasi</h2><p>${err.message}</p></div></div>`;
  }
});
