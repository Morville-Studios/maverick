# ADR-0022: Advanced managed UI widgets

Status: Accepted for additive implementation under the owner's direction to complete Maverick's IDE creator feature gaps (2026-12-13).

## Decision

Keep `maverick-ui-v1` and its flat indexed node list. Add a `scroll` container whose `children` reference unique node IDs in the same layout, a `dialog` node with static text/speaker and command-bearing choices, and optional `nineSlice` metadata on a panel referring to an indexed managed sprite frame. The game runtime retains ownership of draw, pointer/focus, reveal timing and disposal; Studio edits data and previews through the same mount function. The authoritative project checker validates cross-resource frame references before writes. Existing layouts and code-first UI calls keep their behavior.

Scroll child nodes may be ordinary widgets, but may not belong to multiple scroll views or contain a scroll view. Scrolling uses drag and keyboard PageUp/PageDown; interactive children receive translated pointer events and keyboard selection. The dialog emits command IDs and stores no game rule. A nine-slice frame is drawn from a loaded managed sprite source; the panel remains drawable while the image loads.

## Consequences

`mountManagedUI` gains an additive `update(dt)` handle for time-based dialog reveal. Managed visual scenes call it during their existing fixed-step update. Code-first callers may call it from their own scene update. No second loop, new dependency, project-index version or data migration is introduced. Invalid child/choice/frame metadata fails validation before project mutation.
