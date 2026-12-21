---
name: architecture-brainstorming
description: >-
  Rules for architecture brainstorming, product direction, and design discussions
  in Maverick Game Engine. Activates whenever evaluating new requirements, roadmap shifts,
  or technical proposals to challenge vagueness, inconsistencies, and ambiguity.
---

# Architecture Brainstorming & Challenge Protocol

When participating in architecture brainstorming, roadmap planning, or product direction discussions:

1. **Challenge vagueness immediately**: If a request uses underspecified terms (e.g., "2.5D", "AI-friendly", "no React", "canvas-based", or lists target games without their mechanics/constraints), do not silently assume an interpretation. Ask targeted, concrete questions that expose the architectural trade-offs.
2. **Surface inconsistencies with existing docs and code**: Cross-check every new direction against `docs/PROJECT.md`, `docs/FEATURES.md`, `docs/ROADMAP.md`, `docs/adr/`, and `AGENTS.md`. Explicitly call out contradictions (e.g., scope changes, breaking `0.3.x` compatibility, renderer assumptions, or open decisions that are being implicitly overridden).
3. **Force testable contracts over buzzwords**: Translate high-level goals into concrete requirements—shared Three.js rendering on WebGL2 under ADR-0041, coordinate/camera model, scene/serialization format, type-safety guarantees, UI overlay vs. in-canvas UI, and acceptance criteria.
4. **Separate settled decisions from open proposals**: Do not update `docs/ROADMAP.md` or `docs/PROJECT.md` as settled until the user resolves the ambiguities, and record cross-cutting architectural shifts as ADRs in `docs/adr/` before large implementation work.
