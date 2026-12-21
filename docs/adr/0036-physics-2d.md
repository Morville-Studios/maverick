# ADR-0036 – Opt-in portable sprite contacts

## Context

MAV-111 P2 requires fixed-tick contact candidates from validated P1 sprite descriptors beside existing frame and movement behavior. [ADR-0040](0040-public-physics.md) makes the validator available separately. The host controls binding.

## Decision

The base engine accepts the structural output of validatePhysics. A pure sampler returns world rectangles and circles. The host supplies logical positions, anchor offsets relative to the pivot, and unwrapped frame time from its animation clock. Keys hold until the next authored pose. The adapter supports axis-aligned shapes and uniform positive scale. A contact collector belongs to one gameplay world and advances only on an explicit tick. Hosts may supply extra substeps for rapid motion. It emits candidates and leaves action rules, damage and repetition policy to the game.

Movement shapes convert to CollisionBox for the existing solver. One-way and slope flags remain host-owned. The host chooses which boxes to install with CollisionSets.replaceOwnedBoxes and retains control of collision set filters. Existing projects require no change.

## Alternatives and consequences

A renderer-driven callback could emit hits twice during camera or preview draws. A global manager would mix worlds. The explicit per-world collector avoids both. Hosts validate before activation and choose gameplay ticks. No live simulation, constraints, or public validator dependency is introduced.
