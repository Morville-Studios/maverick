# ADR-0011: Managed sprite frames and frame collision regions

- **Status:** Accepted — owner approved on 2026-12-02 with “go”
- **Date:** 2026-12-02
- **Related:** [ADR-0008](0008-visual-editor-and-070-platform.md), [ADR-0009](0009-managed-project-format.md), [ADR-0010](0010-managed-scene-runtime-and-startup.md), [Maverick IDE spec](../SPEC-MAVERICK-IDE.md), [MAV-035](../engineering/tasks/MAV-035.md), [MAV-047](../engineering/tasks/MAV-047.md).

## Context and observed contracts

`SpriteManager` registers source images and named crop rectangles, but indexed spritesheet JSON is not registered automatically. `AnimationPlayer` advances a list of sprite IDs using fixed-step seconds, but it does not apply its current frame to a `GameElement` or alter collision geometry. `GameViewport.drawElement` draws a sprite using global `SpriteConfig.scale`, `renderOffset`, and element flip/rotation; `GameElementConfig.size.scale` currently does not scale that draw. `CollisionSets` has an element-level layer/mask and an array of `CollisionBox` instances; `CollisionSystem` treats every box as ordinary overlap or movement geometry. Putting attack/hurt boxes into that array would make them block movement and fire ordinary element overlap callbacks. The starter `marker.json` is an unversioned metadata file with a one-pixel frame; existing code-first examples register their own sprite IDs, including mixed-case IDs.

The IDE needs nonuniform frame rectangles and different regions on each frame, with save/reopen/build and a frame-step preview that agrees with the game. This requires a new versioned media schema and additive runtime APIs. It must not change existing sprite IDs or collision behavior implicitly.

## Proposed decision

1. **Opt-in, versioned metadata.** An indexed spritesheet keeps its binary `asset` and JSON `data` in `src/content/spritesheets/`. The index entry uses `format: "maverick-frames-v1"` to opt into generated registration; the data file declares `schemaVersion: 1`, `id` equal to its index ID, image width/height, a positive finite `renderScale`, and ordered frames with stable lowercase IDs. Each frame has a positive integer crop rectangle in source-image pixels, a finite pivot in cropped-frame pixels, and an ordered list of named regions. Only PNG is imported by the first editor slice; the Node checker reads its IHDR dimensions without adding a dependency, while browser decoding reports corrupt or unsupported images. Legacy unversioned sheet metadata remains accepted and code-owned; the generator does not reinterpret it. An explicit later migration will convert such files if desired.
2. **Frame regions are image-local rectangles.** A region has an ID unique within its frame, role `body`, `hurt`, `hit`, `trigger`, or `interaction`, finite `x/y`, positive finite `width/height`, and `enabled` (default true). Region coordinates are relative to the cropped frame's top-left **before** scaling and flipping. Regions may extend outside the visible crop, as a punch hitbox often does. Crop rectangles must remain inside the decoded image. The pivot may lie outside the crop but must be finite. Frame IDs remain stable when frames are reordered. The editor can copy regions between frames and show each role in a distinct overlay color. Sheet data contains geometry, not team/faction rules.
3. **Animation resources reference frames.** An animation index entry uses `format: "maverick-clip-v1"` for generated registration. Its JSON declares `schemaVersion: 1`, its own stable ID, the owning spritesheet ID, an ordered list of frame IDs, finite positive `fps`, and `loop`. Generated registration exposes clips as ordinary `AnimationClip` values whose runtime frame IDs are `${sheetId}/${frameId}`. Existing code-created `AnimationClip` and mixed-case sprite IDs continue unchanged. A missing sheet or frame is a project checker error before writing.
4. **Generated media registration is additive and idempotent.** For opt-in sheet files, generated project code imports metadata and image URLs at build time, registers one source per indexed sheet and one sprite config per frame, and provides a typed clip lookup. It prechecks ID conflicts and records game-owned registrations so repeated `onReady` does not replace sources or restart image loads. It must clean up registrations it added if synchronous registration fails; image load failures are asynchronous diagnostics surfaced by `preload`/preview. The runtime never fetches source JSON. Existing script-owned registration continues for legacy metadata. Sprite dictionaries must handle valid IDs such as `constructor` safely before generated registration is enabled.
5. **Bind visible frame and geometry on a fixed tick.** An additive `FrameAnimationController` (name can vary if contract is equivalent) combines an `AnimationPlayer`, generated frame metadata, and one `GameElement`. Its `update(dtSeconds)` advances animation, sets `element.Config.sprite`, and selects the matching regions **before the caller performs movement or collision queries in that same fixed update**. It preserves the element's existing `CollisionSets` object and callbacks. A new owner-scoped box replacement method changes only boxes installed by this controller, preserving script-added boxes; disposal removes only its owned boxes. The controller does not silently toggle `CollisionSets.Active`: object code enables its body set intentionally. Enabled `body` regions occupy that owner-scoped group; `hurt`, `hit`, `trigger`, and `interaction` live in a separate role-aware region view and never enter `CollisionSets` movement broad phase. A no-body frame can intentionally have no controller-owned body boxes. The controller does not infer damage or gameplay responses from role names. Game code calls the controller in `onUpdate`; no hidden global animation clock is introduced.
6. **Coordinate and transform rule.** The element's world position is the pivot anchor. For a local region `(x,y,w,h)`, pivot `(px,py)`, and total scale `s = renderScale * element.spriteScale`, unflipped world X is `worldX + (x-px)*s`; flipped world X is `worldX + (px-x-w)*s`. Y follows the same rule with `flipY`. Width and height are multiplied by `s` once. Add optional `GameElementConfig.spriteScale` defaulting to `1`; this leaves the existing `size.scale` meaning and old draw output unchanged. `GameViewport.drawElement` uses the same total scale and pivot offset for managed frame sprites. The role-aware overlap helper uses the existing inclusive edge-touch AABB rule and explicit caller-supplied layer/mask values; it does not change `CollisionSystem` callbacks. Frame regions with nonzero element rotation are unsupported in this slice: authoring/checker or controller emits a clear error instead of drawing a rotated sprite with a silently unrotated collider. Isometric projection and camera transforms affect drawing/picking, not logical world AABBs.
7. **Project transactions.** Image import, metadata edit, clip edit, rename, and delete use ADR-0009 operation bundles with index revision and per-file SHA-256 preconditions. The service validates complete candidate data, PNG dimensions, frame bounds, unique IDs, clip references, and deletion references before committing. A binary image write and JSON/index update share one journal. New sprite sheet or clip IDs use project index rules. Existing assets and code-owned sprite IDs are not rewritten.

Example sheet data (illustrative; `asset` path stays in the project index):

```json
{
  "schemaVersion": 1,
  "id": "fighter",
  "image": { "width": 128, "height": 64 },
  "renderScale": 2,
  "frames": [
    { "id": "idle-0", "rect": { "x": 0, "y": 0, "width": 32, "height": 64 },
      "pivot": { "x": 16, "y": 56 },
      "regions": [
        { "id": "body", "role": "body", "x": 10, "y": 8, "width": 12, "height": 48 },
        { "id": "hurt", "role": "hurt", "x": 6, "y": 4, "width": 20, "height": 52 }
      ] },
    { "id": "attack-0", "rect": { "x": 32, "y": 0, "width": 48, "height": 64 },
      "pivot": { "x": 16, "y": 56 },
      "regions": [
        { "id": "body", "role": "body", "x": 10, "y": 8, "width": 12, "height": 48 },
        { "id": "hit", "role": "hit", "x": 28, "y": 14, "width": 28, "height": 16 }
      ] }
  ]
}
```

## Compatibility and limits

- This is additive to `SpriteManager`, `AnimationPlayer`, `GameElementConfig`, and managed project schema v2. Existing unversioned sheet files, manual `addSource`/`addSprite` calls, `SceneSerializer` v1, and code-only games keep their current behavior. A new opt-in sheet cannot reuse an already registered source or sprite ID without an explicit alias plan.
- `CollisionSets.layer/mask` remain element-level for body movement. Hit/hurt/trigger region matching takes explicit object/team masks in game code until object-level collision profiles are specified. The editor can show these mask values once that profile contract exists; this slice does not pretend sheet artwork determines combat teams.
- Variable per-frame bodies are supported, but a fixed body across frames is recommended for stable movement. Rotation and polygons remain outside this AABB slice. The first editor version supports PNG; GIF/WebP/JPEG import needs separate decoding and validation design.
- Media source loading is asynchronous. The project checker can validate PNG headers and paths, and browser preview must report decode failures; it cannot guarantee a media file will load on every browser before preview.

## Alternatives considered

| Alternative | Reason not selected |
| --- | --- |
| Put hit/hurt boxes into existing `CollisionSets.Boxes` | Movement and ordinary collision events would treat attack regions as solid contact. |
| Store all frame geometry in `SceneSerializer` v1 element state | Duplicates sheet data per instance and loses stable frame identity. |
| Infer boxes from opaque legacy `marker.json`/game-specific atlases | Silently changes existing content and cannot preserve old runtime IDs reliably. |
| Apply `size.scale` to all existing sprites | Changes visual output of current code-first games. |
| Add polygons or rotated AABBs now | Requires a separate broad-phase and narrow-phase contract beyond the requested first frame workflow. |

## Acceptance evidence required

1. Import a local PNG, author at least two nonuniform frames with distinct idle/attack hurt and hit regions, save/reopen, and build a generated project. Frame IDs and crop/region coordinates remain identical.
2. Bad PNG dimensions, out-of-bounds crop, duplicate frame/region ID, missing clip frame, missing image, and stale file revision reject without changing index, binary, metadata, or generated code.
3. A fixed-step test and browser frame-step preview show the same sprite and body/hit/hurt regions at each frame. Flip X/Y and sheet plus per-element scale use the stated world transform once; edge-touch policy matches current AABB behavior. Unsupported rotation reports an error.
4. A small attack/contact game built from the authored data exercises hit-vs-hurt without hit regions becoming movement solids. Repeated play/stop and `onReady` do not duplicate media registrations or leak image handles. Existing Circus and Kung Fu builds, packed engine consumers, and legacy unversioned sheets keep working.

## Approval boundary

This ADR changes the public programming model, media schema, generated registration, and collision binding. The owner approved the proposal on 2026-12-02; implementation proceeds under MAV-047 while preserving the compatibility and verification gates above.
