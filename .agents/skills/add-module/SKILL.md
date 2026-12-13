---
name: add-module
description: Scaffold a new plug-and-play learning module that conforms to Nihongo Dojo's modular plugin architecture.
---

# Skill: Add Modular Feature

When adding a new feature module `<module-id>`:
1. Create directory `src/modules/<module-id>/` with `index.js` and optional `styles.css`.
2. Implement the standard `ModuleInterface` (`id`, `title`, `description`, `icon`, `mount(container, ctx)`, `unmount()`, `getSummaryStats(store)`).
3. Register the module metadata in `src/config/modules.json` with `"enabled": true`, `"order"`, and `"category"`.
4. Ensure all keyboard shortcuts bind via `ctx.shortcuts.register(...)` (auto-cleaned on unmount).
5. Run `/verify-ui` to verify mounting, unmounting, and toggling in Settings.
