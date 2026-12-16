# ADR-0024: Visual grid movement and interaction

Status: Accepted for additive implementation within the owner-approved Maverick visual creator scope (2026-12-16).

## Context

The v6 visual behavior catalog can move screen coordinates, but an isometric map also tracks grid placement and footprint occupancy. Moving only the drawn position leaves placement stale. A creator needs a checked way to step an actor and interact with a nearby managed footprint without writing a scene script.

## Decision

Add `move-grid-object` with an object name and integer `dc`/`dr`, and `interact-grid` with actor, target and signal IDs to the optional v1 behavior action catalog. A scene method checks all destination footprint cells against terrain and other solid occupants, then updates both the element's grid placement and its map ground anchor in one fixed step. A second scene method checks whether any actor footprint cell is on or cardinally adjacent to an interaction-enabled target cell. A successful `interact-grid` queues its signal for the next fixed step. Invalid object references, absent grid placement or map, and malformed action fields fail in the runner or checked project validation. Blocked movement or distant interaction has no effect.

These actions use the existing scene map, footprint and behavior runner. They add no scheduler, project index version or game-specific inventory rule. Inventory remains a typed visual variable changed by a signal rule; map transitions remain `switch-scene`.

## Consequences

Behavior Studio exposes the two actions. Code-first games may use the scene methods directly. Existing behavior data and code-owned scenes are unaffected. The movement action is a discrete step, intended for edge input or a timer; creators choose their repeat policy in rules.
