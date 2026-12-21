# ADR-0035 – Optional cinematic cameras

Accepted for MAV-118 under the owner’s package portability requirement. The earlier camera study intercepted Three imports and required host-side engine copies. Expose a typed ESM subpath on the renderer and bind a single disposable camera bank to a live public viewport. The renderer privately owns the world pass and leaves HUD composition intact. The host owns time, shots and output. This keeps the base dependency-free and avoids exposing Three internals. Migrate hosts by removing the interception plugin and importing createCameraBank from @morvillestudios/maverick-render3d/cinematic.

The optional /xr entry binds the existing headset presentation to the same viewport. It shares the exclusive world pass with the camera bank, so hosts dispose one before creating the other. Session access, hand gestures and world interactions stay with the host.
