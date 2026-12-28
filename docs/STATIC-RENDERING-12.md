# Preparing repeated materials and static lighting

Use these options in a WebGL2 scene where many frames repeat the same setup.
Both options start disabled. The normal preparation and draw APIs stay the same.

## Reusing a procedural layout

When a game alternates between a few familiar surface styles, opt in at viewport creation.
Prepare each distinct layout during loading. The example renders each prepared frame,
so run it before showing the scene.

```ts
import {createViewport, prepareFrameAsync, type Frame3D} from '@morvillestudios/maverick/render3d'

async function stage(canvas: HTMLCanvasElement, stripes: Frame3D, checker: Frame3D) {
  const view = createViewport(canvas, {cacheMaterialVariants: true})
  try {
    await prepareFrameAsync(view, stripes)
    await prepareFrameAsync(view, checker)
    return view
  } catch (error) {
    view.dispose()
    throw error
  }
}
```

Use the same node ID and shape across the two frames. Change a layer's pattern or operation
to select a different layout. Changing a layer's color, amount, phase or frequency updates
the current parameters. Use `view.render(stripes)` and `view.render(checker)` for later
switches. Dispose the view when leaving the game.

The pool holds at most four layouts per mesh for at most 64 meshes per view.
The least recently selected layout is released first. A new layout or an evicted
layout may need compilation. Unused slots are freed on node removal. Keep the default
for scenes with little reuse. Textures, custom shaders, layered lighting, transparency,
disabled programs, screen meshes and scenes using reflection probes fall back to the
existing path. The cache stores material objects and can retain more GPU programs.

## Reusing world lighting

For a static environment, set `cacheLighting: true` on the frame passed to
`view.render`. The first draw populates eligible sunlight shadows and world-space
reflections. The main camera keeps rendering. Moving a caster, light, receiver or
reflection contributor refreshes the relevant world state on that draw. The engine
compares submitted values, including arrays changed in place. It may refresh more
than one map after an edit.

Actors, live skins, screen surfaces, material programs, explicit probe refresh
settings and external world leases prevent automatic lighting reuse. XR, camera bank
presentation and WebGPU keep their existing lighting behavior. Avoid enabling this
on constantly changing scenes because comparing a large scene each frame costs CPU time.
To revert, omit the frame flag. Recreate the view without the material flag to release
parked variants and return to the default program lifetime.

See [ADR 0081](adr/0081-static-lighting-variants.md) and the
[paired WebGL2 evidence](benchmarks/variants12.md).
