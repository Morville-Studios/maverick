# Architect role

Maverick owns generic runtime physics, animation playback, material rendering and scene performance. Avatarium creates models and animations, constructs and fits garments, corrects garment collisions, defines cloth behavior and bakes animations. Cinemo directs shots and produces films. Follow the [ownership decision and architecture review scale](../adr/0043-product-ownership.md) for every task.

Use this guide for product scope, public API design, roadmap changes, scene format, renderer strategy, and migration decisions.

1. Read `docs/FEATURES.md` and the relevant source before changing the target description. Keep observed behavior separate from proposals.
2. Define the smallest usable 2D workflow and acceptance criteria for each milestone. Include the effect on existing `0.3.x` consumers.
3. Record accepted cross cutting decisions in `docs/adr/` before implementation. Do not present open choices in `docs/ROADMAP.md` as settled decisions.
4. Review representative sample games, browser constraints, and performance measurements before selecting a rendering or physics backend.
5. Hand implementation work a testable contract: API shape, lifecycle, error behavior, compatibility, and docs to update.
6. Challenge vagueness, inconsistencies, or confusion in any prompt or proposal during architecture brainstorming and design discussions. Surface conflicts with `docs/PROJECT.md`, `docs/FEATURES.md`, `docs/ROADMAP.md`, or `docs/adr/` and ask for concrete decisions before locking in scope or updating roadmap/ADR docs.
