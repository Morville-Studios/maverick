# ADR 0086 · Preview work budgets

PERF-09 and RT12-05 use a caller-owned plan in the optional analysis entry. Compare the same validated Device Score and game requirements as the compatibility check. The game supplies its approved limits at each level and the available worker ceiling. Never infer worker speed from a core count or prescribe a universal memory limit from an A–F grade.

Use the existing PreviewQuality3D streak and cooldown logic independently per resource. Require an explicit preview request. Return advice only. A host can ignore it, keep a manual level or remove the planner without altering simulation, playback or capture. Fall back to the portable implementation when a measured accelerator is unavailable. Unknown device measurements cannot authorize an upgrade.
