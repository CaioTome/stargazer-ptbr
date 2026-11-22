# Stargazer & Dataforged E2E Test Suite

Opaque-box end-to-end test infrastructure and verification suites for the PT-BR localization of `dataforged` and multi-language (`en-US` / `pt-BR`) support in `stargazer`.

## Prerequisites

- **Node.js**: `v22.x` (`node:test`, `node:assert/strict`)
- **Browser**: `/usr/bin/google-chrome` (driven headlessly via `playwright-core`)
- **Dependencies**:
  ```bash
  cd e2e
  npm install
  ```
- **Build Artifacts Required by Tier**:
  - `test:self`: Only `e2e/node_modules/` installed.
  - `test:tier1` / `test:tier2`: `dataforged/dist/` built (plus `stargazer/dist/spa/` for SPA smoke/build checks).
  - `test:tier3` / `test:tier4` / `test:all`: Both `dataforged/dist/` and `stargazer/dist/spa/` (`npx quasar build` in `stargazer/`) built.

## Commands

Run from `e2e/`:

```bash
npm run test:self    # Harness self-tests (server, Playwright isolation, parity detector)
npm run test:tier1   # Tier 1: Feature coverage
npm run test:tier2   # Tier 2: Boundary & corner cases
npm run test:tier3   # Tier 3: Cross-feature combinations
npm run test:tier4   # Tier 4: Real-world solo campaign scenarios
npm run test:all     # Run Tiers 1-4 sequentially
```

## Boundaries & Isolation

- **Zero Modification Boundary**: Tests treat `dataforged/` and `stargazer/` strictly as read-only targets under test.
- **Ephemeral Port**: `helpers/spa-server.mjs` binds to `127.0.0.1:0` so runs never collide with `quasar dev` (`8080`).
- **Context Isolation**: Each browser test uses a fresh `browser.newContext()` with isolated `StargazerDB` (IndexedDB) and `localStorage`.
