# Beacon Reach

Restore all nine signals in four turn-based puzzles. The board and move history live in puzzle.js. scene.js supplies one Frame3D for either backend. main.js handles the public graphics session, picking, recovery and capture. A move toggles the selected signal and adjacent signals in its row and column. Keyboard, pointer and touch all call the same move.

Use the spatial example's installed Maverick package. From the repository root after installing candidates, run:

```sh
node --test examples/spatial/beacon/puzzle.test.js
node node_modules/vite/bin/vite.js build examples/spatial/beacon --base=./ --outDir dist
node examples/spatial/beacon/browser.mjs
```

Switch backends halfway through a puzzle. Check that the active renderer is reported, there is still one canvas, and the score, remaining lights and undo history stay intact. If WebGPU is unavailable, choose WebGL2. Rebuild view retries the current choice. The browser test uses the repository's local browser launcher. No extra runtime dependencies.
