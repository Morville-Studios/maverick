# ADR-0026: Accessible managed screens and modal input

- **Status:** Accepted — owner approved ADR-0026 on 2026-12-17.
- **Related:** [ADR-0015](0015-managed-ui-layouts.md), [MAV-098](../engineering/tasks/MAV-098.md), [IDE specification](../SPEC-MAVERICK-IDE.md).

## Context

Managed layouts currently draw into Canvas, where `ariaLabel` is data only; screen readers cannot discover the widgets. Anchors resolve at mount and can be reflowed explicitly. Input is distributed between UIManager, canvas listeners and InputManager, including polled gamepads. Restricting UI focus alone leaves gameplay actions, touches and raw key hooks active behind a dialog.

## Contract

1. Keep Canvas widgets and game simulation framework independent. Add an opt-in Maverick browser adapter that presents semantic HTML controls corresponding to the mounted managed layout. The adapter owns its DOM subtree and listeners, never evaluates authored content, and removes both on disposal. A headless game can mount layouts without a document.
2. Buttons, checkboxes, sliders, text inputs, labels, progress, dialogs and scroll regions receive appropriate native controls or semantics, names, current values, disabled/hidden state and focus order. User actions use the same commands and widget state as Canvas. Synchronize mutations and localization without dispatching duplicate commands. Dialog choices are individually reachable. Containers preserve the reading order and relationships of authored data.
3. Introduce an explicit modal scope for a mounted layout. Modal scopes form a stack; only the top scope receives UI input and focus, including Tab traversal. Its teardown restores a still-available previous focus. Pointer events outside the scope are consumed. Opening a scope cancels held gameplay inputs; while active, gameplay key, pointer, touch, gamepad actions and analog axes are suppressed. Closing does not synthesize presses from keys held across the transition. Explicit game simulation pause remains a game policy.
4. Preserve existing behavior unless a layout opts into a modal scope or a game mounts the browser adapter. No schema migration is required for the runtime API; UI Studio must expose the managed setting through an additive, validated optional layout property before claiming visual authoring. The project checker, generated scene wiring, runtime validator and editor must agree on that property.
5. Provide a logical viewport resize operation and reflow mounted managed screens against it. Validate all resulting bounds before mutation. Preserve widget identity, values, focus and scroll state, clamp scroll when necessary, and update pointer mapping and DOM positions. CSS-only scaling continues to map to logical coordinates. Dispose subscriptions when screens or games unmount.

## Alternatives and consequences

Canvas-only accessibility cannot expose the controls as a usable accessibility tree. Replacing all rendering with DOM would change existing visuals and game integration. A separate opt-in adapter retains the existing renderer, but requires careful synchronization and browser verification. Modal input suppression affects all input sources and must avoid stuck keys and spurious transitions. Existing consumers retain their current behavior until opting in.

## Acceptance

- Unit tests exercise nested modal focus, pointer and all input sources, held-input transitions, resize rollback and repeated disposal.
- A UI Studio-authored management journey exercises title, HUD, inventory, settings and modal dialogs with keyboard, pointer, touch and gamepad substitute, including resizing and scene changes.
- Browser accessibility tree and keyboard checks verify names, roles, values, state, choice activation and lifecycle; test results identify browser and version. Verify at least Chromium and the other locally available supported browser.
- Packed ESM/CJS consumers, declarations, root checks and generated projects pass; existing non-modal layouts remain compatible.
