# Check the proposed Maverick commit

Run `node tools/qa/commit-preflight.mjs` at the repository root once the owner has staged the intended changes. Review `git diff --cached --stat` first. This command exports the Git index to a temporary directory. It performs locked dependency installs, checks the generated headless files and invokes the proposed typecheck, build, engine tests, demo tests, renderer unit tests and tutorial JavaScript parity check. Allow space for the exported checkout and installed dependencies. Use it only with trusted staged code. A change made outside the index cannot repair a missing staged dependency.

If an input is missing or the shipped tutorial script is stale, inspect the reported path and the staged diff. Make any intentional corrections in the working tree and repeat the preflight once the owner updates the proposed commit. The verifier does not stage files or sync generated assets. It checks the original content of every exported tracked file after the run.

The regression fixture `node --test tools/qa/commit-preflight.test.mjs` creates a disposable repository. It checks missing CI code, a missing imported module, an untracked test dependency, stale JavaScript and a complete proposal with broken unstaged edits. The fixture never stages project files.

## Browser evidence

Use `node tools/qa/browser-matrix12.mjs` after the engine build with the Playwright version and browser installations from CI. Make the isolated Playwright installation visible through NODE_PATH. Select individual browsers with arguments such as `chromium firefox webkit`. Use `edge` on a desktop with Edge installed to repeat the settings check at 960 × 720. Edge and Chromium exercise Tab navigation, scrolling, clipping and the measured gap at four interface scales.

The smoke checks exercise saved progress, a terminated writer, offline delivery and input even if WebGL2 is unavailable. A supported graphics path also runs 600 replay frames, modal blocking, controlled loss and recovery, the ordinary Play entry for the same game and the Office character loading and movement check. The Play entry uses only the common game rules. Direct stage selection, grant commands, test hooks and debugger routes are absent. Deliberately requesting a missing route verifies the navigation guard.

Keep a browser job's version and unsupported results in the evidence. Chromium must support WebGL2. Headless software rendering does not qualify graphics speed, mobile hardware or immersive sessions. CI verifies the candidate package separately before any authorized publication.

## Local Windows verification

The isolated preflight regression rejected all four incomplete snapshots with the affected path. The complete snapshot passed even with the unstaged script deliberately broken. This does not establish that a future developer index is complete.

Playwright 1.66.1 used a fresh session for each browser against the local 1.2 development build. Headless Chromium 161.0.8219.4, Firefox 162.0.1, WebKit 27.2 and Edge 159.0.4402.78 all supported WebGL2. Each passed the replay and ordinary Play checks, input, concurrent saves, interrupted delivery, recovery, actor loading and Office movement, with zero unexpected page errors. Edge and Chromium both measured a 16 px vertical gap, no horizontal clipping and successful keyboard scrolling at 100%, 125%, 150% and 200%. The Linux CI run remains separate.
