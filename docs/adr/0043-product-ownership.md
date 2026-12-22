# ADR-0043 · Product boundaries and maintenance

Accepted by owner on 2026-12-21. This clarifies ADR-0042. The same character may appear in an editor, a game and a movie, so each kind of change needs one owner.

## Product ownership

Always use the exact product name **Cinemo** for the filmmaking application. The After School demo demonstrates Maverick camera playback and is independent of Cinemo.

| Owner | Responsibilities |
| --- | --- |
| Maverick | Game engine and game scenes. Loads and validates exported assets, interprets rigs and clips, blends poses, renders frames and runs collision detection, physics, cameras, input and audio. |
| Avatarium | Creates, edits, tests and exports models, clothing, rigs and animations. Owns finger poses, facial expressions, skinning weights, clip authoring and testing each motion on its model. |
| Cinemo | Directs cutscenes and films. Chooses assets, cues, shots, edits, sound and timing. Produces sample videos and final media including AVI and MP4. |

If a hand pose is wrong in a source clip, fix and test it in Avatarium. If the exported clip plays incorrectly across consumers, fix playback in Maverick. If the right gesture happens in the wrong shot, change the cue in Cinemo. Games choose when actions occur. Maverick can test playback against fixtures and capture frames without becoming a character editor or movie production tool.

Use versioned asset files and the public `@morvillestudios/maverick` package. Check the installed API before coding. Keep reusable engine behavior in Maverick. Record missing support with a small reproduction for its owner. Never copy source, depend on a sibling checkout or add a second implementation.

## Architecture review for every change

Score each area 0 (clear), 1 (needs attention) or 2 (blocking). Mark unverified areas unknown. Record a file or symbol and a check for each concern. Resolve blocking issues before recommending integration.

- Ownership and reuse. Who owns this behavior? Check existing APIs and implementations before adding code. A duplicate engine or a feature in the wrong product scores 2.
- Maintenance cost. Trace callers, public exports, dynamic loading, tooling and compatibility paths. Remove confirmed dead code. Give shared logic a single tested owner. A repeated rule with conflicting behavior scores 2.
- Reading cost. Can someone find and change one behavior without reading unrelated systems? Measure authored file and function sizes and the files needed for a typical edit. Flag files above 500 lines or functions above 100 for review. Split independent responsibilities at stable boundaries, preserve public imports and document where to look. Size alone never requires a split. Report generated, vendor and data files separately.
- Verification. Exercise the affected path and failure cases. Record checks and gaps. A known regression scores 2.

## Consequences

Keep game level composition and runtime playback in Maverick. Route asset edits and film edits to their owners. Separate tools retain independent builds. Embedding every editor in the engine would duplicate authoring and increase installation and review cost. Existing APIs and asset formats remain compatible.
