# MAV-110 · Packed renderer handoff

**Locally verified on the Maverick working tree based on a4ca470.** Use the archive digests in [the run record](handoff.json) to identify these exact bytes. This is a pre-publication consumer check. Host migration, upstream integration, retirement and npm publication remain separate.

## Reproduce

Use the Windows Edge test environment with Node 22.12, root and renderer dependencies installed from their lockfiles, and the Avatarium source and licensed assets available for the fixture. Set `AVATARIUM_SOURCE` to that checkout when it is outside the default sibling folder. Leave `MAVERICK_ROOT` unset. Run from the Maverick root.

```powershell
npm run pack:native
npm run test:browser --prefix packages/render3d
node tools/qa/browser-render-baseline.mjs --handoff
```

The runner prints a temporary output directory. It installs the two local tarballs as dev dependencies in a fresh consumer outside both repositories, using npm offline with lifecycle scripts disabled. The npm cache must contain the locked Three.js dependency. It checks package locations, versions and imports. Vite bundles the installed renderer through its public entry. The browser receives one bundle with no unresolved imports. The consumer needs neither a sibling Maverick directory nor a development server pointing at the engine source.

| Local archive under `.artifacts/native-kit` | Bytes | SHA-256 |
| --- | ---: | --- |
| maverick-0.8.0.tgz | 436180 | 67d6c94f2f3f187ad6e4c5d73cba71cf2fd0920f7f42184696bdd2a3e0b50740 |
| maverick-render3d-0.1.0-alpha.6.tgz | 43959 | c752d413ce68596f7a8f2b36bc63ebe30271c0ad5c7aea75a7f44e64a48e17f1 |

Use the matching archives together. These are private working builds. The renderer carries the existing alpha.6 manifest version. Older local builds with that label can differ. Select fresh versions for the [scoped release](../../engineering/tasks/MAV-112.md) and rerun against pinned registry packages. Preserve the previously accepted host renderer as rollback until the Avatarium owner approves cutover.

## What ran

[The browser fixture](../../../tools/qa/avatarium-handoff.mjs) reads Avatarium's public file list and hashes its contents. The source checkout was based on 787ca08 with local changes. The fixture hash identifies the actual input. The fixture uses a read-only static server. No Avatarium project files or host code are written.

1. Load the original renderer and record the Rowan street outfit at fixed walk times. Step the editor explicitly so browser scheduling does not advance the animation between snapshots.
2. In a separate page, adapt the editor responses in memory to use `mountViewport`. Remove the original renderer route and stage canvases. Pass evaluated skin parts, pose matrices and diagnostics to the public renderer. Check one stage canvas and one WebGL context per capture. Require a visible image, matching reference dimensions and clip time, and distinct inspection modes.
3. Check cel, clay, wireframe, skeleton, face, both finger selections, ragdoll grid and shapes, scrub, play and pause. Exercise walking and chaos with 1, 12 and 200 actual instance submissions. Return to editing and test a jab, eye-color undo and redo, project serialization and restoration through the editor callbacks. Storage is in memory. Exercise orbit, zoom and the small-screen DPR 2 view.
4. Export a textured GLB from the editor and independently load its bytes through the package GLB API. Require joints, textures, a clip and different rendered images at two walk times. Check disposal, then render orthographic angle and grayscale blink/jaw sheets in separate documents.

## Findings

The final Edg/159.0.4402.72 run reimported 11,613,088 bytes with 55 joints, 6 textures and a 1.08 s walk. The small view used 824 × 652 backing pixels. The original and candidate used the same dimensions and clip time for paired captures.

Mean absolute RGB difference per channel across the full image on a 0–255 scale was 0.30 for the dressed body, 2.90 for the face, 8.60 for cel, 3.32 for clay and 23.87 for wireframe. Treat these as comparison data. Wireframe and stylized presentation need host visual review. The diagnostic overlay uses a single line color. The probe does not certify all shading or expression controls.

Individual CPU samples include editor work and shader setup. The first walking crowd submission took 2740.2 ms and the 200-actor walking sample took 36.0 ms. These are functional checks, with visible startup costs. Use the separate 3D-3D performance qualification for sustained frame budgets.

Root typecheck, build, Circus bundle parity, 155 engine tests, 35 pilot tests, 95 tooling tests, 23 renderer tests, 5 Office simulation tests and 44 physics contract tests passed locally. The renderer browser and actor suites, Office browser check, and independent renderer and physics consumers also passed. No hosted CI or registry release is claimed.

The original fixture failed when switching between full skeleton and finger views. Diagnostic line counts can change independently of rig topology. The renderer now grows the line buffer when needed and restricts the draw range on smaller selections. The synthetic probe covers expansion, shrinking and empty input with unchanged parts.

## Boundary and remaining host work

The fixture supplies an adapter. The unchanged Avatarium server still resolves a local renderer directory with an explicit file list that misses newer modules. Its normal startup creates the original renderer and some views still depend on it. The host owner must adopt the published entry, verify the real storage workflow, confirm inspection and material differences, and accept the replacement before removing the original path. Simultaneous old/new rendering, automatic default changes and renderer retirement are outside this handoff. Physical mobile measurements remain separate under [MAV-111](../../engineering/tasks/MAV-111.md).
