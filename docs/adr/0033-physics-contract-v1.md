# ADR-0033 · Portable physics descriptor v1

**Accepted by owner · 2026-12-20** · [MAV-111 P1](../engineering/tasks/MAV-111.md)

[ADR-0040](0040-public-physics.md) supersedes the validator distribution decision for 0.10.0.

## Context

Maverick and Avatarium need the same validation rules before runtime adapters and authoring tools can exchange collision data. [ADR-0032](0032-physics-and-layers.md) separates physics from presentation and gameplay.

## Decision

Maverick owns the schema, fixtures and migrations in the private, independently packable `@maverick/physics-contract` package. Start at 0.1.0-alpha.1. Use portable JSON Schema and a dependency-free ESM validator. Optional manifest.physics references a relative path and SHA-256 of the original bytes. Bind the immutable `maverick.physics` v1 data against host-provided sprite or rig IDs, anchors, clips, group bits, capabilities and detail tier. Require explicit profiles, fallbacks and channel authority.

## Alternatives and consequences

Duplicating validators risks disagreement on masks and asset bindings. Embedding the descriptor in meshes would exclude sprites. The shared contract requires an explicit host context and integrity checks. No rendering dependency, implicit conversion or public registry release.

## Compatibility

Keep assets lacking a descriptor unchanged. Reject unsupported versions before activation and retain the last valid instance. Incompatible changes require a new descriptor version, an explicit migration and updated fixtures tested by both consumers. Pin and test the same archive before enabling a consumer. P2, P3, authoring writers and Avatarium adoption remain separate.
