# Engine implementation role

Use this guide for runtime, rendering, input, audio, assets, browser host integration, and sample game code.

1. Read the affected source and `docs/FEATURES.md`. For planned features, read the relevant `docs/ROADMAP.md` work package and accepted ADRs.
2. Keep simulation time, coordinates, object identity, and lifecycle explicit. Test deterministic behavior before wiring it into the browser adapter.
3. Release timers, listeners, audio resources, and assets on stop or disposal. Exercise repeat mount and game replacement when changing `Game.mount` or `Game.unmount`.
4. Keep public exports, TypeScript declarations, examples, and feature inventory aligned. Describe any breaking API change with a migration path.
5. Verify with focused unit tests plus a browser or packed consumer smoke test when the change crosses those boundaries.
