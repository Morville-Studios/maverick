# Maverick 1.1.0 · Character rendering, adaptive asset delivery and browser games

The approved [Device Score addition](DEVICE-SCORE.md) covers DS-01 through DS-04 in [MAV-156](engineering/tasks/MAV-156.md). Physical device qualification remains separate.

Owner direction, 25 December 2026. Implementation authorized on 26 December 2026. 1.0 focused on rendering/runtime capabilities. Continue its outstanding performance, physical XR and comparison obligations under their original IDs and thresholds. Preserve the existing parity register, exclusions and release evidence. 1.1 improves the everyday browser-game experience; do not create duplicate runtime services or add an IDE dependency.

The owner added [seven mandatory rendering milestones](#character-rendering) to this release. Implementation and separate visual and hardware acceptance are tracked in the task ledger. See [MAV-155](engineering/tasks/MAV-155.md) for sequencing and evidence.

See [MAV-153](engineering/tasks/MAV-153.md) for the nine additional Cinemo acceptance checks.

## B11-01 - Demand-driven delivery and cache repair
Implement and verify the existing [browser asset delivery contract](BROWSER-ASSET-DELIVERY.md) as the standard for generated and manually authored web games. Bootstrap only the first playable scene and required dependencies; load shared/current/next authorized assets by necessity, reuse unchanged content hashes and fetch only changed revisions. Version checks must bypass stale version pointers; safe update/repair must preserve game saves, preferences and unrelated same-origin applications. No mandatory service worker or whole-game download. Keep the 100-stage acceptance fixture, including warm cache, single changed asset, offline/error handling and safe update after checkpoint. Distinguish optional offline/desktop packaging from normal web play.

## B11-02 - Developer-owned save state and storage slots
Reuse public SaveManager from src/PersistenceAndAssets.ts: currently synchronous SaveStorageAdapter, browser localStorage by default, namespaced slots, versioned envelopes and migrations, save/load/delete. Inspect current declarations and tests before extending; do not claim async or remote implementations exist without evidence. Add missing reusable slot listing/metadata, schema validation, well-defined missing/corrupt/quota/error outcomes, safe overwrite/migration and per-game isolation. Game owns a serializable data schema (stage/checkpoint, state, player attributes, inventory and game-specific data); do not force an RPG schema or serialize live renderer objects. Save and reload through actual browser restart. A named slot and autosave cannot collide; preserve old saves until a verified migration succeeds. A save must survive asset repair/update. Clearly disclose that browser data can be cleared or evicted and is not a secure anti-cheat boundary.
Optional larger/async persistent storage may use IndexedDB through a compatible separate async contract where needed, and a game-owned authenticated server/database adapter for cross-device use. Keep existing synchronous API backward compatible; do not silently change persistence semantics. No mandatory backend or paid service; remote multiplayer saves and rewards remain server-authoritative.

## B11-03 - Save policy belongs to the game
Provide configurable save/load policy and testable public APIs independent of any UI. Developers can choose named slots, fixed counts (e.g. exactly three), checkpoint/autosave/manual combinations, or no save/load entirely for a hardcore session. Enforce permissions and slot limits at the game-facing service entry points, not just menu visibility; reject forbidden calls without writes or destructive changes to normal-mode saves. Support safe confirmation for overwrite/delete when enabled. No default save feature that changes game rules. Acceptance: normal mode saves/loads three slots and rejects a fourth; hardcore disables manual, auto, default-menu and custom-UI save/load paths as configured; normal saved state remains intact; checkpoint-only and autosave examples work independently.

## B11-04 - Optional player-facing UI, custom UI and debug separation
Existing Game.mount shell option is already opt-in; generated games currently enable the standard audio/graphics/window shell. Extend reusable optional save/load menu components or example wiring rather than claim the existing shell already includes a complete save UI. Default player controls must be independently configurable (save/load, volume, graphics, display, safe update/repair) and may be styled/replaced entirely by game developers. Provide explicit no-shell configuration and equivalent documented headless APIs, usable by AI-authored projects and custom UI. No engine branding or menu is required. Development scenario/debugger surfaces belong to IDE and game-owned dev-only contracts; no stage jumps, inventory editors, spawn cheats, privileged commands, debug endpoints or dev workflow modules in production builds merely hidden by CSS. Verify actual output bundles and local browser behavior, including a custom UI, default UI and no-shell game. Keep accessibility, keyboard/focus and pause/resume behavior intact.

## Adaptive character delivery

**Owner-approved scope.** The goal is to avoid downloading, animating and drawing detail that cannot improve the current view. The first case is Celia Leung in [Town Square](../examples/spatial/town/PICO-4.md). The owner observed delayed head turns and black borders with walkers and a marked improvement with zero walkers. This implicates the walker workload. It does not isolate polygons, animation, material passes, shadows or device contention.

### Baseline and ownership

The 1.0 baseline prepares all three models at startup through [loadModels](../examples/spatial/models.js). Its first walker is Celia v21, 246,154 triangles, 29,014,940 GLB bytes and 19,211,006 hosted gzip bytes. Preserve the [reference fingerprint](../examples/spatial/README.md). Avatarium documents a v21 Glance RTS export of 45,266 triangles. Verify matching source, outfit and clips before comparing. Neither figure predicts headset performance.

Avatarium owns authored geometry and texture reduction. Its existing export levels are cinematic, gameplay, crowd and rts. The last three target 58%, 24% and 14% of triangles per primitive with 1024, 512 and 256 px texture edge limits. Preservation constraints can exceed the triangle targets. Use measured values. Keep a device profile separate from the level name. A PICO 4 preset may map near, medium, distant and crowd use to available files, including reuse of a level where appropriate.

Start with standalone PICO 4. Plan the same contract for cinematic, high-end desktop, integrated graphics, high-end and entry-level mobile, standalone VR, Meta Quest and large crowds. Treat each unmeasured preset as provisional. Record exact device model and workload for a measured claim. The IDE may expose configuration and previews. Cinemo owns explicit shot-quality choices. Maverick owns selection, delivery, transitions, scheduling and runtime measurements. See [ownership](adr/0043-product-ownership.md).

### Ordered acceptance checks

1. **B11-05 · Export compatibility.** Use the public /cast and /production APIs. Validate a versioned Avatarium build by project, revision and unique member plus level. Reuse castEntry, CastLibrary3D and CharacterManifest3D. Document the mapping from the export manifest to runtime metadata. Test four-level, single-level and legacy inputs. Check hashes, rig, clips, materials, morphs, sockets and physics bindings. Reject duplicate or incompatible entries safely. Normalize a documented legacy missing level at the boundary or preserve direct GLB loading. Never silently substitute another character.
2. **B11-06 · Select before fetching.** Given a profile, available capabilities, memory and transfer limits, visible actor count, screen coverage and player preference, produce a deterministic choice and reason. Test a single actor, three walkers and six simultaneous characters, unknown hardware and a missing tier. A cold PICO run with an affordable variant must request zero cinematic model or cinematic-only texture bytes. Report an unmet budget explicitly when no variant fits. Reserve explicit cinematic selection for callers that request it.
3. **B11-07 · Stable level changes.** Exercise CharacterStream3D.detailForViews, projectedDetail3D and switchTo before extending them. Use the most demanding visible eye or camera, screen size, distance, current detail and separate thresholds for moving up and down. Verify zero repeated swaps while oscillating inside the threshold band. Walk through each boundary both ways and cut cameras. Keep the prior model visible until ready. Preserve identity, pose, clip time, attachments and interaction state. Check both eyes for pops, missing frames and broken silhouettes. Avoid new requests for fully hidden actors unless explicitly prefetched.
4. **B11-08 · Progressive models and textures.** Extend [B11-01](BROWSER-ASSET-DELIVERY.md) through managed loading. Start with the smallest suitable complete view. Request better detail only when justified. Distinguish whole GLB changes from separately addressable textures. Never claim independent texture streaming for embedded images. Measure initial and upgrade bytes separately. Test cancellation on retreat, failed upgrades, offline replay and changed revisions. No stale result may overwrite the current selection. No network calls inside frame drawing.
5. **B11-09 · Shared cache and memory.** Two actors sharing a revision and tier must make one underlying transfer and retain independent motion. Verify one release leaves the other intact and the last release permits eviction. Track compressed bytes, decoded memory, textures, GPU residency and temporary overlap separately. Exercise repeated near/far cycles under a configured cap, evict unused detail, preserve active leases and show no sustained memory growth. Reuse B11-01 cache repair without deleting saves or preferences.
6. **B11-10 · Animation cost.** Extend Town's existing distant pose reuse. Compare unchanged and reduced schedules with identical input. Track sampled poses, joint work, skinning, draw calls and frame times separately. Verify near actors remain responsive, returning actors resume at the correct clip time and hidden actors retain gameplay events and collision state. Never change authored clips, overwrite baked channels or count reduced animation work as geometry savings.
7. **B11-11 · Player and developer control.** Integrate with B11-04, existing PreviewQuality3D and the graphics menu. Test Auto, Performance, Balanced and Quality independently of Low, Medium and High resolution, plus existing manual settings. Expose equivalent headless control, selected tier, fallback reason and safe developer overrides. Verify settings survive restart, switching profiles preserves resolution, and no-shell games work. Do not silently drop native XR resolution or override an explicit film selection.
8. **B11-12 · Town Square hardware proof.** Follow [019-F3 and F4](engineering/tasks/MAV-151.md#019-f3) and the [original PICO procedure](../examples/spatial/town/PICO-4.md). Compare the original and optimized asset sets at matched settings, with zero walkers, Celia only, original three and maximum nine. Keep six actors as an additional planning workload. Record model hashes, build, firmware, browser, actual per-eye dimensions, CPU/GPU timings where available, missed refreshes and visible artifacts. Isolate shadows and particles separately. Require three normal entries/exits and a continuous five-minute normal run with the original three at 72 Hz, 13.89 ms per refresh, at most 1% estimated misses, Auto at least 100% resolution and owner review of motion, faces, hair, clothing and text. Preserve the unchanged original-asset test separately. A reduced model, empty town, emulator or Low setting cannot clear that original gate.
9. **B11-13 · Optional runtime fallback.** For third-party models lacking authored levels, evaluate proven simplifiers first. Generate safe variants once off the main thread and cache by source hash, settings and algorithm version. Prefer authored variants. Test cancellation, invalidation, reuse without a second build, resource limits and unsupported rigged or morphed inputs. Preserve seams, materials, animation and the original file or decline simplification with a clear reason. Compare cold startup, peak memory, worker time, warm startup, fidelity and steady frame cost against source and offline variants. Runtime generation cannot save the initial source download. Keep it optional and obtain approval before adding dependencies or changing architecture.

### Verification and rollback

Use a clean packed consumer and small authorized fixtures. Extend the [existing character stream tests](../packages/render3d/test/character-stream.test.mjs). Freeze budgets and visual review conditions before measuring each profile. Credit existing behavior once verified. Keep function, transfer, image review, sustained performance, physical device evidence and downstream adoption separate. Preserve direct GLB URLs and previous manifests for rollback. Disable adaptive selection and release its leases without altering saves, authored assets or independent projects.

## Packaging boundary (separate IDE/export concern)
The 1.0 npm allowlist already publishes a small opt-in maverick-deliver CLI (tools/desktop/deliver.mjs and launcher.go) with the engine. Read [existing delivery guide](GAME-DELIVERY-017.md) and reuse that path rather than build a second delivery system. IDE/headless packaging tooling may offer native desktop artifacts from the same checked web build, with an Electron wrapper evaluated only if it adds a proven value. No Electron dependency in the engine runtime; web game requires neither IDE nor native wrapper. This is not a reversal of the earlier excluded native-platform parity targets G097-G103, nor approval for native platform certification, new dependencies or Steam publication. Any additional wrapper target needs an explicit owner-approved scope. Packaging must preserve asset versioning, save namespaces/migration and production debug exclusion. Package verification must confirm website/demo assets and authoring IDE code are absent from the runtime npm tarball; keep only necessary existing public CLI/runtime files.

## Acceptance and implementation

The [implementation ledger](engineering/tasks/MAV-152.md) adds nine adaptive checks to the four browser-game checks above. Check the ledger for actual results. The earlier 1.0 performance deferral stays in force.
Track B11-01 through B11-04 as four distinct checks; credit current implementations after inspecting evidence. Keep 1.0 existing tests and public compatibility. Test a clean installed package and an independent browser game, and inspect release bundles; use existing AI SDLC auditing for security, duplication and maintainability. Test supported browser storage failure modes, scoped repair and safe migration; record exact version, commands, fixtures and observed outcomes. IDE and AI workflows consume the documented public engine APIs, no parallel save implementation. Publish or change packages only after owner approval.

## Character rendering

**Required for 1.1.0.** The boxes below describe full acceptance. See [MAV-155](engineering/tasks/MAV-155.md) for individual local results, asset limitations and separate review gates. Validate both natural and stylized portraits.

The [acceptance review](benchmarks/portrait11.md#acceptance-review) maps each previously unchecked item to its evidence and remaining conditions. A partial result leaves the box open.

### Ownership and compatibility

Avatarium supplies geometry, hair cards, scalp, flow and coverage textures, material roles, eye anatomy, rig, constraints, masks, expression weights, animation and authored detail levels. Maverick consumes these inputs, renders materials, plays motion and budgets generic runtime simulation. Cinemo chooses lighting, camera direction, edit and production. Keep character creation, hair design, cosmetic placement, fitting and baking in Avatarium. Keep editors and film production outside the engine.

Extend the existing Three.js paths in `@morvillestudios/maverick`. Use one game and scene API. Preserve direct GLBs, old manifests, existing looks, manual overrides, WebGL2 XR and documented fallback. Make enhanced materials opt-in and reuse original materials when inputs are absent. Validate unsupported data before replacing a working resource. Record fallback reasons. Do not mutate shared source materials or write to baked motion channels. Obtain owner approval before new dependencies or material architecture changes.

### V11-01 · Hair rendering

Support directional flow and packed depth, strand ID, root and opacity inputs on hair cards. Render layered directional highlights, root-to-tip tint, independently masked highlights, color transition and gloss, scalp coverage, depth and self-shadowing. Stabilize fine silhouettes and overlapping transparent edges.

- [ ] Render a fixed braid, fringe and scalp under moving light and a full camera orbit. Rotate only the flow direction and verify the highlight follows. Isolate each packed channel and verify its intended effect. Changing dye must preserve coverage and gloss.
- [ ] Compare stationary and moving silhouettes against an approved reference on bright and dark backgrounds. Record edge flicker, scalp gaps, shadow leaks and streaks. Repeat identical seeks and check both eyes in stereo. Preserve the legacy appearance without the new maps.

### V11-02 · Skin rendering

Add subsurface scattering, thickness-driven transmission, pore micro-normals, regional roughness, multiple reflection layers and expression-driven wrinkle color and normal blending. Preserve skin tones and head-to-neck continuity.

- [x] Compare front, side and back light on a matched head and body. A thin ear patch must transmit more than a thicker control. Vary roughness and pore detail separately and compare highlight width and detail against the disabled controls.
- [x] Sample neutral, smile, frown and neutral again. Verify the wrinkle response follows supplied weights, returns to baseline and leaves unrelated regions unchanged. Measure seam differences and compare multiple skin tones under the same exposure.

### V11-03 · Eyes and facial surfaces

Support corneal reflection and refraction, iris depth, eye moisture, tear lines, eyelash transparency, separate lip and oral response and local contact shadows.

- [ ] Capture front and oblique views through gaze, blink and speech. Compare refraction on and off against a known iris marker. Verify changing light moves reflections independently of the iris. Inspect eyelid contact, lash edges, tear lines, lips, teeth and mouth shadows.
- [x] Check stereo alignment, depth and ID output, reverse seeks and close-up transitions. Reject detached highlights, visible sorting errors and extra geometry in legacy assets.

### V11-04 · Material layers

Define a reusable, versioned import contract with stable material roles, UV sets, channel meanings, color spaces, ranges, defaults and missing-map behavior. Support multiple independently masked cosmetics and surface layers, blended normals and animated parameters in realistic, cel and anime modes.

- [x] Load two actors sharing source assets. Change one actor's layer order, color, strength, roughness and normal detail. Zero masks restore the base. Full and overlapping masks follow documented blend rules. Verify unaffected pixels and the second actor remain unchanged.
- [x] Test invalid references, material disposal, reload, style changes and camera cuts. Verify authored overrides, outlines, shadows, motion and picking survive. Publish the contract and a minimal consumer example with rollback instructions.

### V11-05 · Adaptive rendering and simulation

Extend B11-05 through B11-11 with independent material and secondary-motion budgets. Keep physical display size, render resolution and model selection distinct. Preserve explicit choices within budgets and report rejected requests.

| Feature | Performance | Balanced | Quality |
| --- | --- | --- | --- |
| Hair | Simplified highlights | Directional highlights | Layered reflections and shadows |
| Skin | Lightweight response | Precomputed scattering | Advanced scattering and transmission |
| Eyes | Basic reflections | Enhanced reflections | Refraction and moisture |
| Wrinkles | Base texture | Selected detail | Dynamic blending |
| Secondary hair motion | Nearby actors | Distance bands | All eligible actors within budget |
| Shadows | Simplified | Adaptive | High detail |

- [ ] Run one, six and nine actors. Limit high-detail actors, prioritize the focused or edited actor and apply hysteresis to prevent rapid switching. Exercise approach, retreat, a stationary threshold, focus transfer and offscreen return. Log tier changes, active simulations, resource peaks and draw calls.
- [x] Test every profile at Low, Medium and High resolution. Verify visible reductions in work where eligible, bounded recovery on return and unchanged collision, gameplay time and baked animation. Preserve B11-12 and G051 independently.

### V11-06 · Shader preparation

Prioritize the first visible actor's skin, eyes, hair, outfit and essential shadows. Queue optional variants after interaction becomes available. Reuse compiled programs when identity, colors, tint, roughness or weights change without altering shader structure. Expose preparation progress, cancellation, failure and retry through existing loading services.

- [ ] Measure cold and warm first appearance, first interaction, first outfit swap and worst frame. Separate download, decode, compilation, upload, simulation and first draw. Compare with preparation disabled on the same device.
- [x] Verify required programs are ready before the first relevant draw. Confirm parameter-only changes add zero programs after warm-up. Exercise cancellation, retry, context loss and disposal. Record fallback behavior on unsupported backends. Leave native driver caches to the platform.

### V11-07 · Visual acceptance

- [ ] Complete the ten [gameplay visual checks](benchmarks/portrait11.md#gameplay-comparison) with timestamped motion, stills and owner review. Keep inconclusive cases open. Record regressions against the relevant V11 ID and repeat after fixes.

- [x] Pin the authorized Celia Leung revision, assets, clips, frame times, light, exposure, camera, seed, graphics settings and build. Keep original and optimized exports separate. Capture neutral portraits, harsh sunlight, hair and ear backlighting, indoor cinematic light, moving expressions, rotating cameras, moving hair and crowds. Include close, medium and distant shots.
- [ ] Run the quality and resolution matrix from V11-05. Compare WebGL2 and WebGPU on eligible scenes. Record actual backend and fallback separately. Apply existing parity limits to equivalent renders only, mean RGB error ≤2/255 and ≤1% of pixels above 12/255. Evaluate deliberate visual changes against approved references with paired crops and motion sequences.
- [ ] Record draw calls, triangle counts, shader counts, memory, frame-time percentiles and first-use stalls. Separate functional passes, owner visual approval, desktop and mobile measurement, original PICO 4 qualification and matched competitor comparisons. Keep all existing targets and deferrals. No competitor parity claim without matched evidence.
