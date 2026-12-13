# Architecture Decision Records (ADR)

## ADR-001: Zero-Build Vanilla ES Modules for GitHub Pages
- **Decision:** Use native ES Modules (`type="module"`) + CSS Variables without Vite/Webpack/React.
- **Reason:** Zero build step means direct deployment to GitHub Pages from `main`, easier debugging in Antigravity, and effortless adding/removing of modules via `src/config/modules.json`.

## ADR-002: Hybrid Business Simulator (Offline JSON + Optional BYOK Gemini API)
- **Decision:** Default to rich offline branching JSON scenarios, with an optional BYOK (Bring Your Own Key) mode for dynamic AI roleplay.
- **Reason:** Works 100% free and offline on GitHub Pages without exposing API keys in a public repository, while still unlocking infinite AI roleplay when the user enters a personal key into `localStorage`.

## ADR-003: External ETL Script for Kanji Dataset
- **Decision:** Fetch verified open-source Kanji JSON via `scripts/fetch_kanji_dataset.py` rather than prompting the LLM to write 2,136 kanji manually.
- **Reason:** Eliminates reading/stroke hallucinations and saves massive context window tokens.
