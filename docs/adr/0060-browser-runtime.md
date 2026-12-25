# ADR-0060 · Browser game runtime

Accepted for 0.18.0 by the owner in the implementation request following the 111-finding review. See [scope](../SPEC-018.md) and [work order](../engineering/tasks/MAV-150.md).

Extend existing APIs with opt-in modules in the single package. Preserve one Three.js WebGL2 renderer, browser-first delivery, deterministic CPU authority, supplied assets and prior defaults. D1 enables optional regional quality. D2 limits rays to gameplay effects. D3 uses bounded engine operations with CPU fallback. D4 permits validated trusted extensions registered by the host. Never run code supplied by models. No new runtime dependencies are approved. Use explicit setup, cancellation and disposal. Keep permissions, credentials, server operation and content outside the engine. Importing the package must not start services or allocate hardware. Physics owns generic motion. Asset authoring and film production stay external.

Use the existing root for browser and headless game systems, /production for opt-in spatial features, and preserve narrow package imports. Compare each new path against a frozen fixture. Restore previous application and package together to roll back. Protocol changes require a session boundary. Never silently skip unsupported cases. Section 12 stays excluded.
