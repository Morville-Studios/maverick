# ADR-0007: Opt-In WebGL2 Renderer, 2D Lighting, and Singleplayer `0.6.0` Scope

Status: Accepted (2026-11-28)

## Context
Maverick `0.5.0` delivers a complete Canvas 2D singleplayer runtime, but high sprite counts, dynamic 2D lighting/blend modes, RPG dialog/localization, and instant project scaffolding (`create-maverick`) + browser E2E CI are needed to compete with larger 2D browser engines. Meanwhile, existing `0.4.x`/`0.5.x` consumers and tutorials draw custom shapes via `Viewport.Canvas.getContext('2d')`, which cannot coexist with a WebGL2 context on the same `<canvas>`.

## Decision
1. **Singleplayer-first focus:** Multiplayer/networking remains parked; `0.6.0` targets server-free singleplayer browser games deployable to static hosts.
2. **Opt-in WebGL2 with Canvas 2D default:** `ViewPortConfig.renderer` defaults to `'canvas2d'` for 100% backwards compatibility. Setting `renderer: 'webgl2'` enables batched WebGL2 sprite/quad rendering (with automatic Canvas 2D fallback if WebGL2 context creation fails) and an offscreen 2D overlay for retained `game.UI` / text.
3. **Backend-agnostic `GameViewport` draw primitives:** Add `drawRect`, `drawCircle`, `drawLine`, `setBlendMode`, and `Lighting2D` (ambient darkness + point lights) on `GameViewport` so new games work identically on both `'canvas2d'` and `'webgl2'`.
4. **Localization & Dialog:** Add zero-dependency `LocalizationManager` (i18n string tables + interpolation) and `UIDialogBox` / `DialogRunner` (typewriter text + branching choices).
5. **Tooling & Quality Gate:** Add a `create-maverick` Vite + TypeScript starter template and Playwright browser E2E checks in CI.
6. **Visual Editor (`P2.3`) deferred to `0.7.0`:** Keep the browser-based scene/tilemap editor (`tools/editor/`) out of `0.6.0` so the WebGL2 renderer and developer onboarding stabilize first.

## Consequences
- Zero breaking changes for existing Canvas 2D games and `0.5.0` tutorials.
- Requires keeping `GameViewport` as the single rendering facade so `TileMap`, `ParticleEmitter`, and `GameElement` can target either backend cleanly.
