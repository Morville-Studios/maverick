# ADR-0043 · Product boundaries and maintenance

Accepted by owner on 2026-12-21. This clarifies ADR-0042. The same character may appear in an editor, a game and a movie, so each kind of change needs one owner.

## Product ownership

Always use the exact product name **Cinemo** for the filmmaking application. The After School demo demonstrates Maverick camera playback and is independent of Cinemo.

| Owner | Responsibilities |
| --- | --- |
| Maverick | Generic runtime physics and collision queries, rig and animation playback, material rendering, scene performance, cameras, input and audio. Loads and validates exported assets. |
| Avatarium | Model, rig and animation creation, testing, baking and export. Owns finger poses, expressions, skinning weights, garment construction, fitting, garment-specific collision correction and cloth behavior. |
| Cinemo | Directs cutscenes and films. Chooses assets, cues, shots, edits, sound and timing. Produces sample videos and final media including AVI and MP4. |

Before adding physics for a clothing request, show a use outside clothing using ordinary bodies, meshes or constraints. Bring a failing surface query or clip playback case to Maverick. Route wrong drape, seams, garment layering, fit or baked motion to Avatarium. Preserve existing GarmentLayer3D and GarmentCage3D calls for compatibility. Pause specialized solver development in Maverick. Keep wardrobe editors in Avatarium and film production tools in Cinemo.

Avatarium defines the garment outline, fit, skin weights, material roles and motion. It tests the garment on its model, corrects clipping and bakes animation where needed. Export versioned assets with stable rig, clip and material identifiers. Use the published @morvillestudios/maverick package for preview and playback in both Avatarium and Cinemo. Maverick renders the supplied geometry, materials and animation and owns generic physics and scene performance. Cinemo chooses shots, timing and edits and produces the film.

Check the installed API and existing integrations before implementing anything. Keep one writer per motion channel. Disable live updates on a baked channel. Preserve working imports and assets. Never copy engine source, add a parallel renderer or require a sibling checkout.

If the sleeve clips in the source motion, Avatarium fixes the fit or bake. If a validated export plays differently or renders slowly, send Maverick the smallest authorized fixture, asset and package versions, clip time, expected and actual frames, camera, resolution and device timings. If the cue is late in a shot, Cinemo checks the timeline. Compare the same asset and settings before retiring a workaround. Record the owning project, public API, evidence and rollback path in the handoff.

If a hand pose is wrong in a source clip, fix and test it in Avatarium. If the exported clip plays incorrectly across consumers, fix playback in Maverick. If the right gesture happens in the wrong shot, change the cue in Cinemo. Games choose when actions occur. Maverick can test playback against fixtures and capture frames without becoming a character editor or movie production tool.

Use versioned asset files and the public `@morvillestudios/maverick` package. Check the installed API before coding. Keep reusable engine behavior in Maverick. Record missing support with a small reproduction for its owner. Never copy source, depend on a sibling checkout or add a second implementation.

See [ADR 0054](0054-garment-ownership.md) for the API review and proposed compatibility migration.

## Architecture review for every change

Score each area 0 (clear), 1 (needs attention) or 2 (blocking). Mark unverified areas unknown. Record a file or symbol and a check for each concern. Resolve blocking issues before recommending integration.

- Ownership and reuse. Who owns this behavior? Check existing APIs and implementations before adding code. A duplicate engine or a feature in the wrong product scores 2.
- Maintenance cost. Trace callers, public exports, dynamic loading, tooling and compatibility paths. Remove confirmed dead code. Give shared logic a single tested owner. A repeated rule with conflicting behavior scores 2.
- Reading cost. Can someone find and change one behavior without reading unrelated systems? Measure authored file and function sizes and the files needed for a typical edit. Flag files above 500 lines or functions above 100 for review. Split independent responsibilities at stable boundaries, preserve public imports and document where to look. Size alone never requires a split. Report generated, vendor and data files separately.
- Verification. Exercise the affected path and failure cases. Record checks and gaps. A known regression scores 2.

## Consequences

Keep game level composition and runtime playback in Maverick. Route asset edits and film edits to their owners. Separate tools retain independent builds. Embedding every editor in the engine would duplicate authoring and increase installation and review cost. Existing APIs and asset formats remain compatible.
