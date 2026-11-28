# ADR-0002: Scene, Prefab, and Versioned Serialization Model

- **Status:** Accepted
- **Date:** 2026-11-28

## Context

`Game` previously exposed only a single flat `GameElementManager` (`game.Elements`), which cannot cleanly separate levels, menus, or reusable entity prefabs, nor serialize/deserialize scenes for developer and AI workflows (`ROADMAP.md` P1.4).

## Decision

1. **Scene and SceneManager**:
   - Introduce `Scene` owning its own `GameElementManager` (`scene.Elements`), `depthSort` option (for 2.5D Y/Z-sorted drawing), and lifecycle hooks (`onEnter`, `onExit`, `onUpdate`, `onDraw`).
   - Introduce `SceneManager` on `Game` (`game.Scenes`) with `add`, `has`, `get`, `remove`, `switchTo(id)`, `update`, and `draw`. Switching scenes calls `onExit` on the outgoing scene before `onEnter` on the incoming scene.
   - Make `Game.onUpdate` and `Game.onDraw` default-implemented (delegating to `this.Scenes.update` / `this.Scenes.draw`) while remaining overridable by subclasses, preserving full `0.3.x` subclass compatibility.
2. **Entity Identity, Prefabs, and Hierarchy**:
   - Add optional `type?: string` and `parent?: string` on `GameElementConfig` so elements can declare their prefab type and parent element name.
   - Introduce `PrefabRegistry` mapping `type` strings to factory functions `(logger, config, state) => GameElement` for reusable entity creation and deserialization.
3. **Versioned Scene Serialization**:
   - Define `SerializedScene` (`version`, `id`, `depthSort`, `elements`, `metadata`) with `SCENE_SCHEMA_VERSION = 1`.
   - Provide `SceneSerializer.serialize(scene)` and `SceneSerializer.deserialize(raw, logger, prefabs, migrations?)` with a versioned migration pipeline (including `v0 -> v1` support).

## Alternatives Considered

- **Replace `GameElement` with a pure ECS**: Rejected to preserve the established OOP `Game`/`GameElement` developer ergonomics while still supporting data-driven scene files.

## Consequences

- Games can structure levels/screens as `Scene` instances and switch between them cleanly.
- Scenes can be authored in code or JSON and round-tripped safely by developers and AI tools.
- Existing `Game` subclasses using `this.Elements` directly continue to work unchanged.
