/**
 * Global & Module-Scoped Keyboard Shortcut Manager.
 * Automatically ignores shortcuts while typing in inputs/textareas/selects
 * (except Escape and Ctrl/Cmd+K).
 */

export function createShortcutManager() {
  const globalHandlers = new Map();
  const scopedHandlers = new Map();
  let paused = false;

  function isEditableTarget(target) {
    if (!target) return false;
    const tag = target.tagName;
    return (
      tag === 'INPUT' ||
      tag === 'TEXTAREA' ||
      tag === 'SELECT' ||
      target.isContentEditable
    );
  }

  function normalizeEventKey(e) {
    const parts = [];
    if (e.ctrlKey || e.metaKey) parts.push('ctrl');
    if (e.altKey) parts.push('alt');
    if (e.shiftKey && e.key.length > 1) parts.push('shift');

    let key = e.key.toLowerCase();
    if (key === ' ') key = 'space';
    parts.push(key);
    return parts.join('+');
  }

  function onKeyDown(e) {
    const combo = normalizeEventKey(e);
    if (paused && combo !== 'escape' && combo !== 'ctrl+k') {
      return;
    }
    const editable = isEditableTarget(e.target);

    // Allow Ctrl+K and Escape even inside form controls
    if (editable && combo !== 'ctrl+k' && combo !== 'escape') {
      return;
    }

    // Check scoped handlers first so active module can override keys cleanly
    const scoped = scopedHandlers.get(combo);
    if (scoped && scoped.size > 0) {
      for (const fn of [...scoped]) {
        const res = fn(e);
        if (res !== false) e.preventDefault();
      }
      return;
    }

    const globals = globalHandlers.get(combo);
    if (globals && globals.size > 0) {
      for (const fn of [...globals]) {
        const res = fn(e);
        if (res !== false) e.preventDefault();
      }
    }
  }

  window.addEventListener('keydown', onKeyDown);

  function onGlobal(combo, handler) {
    const key = combo.toLowerCase();
    if (!globalHandlers.has(key)) globalHandlers.set(key, new Set());
    globalHandlers.get(key).add(handler);
    return () => globalHandlers.get(key)?.delete(handler);
  }

  function on(combo, handler) {
    const key = combo.toLowerCase();
    if (!scopedHandlers.has(key)) scopedHandlers.set(key, new Set());
    scopedHandlers.get(key).add(handler);
    return () => scopedHandlers.get(key)?.delete(handler);
  }

  function clearScoped() {
    scopedHandlers.clear();
  }

  function setPaused(val) {
    paused = Boolean(val);
  }

  function destroy() {
    window.removeEventListener('keydown', onKeyDown);
    globalHandlers.clear();
    scopedHandlers.clear();
  }

  return { onGlobal, on, clearScoped, setPaused, destroy };
}
