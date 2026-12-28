# Device Score for PC and VR

[Run the standalone test](https://maverick.morvillestudios.com/device-score/) · [Read browser capabilities and timing results](https://github.com/Morville-Studios/maverick/blob/master/docs/DEVICE-OBSERVATIONS-12.md)

Open **Town Square → Graphics → Device Score** after loading. Choose **Test device** for the screen or **Test in VR** in an immersive-capable browser over HTTPS. Face forward and stay still. Select cancels in VR. The test ends its own session. Cancel or close Graphics to stop. Changing settings clears results. Town Square pauses gameplay for the test and shows the device measurements alone until its own presets are calibrated.

Read each row separately. Grades increase from **F** through **E, D, C, B** to **A**. If a game needs CPU D, graphics D and memory E, a device with CPU E, graphics A and memory F falls short in CPU and memory. Try fewer simulated characters and smaller assets. For a graphics shortfall try Performance or lower resolution. Retest at the new settings. The warning never blocks play.

**E or higher** means E passed and there is no reliable upper limit. **Below F** means the lightest workload missed its target. **Unverified** means there is insufficient evidence. Background work, heat and refresh limits can affect results. Repeat in a quiet session. A short synthetic test cannot guarantee sustained gameplay.

## Add game requirements

Store the following versioned object with game metadata. These are illustrative grades, not measured requirements for Town Square. Each profile describes an exact mode, backend, drawing buffer and target frequency. VR uses the combined stereo framebuffer. A different profile needs its own measurements.

```js
import {mountGameShell} from '@morvillestudios/maverick'
import {validateDeviceRequirements, describeDevice, testDevice3D}
  from '@morvillestudios/maverick/production'
import {testHeadset3D} from '@morvillestudios/maverick/xr'

const requirements = validateDeviceRequirements({
  version: 1,
  profiles: [
    {
      profile: {mode:'pc', backend:'webgl2', width:1920, height:1080, hz:60},
      minimum: {cpu:'D', graphics:'D', memory:'E'},
      recommended: {cpu:'B', graphics:'C', memory:'C'}
    },
    {
      profile: {mode:'vr', backend:'webgl2', width:4096, height:2048, hz:72},
      minimum: {cpu:'C', graphics:'B', memory:'D'}
    }
  ]
})

export function addMenu(host, pause, resume) {
  const runner = test => async (signal, progress) => {
    pause()
    try {
      return describeDevice(await test({signal, progress}), requirements)
    } finally {
      resume()
    }
  }
  return mountGameShell(host, {
    title: 'Explorer',
    deviceScore: {
      run: runner(testDevice3D),
      runVR: navigator.xr ? runner(testHeadset3D) : undefined
    }
  })
}
```

For an existing shell add only the `deviceScore` option. Pause synchronously so the VR request starts within the click. Restore the prior gameplay state in `finally`. The PC default is WebGL2 at 1920 × 1080 targeting 60 Hz. Pass `width`, `height`, `hz` and `backend` for another screen profile, including WebGPU. Town Square uses its actual screen buffer. VR requires WebGL2, two tracked views and a reported refresh rate. Unsupported or interrupted tests produce no substitute score.

For custom UI use `compareDevice(score, requirements)` from `/production`. Inspect `status` (recommended, minimum, below or unverified), `below` and `unverified`. Scores remain local. The engine neither uploads them nor persists a device identifier.

## Measure before tagging

Capture representative demanding gameplay on the same device and profile as the benchmark, with the benchmark stopped. Record at least 30 complete frame intervals, simulation CPU times and valid GPU timings in milliseconds, plus peak extra live working bytes measured like the memory probe. Repeat for minimum and recommended presets.

```js
import {deriveDeviceRatings} from '@morvillestudios/maverick/production'

export function ratePreset(score, capture) {
  const {profile, framesMs, cpuMs, gpuMs, bytes} = capture
  return deriveDeviceRatings(score, {profile, framesMs, cpuMs, gpuMs, bytes})
}
```

Use the returned grades as candidate tags. Validate on representative devices near each threshold before shipping. The calculation uses the lowest passed tier whose measured cost and all higher passed costs cover the game demand. Unstable captures, mismatched profiles, missing GPU measurements and demand beyond the tested range cannot be calibrated. Leave those tags unverified. Recheck after substantial content or rendering changes.

## Version 1 workload

| Resource | F → A | What is tested |
| --- | --- | --- |
| CPU | 32, 64, 128, 256, 512, 1024 | Moving sphere collisions per update, with 12 bodies displayed |
| Graphics | 12, 24, 48, 96, 192, 384 | Lit spheres, with 512 px shadows from C |
| Memory | 1, 2, 4, 8, 16, 32 MiB | Extra typed data touched every 4 KiB per update |

Each stage warms up for eight frames and measures 32 intervals. The 95th and 99th percentiles must stay within 115% and 150% of the target interval. CPU updates must stay within 50% at p95. When at least 30 GPU timings are available, GPU p95 must stay within 90%. Otherwise the graphics grade measures frame delivery only. If even graphics F misses, late frames alone cannot establish a CPU or memory limit.

Each resource stops at its first miss. Lower `memoryLimitBytes` to cap the extra working set below 32 MiB. This cap excludes renderer and game overhead. The test measures responsiveness under memory load. It cannot measure free system RAM, graphics memory or the maximum asset size. It never seeks an out-of-memory crash.
