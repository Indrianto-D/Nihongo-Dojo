/**
 * Custom Themed Dropdown — Replaces all native <select> elements across Nihongo Dojo.
 * Keeps underlying <select> synced and dispatches native 'change' events so existing
 * listeners work seamlessly, while rendering a flat, Japanese-inspired themed popover
 * that auto-positions cleanly within the viewport without obscuring controls below.
 */
import { escapeHtml } from './furigana.js';

let activeMenu = null;
let activeTrigger = null;
let globalBound = false;

function closeActiveMenu() {
  if (activeMenu) {
    activeMenu.remove();
    activeMenu = null;
  }
  if (activeTrigger) {
    activeTrigger.classList.remove('open');
    activeTrigger.setAttribute('aria-expanded', 'false');
    activeTrigger = null;
  }
}

function bindGlobalClose() {
  if (globalBound) return;
  globalBound = true;
  document.addEventListener('click', (e) => {
    if (!activeMenu) return;
    if (activeMenu.contains(e.target) || (activeTrigger && activeTrigger.contains(e.target))) return;
    closeActiveMenu();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && activeMenu) {
      const trig = activeTrigger;
      closeActiveMenu();
      trig?.focus();
    }
  });
  window.addEventListener('resize', closeActiveMenu);
  window.addEventListener('scroll', closeActiveMenu, true);
}

function getSelectedLabel(selectEl) {
  const opt = selectEl.options[selectEl.selectedIndex];
  return opt ? opt.textContent.trim() : '';
}

function buildMenu(selectEl, triggerBtn) {
  closeActiveMenu();
  const menu = document.createElement('div');
  menu.className = 'cselect-menu';
  menu.setAttribute('role', 'listbox');

  const items = [];
  for (const child of selectEl.children) {
    if (child.tagName === 'OPTGROUP') {
      const grp = document.createElement('div');
      grp.className = 'cselect-group-label';
      grp.textContent = child.label || '';
      menu.appendChild(grp);
      for (const opt of child.children) {
        if (opt.tagName === 'OPTION') items.push(opt);
        const btn = createOptionBtn(opt, selectEl, triggerBtn);
        menu.appendChild(btn);
      }
    } else if (child.tagName === 'OPTION') {
      items.push(child);
      menu.appendChild(createOptionBtn(child, selectEl, triggerBtn));
    }
  }

  document.body.appendChild(menu);
  activeMenu = menu;
  activeTrigger = triggerBtn;
  triggerBtn.classList.add('open');
  triggerBtn.setAttribute('aria-expanded', 'true');

  // Smart viewport positioning: open below if space allows, else flip upward
  const rect = triggerBtn.getBoundingClientRect();
  const minW = Math.max(rect.width, 168);
  menu.style.minWidth = `${minW}px`;
  menu.style.maxWidth = `${Math.min(340, window.innerWidth - 20)}px`;

  const menuRect = menu.getBoundingClientRect();
  const spaceBelow = window.innerHeight - rect.bottom - 12;
  const spaceAbove = rect.top - 12;
  const openUp = spaceBelow < Math.min(260, menuRect.height) && spaceAbove > spaceBelow;

  let top = openUp ? Math.max(8, rect.top - menuRect.height - 6) : rect.bottom + 6;
  const maxH = Math.max(120, Math.min(280, openUp ? spaceAbove - 6 : spaceBelow - 6));
  menu.style.maxHeight = `${maxH}px`;
  if (openUp) {
    const actualH = Math.min(menuRect.height, maxH);
    top = Math.max(8, rect.top - actualH - 6);
  }

  let left = rect.left;
  if (left + menu.offsetWidth > window.innerWidth - 10) {
    left = Math.max(10, rect.right - menu.offsetWidth);
  }
  menu.style.top = `${Math.round(top)}px`;
  menu.style.left = `${Math.round(left)}px`;

  const selectedEl = menu.querySelector('.cselect-option.selected');
  if (selectedEl) selectedEl.scrollIntoView({ block: 'nearest' });
}

function createOptionBtn(opt, selectEl, triggerBtn) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `cselect-option ${opt.selected ? 'selected' : ''}`;
  btn.setAttribute('role', 'option');
  btn.setAttribute('aria-selected', opt.selected ? 'true' : 'false');
  btn.dataset.value = opt.value;
  btn.innerHTML = `<span class="cselect-opt-label">${escapeHtml(opt.textContent.trim())}</span>${opt.selected ? '<span class="cselect-check">✓</span>' : ''}`;
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const changed = selectEl.value !== opt.value;
    selectEl.value = opt.value;
    const labelEl = triggerBtn.querySelector('.cselect-label');
    if (labelEl) labelEl.textContent = opt.textContent.trim();
    closeActiveMenu();
    if (changed) {
      selectEl.dispatchEvent(new Event('change', { bubbles: true }));
    }
    triggerBtn.focus();
  });
  return btn;
}

export function enhanceSelects(root = document) {
  bindGlobalClose();
  const selects = root.querySelectorAll('select.select:not([data-cselect-ready])');
  selects.forEach((selectEl) => {
    selectEl.dataset.cselectReady = '1';

    const wrap = document.createElement('div');
    wrap.className = 'cselect-wrap';
    // Carry inline sizing hints cleanly
    if (selectEl.style.width) wrap.style.width = selectEl.style.width;
    if (selectEl.style.minWidth) wrap.style.minWidth = selectEl.style.minWidth;
    if (selectEl.classList.contains('mt-1')) wrap.classList.add('mt-1');

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'cselect-trigger';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');
    if (selectEl.title) trigger.title = selectEl.title;
    if (selectEl.getAttribute('aria-label')) trigger.setAttribute('aria-label', selectEl.getAttribute('aria-label'));
    trigger.innerHTML = `
      <span class="cselect-label">${escapeHtml(getSelectedLabel(selectEl))}</span>
      <svg class="cselect-caret" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
    `;

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      if (activeTrigger === trigger) {
        closeActiveMenu();
      } else {
        buildMenu(selectEl, trigger);
      }
    });

    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        buildMenu(selectEl, trigger);
      }
    });

    selectEl.parentNode.insertBefore(wrap, selectEl);
    wrap.appendChild(selectEl);
    wrap.appendChild(trigger);
    selectEl.classList.add('cselect-native');
    selectEl.tabIndex = -1;
    selectEl.setAttribute('aria-hidden', 'true');
  });
}

let observerBound = false;
export function observeCustomSelects(rootEl) {
  if (!rootEl || observerBound) return;
  observerBound = true;
  enhanceSelects(rootEl);
  const obs = new MutationObserver(() => {
    enhanceSelects(rootEl);
  });
  obs.observe(rootEl, { childList: true, subtree: true });
}
