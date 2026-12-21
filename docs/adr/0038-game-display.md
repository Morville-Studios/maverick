# ADR-0038 – Shared game display and anime shading

Apply the requested screen modes through an optional base-package DOM wrapper. New generated games opt in. Existing mounts, including caller-owned canvases, keep their previous layout. Fullscreen belongs to the wrapper so its options remain reachable. Follow browser fullscreen events, provide a viewport fallback and keep logical coordinates independent of render resolution. The game owns audio, simulation and canvas cleanup. Independent renderers use the same shell callbacks.

Extend the existing optional camera bank with an anime look for rendered scenes, including Avatarium assets. Keep camera settings per shot and exclude data passes. Reuse that renderer in room gameplay, Room Studio and the Cinemo adapter. No new rendering backend, authoring format or external dependency.
