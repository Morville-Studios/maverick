# ADR 0052 · Awaiting a first viewport draw

MAV-146 covers the current Avatarium request for shader readiness. Its kick-browser study reproduced a long first draw on both versions. prepareFrame submits immediately. The camera bank's precompile option applies to directed views. A model editor needs the ordinary viewport to keep the UI responsive and tell the host when it can reveal its initial frame.

Expose prepareFrameAsync on the render3d entry. Reuse the normal viewport scene setup and actual submission. Queue the material variants on its own renderer, check completion cooperatively when parallel compilation is supported and retain link checks and normal shader diagnostics. First use can still incur depth, texture and buffer work. Resolve after drawing the requested frame. Keep the synchronous entry and existing defaults.

Hosts hold the supplied scene data stable while awaiting preparation. Cancellation, a newer frame, resize, unload, disposal and context loss must prevent stale submission. Retain host control of loading UI and animation timing. No new dependency or alternative renderer. Verify timing with the same host, GPU and materials, exact frame output, failure paths and type and installed package tests.
