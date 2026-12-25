# Saved graphics profiles and loading in 1.0.0

Office, Camera Study and Town Square read the saved graphics profile before loading models. Changes to graphics take effect during play. The next load uses the new profile. Resolution adjusts the display buffer independently. No profile replaces meshes, clips or textures. XR keeps its own quality controls.

| Graphics profile | Concurrent loading tasks |
| --- | --- |
| Manual | Existing game default (Office 4, Town Square and Camera Study 1) |
| Performance | 1 |
| Balanced | 2 |
| Quality | 3 |
| Auto | Starts at 3. Later sessions follow the active tier. |

A lower limit bounds simultaneous working sets. A higher limit can overlap network waits. Neither guarantees faster startup on every device. A session keeps the budget it started with so changes never interrupt active requests.

```js
import {LoadingSession} from '@morvillestudios/maverick'
import {PreviewQuality3D} from '@morvillestudios/maverick/production'
import {prepareGLB} from '@morvillestudios/maverick/render3d'

const quality = PreviewQuality3D.fromProfile(shell.settings.profile)
const loading = new LoadingSession(quality?.loading)
const url = quality?.glbSource('actor.glb', 'actor.glb.gz') ?? 'actor.glb'
await loading.run('boot', batch => {
  batch.task('actor', (signal, progress) =>
    prepareGLB(view, 'actor', url, {signal, progress}), false, lease => lease.release())
}).ready
// At teardown call loading.dispose() before view.dispose().
```

Only offer the optional gzip URL when it is available, smaller and decompresses to the exact same bytes. Performance and Balanced select gzip when the browser supports decompression. Quality avoids explicit inflation. Missing alternatives or decoder support use the original URL. A failed request still surfaces a loading error. The gallery only ships gzip for Celia and standalone exports only ship the ordinary file, so those games use the budget with their existing URL.

Verification used LoadingSession and prepareGLB with local Celia data and a recording viewport. Across four profiles, three tasks per session reached peaks of 1, 2, 3 and 3. All 12 registrations matched the original 29,014,940 bytes and all leases were released. This checks delivery and cleanup independently of GPU timing.
