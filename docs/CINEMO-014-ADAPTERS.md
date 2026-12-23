# Cinemo migration · loading, crossings, lamps and attachments

[MAV-146](engineering/tasks/MAV-146.md) C1 and C5. The reference was the Cinemo working tree with published 0.13.0 installed from its lock. A disposable copy used the proposed adapters. A separate local package rehearsal used the new renderer. Keep the existing host adapters available for rollback until the final package passes full release checks.

## What to replace

| Host location | Replacement and measured evidence | What Cinemo keeps |
| --- | --- | --- |
| src/viewport.ts · mount | Replace manual fetch, parse and clip validation with `prepareGLB(view, id, modelUrl(id), {signal, clips: expected})` from /render3d. Real Maya GLB aborts during fetch and embedded texture parsing, missing clip, same-ID retry and double release passed the browser probe. Loading recovery, four distinct cast reads, scene switches, imported GLB and project round trip passed in the production build. | Keep the visible model ID set per viewport, clip requirements, progress and recovery UI. Progress reports bytes arriving, not an exact parse boundary. Map the new error messages for display. Use lease.release for early unload. Dispose the viewport on mount failure or teardown. No shared GPU cache across viewports is implied. |
| src/stage.ts · performanceAt crossing branch | Use /cinematic timedTravel3D with ramp zero, duration end minus start, initial yaw atan2(dx,dz), stride scale times 3.1 for run or 1.31 for walk, and cycles times pace for motion seconds. Both Night Desk takes had zero maximum error for 324 samples each including reverse, endpoints, diagonal and stationary paths. | Keep the crossing interval, clip selection, pace, visibility, reaction and cue overrides. Reject invalid durations before sampling. Destination cues already use the helper. |
| src/cinema.ts · cinematicPanel | Derive active spot, area and sky from /cinematic studioLights. Retain that order and omit the inactive point. Keep an explicit spot target of [0,1,0] for saved state comparisons. Four 640 × 360 crossing captures with shadows had zero changed RGBA channels. Append mode with only extra points also matched these probes. | Keep practical 3400 K, rim, animated set lights, saved temperatures and artistic choices. Append preserves preset order, which differs from the explicit list. Do not append the base lights twice. |
| src/viewport.ts · attachment and sampleFrame | Replace scale and child count matching for positioned props with named roots in the new camera bank options. Two identical groups appeared before the authored nodes and followed independent hand joints. Existing ParticleEmitter3D instances already support independent restart times. | Keep the mug node ID, grip angle, joint, offsets, event start, world mark, continuity and expiry choices. Preserve effectCue. A single legacy attachment remains supported. |

## Two named props and independent effects

```ts
const attachments = [
  {node: "cup", actor: performer, joint: "hand_l", offset: [0, .02, 0]},
  {node: "pen", actor: performer, joint: "hand_r"}
]
bank.render(frame, panels, {attachments})
```

Use the same options for capture, motion reference and each shutter sample. Set the desired rotations and sizes in the frame. Offsets are in world metres. Keep each list and frame immutable. For rigid model assets use the existing actor attachedTo binding. The new selector addresses root scene nodes. Do not combine the single and multiple formats. Duplicate bindings, unknown root IDs, nested nodes and missing joints throw.

For each independently timed effect attach one emitter to the view and call `emitter.restart(startSeconds)` when assigning its cue. In the camera bank's beforeDraw callback update the emitter using the sample's absolute seconds and evaluated joint position. Set loop false for a finite burst. Dispose each emitter on teardown.

Aftermath at 17.25 s, The Last Bell at 13.125 s and Last Stand at 44.92 s used seeds 509, 510 and 537. Two prop bindings and two offset clocks passed fresh, reverse, restart and post-expiry checks. Maximum observed origin error was below 0.00000017 m. This is a targeted pose and particle comparison. It does not certify full-film delivery.

## Combined migration on 0.14.0

The first combined trial matched four lighting images but changed the serialized state of all 139 shots. The spot pointed at the right place, yet the preset left its target implicit. Keep the explicit target in the host adapter when replacing the old list. This preserves both the direction and the data that Cinemo compares. No engine default changed.

```ts
const preset = studioLights({key, window: windowLight, fill})
for (const kind of ["spot", "area", "sky"]) {
  const lamp = preset.find(l => l.kind === kind)
  if (!lamp?.intensity) continue
  if (kind === "spot") panel.lights!.push({...lamp, target: [0, 1, 0]})
  else panel.lights!.push(lamp)
}
```

With that correction, the disposable Cinemo project used prepareGLB, timedTravel3D and studioLights together. The local build and 69 tests passed using the installed archive check in place of the registry assertion. All 139 shots, 7,005 states each way and 142 controlled renders matched, including 84 shared controls. Maximum travel difference was zero. Loading recovery, cast editing, project reopening, the crossing and lamp comparisons, named attachment and effect probes passed. The attachment probe exercises two props separately from the three source replacements.

### Full film comparison

With all three replacements active, both sets of ten films were freshly exported using the passing bay archive of 0.14.0. FFmpeg matched every one of 13,230 decoded frames against the corresponding 0.13.0 treatment. All 20 decoded audio tracks and the separate fixed PCM checks matched. The packet checks covered 23,752 audio packets. All 420 capture sample times were correct. The library and original player passed. The cinematic comparison page had a [Play and Pause race](CINEMO-014.md#comparison-player-cancellation) independent of the exported media.

Cinemo can trial removing the manual fetch and clip loop, the crossing calculation and repeated base lamp definitions together after preserving the explicit target. Keep the existing scene choices, cast ownership, project identity and display error handling. This run did not migrate other creative controls or authorize removal of the old path. Check the installed release with Cinemo before rollout.

## Reproduction

Use a private disposable Cinemo snapshot with dependencies installed, source assets, cinematic projects, both Night Desk sample ZIPs and studies/maverick13. Keep the original repositories unchanged. In the disposable root, copy cinemo-adapters.mjs, cinemo-public.mjs, cinemo-effects.mjs and cinemo-controls.mjs from Maverick tools/qa. Use PowerShell 7.4 or newer, set $review to the private Maverick 0.13 review folder and $archive to the path of the original Maverick review.zip. Keep the private references outside the output folder. Preserve each original host file next to the adapter. The adapter generator reads only the referenced source and prints a proposed version for this snapshot.

```powershell
foreach ($file in "stage.ts","viewport.ts","cinema.ts") {
  if (Test-Path "src/original-$file") { throw "Use a fresh snapshot" }
  Copy-Item "src/$file" "src/original-$file"
  node cinemo-adapters.mjs $file > "src/candidate-$file"
  if ($LASTEXITCODE) { throw "Adapter mismatch" }
  Copy-Item "src/candidate-$file" "src/$file"
}
if (-not (Select-String -Path studies/maverick13/public.mjs -Pattern "prepareGLB" -Quiet)) {
  Add-Content studies/maverick13/public.mjs 'export {prepareGLB} from "@morvillestudios/maverick/render3d";'
}
npm run build
node verify-loading.mjs
node verify-cast.mjs
node cinemo-public.mjs
# Run the following with the candidate package supporting named attachments.
node cinemo-effects.mjs
node --experimental-strip-types studies/maverick13/shots.mjs "$archive" shots.json "$review/C-shots.json"
if ($LASTEXITCODE) { throw "Shot comparison failed" }
$env:REVIEW_OUT = Join-Path (Get-Location) ".artifacts/migration-controls"
node studies/maverick13/controls.mjs
if ($LASTEXITCODE) { throw "Render controls failed" }
node cinemo-controls.mjs "$review" "$env:REVIEW_OUT/controls-all.json" shots.json
if ($LASTEXITCODE) { throw "Shot coverage or render comparison failed" }
```

Keep output logs private. Revert by returning to the original snapshot and lock. Use separate disposable installs for baseline and candidate. Confirm the final candidate and registry release independently.
