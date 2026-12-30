# MAV-164 · R13-02 long exposure recovery

29 December 2026 · Engine QA only. Inspected the installed 1.3.0 archive with Three.js 0.180.0, camera bank capture and graphics session recovery, the [original short test](../../../packages/render3d/test/render-take12.mjs), and Cinemo's read-only 1.2.1 recovery receipt and delivery check. The existing public APIs support interruption, cancellation and recovery. Host code owns replay policy, production assets and encoding. No library, control, package or application change is proposed.

Keep the original test intact. Use its numbered source, independent video snapshots, screens, LUT, seeded particles, camera bank and WebGL context-loss test method. Extend to 240 frames at 24 fps, two 160 × 180 panels, 0.125 and 0.375 second offsets, particle seed 14, shutter seed 12 and three samples. Interrupt at sample two of frame 239. For direct measurement use a full restart, preserving absolute shot times. Record repeated frames and wall time, including replay work. Repeat cancellation at the same point without retry. Require an untouched destination on both interruptions. Match each recovered exposure and all eleven engine control outputs. A separate production hash comparison needs the exact film, metadata and encoding.

## Installed result

The [long test](../../../packages/render3d/test/render-take13.mjs) passed in Edge 159.0.4402.78, WebGL2 with the installed 1.3.0 archive. Set `MAVERICK_RENDERER_DIST` to the installed `dist/render3d` directory and run `node --experimental-websocket packages/render3d/test/browser.mjs --render-suite=take13`. The original `take12` test is unchanged.

| Attempt | Submitted | Complete | Time including teardown |
| --- | ---: | ---: | ---: |
| Uninterrupted | 240 | 240 | 9,085.6 ms |
| Loss at frame 239 | 239 | 238 | 7,381.3 ms |
| Full replay | 240 | 240 | 9,610.7 ms |
| Cancellation at frame 239 | 239 | 238 | 8,044.5 ms |

Replacing the lost session took 18.8 ms. The replay repeated 238 completed frames and finished the interrupted exposure 9,440.1 ms after restarting. The complete loss, recovery and replay path took 17,010.8 ms versus 9,085.6 ms uninterrupted. This is one measured full-restart policy. Each attempt includes setup of the bank, emitters and LUT, readback, exposure hashing and teardown. The two completed runs also captured all passes at the interrupted index. The 24 numbered source images were decoded and checked once before timing. No film encoding is included.

All 240 recovered exposure hashes and shutter times matched the uninterrupted control. Both interrupted calls left every target byte untouched. Cancellation returned AbortError, with no further submission or session recovery. The 11 SHA-256 values below were generated on the uninterrupted run and compared directly against the recovered frame. These scope the result to Maverick’s engine fixture. Cinemo owns production verification against its separate film-specific receipt.

| Engine control output | SHA-256 |
| --- | --- |
| exposure RGBA | `b0f8c4396ae0fb13b2c26eb54752c7321c13e055dd4b23b2ea5a5cff644a1c7a` |
| frame.json | `6eeb68a7584aa3646d93d9897cbedddef7c358df353e89036837ae04c4854651` |
| beauty.rgba | `f3a31a93592d94a985bd05dbaf8dccda5b2b40d42653c49f14ba00e187ae2384` |
| alpha.rgba | `1516b21572cdecd2baad775e49c4a2d235b7ce37c9692d90df6b9e0df92f820c` |
| depth.rgba | `e7379db1e1ae1e948afb9af520cdee3b5453866fb552caf6f4de22e4889fb581` |
| normal.rgba | `279120456f801441b862bb9e010a9e2f78040e373f7cf4739aae180812794f0a` |
| id.rgba | `923a0d0aced391233abe2efbce008574a95d2944e3a2358aac7dd0a3028f0858` |
| objects.json | `47ed9985989f6ab4b0be59990467e2797b8b1cd08f76eac4358f9388c1f6dca4` |
| ids.json | `b22699fd210fe12c3b0b07710040d09126fb93656c2a4345507a4ea6feed1942` |
| shadow.rgba | `ba06e8247520bfad06d7ff52f218981c7dcba6e991de84c393f01ab45bca55ef` |
| motion.rgba | `ef411d52093515243492ba25567bb21899eafd38938e74b3354a4b8b1353824f` |
