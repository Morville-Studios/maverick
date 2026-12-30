# R13-19 / R13-22 · Isolated starter verification

## Evidence plan · 29 December 2026

The [compiler and bundle decision](MAV-164.md#r13-22--baseline-and-decision-29-december-2026) covers the installed release toolchain, upstream, support, licensing, migration and alternatives. Keep the original generated fixtures and ceilings. The IDE lock selects TypeScript 5.8.3 and Vite 8.4.4. The matched experiment specifically requires Vite 8.4.6. No consumer edits or tool upgrades. The existing measured fixtures resolve the package upward and cannot establish independent installation. Use new scratch copies without node_modules or dist, the original 1.3.0 pin, a [lockfile](https://docs.npmjs.com/cli/v10/configuring-npm/package-lock-json/) resolving to the packed tarball with verified integrity and [npm ci](https://docs.npmjs.com/cli/v10/commands/npm-ci/) offline. Inspect the installed package, MCP exclusions, type checks, project checks and all generated chunks against the same criteria.

Use the project's existing Edge DevTools approach with [software WebGL](https://chromium.googlesource.com/chromium/src/+/HEAD/docs/gpu/swiftshader.md) only on trusted generated local games. Serve production output over loopback without the IDE. Require actual presentation after loading, no page errors and no network dependency on IDE services. A static HTML check cannot establish runtime startup. Use a separate bundler probe to exercise retained initialization and removal of unused exports without editing the engine. No visual, hardware or performance acceptance. No public npm claim. Discard scratch copies independently of the release.

## Results · packed candidate

**13/13 clean installs, project checks, TypeScript checks, production builds and launches passed. All 39 size checks passed.** These results apply to the 1.3.0 archive with SHA-256 `82bb51502cf2054ad9c44b656587c3c2c5ef76958386cd6d729b5586b672ec8e`. Repeat against the exact public installation after publication. Recheck the candidate if distribution contents change.

Windows, Node 22.12.0, npm 10.9.0, TypeScript 5.8.3, Vite 8.4.6. The default sandbox npm cache lacked metadata. Used the existing compact trial lock with the repository's locked TypeScript and copied integrity-addressed cache entries into a dedicated scratch cache. Each game's scratch lock resolved the exact 1.3.0 pin to the local archive. Ran npm ci offline with dependency scripts disabled, checked SHA-512, local package directory, installed manifest and cinematic rendererVersion3D, then npm run build. Root Game imports succeeded via ESM and CommonJS in each fixture. No MCP or IDE package in any game lock. Across 504 original input files, manifests matched structurally and the other files matched byte for byte. The hash-specific transform was disabled. No installed package files were changed.

The original plain and optimized 1.2.1 measurements and clean 1.3.0 builds below each show **largest JS chunk / all JS including lazy chunks / sum of individually gzipped JS bytes**. Use [the original fixed ceilings](MAV-164.md#r13-22--baseline-and-decision-29-december-2026) for pass or fail. The repeated optimized 1.2.1 build varied by at most 17 bytes from those ceilings. The clean 1.3.0 builds matched the compact trial's raw counts and differed by at most two gzip bytes.

| Game | 1.2.1 plain | 1.2.1 optimized | 1.3.0 clean |
| --- | --- | --- | --- |
| room-starter | 385648 / 2049465 / 610792 | 385648 / 1801421 / 539708 | 385648 / 1733421 / 523167 |
| blank-starter | 370263 / 1098145 / 305175 | 308813 / 947611 / 260869 | 308760 / 880856 / 245226 |
| blank-title | 370263 / 1098998 / 305401 | 308813 / 948464 / 261095 | 308760 / 881709 / 245451 |
| starter-starter | 370275 / 1099005 / 305546 | 308813 / 948472 / 261238 | 308760 / 881711 / 245595 |
| starter-title | 370275 / 1099858 / 305764 | 308813 / 949325 / 261456 | 308760 / 882564 / 245813 |
| platformer-starter | 370302 / 1098977 / 305519 | 308813 / 948434 / 261221 | 308760 / 882142 / 245714 |
| platformer-title | 370302 / 1099830 / 305706 | 308813 / 949287 / 261408 | 308760 / 882995 / 245900 |
| top-down-starter | 370302 / 1099033 / 305538 | 308813 / 948490 / 261240 | 308760 / 882198 / 245733 |
| top-down-title | 370302 / 1099886 / 305731 | 308813 / 949343 / 261433 | 308760 / 883051 / 245926 |
| isometric-starter | 370273 / 1102330 / 306700 | 309061 / 971663 / 268142 | 309008 / 903309 / 252119 |
| isometric-title | 370273 / 1103183 / 306904 | 309061 / 972516 / 268346 | 309008 / 904162 / 252323 |
| visual-game-starter | 372976 / 1119233 / 309633 | 308813 / 995078 / 272418 | 308760 / 955003 / 264100 |
| visual-game-title | 372976 / 1119231 / 309635 | 308813 / 995076 / 272419 | 308760 / 955001 / 264101 |

**Launch evidence.** A loopback server served only the generated dist files. Edge 159.0.4402.78 at 800 × 520 reported SwiftShader through WebGL2 on all 13 pages. Each showed the shell, dismissed loading, presented a nonzero canvas and continued issuing draw calls. No page errors or IDE requests. The pre-integration run needed a fresh process after nine launches. The integrated archive completed all 13 in one run. The checks establish startup, excluding gameplay completion and performance qualification.

**Retained initialization.** Two Vite 8.4.6 probes used the installed ESM entry with no game configuration or transforms. Each extended one class. The FixedReplay subclass recorded one update and replayed it, advancing x from 1 to 2. The GamepadCheck subclass tracked one simultaneous press. The opposite class's unique implementation marker was absent in each case. Both retained forward and reverse GameLogLevels and GameMouseButtons initialization. All 13 starter outputs omitted the unused replay marker. All 12 non-Room outputs retained the Game initialization marker. Room uses the direct simulation entry.

Local receipts under .artifacts/r13-verified-starters include check.mjs, builds.json, launch.mjs, per-game launch.json, probe.mjs and tree-shaking.json. The comparison reads .artifacts/r13/release/{plain,optimized}.json. No changes to the IDE or original measurements.

### Video seek correction · 30 December 2026

Repeated on SHA-256 f4137879059032d4702ffbd28eb9ab8d19d1c6cc15696bbd681f8b860017389f using the original 13 fixtures, the same tools and ceilings. All 13 independent installs, validations, type checks, builds and launches passed. All 39 size checks and both initialization probes passed. The first launch batch completed all cases but an Edge Crashpad directory was still being released. Confirmed no owner process remained and removed only that test profile. Repeated all 13 using withTestBrowser. Clean exit. Evidence in .artifacts/r13-seekfix-starters including recheck.json per game.

### Small-cast shader correction · 30 December

Archive 26f3ab728c292897576f5a504d43832ce65f2b23b5ec4f394561e2fefd076384. The first implementation exceeded Blank's 308,813-byte largest-file limit at 309,049. Sharing shader text brought it to 308,700. Room measured 385,648. All 13 clean starter builds and launches, 39 size checks and two initialization probes passed. Evidence in .artifacts/r13-columnB-starters and columnB-starters-retest.log. No change to package pins or starter ceilings.

### Receiver and tint correction · 30 December

Archive 8d202d1f0a97137388fed4a8cda17751de0d86ade1280c9c7a7620c5f6c02433 passes 13 clean builds, 39 ceilings, 13 launches and both initialization probes. Blank largest file 308,610 bytes. Room 385,648. Local receipts in .artifacts/r13-tint13-starters and .artifacts/r13/tint13-launch.log.

### Cached receiver state · 30 December

Replacement archive b1a1959d passed all 13 builds and launches, 39 size checks and two initialization probes. Blank largest file 308,680 bytes. Room 385,648. Evidence under .artifacts/r13-receiverB-starters. Exclude the earlier interrupted receiver13 batch. Its archive was stale.
