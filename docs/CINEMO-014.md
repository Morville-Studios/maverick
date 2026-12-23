# Cinemo migration for the Maverick 0.14.0 candidate

[Product ownership](adr/0054-garment-ownership.md) applies throughout. Cinemo directs and produces films using Avatarium’s fitted assets and baked animation. Maverick handles shared playback, material rendering, runtime physics and scene performance.

Use the [single package](MAVERICK-014.md). Install a verified archive in a disposable copy and keep the current project and lock unchanged until Cinemo accepts the trial. Do not transfer editable projects, media or the host timeline into the engine.

## Which build to test

For rollout, follow [the installation steps](MAVERICK-014.md#upgrade-after-publication) and [Cinemo integration table](MAVERICK-014.md#cinemo) after publication. Keep direction, editorial timing and film production in Cinemo. The studies below are engineering evidence, not a list of tests for Maverick to repeat on Cinemo’s behalf.

The skin correction candidate (`sha512-Gm0nXXT/`) passed the isolated build, 69 tests, 142 controls, 139 shot ranges and 7,005 states in both directions. Its only changed package file relative to V0praDFo is the studio shader. The full film comparison below belongs to that earlier build. The new export repeat stopped at the owner's request.

Keep the current preview timer. In the [latest Reaction check](CINEMO-PREVIEW-014.md#0140-candidate-retest--165) the longest interval was 51 ms across three plays against a 55 ms limit. Earlier runs exceeded the limit. Waking eight milliseconds early did not consistently improve the paired measurements.

The [opening picture preparation trial](CINEMO-PREVIEW-014.md#prepare-the-opening-shot-before-playback) passed all four warm frame comparisons with faster total startup in five paired tests. Keep the original timed playback and use the additional draws only during loading.

The [combined migration](CINEMO-014-ADAPTERS.md#combined-migration-on-0140) explains how to try the replacements together. The [verification record](engineering/tasks/MAV-146.md) preserves earlier archive results.

### Corrected actor visibility · local package Y82PSYQ5

This earlier regression check used the 494,473-byte archive. The previous material-sharing build changed 104 decoded frames even with sharing off. A cloned hair layer inherited the wrong visibility setting for animated models. The corrected package restores the setting before cloning. The [regression record](engineering/tasks/MAV-146.md#hair-visibility-regression--fit142-trials-146147) covers both sharing modes.

The migrated test copy matched 142 controls, 139 shot ranges and 7,005 sampled states each way. All 13,230 decoded frames and 20 decoded audio tracks matched across the two cuts. Both comparison players passed this run. Keep Cinemo's intermittent player cancellation issue separate.

## Camera counter retest · V0praDFo

Camera statistics now include all panels and postprocessing, including when the scene is reused. Hosts should read the new result for each render. See [measuring camera draws](MAVERICK-014.md#measuring-camera-draws).

The disposable migrated build passed 69 tests, 142 controlled frames, 139 shot ranges and 7,005 states in each direction. All 20 films were freshly rendered. The strict delivery check matched all 13,230 decoded video frames and every audio track. The original-cut player passed. The cinematic comparison page reported interrupted Play requests on the initial run and three repeats. The separate page with the change below passed all three repeats against those same films. The comparison page remains a Cinemo action.

## Comparison player cancellation

In an earlier trial the original player passed. The cinematic player reported an interrupted Play once and then passed three full reruns unchanged. The error can be reproduced without loading Maverick. Open the generated cinematic comparison page in Edge, seek to 35 percent through the range control and immediately press Play then Pause before the seek finishes. The second video's pending play promise rejects with AbortError. Pausing a fully buffered video without seeking did not reproduce it in this test.

Cinemo owns this standalone player. In a disposable comparison page, we incremented a counter on every start and pause, kept its value for each play request and ignored AbortError only when a newer action had replaced that request. We checked the counter again before changing the button text and before reporting a missing original. The same seek and pause then completed cleanly, playback restarted and an injected NotSupportedError still reached the caller. Keep real decode errors visible. The change has not been applied to Cinemo.

An earlier combined migration reproduced this problem twice in the first cinematic player test. In three subsequent paired runs on the same exported files, the unchanged player failed twice and passed once. The disposable cancellation guard passed all three ten-film runs. The same player assertions covered marker seeks, synchronized pause, audio selection and split-screen layout. Cinemo should address this in full-compare.html. Keep the guard local to that page and continue reporting real playback failures.

## Change one call site at a time

| Host work | Safe trial | Keep in Cinemo |
| --- | --- | --- |
| Loading in viewport.ts | Use [prepareGLB and its release handle](CINEMO-014-ADAPTERS.md) for fetching, registering and validating models. Remove duplicate registration and cleanup after the same cancellation cases pass. | Roster, viewport scope, host IDs, required clips, loading messages and recovery. |
| Crossings in stage.ts | Use timedTravel3D with a zero ramp. The adapter comparison covers 324 samples in each take with zero measured position, yaw and clip time error. | Cues, clip choices, overrides and the interval of visibility. |
| Lighting in cinema.ts | Replace repeated preset construction with studioLights. Filter inactive lights, preserve the existing order and explicitly retain the spot target [0, 1, 0]. Use append mode only for extra lights. | Temperatures, practicals, chosen shadows and grades. |
| Props and effects | Use named camera bank attachments instead of counting children, with one ParticleEmitter3D clock per effect. [Tested bindings](CINEMO-014-ADAPTERS.md) followed moving hands within 0.00000017 m. | Prop identity, offsets, hit locations and continuity across cuts. |
| Focus and materials | Use the existing depth-aware option and per-material override. Compare [matched backend controls](CINEMO-OPTICS-014.md). | Lens and art direction. Keep the saved look unless the director requests a change. |
| Captions, tickers and frames | Reuse the [screen utilities and exposure composition order](CINEMO-SCREEN-014.md). Keep byte rounding in the original order for legacy projects. | Copy, layout, fonts, decoder lifetime, encoding and mix. |
| Preview | Retain current workarounds given the [timing results](CINEMO-PREVIEW-014.md). | Audio clock, scheduling, caption sync, roster and buffering policy. |

## Evidence for unchanged settings

The earlier V0praDFo archive passed 14 Edge checks including save, replay, graphics and AVI export. Both Night Desk takes matched all 168 direct and buffered pictures each. The [standalone comparison player](#comparison-player-cancellation) uses a separate test. Its cinematic run failed with this archive.

- The shot study matched all 139 directed shots and 7,005 sampled states in both directions, with zero maximum travel difference.
- All 142 controlled frame records matched 0.13.0 including 84 keys shared with 0.12.0. Only measurement duration was omitted. Run `node tools/qa/cinemo-controls.mjs REVIEW_DIRECTORY CANDIDATE_CONTROLS_JSON CANDIDATE_SHOTS_JSON` from Maverick.
- Both ten-film exports passed full decoding and the library checks. Cinemo should handle cancellation when the comparison page pauses the second video before play resolves. Keep other playback errors visible. From the disposable film directory run `node PATH_TO_QA/cinemo-delivery.mjs REVIEW_DELIVERY_DIRECTORY FRESH_AUDIO_JSON`. The test decodes the movies with FFmpeg and compares each picture against the matching treatment. All 13,230 frames matched, including the cut boundaries, and all 20 decoded audio hashes matched. The checker rejects audio differences. Pass the audio.json produced by studies/maverick13/audio.mjs to check repeated mixes, solo buses, static and captured PCM against audio-after.json beside the reference delivery directory.
- The Last Bell fixed PCM trial produced identical decoded hashes in two static runs and one capture. Capture sampled 420 frames with zero timestamp errors. A fresh mix is a separate host operation.

## Packet continuity

The delivery comparison now inspects packet timestamps before decoding. All 20 MP4s passed with 13,230 video packets and 23,752 audio packets. Each original title had a corresponding cinematic treatment. All 139 directed shot ranges were consecutive within their respective directed sequences. The Night Desk direction covers only frames 39–190 in each take. The pixel check still compares every frame of both takes.

The test assumes Cinemo's current reference format, starting at zero with one video frame per 24 Hz tick, no reordered frames and 1,024 samples per AAC block at 44.1 kHz. It checks each stream's decode and presentation times independently, including the last block and encoder padding. It rejects empty packets, damage or discard flags, unexpected streams and duration changes. A new encoding profile would need its own reference expectations. The checks are offline QA and add no runtime dependency.

Run `node --test tools/qa/cinemo-packets.test.mjs` in Maverick for synthetic cases. The full delivery comparison above requires the actual films, FFmpeg and FFprobe. A disposable copy of Last Stand with a 1,025-sample audio block failed on the first packet. A separate copy with a damaged first video packet failed decoding.

For rollback restore the previous adapter and package lock together in the disposable copy. Reinstall the lock and rerun the same scene, cancellation and reverse seek checks. Preserve the existing film projects, reference images and direction. Verify each proposed replacement with Cinemo before removing its fallback.
