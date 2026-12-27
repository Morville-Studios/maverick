# Cinemo migration to Maverick 1.1.0

Start with the 1.1.0 archive or install `@morvillestudios/maverick@1.1.0` after publication. All imports below are public package entries. Use one WebGL2 viewport for a camera bank. Keep Cinemo's shot plans, cut boundaries, timing, production assets and editing unchanged. Change one adapter at a time against the same 1.0.0 inputs. Keep the old adapters, manifest and lockfile together until Cinemo confirms the production comparison.

| Request | When to use it | Engine fixture result and scope |
| --- | --- | --- |
| [R01](CINEMO-11-CONTACT.md) | Use `sweepAnimatedSurfaces3D` for two deforming patches on a continuous interval | Found the curved crossing missed by the linear probe. Requires fixed topology and a guaranteed speed bound. A possible contact interval is not proof of penetration. |
| [R02](CINEMO-11-TRANSFORMS.md) | Set `Options.attachments` to joint space with a pivot for rigid wrist props | 280 panel comparisons against rigid controls passed. Keep world orientation for upright props. |
| [R03](CINEMO-11-CONTACT.md) | Use `solveBodyEffectors3D` to coordinate hands and planted feet | Tested reachable goals, priority and explicit unreachable residuals. Uses bounded root translation and two-bone chains. |
| [R04](CINEMO-11-CONTACT.md) | Use `gripTrack3D` to carry and transfer a prop between moving sockets | Passed hold, handoff, release and reverse sampling. Supply rigid sockets and keep one writer per channel. |
| [R05](#r05--two-times-from-one-video) | Use `GameVideo.snapshotAt` for independent screen images | Six decoded frame pairs matched the rendered panels. Requires known constant frame rate. |
| [R06](CINEMO-11-RECOVERY.md) | Recover the graphics session and rebind the camera bank | Two interrupted captures failed explicitly. Fresh retries matched all seven passes, IDs and shutter output. Restore host resources separately. |
| [R07](CINEMO-11-RECOVERY.md) | Enable `batchActorSkins` and `batchShadows` on eligible realistic scenes | With shadows, 200 draws fell to 152. Without shadows, 100 fell to 52. Passes matched byte-for-byte. Jittered views stay isolated. |
| [R08](CINEMO-11-TRANSFORMS.md) | Use `transformSpace3D` for points and vectors on scaled supports | Mirrored, nonuniform XYZ transform round-tripped. Rendered marker error ≤0.166 pixels. Reject singular scales. |
| [R09](#r09--reduce-indirect-light-grain) | Set `settings.indirect.denoise` for noisy bounce lighting | Lower local variation at 48 samples. This filter has no temporal history. |

## R05 · Two times from one video

Use `seek()` and `frame()` for one live surface. The next update reuses the canvas. Replace shared-canvas copying for simultaneous times with sequential snapshots on the same player.

```ts
import { GameVideo } from '@morvillestudios/maverick/production'

const player = await GameVideo.load(clipBlob, { loop: true })
try {
  const left = await player.snapshotAt(0, { fps: 24, signal })
  const right = await player.snapshotAt(0.5, { fps: 24, signal })
  const screens = [left, right].map((shot, i) => ({
    node: 'monitor' + i, width: shot.width, height: shot.height, items: [shot]
  }))
  bank.capture({ ...frame, screens }, panels)
} finally {
  player.dispose()
}
```

Supply a browser-decodable Blob or permitted URL, a caller-owned AbortSignal and existing monitor nodes. Each snapshot pauses playback and selects the middle of the requested frame. Keep the last completed image until the next successful result. A newer seek supersedes an unfinished one. Discard canceled results and release references to unused canvases. Retain timestamp-aware decoding for variable-rate media, custom time origins or unsupported codecs.

The [numbered clip test](../packages/render3d/test/render-video11.mjs) reads binary bars on a 160 × 96 VP9 clip and on both rendered panels. At 24 fps the six pairs were (0,12), (17,5), (0,6), (23,1), (12,0) and (1,0). This covers boundaries, fractional times, wrap and reverse. Canceling a seek left the completed snapshot intact and retry returned frame 3. The existing live video control also passed.

## R09 · Reduce indirect light grain

Keep existing direct lighting and camera choices. To try the optional depth-aware 5 × 5 filter on indirect light, set the panel's indirect settings as follows.

```ts
const indirect = { samples: 48, strength: 4, radius: 2, bias: 0.015, denoise: true }
const filteredPanel = { ...panel, settings: { ...panel.settings, indirect } }
```

Omit `denoise` to retain the original 3 × 3 filter. Compare fine details before adopting the wider filter. It reduces grain without accumulating earlier frames. It cannot resolve missing off-screen illumination.

[Orange sphere fixture](../packages/render3d/test/render-table-bounce.mjs) at 1920 × 1080 and 24 fps. Crop from (475,761), width 970, height 221. Subtract the indirect-off control before measuring the tabletop. Local variation measures the RMS red difference from four axial neighbors three pixels away. Warm spill measures mean added red minus added blue. Values use 8-bit channel units.

| Crop | Local variation | 99th percentile | Mean absolute red difference from 128 | Warm spill |
| --- | ---: | ---: | ---: | ---: |
| 48 samples | 0.4336 | 1.25 | 0.9917 | 23.05 |
| 128 samples | 0.3704 | 1.00 | 0 | 23.01 |
| 48 filtered | 0.3698 | 1.00 | 0.7752 | 22.96 |

The filtered crop reduced local variation by 14.7% and error against 128 by 21.8%. Static holds and repeated frames matched exactly after history reset. The camera and aim moved 4 mm per frame through frames 143, 144, 145, 146, 147, 146, 144 and 143. This checks repeatability on the fixture. Temporal shimmer in production remains unconfirmed.

Reproduce with `node packages/render3d/test/browser.mjs --render-suite=table-bounce --stability --pictures`. Inspect the separate `.artifacts/bounce-11-{tour,dense,filtered,off,soft}-crop.png` files. No timing qualification is implied.

See the [verification record](engineering/tasks/MAV-153.md) for the engine checks. Cinemo owns adoption and film regression.
