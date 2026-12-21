# ADR-0040 – Public asset validation

Owner approved for 0.10.0. Supersedes the distribution restriction in ADR-0033. Ship one validator through @morvillestudios/maverick/physics, with the descriptor, binding and reference schemas, errors and TypeScript declarations. Bundle the canonical implementation for ESM and CommonJS without loading game, demo or rendering code. Keep the internal test package and synthetic fixtures out of the registry.

Games, model editors and film tools can validate assets directly. The host still supplies trusted binding data and reads asset bytes. Existing snapshots and assets remain compatible. Consumers choose whether to load validation. The renderer continues accepting validated snapshots without a dependency on core.
