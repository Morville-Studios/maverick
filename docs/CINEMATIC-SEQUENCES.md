# Cinematic lighting and sequence checks

[Using Maverick](USAGE.md) · [AI integration guide](AI-GUIDE.md) · [All package imports](USAGE.md#choose-an-import)

Open After School in the demo gallery. Raise **Anime rim light** to add a sunlit edge to foreground silhouettes in the anime camera. **Shadow strength** adjusts sunlight shadows. Select Late sun for cascaded shadows, which spend more of the shadow budget on the foreground. Choose Graphics → Shadows to disable sunlight shadows across cameras.

Use **Test render** to measure a 720p, 1080p or 4K run on the current device. The 6-second scene repeats for longer tests. Stop and resume in the same dialog. Starting a different resolution or duration resets the test. The test reads frames and discards them. It does not encode a video. Preview milliseconds are the CPU time spent submitting a draw. Render test fps includes reading pixels back, checking them and yielding to the browser.

## Saving a sequence from an application

Use the cinematic entry of Maverick 0.12.0. The application supplies the scene, camera panels and a writer. Keep only one frame in flight and await storage before acknowledging it.

```js
import {captureTake} from '@morvillestudios/maverick/cinematic'

viewport.resize(1920, 1080, 1)
const result = await captureTake({
  bank, width: 1920, height: 1080,
  start: checkpoint.next, end: 1440, rate: {numerator: 24000, denominator: 1001},
  channels: ['beauty', 'depth', 'motion'],
  signal: controller.signal,
  sample: (index, seconds) => sampleTake(seconds),
  write: frame => storeFrame(frame),
  progress: report => saveCheckpoint(report.next)
})
```

Use createCameraBank(viewport) from the same entry for bank. Return {frame, views, cut} from sampleTake. Keep camera IDs stable and set cut to true on the first frame after each camera cut. Motion starts at zero for a cut or a new camera. Resuming motion output samples one preceding frame to reconstruct movement. Keep sampling free of playback events. Each writer receives audioStart and audioEnd in samples at 48 kHz by default. Use captureSequence when supplying your own rendering function.

Frame numbers start at zero and end is exclusive. Resume from the last saved next index with identical inputs, output settings and time base. Make storage idempotent because a checkpoint failure can cause the same frame to be sent again. The writer receives all requested passes for one frame together. Four bytes per pixel means about 32 MiB per 4K pass before any encoding or GPU buffers. The bytes reported count uncompressed completed frames for this invocation. Cancellation takes effect between samples, passes or frames. It cannot interrupt an in-progress GPU readback or write.

Camera settings accept rim from zero to one and rimColor as a 24-bit RGB number for anime. The default strength is zero. Directional shadow controls are shadowStrength (zero to one), shadowBias (−0.01 to 0.01) and normalBias (zero to 0.1 metres). Values apply only during that panel's beauty draw.
