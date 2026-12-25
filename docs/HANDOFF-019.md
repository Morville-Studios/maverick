# Maverick 1.0.0 consumer prompts

Send only after publication. Each project owns its upgrade and acceptance. Maverick's [evidence](benchmarks/evidence-019.md) concerns engine fixtures.

## Avatarium

Verify npm has @morvillestudios/maverick@1.0.0. Check the actual installed version and save the current lockfile for rollback. Review the differences from that version, then upgrade Avatarium to the exact published release. Read https://github.com/Morville-Studios/maverick/blob/master/docs/MAVERICK-019.md and its linked pose, lighting and simulation guides. If starting before 0.18, include the linked 0.18 migration.

Use the package for playback, rendering, generic physics, animated mesh and joint contact queries, runtime constraints and pose diagnostics. Try independent skin batching on repeated previews. Compare cold startup as well as warm draws. Use Auto for compatible views, declare required features and retain WebGL2 for specialized effects. Preserve character and garment creation, fitting, cloth correction and animation baking in Avatarium. Keep one writer per motion channel. Compare representative exports at identical poses, cameras and quality. Retire duplicate runtime code only after equivalent results. Report what changed, any retained fallback and the smallest reproducible failures. Do not modify Maverick or Cinemo.

## Cinemo

Verify npm has @morvillestudios/maverick@1.0.0. Check the actual installed version and save the current lockfile for rollback. Review changes since that version, then upgrade Cinemo to the exact published release. Read https://github.com/Morville-Studios/maverick/blob/master/docs/MAVERICK-019.md and the M01 through M10 table at https://github.com/Morville-Studios/maverick/blob/master/docs/ROADMAP.md#cinemo-requests-for-100. Include the linked 0.18 migration if needed.

Read https://github.com/Morville-Studios/maverick/blob/master/docs/benchmarks/cinemo-019.md for the matched 0.18.1 comparisons and performance tradeoffs. Keep the WebGL2 cinematic path. Compare the original tabletop frames 143 and 144 with the new indirect lighting. Profile cold and warm camera preparation including uploads and presentation. Test independent actors, stereo output routing, seven capture passes, resolved camera inspection, animated contacts, runtime constraints, pose diagnostics and explicit history for cuts and seeks. Check your own known shots before retiring duplicate workarounds. Keep direction, edits, creative controls, audio recording and production in Cinemo. Report measured improvements, regressions and remaining fallbacks. Do not modify Maverick or Avatarium.
