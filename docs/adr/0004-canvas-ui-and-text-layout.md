# ADR-0004: Multi-line Text Layout and Retained Canvas UI

- **Status:** Accepted
- **Date:** 2026-11-28

## Context

`0.4.0` Workstream B requires word-wrapped, aligned multi-line text rendering and a retained in-canvas UI toolkit (`UIPanel`, `UILabel`, `UIButton`, `UIProgressBar`, `UIStack`) with deterministic pointer-consumption priority over gameplay input.

## Decision

1. **Text Measurement and Block Rendering (`GameViewport`)**:
   - Add `GameViewport.measureText(text, font, maxWidth?, options?)` and `GameViewport.drawTextBlock(text, rect, font, options?)` supporting word wrapping, explicit `\n` line breaks, horizontal alignment (`'left' | 'center' | 'right'`), vertical alignment (`'top' | 'middle' | 'bottom'`), and configurable `lineHeight`.
2. **Retained Canvas UI (`src/UI.ts`)**:
   - Introduce `UINode` base class and `UIPanel`, `UILabel`, `UIButton`, `UIProgressBar`, and `UIStack` widgets.
   - Introduce `UIManager` on `Game` (`game.UI`) managing nodes sorted by `zIndex`, hover/press/focus state, and `handlePointerMove`/`Down`/`Up`/`handleKeyDown`.
3. **Input Priority**:
   - `Game` routes mounted canvas `mousemove`, `mousedown`, `mouseup`, `click`, and `keydown` events to `game.UI` first.
   - When an enabled, visible `UINode` with `consumePointer: true` handles a pointer event, `Game` suppresses the corresponding `onMouseDown`/`onMouseUp`/`onMouseClick` gameplay callback for that event.

## Consequences

- UI-heavy games (*Ekonomiya*, *RPG Store*) and menus/HUDs (*Bocarena*, *Justice Man*, *Path to Odamyrus*) can build interactive menus and dialogue boxes directly on the canvas without DOM/React overlays.
- Gameplay input handlers no longer accidentally trigger when a player clicks a UI button.
