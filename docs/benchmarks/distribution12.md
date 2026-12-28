# Package and startup comparison

The release candidate has SHA-256 `794c1d0e538d348bcb51107c3533743ac30f0926015de08ed8983df4892fe385`. The control is the [published 1.1.0 archive](baseline-120.json). The candidate changes include fixed-input replay, Room state, playback diagnostics, compatibility, developer analysis, new declarations and the benchmark CLI. No Rust binary or extra production dependency ships.

| Bytes | 1.1.0 | 1.2.0 | Change |
| --- | ---: | ---: | ---: |
| npm archive | 850,994 | 908,649 | +57,655 |
| Installed package files excluding Three.js | 3,425,860 | 3,672,854 | +246,994 |
| Blank through first play | 641,482 | 649,208 | +7,726 |
| Room through first play | 781,798 | 794,134 | +12,336 |
| Blank all JS | 1,093,591 | 1,120,435 | +26,844 |
| Blank all JS gzip | 307,753 | 315,478 | +7,725 |
| Room all JS | 1,449,382 | 1,484,528 | +35,146 |
| Room all JS gzip | 447,695 | 460,030 | +12,335 |

Startup counts gzip HTTP bodies including the test monitor and loading image through the first gameplay draw. It excludes browser headers. Both games requested HTML, one JS entry and the logo. Room also requested room.json. The logo alone accounted for 346,849 compressed bytes. The JS sums include deferred chunks but exclude the logo. The IDE's independent 1.1.0 evidence used other game bundles. Its Blank 1,071,409 / 297,203 and Room 2,010,634 / 597,916 totals are context only. Never subtract the IDE numbers from these results.

The Blank graph includes no unused accelerator. The same games ran with workers denied, no isolation headers and scripts restricted to the same origin and the fixture's explicit inline scripts. The installed candidate also blocked unused chunks on the strict replay. [The checks](../../tools/qa/npm-game.mjs) inspect module IDs inside hashed bundles. Measured growth was 1.20% and 1.58% through first play.

## Approved limits

The owner approved growth of up to 10% for the archive and installed package and 5% for each starter through first play. [The release checks](../../tools/qa/distribution-budgets12.mjs) hold the original 1.1.0 control fixed. Fractional bytes round down. The archive limit is 936,093 bytes, installed files 3,768,446 bytes, Blank 673,556 bytes and Room 820,887 bytes. Both the ordinary and restricted startup must pass. The [boundary tests](../../tools/qa/startup12.test.mjs) accept each exact limit and reject one additional byte. Approval is required to change the reference or increase a limit.

## Reproduce

Use two isolated directories, each containing an archive with npm's default filename and a clean local installation of that archive. Run from the repository root.

```sh
node tools/qa/distribution12.mjs CONTROL control.json
node tools/qa/distribution12.mjs CANDIDATE candidate.json control.json
```

Each run creates a new generated Blank game, then activates the Room entry with the installed starterRoom. The reports include requested paths, compressed and raw sizes, loaded entry files and the contributing module lists. Use the same Node version, bundler, starter source, loading image and browser for both. Local reports for this run are .artifacts/v120/startup-original.json and .artifacts/v120/startup-ship12f.json.
