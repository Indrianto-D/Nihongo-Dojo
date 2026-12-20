/**
 * Module: Module Manager & Settings (settings)
 * Refined Neo-Washi craft hierarchy: Live plugin module toggles, Light/Dark theme,
 * Default Furigana, Daily XP slider, BYOK Gemini API, cohesive Export/Import JSON buttons,
 * and deliberate Danger Zone Reset modal.
 */
import { escapeHtml } from '../../core/furigana.js';
import { getLocalDateKey } from '../../core/gamification.js';
import { icon } from '../../core/icons.js';
import { applyKanjiFont, getFontMeta, KANJI_FONTS } from '../../core/fontManager.js';

export default {
  id: 'settings',
  title: 'Pengaturan',
  icon: 'settings',

  mount(container, appContext) {
    const { store, modulesConfig, showToast } = appContext;

    const localState = {
      showKey: false,
      testStatus: '',
      testKind: '',
      showResetModal: false,
      pasteJsonMode: false,
      importMode: 'merge', // 'merge' | 'overwrite'
      syncCodeOutput: ''
    };

    async function testGeminiKey(apiKey) {
      const key = (apiKey || '').trim();
      if (!key) {
        localState.testStatus = 'Masukkan Gemini API Key terlebih dahulu.';
        localState.testKind = 'amber';
        render();
        return;
      }
      localState.testStatus = 'Menguji koneksi ke Gemini API...';
      localState.testKind = 'info';
      render();

      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(key)}`;
        const res = await fetch(url);
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err?.error?.message || `HTTP ${res.status}`);
        }
        localState.testStatus = 'Koneksi berhasil! Gemini API Key valid dan siap dipakai di Simulator Keigo.';
        localState.testKind = 'success';
      } catch (err) {
        localState.testStatus = `Gagal terhubung: ${err.message}`;
        localState.testKind = 'danger';
      }
      render();
    }

    function render() {
      const state = store.getState();
      const { preferences, profile } = state;
      const enabledSet = new Set(preferences.enabledModules || []);

      container.innerHTML = `
        <div class="page-header" style="margin-bottom: 16px;">
          <div>
            <h1 class="page-title">Pengaturan & Manajer Modul</h1>
            <p class="page-subtitle">Aktifkan/nonaktifkan modul belajar secara dinamis, atur tema & furigana, BYOK API, dan backup data.</p>
          </div>
        </div>

        <div class="grid-2" style="align-items: start; gap: 18px;">
          <!-- Left Column: Live Module Manager + Appearance -->
          <div class="flex flex-col gap-4">
            <section class="card card-compact">
              <div class="card-header" style="margin-bottom: 10px;">
                <div>
                  <h2 class="card-title">Manajer Modul Plug-and-Play</h2>
                  <p class="card-subtitle">Nonaktifkan modul yang tidak dibutuhkan. Sidebar langsung diperbarui.</p>
                </div>
                <span class="badge badge-primary">${enabledSet.size}/${modulesConfig.length} Aktif</span>
              </div>

              <div class="flex flex-col gap-2">
                ${modulesConfig
                  .map((m) => {
                    const isChecked = m.core || enabledSet.has(m.id);
                    return `
                      <div class="flex items-center justify-between gap-3 card-inset" style="padding: 9px 12px;">
                        <div class="flex items-center gap-3">
                          <span style="width: 32px; height: 32px; border-radius: 9px; background: var(--color-surface); border: 1px solid var(--color-border); display: flex; align-items: center; justify-content: center; color: var(--color-primary);">
                            ${icon(m.icon, 16)}
                          </span>
                          <div>
                            <div class="flex items-center gap-2">
                              <strong style="font-size: 13px;">${escapeHtml(m.title)}</strong>
                              ${m.core ? '<span class="badge">Core</span>' : ''}
                            </div>
                            <div class="text-xs text-muted">${escapeHtml(m.subtitle || m.id)}</div>
                          </div>
                        </div>

                        <label class="switch" title="${m.core ? 'Modul inti tidak dapat dinonaktifkan' : `Toggle ${m.title}`}">
                          <input
                            type="checkbox"
                            data-module-toggle="${escapeHtml(m.id)}"
                            ${isChecked ? 'checked' : ''}
                            ${m.core ? 'disabled' : ''}
                          />
                          <span class="switch-slider"></span>
                        </label>
                      </div>
                    `;
                  })
                  .join('')}
              </div>
            </section>

            <section class="card card-compact">
              <div class="card-header" style="margin-bottom: 12px;">
                <h2 class="card-title">Tampilan & Target Belajar</h2>
              </div>

              <div class="flex flex-col gap-3">
                <div class="flex items-center justify-between gap-3">
                  <div>
                    <strong style="font-size: 13px;">Tema Antarmuka</strong>
                    <div class="text-xs text-muted">Neo-Washi Terang atau Sumi Slate Gelap.</div>
                  </div>
                  <div class="tabs">
                    <button class="tab-btn ${preferences.theme !== 'dark' ? 'active' : ''}" data-set-theme="light">
                      ${icon('sun', 14)} Terang
                    </button>
                    <button class="tab-btn ${preferences.theme === 'dark' ? 'active' : ''}" data-set-theme="dark">
                      ${icon('moon', 14)} Gelap
                    </button>
                  </div>
                </div>

                <div class="flex items-center justify-between gap-3" style="padding-top: 10px; border-top: 1px solid var(--color-border);">
                  <div>
                    <strong style="font-size: 13px;">Mode Furigana Default (<kbd class="kbd">F</kbd>)</strong>
                    <div class="text-xs text-muted">Kontrol visibilitas tag &lt;ruby&gt; di seluruh aplikasi.</div>
                  </div>
                  <select id="setting-furigana" class="select" style="width: 165px;">
                    <option value="always" ${preferences.furiganaMode === 'always' ? 'selected' : ''}>Selalu Tampil</option>
                    <option value="hover" ${preferences.furiganaMode === 'hover' ? 'selected' : ''}>Hover / Klik</option>
                    <option value="off" ${preferences.furiganaMode === 'off' ? 'selected' : ''}>Sembunyikan</option>
                  </select>
                </div>

                <div class="flex items-center justify-between gap-3" style="padding-top: 10px; border-top: 1px solid var(--color-border);">
                  <div>
                    <strong style="font-size: 13px;">Bahasa Arti Kanji</strong>
                    <div class="text-xs text-muted">Tampilkan arti dalam Bahasa Indonesia, Inggris, atau keduanya.</div>
                  </div>
                  <div class="tabs">
                    <button class="tab-btn ${(preferences.meaningLanguage || 'id') === 'id' ? 'active' : ''}" data-set-lang="id">ID</button>
                    <button class="tab-btn ${preferences.meaningLanguage === 'en' ? 'active' : ''}" data-set-lang="en">EN</button>
                    <button class="tab-btn ${preferences.meaningLanguage === 'both' ? 'active' : ''}" data-set-lang="both">ID + EN</button>
                  </div>
                </div>

                <div style="padding-top: 10px; border-top: 1px solid var(--color-border);">
                  <div class="flex items-center justify-between gap-3 mb-2">
                    <div>
                      <strong style="font-size: 13px;">Font Kanji Dunia Nyata</strong>
                      <div class="text-xs text-muted">Latih mata membaca berbagai gaya huruf Jepang.</div>
                    </div>
                    <select id="setting-kanji-font" class="select" style="width: 215px;">
                      ${KANJI_FONTS.map(
                        (f) => `<option value="${f.id}" ${(preferences.kanjiFont || 'shippori-mincho') === f.id ? 'selected' : ''}>${escapeHtml(f.label)} (${escapeHtml(f.category)})</option>`
                      ).join('')}
                    </select>
                  </div>
                  <div class="card-inset flex items-center justify-between gap-3" style="padding: 8px 12px;">
                    <span class="text-xs text-muted">Pratinjau:</span>
                    <span class="kanji-font-target" style="font-size: 20px; font-weight: 600;">日本語道場・確認・会議</span>
                    <span class="badge">${escapeHtml(getFontMeta(preferences.kanjiFont).category)}</span>
                  </div>
                </div>

                <div style="padding-top: 10px; border-top: 1px solid var(--color-border);">
                  <div class="flex items-center justify-between mb-2">
                    <strong style="font-size: 13px;">Target XP Harian</strong>
                    <span id="xp-goal-label" class="badge badge-amber">${profile.dailyXpGoal || 100} XP / hari</span>
                  </div>
                  <input id="setting-xp-goal" type="range" min="50" max="300" step="25" value="${profile.dailyXpGoal || 100}" style="width: 100%; accent-color: var(--color-primary);" />
                  <div class="flex justify-between text-xs text-muted mt-1">
                    <span>50 XP (Santai)</span>
                    <span>150 XP (Rutin)</span>
                    <span>300 XP (Intensif)</span>
                  </div>
                </div>

                <div style="padding-top: 10px; border-top: 1px solid var(--color-border);">
                  <div class="flex items-center justify-between mb-2">
                    <div>
                      <strong style="font-size: 13px;">Batas Kartu Baru SRS Harian</strong>
                      <div class="text-xs text-muted">Cegah tumpukan antrean review membludak.</div>
                    </div>
                    <span id="new-cap-label" class="badge badge-primary">${preferences.dailyNewCardCap || 15} / hari</span>
                  </div>
                  <input id="setting-new-cap" type="range" min="5" max="50" step="5" value="${preferences.dailyNewCardCap || 15}" style="width: 100%; accent-color: var(--color-primary);" />
                </div>

                <div class="flex items-center justify-between gap-3" style="padding-top: 10px; border-top: 1px solid var(--color-border);">
                  <div>
                    <strong style="font-size: 13px;">Mode Libur (Jeda Streak)</strong>
                    <div class="text-xs text-muted">Melindungi streak panjang Anda saat libur beberapa hari.</div>
                  </div>
                  <label class="switch">
                    <input id="toggle-vacation-mode" type="checkbox" ${preferences.vacationMode ? 'checked' : ''} />
                    <span class="switch-slider"></span>
                  </label>
                </div>
              </div>
            </section>
          </div>

          <!-- Right Column: BYOK Gemini API + Backup + Deliberate Danger Zone -->
          <div class="flex flex-col gap-4">
            <section class="card card-compact">
              <div class="card-header" style="margin-bottom: 10px;">
                <div>
                  <h2 class="card-title">${icon('sparkles', 16)} BYOK Gemini API (Opsional)</h2>
                  <p class="card-subtitle">Untuk AI Roleplay Dinamis di modul Keigo Bisnis.</p>
                </div>
                <span class="badge ${preferences.geminiApiKey ? 'badge-success' : ''}">${preferences.geminiApiKey ? 'Tersimpan' : 'Belum Diisi'}</span>
              </div>

              <div class="card-inset mb-3 text-xs text-muted">
                API Key disimpan <strong style="color: var(--color-text);">hanya di localStorage browser Anda</strong> dan tidak pernah dicantumkan di file Export Backup.
              </div>

              <div class="flex gap-2 mb-3">
                <input
                  id="setting-gemini-key"
                  class="input"
                  type="${localState.showKey ? 'text' : 'password'}"
                  placeholder="AIzaSy..."
                  value="${escapeHtml(preferences.geminiApiKey || '')}"
                  autocomplete="off"
                />
                <button id="btn-toggle-key-vis" class="btn btn-sm">${localState.showKey ? 'Sembunyi' : 'Lihat'}</button>
              </div>

              <div class="flex items-center gap-2 flex-wrap">
                <button id="btn-save-key" class="btn btn-primary btn-sm">Simpan Key</button>
                <button id="btn-test-key" class="btn btn-soft btn-sm">Uji Koneksi</button>
                ${preferences.geminiApiKey ? '<button id="btn-clear-key" class="btn btn-danger btn-sm">Hapus Key</button>' : ''}
              </div>

              ${
                localState.testStatus
                  ? `<div class="callout ${localState.testKind === 'success' ? 'success' : localState.testKind === 'danger' ? 'danger' : localState.testKind === 'amber' ? 'amber' : ''} mt-3 text-xs">
                       ${escapeHtml(localState.testStatus)}
                     </div>`
                  : ''
              }
            </section>

            <section class="card card-compact">
              <div class="card-header" style="margin-bottom: 10px;">
                <div>
                  <h2 class="card-title">Backup & Portabilitas Progres</h2>
                  <p class="card-subtitle">Simpan atau pindahkan progres SRS, XP, streak, dan kurikulum antar perangkat.</p>
                </div>
              </div>

              <div class="card-inset mb-3" style="padding: 10px 12px;">
                <div class="text-xs font-bold text-muted mb-2">MODE IMPORT BACKUP</div>
                <div class="tabs">
                  <button class="tab-btn ${localState.importMode === 'merge' ? 'active' : ''}" data-import-mode="merge">Gabungkan Progres (Smart Merge)</button>
                  <button class="tab-btn ${localState.importMode === 'overwrite' ? 'active' : ''}" data-import-mode="overwrite">Timpa Total</button>
                </div>
              </div>

              <div class="flex items-center gap-2 flex-wrap mb-3">
                <button id="btn-export-json" class="btn btn-primary btn-sm">
                  ${icon('download', 14)} Export Backup JSON
                </button>
                <label class="btn btn-sm" style="cursor: pointer;">
                  ${icon('upload', 14)} Import File JSON
                  <input id="input-import-file" type="file" accept="application/json,.json" style="display: none;" />
                </label>
                <button id="btn-toggle-paste-json" class="btn btn-sm">
                  ${localState.pasteJsonMode ? 'Tutup Panel Paste' : 'Tempel JSON Manual'}
                </button>
              </div>

              <!-- Quick PC <-> Phone Sync Code -->
              <div class="card-inset mt-2 mb-3" style="padding: 11px 13px; border-left: 3px solid var(--color-primary);">
                <div class="flex items-center justify-between gap-2 mb-2 flex-wrap">
                  <strong style="font-size: 12.5px;">Sinkronisasi Cepat PC ↔ HP (Tanpa File)</strong>
                  <button id="btn-copy-sync-code" class="btn btn-soft btn-sm">Salin Kode Sinkronisasi</button>
                </div>
                ${
                  localState.syncCodeOutput
                    ? `<input id="sync-code-output" class="input mb-2" readonly value="${escapeHtml(localState.syncCodeOutput)}" style="font-family: var(--font-mono); font-size: 11px;" />`
                    : ''
                }
                <div class="flex gap-2">
                  <input id="input-sync-code" class="input" type="text" placeholder="Tempel Kode Sinkronisasi (NDZ1:... / NDR1:...) dari perangkat lain" style="font-family: var(--font-mono); font-size: 11.5px;" />
                  <button id="btn-apply-sync-code" class="btn btn-primary btn-sm" style="flex-shrink: 0;">Gabungkan Kode</button>
                </div>
              </div>

              ${
                localState.pasteJsonMode
                  ? `<div class="mt-3">
                       <textarea id="textarea-import-json" class="textarea" style="font-family: var(--font-mono); font-size: 12px;" placeholder='Tempel isi JSON backup Nihongo Dojo di sini...'></textarea>
                       <div class="flex justify-end gap-2 mt-2">
                         <button id="btn-fill-current-json" class="btn btn-sm">Isi JSON Saat Ini</button>
                         <button id="btn-apply-paste-json" class="btn btn-primary btn-sm">Terapkan JSON</button>
                       </div>
                     </div>`
                  : ''
              }

              <div class="card-inset text-xs text-muted mt-2">
                Tersimpan: <strong style="color: var(--color-text);">${profile.xp} XP</strong> · <strong style="color: var(--color-text);">${Object.keys(state.srs || {}).length} SRS</strong> · <strong style="color: var(--color-text);">${(state.completedGrammar || []).length} tata bahasa</strong> · <strong style="color: var(--color-text);">${(state.completedScenarios || []).length} skenario bisnis</strong>.
              </div>
            </section>

            <!-- Deliberate Danger Zone -->
            <section class="card card-compact" style="border: 1.5px solid rgba(220, 38, 38, 0.35); background: var(--color-danger-soft);">
              <div class="flex items-center justify-between gap-3">
                <div class="flex items-start gap-3">
                  <span style="color: var(--color-danger); margin-top: 2px;">${icon('alertTriangle', 18)}</span>
                  <div>
                    <h2 class="card-title" style="color: var(--color-danger-text);">Zona Berbahaya · Reset Progres</h2>
                    <p class="card-subtitle" style="color: var(--color-danger-text); opacity: 0.85;">Menghapus seluruh XP, streak, dek SRS, dan riwayat quiz kembali ke awal.</p>
                  </div>
                </div>
                <button id="btn-open-reset" class="btn btn-sm" style="background: var(--color-danger); border-color: var(--color-danger); color: #FFFFFF; flex-shrink: 0;">Reset Data</button>
              </div>
            </section>
          </div>
        </div>

        ${
          localState.showResetModal
            ? `<div id="reset-modal-backdrop" class="modal-backdrop" role="dialog" aria-modal="true" aria-label="Konfirmasi Reset Data">
                 <div class="modal-dialog" style="max-width: 440px; padding: 24px;">
                   <h3 class="card-title" style="color: var(--color-danger); font-size: 17px;">${icon('alertTriangle', 18)} Konfirmasi Reset Seluruh Progres?</h3>
                   <p class="text-sm text-muted mt-2 mb-5">
                     Tindakan ini akan menghapus seluruh XP, streak, kartu SRS, dan status penguasaan Anda di browser ini. Pastikan Anda sudah menekan <strong>Export Backup JSON</strong> terlebih dahulu jika ingin menyimpannya.
                   </p>
                   <div class="flex justify-end gap-2">
                     <button id="btn-cancel-reset" class="btn">Batal</button>
                     <button id="btn-confirm-reset" class="btn" style="background: var(--color-danger); border-color: var(--color-danger); color: #FFFFFF;">Ya, Reset Semua</button>
                   </div>
                 </div>
               </div>`
            : ''
        }
      `;

      container.querySelectorAll('[data-module-toggle]').forEach((chk) => {
        chk.addEventListener('change', (e) => {
          const id = chk.dataset.moduleToggle;
          const isOn = e.target.checked;
          store.toggleModule(id, isOn);
          const modMeta = modulesConfig.find((x) => x.id === id);
          showToast(`Modul "${modMeta?.title || id}" ${isOn ? 'diaktifkan' : 'dinonaktifkan'}.`);
          render();
        });
      });

      container.querySelectorAll('[data-set-theme]').forEach((btn) => {
        btn.addEventListener('click', () => {
          store.setPreference('theme', btn.dataset.setTheme);
          render();
        });
      });

      container.querySelector('#setting-furigana')?.addEventListener('change', (e) => {
        store.setPreference('furiganaMode', e.target.value);
        showToast('Mode Furigana default diperbarui.');
      });

      container.querySelectorAll('[data-set-lang]').forEach((btn) => {
        btn.addEventListener('click', () => {
          store.setPreference('meaningLanguage', btn.dataset.setLang);
          showToast(`Bahasa arti kanji: ${btn.dataset.setLang.toUpperCase()}`);
          render();
        });
      });

      container.querySelector('#setting-kanji-font')?.addEventListener('change', (e) => {
        const fontId = e.target.value;
        applyKanjiFont(fontId);
        store.setPreference('kanjiFont', fontId);
        showToast(`Font Kanji: ${getFontMeta(fontId).label}`);
        render();
      });

      const xpSlider = container.querySelector('#setting-xp-goal');
      const xpLabel = container.querySelector('#xp-goal-label');
      if (xpSlider) {
        xpSlider.addEventListener('input', (e) => {
          if (xpLabel) xpLabel.textContent = `${e.target.value} XP / hari`;
        });
        xpSlider.addEventListener('change', (e) => {
          const val = Number(e.target.value) || 100;
          store.update((s) => {
            s.profile.dailyXpGoal = val;
          });
          showToast(`Target XP harian diatur ke ${val} XP.`);
        });
      }

      container.querySelector('#btn-toggle-key-vis')?.addEventListener('click', () => {
        localState.showKey = !localState.showKey;
        render();
      });

      container.querySelector('#btn-save-key')?.addEventListener('click', () => {
        const val = (container.querySelector('#setting-gemini-key')?.value || '').trim();
        store.setPreference('geminiApiKey', val);
        localState.testStatus = val ? 'API Key tersimpan di localStorage browser Anda.' : 'API Key dikosongkan.';
        localState.testKind = 'success';
        showToast('Pengaturan Gemini API Key disimpan.');
        render();
      });

      container.querySelector('#btn-test-key')?.addEventListener('click', () => {
        const val = (container.querySelector('#setting-gemini-key')?.value || '').trim();
        testGeminiKey(val);
      });

      container.querySelector('#btn-clear-key')?.addEventListener('click', () => {
        store.setPreference('geminiApiKey', '');
        localState.testStatus = 'Gemini API Key dihapus dari browser.';
        localState.testKind = 'amber';
        render();
      });

      const capSlider = container.querySelector('#setting-new-cap');
      const capLabel = container.querySelector('#new-cap-label');
      if (capSlider) {
        capSlider.addEventListener('input', (e) => {
          if (capLabel) capLabel.textContent = `${e.target.value} / hari`;
        });
        capSlider.addEventListener('change', (e) => {
          const val = Number(e.target.value) || 15;
          store.setPreference('dailyNewCardCap', val);
          showToast(`Batas kartu baru harian: ${val} kartu/hari.`);
        });
      }

      container.querySelector('#toggle-vacation-mode')?.addEventListener('change', (e) => {
        store.setPreference('vacationMode', e.target.checked);
        showToast(e.target.checked ? 'Mode Libur aktif — streak Anda terlindungi!' : 'Mode Libur dimatikan.');
      });

      container.querySelectorAll('[data-import-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          localState.importMode = btn.dataset.importMode;
          render();
        });
      });

      container.querySelector('#btn-copy-sync-code')?.addEventListener('click', async () => {
        try {
          const code = await store.encodeSyncCode();
          store.markBackupDone();
          localState.syncCodeOutput = code;
          if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(code).catch(() => {});
          }
          showToast('Kode Sinkronisasi disalin! Tempel di WhatsApp/Catatan untuk pindah ke HP.', 'xp');
          render();
        } catch (err) {
          showToast(`Gagal membuat kode: ${err.message}`, 'error');
        }
      });

      container.querySelector('#btn-apply-sync-code')?.addEventListener('click', async () => {
        const inp = container.querySelector('#input-sync-code');
        if (!inp || !inp.value.trim()) return;
        try {
          const jsonStr = await store.decodeSyncCode(inp.value);
          store.importJSON(jsonStr, { mode: 'merge' });
          showToast('Sinkronisasi Smart Merge berhasil!', 'xp');
          render();
        } catch (err) {
          showToast(`Kode tidak valid: ${err.message}`, 'error');
        }
      });

      container.querySelector('#btn-export-json')?.addEventListener('click', () => {
        const jsonStr = store.exportJSON();
        store.markBackupDone();
        const blob = new Blob([jsonStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `nihongo-dojo-backup-${getLocalDateKey()}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        showToast('Backup JSON berhasil diunduh!');
      });

      container.querySelector('#input-import-file')?.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
          const text = await file.text();
          store.importJSON(text, { mode: localState.importMode });
          showToast(`Backup berhasil dipulihkan (${localState.importMode === 'merge' ? 'Smart Merge' : 'Timpa Total'})!`, 'xp');
          render();
        } catch (err) {
          showToast(`Import gagal: ${err.message}`, 'error');
        }
      });

      container.querySelector('#btn-toggle-paste-json')?.addEventListener('click', () => {
        localState.pasteJsonMode = !localState.pasteJsonMode;
        render();
      });

      container.querySelector('#btn-fill-current-json')?.addEventListener('click', () => {
        const ta = container.querySelector('#textarea-import-json');
        if (ta) ta.value = store.exportJSON();
      });

      container.querySelector('#btn-apply-paste-json')?.addEventListener('click', () => {
        const ta = container.querySelector('#textarea-import-json');
        if (!ta || !ta.value.trim()) return;
        try {
          store.importJSON(ta.value, { mode: localState.importMode });
          showToast(`Backup berhasil diterapkan (${localState.importMode === 'merge' ? 'Smart Merge' : 'Timpa Total'})!`, 'xp');
          localState.pasteJsonMode = false;
          render();
        } catch (err) {
          showToast(`JSON tidak valid: ${err.message}`, 'error');
        }
      });

      container.querySelector('#btn-open-reset')?.addEventListener('click', () => {
        localState.showResetModal = true;
        render();
      });

      container.querySelector('#btn-cancel-reset')?.addEventListener('click', () => {
        localState.showResetModal = false;
        render();
      });

      container.querySelector('#reset-modal-backdrop')?.addEventListener('click', (e) => {
        if (e.target.id === 'reset-modal-backdrop') {
          localState.showResetModal = false;
          render();
        }
      });

      container.querySelector('#btn-confirm-reset')?.addEventListener('click', () => {
        store.resetAll();
        localState.showResetModal = false;
        showToast('Seluruh data progres telah direset.');
        render();
      });
    }

    render();
  },

  unmount() {},

  getSummaryStats(store) {
    const enabled = (store.getState().preferences.enabledModules || []).length;
    return {
      label: 'Modul Aktif',
      value: `${enabled} modul`,
      progress: 100
    };
  }
};
