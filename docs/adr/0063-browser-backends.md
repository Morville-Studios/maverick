# 0063 · Browser backend selection

Proposed for 019-A. Owner decision pending. Retain synchronous createViewport and WebGL2 XR. Add asynchronous negotiation before canvas acquisition and lazy-load Three WebGPU only for eligible requests. Recover by recreating a view on a fresh canvas with application-owned state and original asset bytes. Never swap a canvas context type in place.

## 0.18 audit

- index.ts owns the cameras, scene, actors, lights, material updates and draw order. Keep Frame3D and SamplingViewport3D authoritative. surface.ts owns WebGL2 creation, context loss, sizing and disposal.
- actors.ts and Cast supply glTF, skeletons, pose and geometry sampling. actor-materials, actor-transparent, shader-binding and material-program depend on WebGL sort or shader hooks. Require matched rendering or declare incompatible before drawing.
- passes.ts supplies render targets, screen layers and picking. reflections.ts, receiver-light, effects, live previews and cinematic passes use shader chunks or WebGL textures. Verify capture, shadow maps, transparency and disposal per backend. The existing XR manager requires WebGL2.
- production integrateMotion3D is a bounded WebGL2 workload. test/compute.html is diagnostic only. Device negotiation can serve rendering and compute independently without changing the public API.

Use identical authored inputs, time, camera, lighting, sRGB output and 1920 × 1080 frames at ratio one. Record warm and cold times separately. Freeze owner-approved image budgets before scoring. Roll back via explicit WebGL2.
