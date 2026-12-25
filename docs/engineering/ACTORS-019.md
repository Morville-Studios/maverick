# Camera and pose queries for 1.0

## Preparing small casts

For a WebGL2 game view with up to four unbatched actors, Maverick combines relative position shapes before skinning and reuses the same positions for both cameras and shadow maps. Changes to weights refresh the position buffer. The source geometry and sampled poses stay available to the application. Preparing a second time still checks the shader links and allows cancellation.

This trades extra CPU work and private vertex buffers for fewer color and depth programs. The path is limited to 131,072 shape vertices and 524,288 vertex-target pairs. Normal and color shapes, interleaved inputs, absolute targets, shader overrides, explicit reflection contributors, studio views, larger casts and WebGPU keep their existing paths. For repeated layered casts, the optional batch path packs each affine joint in three texture reads and retains the full float values. The 48 MiB crowd cache is unchanged.


## M03 · 019-A6

Use FrameProfiler3D from `@morvillestudios/maverick/production` on the existing WebGL2 view. Pass an immutable frame to the bank. A different camera can reuse an evaluated scene. Pass a new frame object when any pose or scene input changes.

```ts
profiler.measure(revision, () => bank.render(frame, panels))
const batches = profiler.latest()?.actorBatches
console.log(batches?.submissions, batches?.instances, batches?.fallbacks)
```

Counts cover all panel draws inside that measurement. One repeated group of 24 actors submitted to two panels gives two submissions and 48 instances. They are group counts, not GPU draw calls or unique actors. Independent parts can still draw separately. Fallbacks count decisions, not actors. Disabled and shadow paths report disabled and shadows. No eligible group reports unsupported. Candidate groups can fail count (outside 2–1,024), materialOrRig (visibility, incompatible palette or material), or coincident (depth ties). The profiler does not report pose cache hits. Keep batching opt-in and compare CPU, GPU and images separately.

## M06 · 019-A7

Use the existing `createCameraBank` from `@morvillestudios/maverick/cinematic`. The synchronous inspection callback sees the same tracked target, lens, shift, jitter, focus, roll and viewport rectangle used for drawing. Anamorphic squeeze shapes the blur kernel and does not move the pinhole projection. Coordinates count drawing-buffer pixels from the upper left. Use panel offsets exactly once.

```ts
bank.inspect(frame, panels, camera => {
  const face = camera.joint("hero", "head")
  if (face?.inside) {
    const ray = camera.ray(face.x, face.y)
    const hit = camera.occluder(view.joints("hero").head)
    console.log(camera.id, ray, face.depth, hit?.id)
  }
  console.log(camera.bounds("table"))
})
```

The call presents once. Save results during the callback. The query object expires on return. `project` and `joint` return null outside the depth range, and `inside` covers panel edges. Depth is axial distance in metres. Point and ray queries support monotone radial distortion. `bounds` clips mesh triangles to the frustum and returns null outside it. It requires a visible named frame node or isolated actor and a rectilinear panel. This inspection reads vertices on demand. Avoid per-tick queries on large meshes. Use `projectedDetail3D` for crowd detail selection.

`occluder` uses the existing geometric visual pick from the near plane to the point. Surface geometry can hide a joint inside its own actor. Check the returned ID. Alpha texels, shader-only displacement, optical blur, unsupported instancing and post effects are outside this geometric test. Use a matching capture for pixel coverage.

## M08 and M09 · 019-B6 and 019-B7

Use `constrainLimb3D` from `@morvillestudios/maverick/production` on an evaluated two-bone pose, or use `evaluatePose3D` for ordered layers and constraints. Keep the source actor immutable. Supply the original loaded asset info, absolute clock inputs and a synchronous pose sampler. This diagnostic example renders intermediate poses. For production use the regular animation evaluator or an offscreen sampler to avoid visible intermediate draws.

```ts
const result = evaluatePose3D(info, actor, current => {
  view.render({ ...frame, actors: [current] })
  return view.readPose(current.id)
}, {
  seconds, diagnostics: true,
  constraints: [{
    id: "reach", base: "upper_arm_l", middle: "forearm_l", end: "hand_l",
    pole: [0, 0, -1], target: [0, 1, 0], orientation: [0, 0, 0, 1],
    bend: [0, 2.8], window: { start: 1, end: 4, attack: .25, release: .25 }
  }]
})
console.log(result.diagnostics?.overlaps)
```

Use a rigid two-link chain with uniform scale. Supply world-space metres, radians and XYZW orientations. An optional `reference` transforms target position and orientation from object space. The pole remains world-space. Bend limits apply to the solved pose before blending. Each nonzero constraint adds one sample. Never feed a previous tick’s result back as the source. Multiple writers on a constrained joint are rejected, as are overrides of baked channels.

Optional `layers` blend local offsets in order with masks and additive or override modes. `diagnostics` records the weight applied at each step, including mask multiplication, without assigning linear shares to nonlinear rotations. `overlaps` identifies channels with multiple active writers, including intentional blends. Compare independent `before` and `after` snapshots and the final `pose`. Supply rigid actor props in `attachments` to inspect their resolved world matrices. Diagnostics require the loaded asset’s clip metadata and are off by default.

## M10 · 019-A9

Motion uses explicit previous positions and projection per camera ID. Call `bank.reference(previousFrame, previousPanels)` and pass its map as `{ previous }` to `bank.capture(frame, panels, "motion", { previous })`. On a camera cut call `bank.resetHistory(previous, panelId)` or omit the ID to clear the map. This invalidates the cached evaluation. Rebuild the previous sample for any removed panel before capturing motion again. Use the current sample as its own reference for a stationary first frame. The map belongs to the caller. Dispose of unused maps by clearing them.

Beauty, IDs, normals, depth, alpha, shadows and indirect light do not read the motion map. Seed stochastic effects consistently. Exposure reconstructs its shutter samples from the supplied clock. Rebuild all application-owned state from absolute time on interruption or seek, including any dynamic simulation. Keep the original render, capture and pose calls for rollback.

## Local evidence

The isolated renderer build and nine pose tests passed with Node 22.12.0. Run `node --test packages/render3d/test/pose.test.mjs packages/render3d/test/pose-evaluation.test.mjs` after building. Run `node packages/render3d/test/browser.mjs --render-suite=panel-query` against the staged renderer for the browser fixture.

Edge WebGL2 compared 12 shifted, rolled physical-lens panels at 480×270 and 720×480, with both sensor fits. Worst projected extent error against the rasterized ID mask was 1.677 pixels (limit under 2). Six tracked joint projections, clipping, occlusion and animated distorted ray round trips passed. Eight shuffled and reverse beauty and motion pairs matched byte-for-byte after a cut and interrupted exposure. Independent Rowan actors exercised crossfades, clip masks, additive and override layers, independent clocks and a rigid attachment. Maximum hand position error was 1.057 × 10⁻⁷ m and orientation error 6.477 × 10⁻⁸ rad (limits under 10⁻⁵). Hardware parity and production shot review are separate.
