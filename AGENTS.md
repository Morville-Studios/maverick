# Maverick Game Engine agent entry point

Read `docs/PROJECT.md`, then `docs/rules/COMMON_RULES.md` before changing code or documentation. Load the matching role guide: `docs/rules/ARCHITECT.md` for architecture and roadmap work, `docs/rules/ENGINE.md` for runtime and adapter code, `docs/rules/QA.md` for verification, or `docs/rules/TOOLING.md` for build, package, and CI work. Read only the additional documents needed for the task: `docs/FEATURES.md` for current behavior and `docs/ROADMAP.md` for planned behavior. Do not treat roadmap items as implemented APIs.

The repository is an early browser 2D engine. Keep current behavior, desired behavior, and verified results distinct. When proposing Unity or Godot parity, scope it to 2D workflows on the web unless the owner explicitly expands the product target.

For each change, identify the affected public API and compatibility impact, update the feature inventory when behavior changes, and verify with the smallest relevant reproducible check. Record architecture choices that change the public programming model in `docs/adr/` before large implementation work. See `docs/rules/COMMON_RULES.md` for the working agreement.
