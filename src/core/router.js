/**
 * Dynamic ES Module Router & Lifecycle Manager.
 * Loads modules declared in src/config/modules.json on demand,
 * guarantees clean unmount() + shortcut cleanup before switching.
 */

export function createRouter({ container, appContext, modulesConfig, onRouteChange }) {
  const loadedModules = new Map();
  let currentModule = null;
  let currentModuleId = null;
  let navToken = 0;

  function getEnabledConfigs() {
    const enabledIds = new Set(appContext.store.getState().preferences.enabledModules || []);
    return modulesConfig.filter((m) => m.core || enabledIds.has(m.id));
  }

  function isModuleEnabled(moduleId) {
    return getEnabledConfigs().some((m) => m.id === moduleId);
  }

  async function navigate(moduleId, params = {}) {
    const enabled = getEnabledConfigs();
    let targetConfig = enabled.find((m) => m.id === moduleId);
    if (!targetConfig) {
      targetConfig = enabled.find((m) => m.id === 'dashboard') || enabled[0];
    }
    if (!targetConfig) return;

    const token = ++navToken;

    // 1. Cleanly unmount previous module & clear its scoped keyboard shortcuts
    if (currentModule && typeof currentModule.unmount === 'function') {
      try {
        currentModule.unmount();
      } catch (err) {
        console.error(`[Router] Error unmounting module "${currentModuleId}":`, err);
      }
    }
    appContext.shortcuts.clearScoped();

    // 2. Dynamic ES Module import (resolved relative to document.baseURI for GitHub Pages subpath safety)
    let mod = loadedModules.get(targetConfig.id);
    if (!mod) {
      container.innerHTML = `<div class="workspace-inner"><div class="card text-muted">Memuat modul ${targetConfig.title}...</div></div>`;
      try {
        const resolvedUrl = new URL(targetConfig.path, document.baseURI).href;
        const imported = await import(resolvedUrl);
        mod = imported.default;
        if (!mod || typeof mod.mount !== 'function') {
          throw new Error(`Modul "${targetConfig.id}" tidak mengekspor default.mount().`);
        }
        loadedModules.set(targetConfig.id, mod);
      } catch (err) {
        console.error(`[Router] Failed to load module "${targetConfig.id}":`, err);
        container.innerHTML = `
          <div class="workspace-inner">
            <div class="card">
              <h2 class="card-title">Gagal memuat modul "${targetConfig.title}"</h2>
              <p class="text-muted mt-2">${err.message}</p>
            </div>
          </div>
        `;
        return;
      }
    }

    // Abort if another navigation started while awaiting dynamic import
    if (token !== navToken) return;

    currentModule = mod;
    currentModuleId = targetConfig.id;

    // Reset scroll & mount wrapper
    container.scrollTop = 0;
    container.innerHTML = '<div class="workspace-inner" id="module-mount"></div>';
    const mountEl = container.querySelector('#module-mount');

    // Sync URL hash without triggering duplicate navigation
    const desiredHash = `#/${targetConfig.id}`;
    if (window.location.hash !== desiredHash) {
      history.replaceState(null, '', desiredHash);
    }

    onRouteChange?.(targetConfig.id, targetConfig);

    try {
      await mod.mount(mountEl, { ...appContext, routeParams: params });
    } catch (err) {
      console.error(`[Router] Error mounting module "${targetConfig.id}":`, err);
      mountEl.innerHTML = `
        <div class="card">
          <h2 class="card-title">Terjadi kesalahan di modul ${targetConfig.title}</h2>
          <p class="text-muted mt-2">${err.message}</p>
        </div>
      `;
    }
  }

  function getCurrentModuleId() {
    return currentModuleId;
  }

  function getModuleFromHash() {
    const raw = (window.location.hash || '').replace(/^#\/?/, '').split('?')[0].trim();
    return raw || 'dashboard';
  }

  return {
    navigate,
    getEnabledConfigs,
    isModuleEnabled,
    getCurrentModuleId,
    getModuleFromHash
  };
}
