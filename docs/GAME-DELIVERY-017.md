# Deliver a game from a terminal

Maverick 0.17.0 includes `maverick-deliver` in the main npm package. It accepts one production web folder containing `index.html`. Build without the IDE. Use Node 22.12 or later, a WebGL2 browser and, for the PC targets, Go on PATH. The local test used Go 1.26.4. Players do not need Go, Node or Steam.

```sh
npm install @morvillestudios/maverick@0.17.0
npm run build
npx --no-install maverick-deliver mygame dist release-1 all
```

Use a new output folder each time. Select `windows`, `linux` or `mobile` instead of `all` to produce one platform directly in the output folder. Game names must start with a letter and contain up to 48 ASCII letters, digits, hyphens or underscores. Keep the same name across updates so the localhost port and browser profile stay stable.

Review the web build first. Use local assets, portable filenames, relative URLs and a closing body tag. For Vite use `base: './'`. Keep license notices. The packager includes the entire input directory and rejects hidden files, symbolic links, dependency directories and case collisions. Never include secrets or private source material. Review third-party network calls separately.

## PC

The Go launcher embeds the game and serves it over loopback. It opens the game in a separate browser app profile. Windows x64 checks the Chromium installation under Program Files or Local App Data first, then Edge. Linux x64 requires a Chromium, Chrome or Edge executable on PATH. Keep the executable bit when archiving Linux builds. A missing browser or port conflict reports an error. The identifier determines the local port. Concurrent builds with the same name cannot run together.

```powershell
.\release-1\windows\content\mygame.exe --probe
.\release-1\windows\content\mygame.exe
```

```sh
./release-1/linux/content/mygame --probe
./release-1/linux/content/mygame
```

The probe opens a temporary port, checks every embedded file over HTTP and exits. For browser automation `--serve` prints the localhost origin and serves until the test stops the process.

## Mobile web

Host `release-1/mobile/` under its own HTTPS directory. A first online visit registers a service worker and caches local files. Wait for the worker to control the page before going offline. Close older tabs to activate an update. Use one service worker per scope and ensure assets fit the browser storage quota. Eviction, remote assets and external services can require another connection. Include a viewport meta tag, touch controls, and an explicit user gesture for audio. Use `autoResumeOnFocus: true` to resume after a visibility pause.

## Optional Steam preparation

Build each target separately using its own depot ID. For example, the following uses placeholder numbers for a local preview only.

```sh
npx --no-install maverick-deliver mygame dist win-preview windows 100001 100002
npx --no-install maverick-deliver mygame dist linux-preview linux 100001 100003
```

Review each `preview.vdf` with the appropriate partner account owner. Check the content folder, executable name, x64 OS selection, browser prerequisites, licenses and save migration. Preview mode is enabled. The CLI never contacts Steam or uploads a build. Account actions, client testing and signed distribution are separate.

## Verification

From a built Maverick checkout run `npm pack --ignore-scripts`, then `node tools/qa/game-delivery.mjs path-to-archive.tgz`. It uses the npm cache offline, installs the archive into a disposable game, builds both PC formats and mobile, checks the local launcher, and exercises Chromium through `MAVERICK_CHROMIUM_PATH` or Edge on Windows. On Linux repeat with the Linux host or run the printed Linux executable with `--probe`.

Windows and Linux x64 embedded asset probes ran locally, the latter under WSL. Headless Edge exercised the Windows loopback game and touch emulation. It read green WebGL2 pixels, dispatched keyboard and touch events, verified the Web Audio clock and mixer gain, observed visibility pause and resume, and reloaded a saved visit count. Mobile reload ran with the preview server stopped. The original touch-start audio unlock remained suspended on mobile emulation. Retrying on touch release resolved this. Physical devices, audible output, Linux desktop window behavior and Steam partner checks remain in [external testing](EXTERNAL-TESTING.md).
