# SC-MAV-PRISM-01 — Reusable prismatic material/render-to-sprite review

**Proposed, unscheduled — 2026-12-31.** Consumer evidence, not a release blocker or authorization to rewrite the renderer. Preserve the active 1.3.1 qualification and MAV-165 illustration milestone.

## Evidence and boundary

SalamanCards arena pins Maverick 1.2.1. `salamancards-webapp/arena/src/game/CardFinish.ts` creates a separate 760×920 WebGL2 canvas, compiles custom vertex/fragment programs, uploads a card texture, rotates a rounded stock mesh, computes light/view-dependent spectral color with foil masks and flakes, and returns it for composition in a Maverick sprite. `BoosterFoil.ts` reuses the path with its own geometry/art. The game has prism front/back/edge/light reference images in its `docs/` folder. No matching named prism/foil/iridescence public declaration was found in the installed 1.2.1 inventory; this is not proof that a generic material or shader port is absent. Inspect installed current public APIs, Three.js material features, render targets and 2D effects before inventing anything.

Maverick owns a reusable configurable iridescent/prismatic surface effect and/or generic material-to-sprite composition **only if** the current API cannot already cover it and it benefits other games (e.g. holographic props, reflective armor, collectible effects). SalamanCards owns card dimensions, rosette pattern/artwork, printed masks, rarity, card/pack choreography and UI. Do not transfer card rules, hard-coded stock dimensions or an independent game renderer into the engine. Compare the smallest extension/reuse option first.

## Acceptance for a future approved implementation

- Freeze current card front/back/edge/tilt and light positions, source revision, textures, GPU/backend and visual/capture tolerances. Compare equivalent current-engine output before designing a new API.
- Show a second non-card fixture using the same public parameters; no Salaman-specific branches or engine import from the game. Preserve masks, readable art, alpha, lighting response and fallback; verify color/geometry and artist review.
- Measure warmed frame time, GPU context/resource count, memory, texture invalidation, resize, recovery and cleanup on local hardware. No extra render loop or context leaks; retain portable CI checks. Compare native material or existing render-to-texture first; preserve performance and compatibility.
- Publish documented, versioned capability only after qualified package and clean consumer tests. Adopt in SalamanCards only after approved pin and matched visuals; retire the old renderer only when proven equivalent. If the reusable primitive already exists, document migration instead of implementing another.

Related evidence: Cat Fighters knee/calf issue `CF-AVA-CALF-01` belongs in Avatarium (`modeler/docs/OPEN-ISSUES.md`), unless a matched source-vs-runtime test isolates Maverick playback. Cinemo manga renderer already has `CIN-MAV-INK-01`/`MAV-165`; page layout and directing stay in Cinemo.
