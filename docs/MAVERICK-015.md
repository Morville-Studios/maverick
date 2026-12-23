# Maverick 0.15.0 candidate and migration guide

Use one package, `@morvillestudios/maverick`. Follow the [isolated archive instructions](USAGE.md#before-publication) until the version is published. Keep the 0.14.0 lockfile for rollback. Original projects and saved assets can keep their existing imports, graphics settings and animation order. Compare the same authorized asset, pose, light, camera, device and resolution before retiring any workaround. See [measurements](benchmarks/production-015.md).

## Avatarium

Avatarium owns modeling, fitting, garment corrections, cloth behavior, clips and baking. Maverick plays those assets. Assign one writer per channel. Disable live updates on baked channels.

### Rest, selection and inspection

```ts
import { CharacterPhysics3D, cameraSegment3D } from '@morvillestudios/maverick/runtime-physics'

// Use an already validated snapshot and starting pose.
const solver = new CharacterPhysics3D(snapshot, pose, 60, 0, { rest: true })
const { from, to } = cameraSegment3D(camera, [2*u-1, 1-2*v], width/height)
const hit = solver.segment(from, to, { probes: true })
if (hit) showSelection(hit.body, hit.point, hit.normal)
const { sleeping, supported, linear, angular, quietTicks, jitter } = solver.motion
// On teardown
solver.dispose()
```

- **M15-01** opts into supported rest after 33 quiet ticks at 0.035 m/s and 0.25 rad/s limits. Speeds are peak values across dynamic bodies. Jitter is peak displacement in metres per tick. Wind, obstacles and impacts can wake a rig. Omit `rest` for legacy behavior. Use the same configuration on restore. Live secondary motion and baked solid colliders prevent sleep.
- **M15-02** takes normalized screen fractions u and v from the top left in the example. The camera helper accepts normalized device coordinates with Y up. Hits measure metres from the near plane. Filter by ids, roles or groupMask. An empty segment misses. Inside hits have distance zero. Send the returned body and contact point to the existing impact path. Compare capsule edges when retiring probe-only picking.
- **M15-03** supplies `live: {...skin, partOpacity: [undefined, .25, 0]}` on a frame. This preserves part zero, fades part one and hides part two across the group. Omit next draw to restore. Translucent parts keep authored cutouts and avoid solid shadow and depth writes.
- **M15-04** keeps validation in `/physics`. The worker entry above shares ContactSurface3D, SecondaryMesh3D and CharacterPhysics3D with `/production`. Keep grid conversion in the adapter. Round grid indices before converting to local metres with double precision.

### Local poses, materials and playback

```ts
import { bindPoseBlend3D } from '@morvillestudios/maverick/pose'

const a = walk.sampleInto(0), b = turn.sampleInto(0)
const mixer = bindPoseBlend3D(rigJointNames, a.joints, b.joints)
const output = mixer.blendInto(a, b, 0)
function sample(walkTime: number, turnTime: number, fadeTime: number) {
  walk.sampleInto(walkTime, a)
  turn.sampleInto(turnTime, b)
  return mixer.blendInto(a, b, Math.min(1, Math.max(0, fadeTime/.18)), output)
}
```

- **M15-05** blends local translations and shortest-arc XYZW rotations. Missing offsets are neutral. A fourth mask argument gives joint weights and retains the source on unlisted joints. Use separate output storage. The cursor alone advances travel and events. Preserve explicit non-looping last samples. Keep existing cache writers until repeated samples compare exactly.
- **M15-06** adds `reflectionProbe: {position: [0,eyeY,0], surfaces: ['eye'], size: 64, intensity: .35}` to Frame3D. One local cubemap captures world nodes, including offscreen nodes. Live and loaded actors receive reflections. Actors do not reflect each other. Set refresh to false only for deliberate reuse. Refresh at cuts or contributor changes. Omit for existing studio highlights and to free the target.
- **M15-07 and M15-08** keep shader logging available. The optics change removed five AMD X3595 warnings with identical readbacks. Sharing improved 200-actor submission but the small GPU comparison was slower. Keep it opt-in. Compare the same backend before drawing timing conclusions.
- **M15-09** after user activation, call `await mixer.unlock()` on SoundMixer. If `mixer.audioTime` is available, use `mixer.schedule(buffer, {at: mixer.audioTime + .06})`. A handle gives startTime, elapsed source seconds, cancel() and a finished promise resolving to ended or cancelled. Suspension freezes the clock. Cancel only the previous handle on replacement. A null return allows silent fallback. Voice generation and facial cues remain with the host.

## Cinemo

Cinemo owns shot direction, timeline, edits and film output. Keep explicit final views separate from adaptive previews.

| Case | How to migrate | Workaround decision |
| --- | --- | --- |
| C15-01 | Pass `{shareActorMaterials:true}` to createViewport from /render3d. Compare identical captures including tints, overlap and shutter samples. | **Retain** isolated materials by default. Sharing is an optional replacement after matching pixels. Omit the option to revert. |
| C15-02 | Keep a ParticleEmitter3D from /production per layer. Call update with absolute time and origin on every sample. Dispose on removal. | Rewind recreation is **removable after matching evidence** for both directions and shutter samples. Keep authored activation, offsets and seeds. |
| C15-03 | Create the bank through /cinematic. Under the loading cover, await `bank.prepareFrameAsync(frame, panels, {signal})` with the actual first views. Keep input immutable until settlement. | Repeated opening draws are **removable after matching evidence**. Abort stale work and handle AbortError. Retain loading UI and retry. New shaders or resources can still cost time. Dispose the bank before its viewport. |
| C15-04 | Set `actor.clipOrder = ['walk','turn','idle']` using the exact source clip names in established order. Reapply after actor replacement. | Zero-weight priming is **removable after matching evidence** across seeks and blends. Unlisted clips register on use. Omit on new actors for lazy behavior. |
| C15-05 | Use FrameProfiler3D around real submissions. Report passes, programs, geometry, memory and available GPU time separately. | **Retain** production benchmarking and film review. GPU timing can be unavailable. |

## Games and previews

- Use `createScreenViewport(canvas)` from `/screen` for a screen-only game. Resize in display units, call render2D with the existing ScreenPass and dispose at teardown. worldToIso and isoToWorld are available there. Use Game or /render3d for a shared world and HUD on one Three.js canvas.
- Supply a frame boundsRevision and matching `animatedBounds: {revision, center, radius}` on an actor or live group only when the world sphere contains all poses, instances, hair and morphs. Change revision with each sample. Omit uncertain bounds. Each camera tests its own view.
- Use CharacterStream3D.detailForViews and CrowdDirector3D pixels thresholds from /production. Provide display dimensions, descending diameter thresholds and a margin. The most demanding visible view wins. Keep the previous lease until switchTo succeeds. Update motion from authoritative time. Crowd physics tickets are for cosmetics only.
- Use CastLibrary3D.residency for encoded byte reservations and FrameProfiler3D.memory for separate GPU estimates. selectTexture3D chooses supplied variants in order using availableBytes and maxTextureSize. Pass only formats supported by both device and decoder. Keep an RGBA8 fallback. StaticChunks3D is optional for large immutable environments. Avoid occlusion for uncertain, moving or transparent blockers.
- PreviewQuality3D accepts performance, balanced, quality or auto. Pass measured intervals in milliseconds to observe. Exclude hidden, loading and disconnected XR intervals. Auto drops after 12 intervals above 112% of budget and recovers after 90 below 90%, with a two-second cooldown. The target defaults to 60 Hz. Set targetHz from the session, minimum for the Auto floor and overrides for explicit settings. Read settings.reason for floor-miss. Pass optional lamp indices and effect names to panel(). Use refreshReflection(frame, cut) to control probe refresh. Keep text, menus and input in logical display coordinates. The Office menu starts in Manual and selecting a scale restores Manual.

