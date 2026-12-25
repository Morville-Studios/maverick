# 0063 · Browser backend selection

Accepted for 019-A after 0.18.1. Retain synchronous createViewport and WebGL2 XR. Add asynchronous negotiation before canvas acquisition and lazy-load Three WebGPU only for eligible requests. Recover by recreating a view on a fresh canvas with application-owned state and original asset bytes. Never swap a canvas context type in place.

## 0.18 audit

- index.ts owns the cameras, scene, actors, lights, material updates and draw order. Keep Frame3D and SamplingViewport3D authoritative. surface.ts owns WebGL2 creation, context loss, sizing and disposal.
- actors.ts and Cast supply glTF, skeletons, pose and geometry sampling. actor-materials, actor-transparent, shader-binding and material-program depend on WebGL sort or shader hooks. Require matched rendering or declare incompatible before drawing.
- passes.ts supplies render targets, screen layers and picking. reflections.ts, receiver-light, effects, live previews and cinematic passes use shader chunks or WebGL textures. Verify capture, shadow maps, transparency and disposal per backend. The existing XR manager requires WebGL2.
- production integrateMotion3D is a bounded WebGL2 workload. test/compute.html is diagnostic only. Device negotiation can serve rendering and compute independently without changing the public API.

Use identical authored inputs, time, camera, lighting, sRGB output and 1920 × 1080 frames at ratio one. Record warm and cold times separately. Apply the owner-approved desktop and headset budgets in MAV-151. Roll back via explicit WebGL2.

## Accepted integration

Use one Frame3D setup and submission path. An asynchronous host session owns replaceable canvases, replays immutable GLB bytes and keeps the application state outside the renderer. Expose unsupported features before startup and reject incompatible frames explicitly. The synchronous renderer remains available. Choose Performance, Balanced or Quality separately from Low, Medium or High resolution. Preserve manual controls and preferences. Keep benchmark settings fixed. Use the existing device probe for optional compute and the existing job scheduler, streaming managers and native physics behind additive APIs. No new runtime dependencies.
