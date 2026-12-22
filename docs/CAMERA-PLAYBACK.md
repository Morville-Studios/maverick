# Playing a shot with Maverick

Use `@morvillestudios/maverick` 0.13.0 or later. The app owns the shot list, cast, cuts, dialogue, captions, grade and encoding. Maverick renders the supplied performances and settings on one viewport. The [camera study](../examples/spatial/cinema/main.js) shows camera motion, warmth, edge protection and surface paint with a moving cast.

## Sample a camera in seconds

```js
import {createViewport} from '@morvillestudios/maverick/render3d'
import {createCameraBank, cameraTrack3D, temperatureFromWarmth}
  from '@morvillestudios/maverick/cinematic'

const view = createViewport(document.querySelector('canvas'), {studio: true})
view.resize(1280, 720)
const bank = createCameraBank(view)
const shot = cameraTrack3D({
  id: 'portrait', rect: [0, 0, 1, 1],
  position: [0, 1.52, 3], target: [0, 1.52, 0], fov: .7,
  settings: {
    aperture: 2.1, depthAwareFocus: true,
    temperature: temperatureFromWarmth(.25), detail: true
  },
  surfaces: {Hair: {anisotropy: 0}}
}, [
  {at: 0, lens: 42, focus: 3, dolly: 0},
  {at: 1, focus: 2.8},
  {at: 2, lens: 55, focus: 2.6, dolly: .4}
], {space: 'camera'})

// Supply a Frame3D sampled at the same time for every panel.
function preview(frame, shotSeconds) {
  bank.render(frame, [shot(shotSeconds)])
}
```

- Use a distinct ID and rectangle per panel. Sample time relative to the shot start. Keys must be sorted. A field with no key at this instant interpolates between its own neighboring keys. The outgoing key selects `smooth`, `linear` or `hold`. Lens uses millimetres, roll uses degrees and distances use metres.
- For existing Cinemo framing use `space: 'world'`, `precision: .001`, and explicit zeros for omitted truck, rise and dolly on **each** legacy key. Truck adds X, rise adds Y and dolly subtracts Z. Pan and tilt shift the target along X and Y. Pass the original linear flag as `ease: shot.linear ? 'linear' : 'smooth'`. Camera space uses the initial view axes.
- For a moving target supply a pure `targetAt(seconds)` in world space. With positive `damping` in seconds the sampler reconstructs its recent path. Cache expensive pose samples. A `limitDistance(target, desired, seconds)` callback can return the available distance to an obstruction. Use `undefined` for an unobstructed view. Choose either keyed focus distance or `focusOn` following an actor joint.
- Existing temperature values continue to use the legacy grade scale with 6500 neutral. Convert a normalized warmth slider once at the application boundary. Positive values warm the image. Physical light Kelvin settings are separate. Keep old grades as saved until the director approves a conversion.
- A supplied light list replaces studio lamps by default. Select panel `lightMode: 'append'` to keep both. Use the actual source material name for a surface override. For example, reduce anisotropy on a reflective hair material while preserving armor. For anime, enable `settings.brushSpace: 'surface'` and set `brush`, `ink` or `inkWidth` per material. UV seams and missing UVs merit visual review.

## Put graphics on the finished exposure

```js
const target = {width: 1280, height: 720, rgba: new Uint8ClampedArray(1280 * 720 * 4)}
const captions = {width: 1280, height: 720, items: [{
  x: 120, y: 598, width: 1040, height: 90, text: 'Last train  •  終電',
  font: '32px sans-serif',
  textStyle: {align: 'center', lineHeight: 40, overflow: 'ellipsis',
    outline: {width: 2, color: '#101827'}, shadow: {color: '#101827', blur: 3, x: 0, y: 2}}
}]}

async function renderFrame(index, frameAt, signal) {
  return bank.expose({
    frame: index, rate: 24, start: 48, end: 96, count: 8,
    finalScreen: captions, target, signal
  }, seconds => ({frame: frameAt(seconds), views: [shot(seconds - 2)]}))
}
```

Here the shot covers movie frames 48 through 95. Start and end are frame numbers. The callback receives movie seconds. Keep world graphics that should blur inside the frame. Build sharp titles once at output time and pass them in `finalScreen`. An ordered array of passes can use different design sizes. Load fonts before drawing. Use `layoutScreenText` with the same font measurement to check clearance. Use `safeAreas` to fit a landscape image in a portrait frame.

Use a target matching the drawing buffer. Consume or copy its pixels before another exposure reuses it. Mark a changing image as `dynamic: true`. OffscreenCanvas and VideoFrame are borrowed. Await the exposure before closing a VideoFrame in a finally block. A canvas can supply a decoded image where VideoFrame is unavailable. Cancellation is checked between samples. Dispose the camera bank before the viewport when the session ends.

## Keep continuous motion through edits

Use `ParticleEmitter3D` from `/production`. Create it once for a continuing effect and sample `update(sceneSeconds, worldPosition)` at every shutter sample. Use a posed socket position for a moving emitter or capture the impact point once for a stationary burst. An optional second constructor argument supplies a unique capture ID. Read the sampled position, age, start and cycle with `sampleAt(slot)`. The ID pass labels each slot with that prefix and its index. Capture a motion reference before changing time. A respawn has no prior trajectory. Call `restart(cueStartSeconds)` for a new cue and dispose ended emitters. Reconstruct the active cues and clear absent LUTs on every seek.

Use `timedTravel3D(from, to, {duration, ramp, stride, yaw})` for authored marks. The returned sampler gives world position, yaw in radians, distance and stride cycles. Multiply cycles by the clip period in seconds if needed. Supply one source of root movement. For audio-synchronized preview, construct `mediaClock({now: performance.now(), seconds: 0, rate: 24})`. Call `sample(animationTimestamp, performance.now(), mediaSeconds)`. Omit media seconds when muted. Keep media time continuous across loops or explicitly call `seek(seconds, performance.now())`. For export, use the exact frame clock.
