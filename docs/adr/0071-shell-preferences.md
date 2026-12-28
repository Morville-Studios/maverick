# 0071 · Game shell defaults and saved preferences

2026-12-28 · INTEGRATION12-01, additive options under the approved 1.2.0 design.

An IDE-generated starter needs to select a default resolution without modifying the shell DOM or overwriting player choices. Use GameShellOptions.initialResolution to select low (65%), medium (80%) or high (100%). Supplying this option keeps quality independent unless independentResolution is explicitly false. Omitting it preserves the 1.1 defaults.

Read saved graphics and accessibility choices through readGamePreferences(storageKey) before mounting. The query uses the same validated values as the shell and performs no writes. It accepts an optional window for a different document. Missing, unavailable or unusable preferences return undefined. Each valid supported choice takes precedence over its authored default. Reset graphics restores the authored values and retains accessibility settings. No storage format or key changes. Older versions still read the existing scale field.

Do not add an IDE-specific adapter or move the wizard into the engine. A host can remove the new option and stop querying preferences to revert. Test labelled controls, independent games and denied storage. Keep graphics reset and accessibility on separate rows at all four supported interface sizes.
