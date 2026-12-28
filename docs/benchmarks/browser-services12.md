# Browser services for 1.2.0

[PERF-11](../SPEC-1.2.0.md) evaluates optional browser services. This fixture runs on demand, outside the game and the package startup path. It adds no player dependencies, hosting headers or automatic permissions. Keep the existing Three.js renderer, portable playback and per-game storage choices.

## Reproduction

Build with `npm run build`. In the [CI browser environment](../../.github/workflows/ci.yml) run `NODE_PATH=/tmp/pw/node_modules node tools/qa/browser-services12.mjs chromium firefox webkit`. Each browser uses a fresh profile on localhost. The [runner](../../tools/qa/browser-services12.mjs) prints one JSON record per browser. It fails on an incorrect output, uncaught page error, missing control or timeout.

The [controlled operations](../../tools/qa/service-probes12.mjs) call the compiled engine. Each operation runs once, then runs with a synthetic `SecurityError` before accessing the service. The second path verifies fallback behavior without modifying a player's permission settings. Unsupported service checks also use that fallback. The [recorded measurements](browser-services12.json) include status, operation detail, elapsed milliseconds and denied-path milliseconds. The measurements use `RuntimeDiagnostics.timeAsync` and include asynchronous waits and cleanup. Zero can reflect clock resolution. Do not use these individual checks as throughput, hardware qualification or speedup claims. Changes to the runtime would need [matched trials](../adr/0069-runtime-efficiency.md).

## Recorded behavior

Windows headless browsers under Playwright 1.66.1 completed 45 checks. All 45 additional synthetic denials chose their documented alternatives. The counts describe each specific operation below. For example, the WebTransport test verifies refusal of an insecure URL and makes no connection.

| Browser | Direct checks | Checks using alternatives | Synthetic denials handled |
| --- | ---: | ---: | ---: |
| Chromium 161.0.8219.4 | 15 | 0 | 15 |
| Firefox 162.0.1 | 15 | 0 | 15 |
| WebKit 27.2 | 8 | 7 | 15 |

In this WebKit build, OffscreenCanvas, WebCodecs, offline Web Audio, AudioWorklet, WebTransport and WebRTC checks reported unavailable. Its origin-private storage operation raised `UnknownError` twice in fresh profiles. The probe preserved that outcome and verified the in-memory byte fallback. No cause was inferred. Do not project these results onto Safari, headsets or phones.

Keep service registration and file access outside first play. For example, even this tiny service worker took 142–280.1 ms to activate, acknowledge and unregister in these busy test environments. This is a single observation per browser, unsuitable for setting a production budget.

## Choosing services

| Service | When to use and what costs time or memory | If unavailable or denied |
| --- | --- | --- |
| OffscreenCanvas | Prepare an isolated swatch or preview. The check transfers an 8×8 surface into a bitmap and validates a pixel. A surface, transfer and readback have a cost. This check uses the main thread. | Verify the same pixel on a normal canvas. Keep the game's renderer. |
| ImageBitmap | Use `snapshotScreenImage` for an independent frame. The copy retains pixel storage until closed. | Draw the original canvas directly before reuse. |
| WebCodecs | Inspect timestamps and frame colors when a host already has video frames. The check creates and closes a frame and queries VP8 support separately. Codec availability and decoding cost need a real clip. | Use an existing canvas source for screen content. Do not assume VP8. |
| Web Audio | Mix buses with `createMixerGraph`. This offline graph evaluates 1,024 mono samples at 48 kHz and checks a known gain. | Leave media paused and let the user resume after permission. |
| AudioWorklet | Consider for custom processing absent from native nodes. A pass-through processor incurs module and node setup before the same offline mix. | Keep the ordinary graph, or remain silent if audio is unavailable. |
| IndexedDB | Use `openSaveSession` for revisioned saves. Opening a database and committing three transactions incur storage waits. | Exercise a memory-backed `SaveManager`. Tell players their data is session-only. |
| Origin-private storage | Consider scratch files for replaceable cache entries. Opening, writing, reading and deleting 6,656 bytes checks file access. Quota capacity remains unknown. | Hold the payload in memory subject to budget. Re-fetch after eviction. |
| Service workers | Use packaged offline delivery when requested. The probe installs a temporary scoped worker, waits for activation and acknowledgment and unregisters it. Startup and invalidation have lifecycle costs. | Fetch directly online. See [offline reload](../../tools/qa/delivery-browser.mjs) and [cached asset reads](../../tools/qa/browser-delivery11.mjs) for separate offline checks. |
| Web Locks | Coordinate optional cache writers across tabs. The probe tests immediate rejection of a competing exclusive request. A waiting lock could stall work. | Keep save revisions in IndexedDB transactions, with a session-only fallback. |
| Compression Streams | Prefer a supplied gzip variant on suitable `PreviewQuality3D` profiles. The probe compresses and inflates repetitive bytes and checks byte equality. Both input and output are resident. The ratio does not predict GLB sizes. | Choose the original source. |
| Resource Timing | Measure same-origin asset loading. Includes one local request and a resource entry lookup. Cross-origin details can be restricted. | Time the request explicitly and leave network phases unknown. |
| Navigation Timing | Read the DOM interactive timestamp for startup diagnostics. This measures reading an existing entry after navigation. | Use elapsed local time and omit unseen phases. |
| PerformanceObserver | Subscribe during diagnostics only. A local request and asynchronous callback incur delivery and queue overhead. Disconnect after the measurement. | Time explicit operations and retain no observer. |
| WebTransport | A datagram or stream transport needs a compatible secure server, framing and ordering rules. The probe tests rejection of an insecure URL only. | Select an existing host WebSocket if available or local play. |
| WebRTC | For peers, signaling and connection setup precede gameplay. Create and close an ordered data channel and check that `browserGamePipe` rejects it before opening. | Select an existing host WebSocket if available or local play. |

The transport fallbacks check API selection only. The prior [G068–071 multiplayer evidence](../engineering/tasks/MAV-150.md) covers connected WebSocket and WebRTC paths, ordering and reconnection. Reuse those paths for authoritative games. No HTTP/3 endpoint, live transport latency, camera, microphone, speaker output, physical device or user permission prompt was involved.
