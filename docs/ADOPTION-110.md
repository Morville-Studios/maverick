# Adoption prompts for Maverick 1.1.0

Use these prompts after publication. Each team owns its own migration. Keep the [engine guide](HANDOFF-110.md) and [ownership rules](adr/0043-product-ownership.md) available during review.

## Avatarium

```text
In Avatarium, confirm the currently installed Maverick version and verify that
@morvillestudios/maverick@1.1.0 is published. Upgrade from 1.0.0 using an
exact npm pin and update the lockfile. Keep the editable models and existing
exports unchanged. Use the package, with no copied runtime or sibling lookup.

Read docs/DEVICE-EXPORTS.md locally and these Maverick guides
https://github.com/Morville-Studios/maverick/blob/master/docs/CHARACTER-RENDERING.md
https://github.com/Morville-Studios/maverick/blob/master/docs/HANDOFF-110.md
https://github.com/Morville-Studios/maverick/blob/master/docs/CHARACTER-QUALITY.md
https://github.com/Morville-Studios/maverick/blob/master/docs/CHARACTER-PREPARATION.md

Start with Celia Leung v21 and a separate compatible export. Supply the
version 1 portrait sidecar with stable GLB material names, UV0 data textures,
hair depth/coverage/root/strand maps, direction and highlight masks. Verify
scalp coverage, head and neck continuity, pore and wrinkle detail, blink,
speech, iris and tear anatomy in authored motion. Keep authored rig, finger
poses, hair cards, garment fitting, collision corrections and baking here.

Preview through resolvePortrait3D and validatePortrait3D. Compare local
preview shading, distance selection, shared GLB caching, simulation budgets
and shader warming to the documented engine paths. Replace equivalent local
code after matched tests. Keep offline LOD generation, all nine profiles
and existing physics descriptors. Disable live writers on baked channels.
Report export IDs, matched views, migration decisions and rollback. Do not
claim headset performance or edit other projects.
```

## Cinemo

```text
In Cinemo, verify publication of @morvillestudios/maverick@1.1.0 and migrate
from 1.0.0 with an exact npm pin and lockfile. Preserve film sources and
direction. Use your own production regression workflow.

Read MAVERICK-HANDOFF.md locally and these Maverick guides
https://github.com/Morville-Studios/maverick/blob/master/docs/CINEMO-11.md
https://github.com/Morville-Studios/maverick/blob/master/docs/CHARACTER-RENDERING.md
https://github.com/Morville-Studios/maverick/blob/master/docs/benchmarks/portrait11.md

Evaluate R01–R09 against matched WebGL2 shots. Consider replacing nonlinear
contact scans where valid motion bounds exist, manual prop pivot math,
independent limb corrections, moving grip reconstruction, shared video
canvas copying for constant-rate clips, context recreation boilerplate and
support-space math. Test opt-in shadow batching and filtered indirect light.
Keep cut decisions, timing, editing, media production, variable-rate decoding
and any stronger control that still wins its comparison.

Use authored portrait inputs for close-ups. Preserve original hair without
the required texture pair. Prepare panels with bank.prepareFrameAsync.
Check beauty, IDs, alpha, depth, normals, shadows, shutter and motion across
seeks, cuts and recovery. Report what was replaced, retained and why, with
matched frames and rollback. Leave other repositories unchanged.
```

## Maverick IDE

```text
In Maverick IDE, confirm npm publication and upgrade the IDE's exact Maverick
pin and lockfile from 1.0.0 to 1.1.0. Review the managed project templates,
management, Circus and Kung Fu fixtures, engine inventory, generated
guidance and tools/editor/test/engine-upgrade.test.mjs. Preserve existing
user project pins unless the developer explicitly requests migration.

Read these Maverick guides
https://github.com/Morville-Studios/maverick/blob/master/docs/HANDOFF-110.md
https://github.com/Morville-Studios/maverick/blob/master/docs/BROWSER-ASSET-DELIVERY.md
https://github.com/Morville-Studios/maverick/blob/master/docs/SAVES-AND-MENUS.md
https://github.com/Morville-Studios/maverick/blob/master/docs/CHARACTER-RENDERING.md

Expose optional controls for delivery and repair, save policy, device model
tiers, graphics profiles, independent resolution and portrait previews.
Use the package's GameAssetDelivery, SaveManager.slots, createSaveMenu,
CharacterQuality3D and CharacterPreparation3D. Compare any local runtime
helpers against these APIs before removing them. Keep authoring, diagnostics
UI and project generation in the IDE. Keep game saves separate from editor
project persistence. Generate and build an independent game, reopen an
older project without changing it, and verify preview matches the exported
game. Report replaced helpers, remaining gaps and rollback. Leave the engine
and other consumer projects unchanged.
```
