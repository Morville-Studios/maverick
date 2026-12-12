# ADR-0014: Managed font assets and style presets

- **Status:** Accepted for the additive MAV-050 slice under the owner's “next” direction on 2026-12-03.
- **Related:** [ADR-0009](0009-managed-project-format.md), [MAV-050](../engineering/tasks/MAV-050.md), [Maverick IDE spec](../SPEC-MAVERICK-IDE.md).

## Context

ADR-0009 reserves `font` resources and `src/content/fonts/`, but current `GameFontManager` stores style configurations only. Browser font files are not imported or loaded through the managed project. Menu and HUD authoring needs repeatable font assets and a way to wait for them before first draw. `Game.start()` calls `onReady()` synchronously, so font loading cannot be hidden inside that hook without a visible fallback frame.

## Decision

1. Project schema v3 accepts opt-in `font` entries with `format: "maverick-font-v1"`, a JSON data file and a `.ttf` asset, both under `src/content/fonts/`. Existing code-owned font entries remain valid. The v1 metadata is `{schemaVersion:1,id,size,color,weight,style}`, with a stable ID, positive pixel size, six-digit hex color, `normal`/`bold` weight, and `normal`/`italic` style. Family names are generated as `maverick-<projectId>-<fontId>` to avoid clashes between games.
2. The checker validates the TrueType table directory and required outline/charmap tables before applying a bundle. This is a structural check; the browser's `FontFace.load()` remains authoritative for actual glyph decoding. The first slice supports one TTF file per font preset; variable fonts, WOFF2, licensing metadata, fallbacks and text shaping remain later work.
3. Generated registration adds a named `GameFontConfig` under the font ID. `getManagedFont(id)` returns that config for `Viewport.drawText`, `UILabel` or other UI code. `preloadManagedFonts()` loads all opt-in files with `FontFace`, caches the load per module, and adds each loaded face to `document.fonts`. A game can await this helper before mounting to avoid fallback text. It rejects load failure so callers can show an error. Non-DOM consumers resolve without loading and may still use the named config.
4. `GameFontManager.has(id)` and `remove(id)` let generated registration reconcile by object identity across repeated `onReady`, restore removed resources, reject foreign same-ID configs, and roll back new configs after a later failure. `default` remains reserved and cannot be removed. Loaded browser faces are page-scoped and shared across remounts, so repeated game mounts do not append duplicate faces. A future cross-project unload contract may add explicit face disposal.
5. Font Studio opens the same read-only project folder, imports a TTF, previews sample text with a temporary `FontFace`, and exports a revision/file-hash-checked operation bundle. It stops using and revokes old blob URLs on file replacement or navigation. It does not edit source code or write project files directly. No Ekonomiya files are touched.

## Alternatives and consequences

Storing only a CSS family string would leave the actual font file outside the index and distribution check. Synchronous `FontFace` loading is impossible; treating a fallback frame as success would make screenshot results timing-dependent. The explicit preload helper keeps the existing synchronous game loop while allowing new projects to wait for the font. The narrow format and structural validation limit this first slice without changing existing runtime-only consumers.
