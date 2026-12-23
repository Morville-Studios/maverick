# ADR 0057 · Independent Maverick IDE

**Accepted for 0.16.0** following the owner’s approval of [SPEC-016](../SPEC-016.md). This changes the location and delivery of the existing Studios. Earlier mixed-product records remain historical evidence.

## Decision

An engine installation is sufficient for runtime use. Developers and AI agents can build without interactive tooling. Maverick owns rendering, physics, navigation, playback, public APIs, runtime debugging hooks and file contracts. The existing repository CLI produces headless games with local validators. It remains repository tooling. The engine npm package does not ship the CLI or IDE.

[Maverick IDE](https://github.com/Morville-Studios/maverick-ide) owns Studios, the wizard, local editing service, debugger UI and web export interface. It consumes the engine package and the checked operations of the game being edited. IDE version and release cadence can evolve separately. Games, Avatarium and Cinemo share no IDE dependency. [Asset and film ownership](0054-garment-ownership.md) is unchanged.

## Alternatives and compatibility

Bundling the editor in each starter produced several divergent copies. Sharing an editor checkout would couple game creation and publishing to tools which most runtime consumers do not need. The IDE now serves its own client at the established URLs. It keeps the Management Play adapter and the existing wizard, using a generated offline headless starter snapshot. The game can still serve its own room models and load a saved room independently.

Keep public imports and saved formats unchanged. A small host control such as mountParticleEditor3D receives a caller-owned container and callback. It does not require any Studio, server or authoring product. Removing this public API would break existing hosts. Studio-specific panels, persistence and authoring remain in the IDE. Do not move authoring systems into the package by labeling them as controls.

## Evidence and recovery

See [migration commands](../MAVERICK-016.md) and [MAV-148](../engineering/tasks/MAV-148.md). Preserve both repositories and their respective tests. Do not restore a cross-repository build dependency. If a legacy workflow fails, use its previous working version with matching project backup and lockfile while isolating the failing operation.
