# 0.14.0 garment shape and motion evidence

**Current ownership.** [Garment ownership and compatibility](adr/0054-garment-ownership.md) supersedes earlier garment assignments. Avatarium owns garment construction, fitting, garment-specific collision correction, cloth behavior and animation baking. Existing APIs remain available. Specialized solver work in Maverick is paused. Prioritize generic runtime physics, animation playback, material rendering and scene performance. Cinemo owns direction and film production.

The packed development build was tested on Avatarium's isolated fitted fixture using Node 22.24.0. These observations apply to that snapshot. Keep the native controls and authored motion available until the host approves a replacement.

## Local fold relaxation

The updated 0.14.0 archive adds `foldRelaxation: 'local'` to [GarmentLayer3D.correct](MAVERICK-014.md#correct-a-folded-garment). Default progressive smoothing remains available. Local smoothing repeats eight times at the crease and adds one ring every second pass. Both modes use the same 48 controls, triangles, displacement cap and 24-pass ceiling. Avatarium chooses the strategy for each panel.

In a disposable Avatarium copy, run `node PATH_TO_QA/compare-garments.mjs --layered --local-folds`. Repeat with one extra flag at a time, in order: `--prepare`, `--constraints`, `--strain` and `--throughput`. For the shape report, first generate matching native and original-order strain controls as described below. Run `node PATH_TO_QA/garment-shape-report.mjs .artifacts/qa candidatelocal`. The report rejects mismatched input hashes.

| Wardrobe on Node 22.24.0 | Cold misses | Prepared misses | Prepared median | p95 | Maximum |
| --- | ---: | ---: | ---: | ---: | ---: |
| Original | 117 | 98 | 13.45 ms | 22.97 ms | 37.51 ms |
| Newer | 197 | 208 | 15.30 ms | 22.43 ms | 28.93 ms |

Each row covers 540 distinct poses per run. Both wardrobe sets cleared the independent skin, self and layer audits, with zero solver residuals and identical cold and prepared hashes. The newer wardrobe preserved 232,200 seam offsets exactly. The original had 231,660 offsets and maximum drift below 3e-8 m. Neither contained pinned vertices. A separate pinned fan test checks both strategies and one-pass residuals.

The five slowest recurring weight 90 fall ticks in earlier runs (37–41) took 17.97–21.72 ms after warm-up on the newer wardrobe. Even the lowest time exceeds 16.67 ms. Five workers processed 159–213 poses/s with up to 55.20 ms advance notice and matched every ordered hash on this wardrobe. That rate requires known motion. Keep the live fallback.

### Where correction time goes

After the cold control, run `node PATH_TO_QA/compare-garments.mjs --layered --local-folds --prepare --panel-times` from the same isolated snapshot. The diagnostic records each stage in milliseconds in candidatelocal-prepared-panels.json and checks every pose hash and contact record against the cold run. It excludes the three warm-up calls and keeps the independent audit outside the timer. Use a separate uninstrumented run for deadline acceptance.

On the newer wardrobe, 154 of 540 measured frames exceeded 16.67 ms in this diagnostic. Of the time measured on those late frames, 50.0% went to lower garment correction and normals, 28.6% to the top, 9.5% to final footwear correction, 2.5% to the hood, 5.8% to indexing the body, 3.2% to cage motion and 0.5% to indexing the temporary shoe obstacle. Percentages are rounded. Earlier indexing of the body alone cannot recover the full deficit.

### Edge deformation on the newer wardrobe

Values are median / maximum RMS edge error in mm over 540 frames per panel. The two Maverick columns use the same fitted shoe order. The host's native reference uses its own fitting method.

| Panel | Native | Progressive | Local |
| --- | ---: | ---: | ---: |
| Lower garment | 3.36 / 10.06 | 3.98 / 9.36 | 4.05 / 7.91 |
| Top | 2.46 / 4.93 | 2.61 / 4.61 | 2.84 / 4.27 |
| Hood | 0.90 / 2.15 | 1.10 / 2.06 | 1.10 / 2.13 |
| Footwear | 0.81 / 5.42 | 1.74 / 7.28 | 0.91 / 7.64 |

Local smoothing reduced the largest errors on the lower garment and top while increasing their median errors. Footwear had a lower median than progressive smoothing and a higher peak. Keep the separate rigid footwear trial below for comparison and assess the rendered results before changing presets.

### Wider correction step

For a separate trial, add `maxStep: .010, clearance: .002` to both correction calls with local relaxation. Inputs are metres. The usual settings are .006 and .001. This changes how far each correction may move a vertex and its target separation. It does not impose a maximum displacement across all iterations. The 48 controls, original topology and 24 passes remain unchanged.

Run the local commands above with `--wide-step` added to each. Use `candidatelocalwide` as the shape report variant. For the paired views run `node PATH_TO_QA/garment-views.mjs --local-folds --wide-step` with CHROME_BIN set. Each sheet shows the usual local correction above the wider trial. Omit the two options from the public calls to roll back to the usual local correction.

Each row below is an isolated prepared run on Node 22.24.0, in order, over the same 540 inputs for that wardrobe. The first and last runs bracket the wider trial. Times are milliseconds.

| Wardrobe | Step / clearance in mm | Above 16.67 ms | Median | p95 | p99 | Maximum |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Newer | 6 / 1 | 139 | 14.54 | 20.41 | 23.01 | 29.22 |
| Newer | 10 / 2 | 63 | 13.51 | 18.83 | 21.32 | 23.99 |
| Newer | 6 / 1 | 142 | 14.66 | 20.53 | 25.11 | 26.64 |
| Original | 6 / 1 | 95 | 13.02 | 22.95 | 27.57 | 32.04 |
| Original | 10 / 2 | 85 | 12.26 | 21.10 | 27.04 | 30.95 |
| Original | 6 / 1 | 96 | 12.85 | 23.61 | 31.35 | 37.26 |

The wider setting cleared all independent collision and seam checks. Its cold, prepared and five-worker outputs agreed on all 540 position and normal hashes per wardrobe. Known motion required up to 48.54 ms lead on the newer wardrobe and 64.76 ms on the original. Across three views of each of the four failing fall ticks the largest change in silhouette relative to the union of foreground pixels was 1.22% or less on the newer wardrobe and 1.39% or less on the original.

On newer footwear the median / worst edge error fell from 0.908 / 7.637 to 0.223 / 6.805 mm. Median lower garment error increased from 4.047 to 4.061 mm and top error from 2.838 to 2.854 mm. Original lower garment median error rose from 5.023 to 5.244 mm and maximum vertex travel across the outfit rose from 92.94 to 96.95 mm. Keep the default settings. Avatarium can evaluate the wider trial on newer assets when footwear deformation matters. Both trials still miss interactive deadlines.

### One pose at a time

For live inputs the next pose is unknown. In the disposable host run the following with Node 22.24.0 and the installed 0.14.0 package. The first command creates the serial reference. Each later command checks against that same reference. Keep the verification data private.

```sh
node PATH_TO_QA/compare-garments.mjs --layered --local-folds --wide-step --split-top
node PATH_TO_QA/compare-garments.mjs --layered --local-folds --wide-step --split-top --constraints
node PATH_TO_QA/compare-garments.mjs --layered --local-folds --wide-step --split-top --strain
node PATH_TO_QA/compare-garments.mjs --layered --local-folds --wide-step --split-top --throughput
```

The last command runs a single Node worker for the top's first ten correction passes against the body. The calling thread corrects the lower garment at the same time. When the worker returns, check the top against the corrected lower garment. If there are crossings or unresolved contacts, spend the remaining 14 passes on the combined obstacles. Recompute normals before processing hood and footwear. The next pose only starts once the current pose finishes. This uses the existing public garment APIs. The worker and garment order are specific to this test.

| Wardrobe and timing in ms | Median | p95 | p99 | Maximum | Above 16.67 ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| Newer correction | 11.96 | 17.55 | 20.51 | 24.84 | 58 |
| Newer including motion and skinning | 14.01 | 20.50 | 25.82 | 29.35 | 118 |
| Original correction | 10.85 | 22.37 | 26.22 | 35.20 | 49 |
| Original including motion and skinning | 13.13 | 24.83 | 30.17 | 37.48 | 111 |

Both wardrobe sets matched the corresponding serial split on all 540 hashes, including normals. Neither had residual collisions or seam failures. Compared with the unsplit wider trial, 28 newer and 45 original poses changed. Top median edge error was unchanged to three decimal places. Maximum vertex travel on the original wardrobe increased from 96.95 to 100.42 mm. This is an alternative correction order and needs visual review.

The combined pass was needed on 89 newer and 46 original poses. Falls caused 57 of 58 newer and all 49 original correction misses. On the newer wardrobe the slowest correction was weight 50 fall tick 87 with 0.11 ms waiting for the worker. On the original it was weight 50 fall tick 58 with 6.39 ms waiting. Median wait was 0.10 and 1.41 ms respectively. Across the 12 runs initialization took up to 462.16 ms and three warm-up calls took up to 92.95 ms. The largest end-of-run process RSS sample was 458,366,976 bytes. Rendering and display latency are outside these measurements. Keep the host's live path. Remove `--split-top` to repeat the ordinary wider trial, where throughput uses future poses.

### Split correction compared with the native fit

Use the serial split command above and the native control (`--native`). Run `node PATH_TO_QA/garment-views.mjs --split-top` and repeat with `--cel`. Set CHROME_BIN to Edge or Chrome. The upper row shows native fitting and the lower row shows the same input fitted with Maverick. The tool checks the ordered panel names, triangle indices, rest geometry and posed body before rendering. It writes separate sheets for each style and tick and reports corresponding vertex distances per panel in mm.

Weight 15 fall ticks 33, 34, 37 and 39, front, profile and rear. The table gives ranges across twelve image pairs per wardrobe for each style. Silhouette difference counts pixels occupied on one side of the comparison divided by pixels occupied on either side. Color difference measures mean absolute channel change on the shared silhouette, from 0 to 255.

| Wardrobe | Silhouette difference, both styles | Material color difference | Cel color difference |
| --- | ---: | ---: | ---: |
| Newer | 1.64–7.05% | 1.39–5.42 | 0.90–3.22 |
| Original | 1.59–5.98% | 1.52–4.07 | 1.25–1.73 |

Across these four poses, the largest distance between corresponding lower garment vertices was 54.36 mm on the newer wardrobe and 59.96 mm on the original. The top differed by up to 18.23 and 54.55 mm respectively. Footwear stayed within 5.91 and 4.52 mm. Review the lower garment first and include the original top. These distances measure disagreement with the native fit, which itself has contacts. The sheets use controlled solid colors and recomputed normals so material, weave, hair and trim approval remain separate.

### Visual comparison

After both default and local cold runs, set CHROME_BIN to a Chromium executable and run `node PATH_TO_QA/garment-views.mjs --local-folds` from the same fixture. Compare the upper row (progressive) and lower row (local) in local-folds-33.png, -34.png, -37.png and -39.png under .artifacts/qa. All 24 views passed the visibility and border checks at a 0.94 radian field of view. Across the twelve paired images, the area covered by just one silhouette was 1.94%–11.79% of their union. Tick 39 shows a sharper knee outline and changes at the trouser cuffs. Skin remains visible between the cuff and boot. The diagnostic colors isolate shape. They do not represent the finished materials.

## Current editor repeat

The first draw investigation used a newer Avatarium working tree with different outfits and ragdoll code. Keep the earlier results below separate. On the newer inputs, the skin-only 0.13.0 reference and both 0.14.0 modes matched all 540 hashes. No prepared skin-only frame exceeded 16.67 ms, with a maximum of 12.05 ms.

| Current editor stage | Against skin | Within a panel | Between panels |
| --- | ---: | ---: | ---: |
| Skinned input | 12,444 | 90,864 | 47,221 |
| After cage | 12,829 | 90,110 | 45,116 |
| After full correction | 0 | 0 | 0 |

All 540 layered outputs matched across cold, prepared, stage audit and seam audit. All 232,200 welded pair comparisons preserved their offsets exactly. No pins were present. With other rendering active, 498 cold and 510 prepared computations missed the frame budget. The isolated prepared run missed 417. Median correction times for fall / action in ms were 24.95 / 16.77 at weight 50, 29.63 / 17.05 at 15 and 37.66 / 20.79 at 90.

Five workers matched every output in order at 99.9 to 211.3 poses per second. The maximum required lead after warm-up was 46.13 ms. Median time from input to ordered output ranged from 22.42 to 52.80 ms. Use this only for known motion with lookahead. The interactive target remains open.

### Repeatable slow poses

Two more isolated copies ran the current wardrobe with the same 136 installed files. Use the cold and prepared commands below in that order. Each row retains samples in tick order before sorting. Collection occurs after the measured loop. Prepared output compares hashes and contact records with the cold control, then reports nearest-rank percentiles across all 540 poses. Times are milliseconds of CPU computation, excluding the independent audit.

| Copy and mode | p50 | p95 | p99 | Maximum | Above 16.67 ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| First cold | 18.81 | 39.40 | 47.71 | 51.92 | 362 |
| First prepared | 18.75 | 38.99 | 47.06 | 58.03 | 341 |
| Second cold | 18.61 | 39.65 | 49.35 | 90.71 | 342 |
| Second prepared | 18.55 | 40.25 | 46.19 | 53.82 | 350 |

Both pairs had 304 poses above budget in both modes. Across all four runs, 282 poses always missed, including 217 falls. Sorting by each pose's fastest time across the four runs places weight 90 fall ticks 37–41 at the top. Even the fastest of these 20 computations took 42.7 ms. Use those five ticks to investigate repeated work while retaining all 540 for acceptance. Preparation alone did not resolve the slowdown.

### Reproduce the frame-by-frame results

The [540-row comparison](benchmarks/garment-014.csv) uses zero-based ticks. Body, self and between are independent triangle pair counts against skin, within a panel and between panels. Remaining is the solver's reported count. The 0.13.0 solver reported zero remaining but its layered control had 102,816 self crossings across all frames. Avatarium's native control showed 95 inter-panel crossings. The current inputs no longer reproduce the older native skin failures. Keep those earlier fixtures for regression testing.

Run tools/qa/compare-garments.mjs in separate disposable copies with identical host sources. Use --baseline --layered on the installed 0.13.0 reference. It saves the measurements before its expected assertion failure. With 0.14.0 run --native, then --layered alone and with each of --prepare, --constraints, --stages and --original-order. Repeat --layered --original-order with --prepare. The original order now has its own output files. From Maverick run `node tools/qa/garment-residuals.mjs <reference-qa> <trial-qa>` with each copy's .artifacts/qa directory. It cross-checks the identifiers, all candidate hashes and independent counts before writing CSV to standard output.

### Fitted shoe trade-off on the current inputs

Both 0.14.0 configurations cleared all crossings. The original order uses ordinary self-contact and the fitted variant treats the posed shoe as a temporary obstacle. Skip the second hem correction when the first returns zero. The remaining obstacle set is a subset and no vertex has moved since the test. This preserved every output and reduced prepared misses from 417 to 318. The original order missed 213, with higher shoe strain on three of the four frames.

| Tick at weight 15 | Native shoe | Original order | Fitted shoe, ten passes |
| --- | ---: | ---: | ---: |
| 33 | 0.12 | 3.16 | 3.40 |
| 34 | 0.10 | 3.94 | 0.61 |
| 37 | 0.15 | 3.63 | 2.13 |
| 39 | 0.18 | 3.54 | 0.52 |

Values are RMS edge length error in mm from tools/qa/garment-strain.mjs, with and without --original-order. The maximum lower garment error increased from 7.38 to 7.64 mm. A separate 18-pass cold trial reduced worst shoe error to 1.78 mm but increased lower garment error to 7.97 mm. A five-pass trial reduced lower garment error to 6.91 mm with 3.53 mm worst shoe error. Keep the total budget at 24. Select priorities in Avatarium after inspecting the fitted model. No trial proved native appearance parity.

### Shape across the full wardrobe test

Run the three cold controls first with --native, --layered and --layered --original-order. Repeat each with --strain. This extra audit measures unique edges against the original garment before fitting. It checks that positions, normals when available, and residual counts match the corresponding control. Keep these runs separate from latency measurements. From the snapshot run `node PATH_TO_QA/garment-shape-report.mjs`. The report verifies the input garment coordinates, triangle indices, posed body coordinates, panel names, edge counts and sequence identity before comparing results. For alternative budgets append --reserve=5 or --reserve=18 to both layered runs without --original-order, then pass .artifacts/qa and candidate5 or candidate18 to the report.

The earlier four-frame measurements used the candidate rest geometry for both sides. The native solver writes into its own mesh, so earlier native snapshots labeled rest could contain fitted geometry. Regenerate snapshots before reusing them. The current harness takes a copy before the pose sequence begins.

Each cell below gives median / 95th percentile / largest RMS edge length change in millimetres over 540 poses. The original order corrects the footwear last. Fitted variants also use the posed shoe as an obstacle for part of the lower garment's 24 passes.

| Configuration | Lower garment | Footwear |
| --- | --- | --- |
| Avatarium | 3.36 / 7.87 / 10.06 | 0.81 / 3.93 / 5.42 |
| Original order | 3.02 / 8.86 / 9.17 | 3.41 / 4.98 / 6.26 |
| Five passes | 3.75 / 8.14 / 8.39 | 2.43 / 4.95 / 7.62 |
| Ten passes | 3.98 / 9.14 / 9.36 | 1.74 / 4.56 / 7.28 |
| Eighteen passes | 4.08 / 9.19 / 9.36 | 1.12 / 4.42 / 6.87 |

Compared with original order, the ten-pass trial improved footwear in 449 poses and worsened it in 90. The lower garment worsened in 539. The worst footwear result occurred at weight 50 fall tick 80. The hood was unchanged and the top changed in seven poses. Five passes gave the lowest peak lower-garment error. Eighteen gave the lowest median shoe error of the Maverick variants. All three trials with 1 mm of cage travel exceeded the native peak shoe error. Keep the native option for appearance review.

### Holding the shoe to its posed shape during draping

Avatarium treats footwear as rigid during draping. In Maverick the host can give just that garment zero travel with `cage.guide(posedPositions, 40, 0)`. The final triangle correction can still move the shoe. Keep 1 mm travel for the other garments, all 48 controls, full topology and 24 passes. Use 18 passes with the shoe as a temporary obstacle and up to six without it. This is a choice for a particular outfit.

| RMS edge change in mm | Median | 95th percentile | Maximum |
| --- | ---: | ---: | ---: |
| Lower garment | 4.16 | 9.16 | 9.35 |
| Footwear | 1.23 | 4.28 | 5.32 |

This lowered the maximum shoe error from 6.87 to 5.32 mm. The native maximum was 5.42 mm. Native median and 95th percentile remained lower. At weight 15 fall tick 39 the error increased from 0.16 to 4.78 mm. Lower garment error exceeded the original order at every pose. Keep native fitting available.

Run compare-garments.mjs with `--layered --fixed-footwear --reserve=18` first, then repeat separately adding --prepare, --constraints and --strain. Run garment-shape-report.mjs with `.artifacts/qa candidatefixed18` after the native and original order controls above. Omit --fixed-footwear to restore 1 mm travel. Cold and prepared hashes matched all 540 poses with no residual crossings. Prepared median was 19.20 ms and 389 frames exceeded 16.67 ms. Use the ordinary path for latency comparisons.

## Original wardrobe repeat

The same 136-file archive used for the current editor was installed separately with the original wardrobe. Both cold and prepared runs matched all 540 earlier corrected hashes. The independent checks found zero remaining skin, self or inter-panel crossings. These are separate inputs from the current editor comparison above.

| Original wardrobe, 540 poses | Cold misses | Prepared misses | Prepared maximum |
| --- | ---: | ---: | ---: |
| Earlier run with both corrections | 452 | 477 | 150.13 ms |
| Skip the redundant second correction when clear | 245 | 237 | 82.85 ms |

These are individual runs at a 16.67 ms budget. Machine load can vary. The prepared medians at weights 50, 15 and 90 were 29.3, 23.8 and 36.9 ms for falls and 13.2, 12.8 and 12.4 ms for actions. Retain the full solver for offline or scheduled motion while testing latency on interactive edits.

## Editor materials and mounted details

**Body scope matters.** All 540-pose game comparisons use the geometry returned by Avatarium's existing `dress(model, rig.meshes, 'game')` fixture. It provides 46,644 body indices in the newer snapshot and 46,752 in the original. The authoring body has 80,268. Full mesh below means every triangle in each supplied game mesh. No Maverick step removes body or garment faces. The 540-pose pass covers four panels. It does not establish clearance on an uncut body or on every accessory.

### Reproduce in each disposable editor snapshot

Use Node 22.24.0 and the installed package. Generate the native and serial split cold records as described above. Keep the original native failure log. Then run the following with the path to Maverick's QA directory.

~~~sh
node PATH_TO_QA/compare-garments.mjs --skin-only
node PATH_TO_QA/garment-mounts.mjs
~~~

The second command uses the editor's browser helper. If an archived fixture lacks server.js, set AVATARIUM_BROWSER_HELPER to the absolute path of tests/lib/browser.mjs in a complete disposable snapshot. The helper opens a blank tab. Each test still bundles its own src/viewport.js with its own installed package. Keep the images private under .artifacts/qa.

At weight 15 fall ticks 33, 34, 37 and 39, outfit-material-*.png and outfit-cel-*.png show native, skin-only and split fitting in that order from top to bottom. The columns are front, side and rear. The test adds short hair and requires unchanged body positions, native posed panels, rest geometry and triangles. It uses the same animation and real editor materials on all rows. The newer editor applies cinematic ink in cel mode and suppresses weave normals. The original uses live cel shading with normals. Do not compare their colors across versions.

| Wardrobe | Skin-only panel pairs | Skin-only mounted pairs | Split panel pairs | Split mounted pairs |
| --- | ---: | ---: | ---: | ---: |
| Newer | 2,158 | 394 | 0 | 0 |
| Original | 3,629 | 1,360 | 0 | 0 |

The independent check above sums four poses after the corrected vertices were converted back into model coordinates and posed again. The largest panel coordinate difference due to conversion was below 0.00000009 m. Panel checks include skin, self and other panels. Mounted checks cover each ordered detail against the body, all panels and its parent if the parent is another detail. They do not check every unrelated pair of accessories. In the same four poses the host's separate shell check against the uncut body recorded 3,040 native and 2,983 split contacts on the newer outfit and 9,296 native and 8,643 split contacts on the original. These totals include mounted details. Neither fit is cleared for uncut use.

### Fitting and rollback

Keep the authored waistband placement, the existing native fitting offsets and the host's attachment order. Applying the lower garment displacement again to the fitted waistband caused an unresolved buckle contact in the newer outfit. Use the existing layer correction for flexible detail. For each rigid component, weld its first vertex to every other vertex in that component and correct against the posed obstacles. This shares translation within each piece. Retain separate groups for separate eyelets. The test checks for bending within 0.000001 m. The largest measured correction along one axis was 5.30 mm or less. The engine does not decide which components to group.

The editor produced 48 three-way comparisons. Four garment maps, hair, alpha cutoff and metallic trim were present. Both material passes used four normal maps. At tick 33 the newer cel view shows a rounder knee and a different shoe opening after the split correction. The side view at tick 39 still shows a difference around the lower leg. Across shared foreground pixels the mean absolute channel difference between native and split ranged from 1.17 to 4.21 in newer material mode and 2.54 to 9.47 in newer cel mode on a 0–255 scale. The original ranges were 1.37–3.32 and 1.12–2.55. Keep the native fitting path for rollback. This comparison still depends on its initial offsets and does not prove visual equivalence or full-sequence hardware clearance.

### Full-sequence mounted outfits

Use the game outfit in each isolated Avatarium copy with Node 22.24.0 and the installed Maverick archive. Set `$runner` to the absolute path of Maverick's `tools/qa/compare-garments.mjs`. Run each command separately and inspect its exit code. Keep the native and original panel controls even if the host's assertions report contacts.

```powershell
$panels = @('--layered', '--local-folds', '--wide-step', '--split-top')
node $runner --native
node $runner --native --strain
node $runner @panels
node $runner @panels --strain
node $runner @panels --guide-belt
node $runner @panels --guide-belt --mounts
node $runner @panels --guide-belt --mounts --prepare
node $runner @panels --guide-belt --constraints
node $runner @panels --guide-belt --all-faces
node $runner @panels --guide-belt --strain
```

Run `node <path-to-garment-shape-report.mjs> .artifacts/qa candidatelocalwidesplitmounted candidatelocalwidesplit` for a matched comparison. The output labels native, original and fitted refer to Avatarium, the split panels and the split panels with the fitted waistband and buckle as obstacles. Input hashes and triangle counts must agree on every pose.

In this trial the host supplies the initial fit, attachment order and rigid groups. Only the initial offsets carry over. Pose the waistband with the skeleton and include it in the panel obstacles. Add the posed buckle only for the outer shirt. Preserve the first ten body-only passes on the shirt. The lower garment still uses the shoe for ten passes. The cap remains 24 passes per panel. Convert back to model coordinates, skin again and repeat the inverse conversion once if float rounding introduced a contact. Measure the resulting error and independently check every face again.

Use the host's attachment weights to follow each corrected parent. Preserve rigid groups when correcting metal. For laces and placket strips, average the displacement within each authored component, correct for eight passes with shared translation and allow individual vertices to move for the last sixteen. Check lace self-contact after conversion. Do not treat the first eight passes as a permanent weld. Other flexible trim uses 24 passes with self-contact. The guide, details and independent audits reuse their topology only within one bound outfit.

The panel timer excludes mounting and the independent checks. Cold and prepared runs compare panel positions and normals, mounted positions and normals, and contact counts. The visual test above uses a different panel setup and per-frame native offsets. Its pictures cannot establish visual equivalence for this sequence.

## Shell and full mesh audits

The native diagnostic uses the garment's shellCount when building its triangle list. GarmentLayer3D receives the complete index buffer. Keep both counts. Extra faces can have different construction purposes. A crossing count measures triangle pairs summed over time. It cannot tell whether the artist intended a join or whether the viewer sees a defect.

Run the native and serial split cold controls above in each disposable copy. Then run these commands separately. The original native test writes the results before failing its skin assertion. Retain that failure when reading the report.

~~~sh
node PATH_TO_QA/compare-garments.mjs --native --all-faces
node PATH_TO_QA/compare-garments.mjs --layered --local-folds --wide-step --split-top --all-faces
node PATH_TO_QA/garment-face-report.mjs
~~~

The second audit builds independent Avatarium trees with every triangle, preserving weld data. It reads the same final positions without changing the solver, timing inputs or shell assertions. The report checks all 540 poses and output hashes against each control. Counts below are from the independent checker in order of skin / self / other garments.

| Wardrobe and fitter | Shell | Full mesh |
| --- | ---: | ---: |
| Newer native | 0 / 0 / 95 | 264 / 2,149 / 81,638 |
| Original native | 159 / 0 / 107 | 1,059 / 4,849 / 79,794 |
| Newer Maverick split | 0 / 0 / 0 | 0 / 0 / 0 |
| Original Maverick split | 0 / 0 / 0 | 0 / 0 / 0 |

At weight 15 fall tick 33 the newer native shoe and lower garment had 309 crossing pairs on the full meshes. The native shell count was zero. The two full-mesh checkers agreed on both corrected sequences. On the newer native fit they differed once at tick 86. Lower garment triangle 2856 and footwear triangle 605 had intersections with minimum barycentric weights about 0.00000619 and 0.00000172. Maverick counts this pair once at its 0.000001 threshold. Avatarium discards both below 0.00001.

On the original native fit the single disagreement was a lower garment self-contact at weight 15 fall tick 60. With the same pose hash, Maverick counted nine and Avatarium eight. A disposable diagnostic changing only Avatarium's segment endpoint tolerance from 0.00001 to 0.000001 counted nine. Changing only its face tolerance still counted eight. Both original checks and engine tolerances are unchanged.

## Where crossings appear

Run `node PATH_TO_QA/compare-garments.mjs --layered --stages` in the disposable snapshot after the cold control. The extra audit uses separate Avatarium surface indexes immediately before and after deformation by the 48 controls. All 540 final outputs must match the control. Exclude instrumentation from latency measurements.

| Stage | Against skin | Within a panel | Between panels | Within a panel on the original 54 samples |
| --- | ---: | ---: | ---: | ---: |
| Skinned input | 12,928 | 72,149 | 35,167 | 7,329 |
| After cage deformation | 13,008 | 71,393 | 34,657 | 7,284 |
| After layered correction | 0 | 0 | 0 | 0 |

Counts are intersecting triangle pairs summed over the frames. Most self crossings were already present at input. The cage reduced their total but added 80 skin crossings overall. Preserve the full correction and the independent audit. Check the native fit separately. It uses its own motion and vertex treatment.

## Weight 15, fall

Use `tools/qa/compare-garments.mjs` with `--native` and `--layered` separately in a disposable Avatarium copy. The independent host assertion can fail on native contacts after saving results. Run `tools/qa/garment-strain.mjs` from Maverick with the absolute path to the copy's `.artifacts/qa` directory. It verifies matching body positions and triangle order. Compare corresponding vertices in metres, then report distances in millimetres. Measure unique triangle edges against the same candidate rest mesh, excluding edges under one micrometre. The original-order trial used the cached rest geometry from that fixture. The harness now includes rest geometry with the saved surfaces.

| Zero-based tick | Largest native to candidate distance, mm | Edge length RMS error, mm, native → candidate, lower garment | Top | Hood | Footwear |
| --- | --- | --- | --- | --- | --- |
| 33 |  43.28 | 6.58 → 6.51 | 4.83 → 5.97 | 1.32 → 1.96 | 0.13 → 3.37 |
| 34 | 49.35 | 6.56 → 6.55 | 5.16 → 6.39 | 1.33 → 1.93 | 0.12 → 3.27 |
| 37 | 50.16 | 6.61 → 6.69 | 5.20 → 6.47 | 1.32 → 1.97 | 0.10 → 2.98 |
| 39 | 59.11 | 6.69 → 6.01 | 5.15 → 6.73 | 1.25 → 1.80 | 0.08 → 3.42 |

The table above records the first trial with the original layer order. Use --original-order with --layered to reproduce that run. Giving the shoe unconditional priority failed on other poses. In the revised comparison the lower garment treats the fitted shoe as an obstacle for ten passes, then uses the remaining fourteen for final body and fold correction. Footwear receives its own 24 passes against the corrected garments. No changes to geometry or authored weights were needed.

| Tick | Revised lower garment RMS mm | Revised footwear RMS mm |
| --- | --- | --- |
| 33 | 6.979 | 0.138 |
| 34 | 6.968 | 0.263 |
| 37 | 7.004 | 0.108 |
| 39 | 6.455 | 0.097 |

For a separate seam audit run `node PATH_TO_QA/compare-garments.mjs --layered --constraints` after the regular cold run. It snapshots each panel immediately after deformation and compares the vector between each pair of welded vertices before and after correction. Its timings include extra instrumentation and must stay out of the latency comparison. The 540 poses contained 231,660 pair checks. The largest component change was 1.49 × 10⁻⁸ m against a 10⁻⁶ m tolerance. All output hashes matched the regular run. These outfits supplied no pins. A separate regression in secondary-contact.test.mjs pins the last of three transitively welded copies. All copies remained bit-exact and reported the blocked contact. Removing the pins resolved the contact and kept the copies identical.

The two-stage treatment reduced maximum shoe edge shortening at tick 39 from 86.3% to 11.7%. The lower garment took more strain in exchange. Cold and prepared hashes matched for all 540 frames with zero detected intersections. Prepared fall medians ranged from 30.3 to 45.3 ms under concurrent workloads. Keep this high-resolution pass out of a guaranteed 60 Hz path until measured within budget.

Across all three body weights and six sequences, the maximum distance to each solver's own skinned input was 136.92 mm native and 85.28 mm candidate. In the 90-frame weight 15 fall the peaks were 68.46 and 68.47 mm. Distance alone misses local strain. In the original order at tick 39 the most compressed shoe edge shortened by 6.7% native and 86.3% candidate. Both solvers produced very large relative changes on some short top edges. The table uses absolute RMS to reduce sensitivity to small denominators.

The four front, side and rear comparisons generated by `garment-views.mjs` show similar overall pose, sharper candidate thigh folds near the knee and differences around the ankle, boot and hem. Both rows show an ankle opening. The comparison uses solid colors and computed normals. It cannot establish weave, metallic trim, transparency, hair or shading parity. Preserve fitted footwear and authored rigid attachments when choosing which panels receive dynamic correction. The full-body collision result alone cannot justify replacing all garment behavior.

## Fitted bandana

The separate material comparison uses `tools/qa/compare-character-views.mjs` in the isolated Avatarium copy after the Blender export. It renders the first walk pose from the front, profile and rear at 360 × 480. Each sheet shows original then reimported, first realistic then cel. The 18 comparisons matched 66 material records by name across Rowan, Amara and Ellis. Material order changed in Blender. The largest roughness and metallic differences were below 0.00000003. Normal maps, packed material maps, color map presence and alpha modes agreed, including the bandana, transparent hair and trim.

Mean absolute differences on 8-bit RGB channels ranged from 0.0371 to 0.0653 for realistic and 0.0017 to 0.0068 for cel. The pictures differ slightly. This checks the Blender round trip in Maverick under fixed light. It does not certify equivalence to Avatarium’s own viewport or establish that weave frequencies survive a texture resize.

The host's `tests/lib/compare-fabric.mjs` measured 170 vertices, 424 edges and ten animated pins. Each row compares 40 g with 160 g. Tip change is the maximum separation between light and heavy versions at vertex 82 at a matching time. Edge error uses all sampled frames. The native track evaluates the authored morphs and Maverick uses `SecondaryMesh3D`.

| Motion | Crosswind m/s | Tip change mm, native → Maverick | Native light / heavy RMS mm | Maverick light / heavy RMS mm |
| --- | --- | --- | --- | --- |
| Idle | 0 | <0.001 → 0.02 | <0.001 / <0.001 | 0.192 / 0.192 |
| Idle | 3 | 44.57 → 16.00 | 1.537 / 0.584 | 0.259 / 0.198 |
| Walk | 0 | 15.22 → 4.05 | 0.352 / 0.113 | 0.305 / 0.291 |
| Walk | 3 | 45.16 → 21.39 | 1.617 / 0.644 | 0.386 / 0.304 |
| Run | 0 | 31.53 → 44.62 | 1.338 / 0.785 | 0.835 / 0.599 |
| Run | 3 | 28.04 → 59.35 | 1.673 / 1.141 | 0.980 / 0.617 |

Maverick reported zero pin drift. The host supplied forward air speeds of 0, 1.55 and 5.6 m/s, ten iterations, drag coefficient 0.1 and guide rate 26 rad/s with travel limited to 0.12 m. It mapped the preset to 0.04 and 0.16 kg/m² while also changing inverse mass. Quadrupling areal density reduces the air response coefficient to a quarter at equal relative velocity. The guide applies a critically damped spring and the solver retains prior velocity with exponential damping. The fitted trial varies density and weight together. It does not independently identify stiffness, drag, inertia and damping effects.

Running produces greater weight sensitivity than the authored motion while still and walking cases have less. Avoid a universal scale factor. Preserve Avatarium's authored presets for directed motion. Treat physically responsive tails as a separate choice. The fitted hair test also recorded a mean tip difference of 38.56 mm even though both recorded zero behind-surface flags in the sampled shoulder check.

### Independent controls

Run `tools/qa/compare-fabric-response.mjs` from a disposable copy with the candidate installed. The runner reuses the host fixture and measures maximum tip separation in mm against the 40 g preset. Each pair of columns uses 0 then 3 m/s crosswind. All 42 cases held every pin fixed. Identical inputs gave identical positions at the tip.

| Single change | Idle | Walk | Run | Worst edge RMS mm |
| --- | --- | --- | --- | --- |
| Unchanged | 0 / 0 | 0 / 0 | 0 / 0 | 0.980 |
| Free point masses ×4 | 0 / 0 | 0 / 0 | 0 / 0 | 0.980 |
| Surface density 0.04 → 0.16 kg/m² | 0.022 / 16.002 | 4.055 / 21.394 | 44.624 / 59.353 | 0.617 |
| Damping 1.5 → 8 per second | 0.385 / 0.813 | 2.048 / 1.824 | 2.369 / 2.495 | 0.992 |
| Edge stiffness 1 → 0.65 | 7.368 / 6.409 | 18.040 / 17.848 | 48.023 / 48.468 | 3.337 |
| Drag coefficient 0.1 → 0.4 | 0.085 / 53.531 | 14.795 / 66.919 | 84.609 / 67.903 | 2.558 |
| Initial tip velocity +1 m/s along X | 2.421 / 2.301 | 2.444 / 2.378 | 2.368 / 2.370 | 0.980 |

Uniform mass scaling preserves the ratios used to share edge corrections. Gravity supplies the same acceleration to every free point. With fixed areal density the aerodynamic acceleration is also unchanged. The earlier paired tip difference is explained by density in this fixture. Use density for wind response, relative point masses for uneven loading and authored motion for directed timing.
