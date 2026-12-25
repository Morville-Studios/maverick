# Ten-engine browser review for 1.0.0

**G117–G124 passed 8/8 local checks** in the [expanded candidate](benchmarks/evidence-019.md#expanded-0190-candidate). Timings, operator review and peer comparisons are tracked separately.

Owner approved extending [SPEC-019](SPEC-019.md) before shipment. These eight additional outcomes are separate from the frozen 109, the original 16 and the ten Cinemo requests. This is a browser-game comparison set chosen for relevance, not a market ranking. No native platform, character authoring, cinematic production or editor features transfer into Maverick. Documentation establishes use cases. Zero matched rival timings are available.

| ID | Reference and earlier coverage | New acceptance check in Maverick |
|---|---|---|
| G117 | [Unity hex grids](https://docs.unity3d.com/ru/2021.1/Manual/Tilemap-Hexagonal.html), [Phaser orientation parsing](https://docs.phaser.io/api-documentation/namespace/tilemaps-parsers). G006 provides grid math. TileMap.fromTiled previously treated hex and staggered as orthogonal. | Import finite staggered and hex layers on both axes and parities. Round-trip centers, verify positions, terrain picks and draw ordering. Keep rectangular and isometric cases. |
| G118 | [Godot atlas animation](https://docs.godotengine.org/en/stable/classes/class_tilesetatlassource.html). G007 covers terrain selection. | Import inline animations, respect unequal durations, exact boundary, wrap, rewind and cached redraw. Preserve base tile identity. |
| G119 | [Phaser bitmap masks](https://docs.phaser.io/api-documentation/3.88.2/class/display-masks-bitmapmask). Existing overlay clips use geometry. | Render zero, partial and full alpha and inverse. Match expected coverage within two byte levels. Unmasked neighbors stay unchanged. |
| G120 | [Defold GUI clipping](https://defold.com/manuals/gui-clipping/). Existing rectangular clipping is insufficient for inverse nested groups. | Check parent and child intersection, inverse and sibling isolation on the same canvas. |
| G121 | [PlayCanvas runtime lighting](https://developer.playcanvas.com/en/user-manual/graphics/lighting/runtime-lightmaps/) and [Cocos Creator lightmaps](https://docs.cocos.com/creator/3.8/manual/en/concepts/scene/light/lightmap.html). C1 already samples maps and probes. | Bake supplied static geometry and UVs at runtime. Verify shadow and lit samples, rebake, actual material rendering and cleanup. |
| G122 | [Construct 3](https://www.construct.net/en/make-games/manuals/construct-3/plugin-reference/video) and [GDevelop](https://wiki.gdevelop.io/gdevelop5/objects/video/). Supplied VideoFrame drawing lacks playback controls. | Load browser video, play, pause, seek, loop and adjust sound. Render two distinct frames into a game with overlay, test cancellation and release. |
| G123 | [Unity visibility cells](https://docs.unity3d.com/6000.0/Documentation/Manual/OcclusionCulling.html) and [Unreal precomputed visibility](https://dev.epicgames.com/documentation/unreal-engine/precomputed-visibility-volumes-in-unreal-engine). G030 handles supplied occluders at a single camera. | Precompute conservative hidden sets across supplied camera volumes. No false exclusions against live panel tests over 120 viewpoints. Invalidate on geometry changes and fall back outside volumes. |
| G124 | [Babylon.js occlusion queries](https://doc.babylonjs.com/features/featuresDeepDive/occlusionQueries/). G030 already uses conservative CPU culling. | Query visible and occluded bounds on WebGL2 without blocking readback. Preserve color, reject stale results after cuts, movement or revision changes, fail open while pending, and release queries. |

All outcomes belong to Maverick. Use existing package entries. Keep old paths when new options are omitted. Roll back by reverting to the prior package and pre-extension assets. Keep G051 thresholds, PICO 4 physical receipt, owner visual approval and P13 comparisons independent. Run renderer fixtures using node packages/render3d/test/browser.mjs --render-suite=NAME against the installed archive. See [task record](engineering/tasks/MAV-151.md).

## Using the installed package

Follow [tile imports](engineering/TILES-019.md), [screen masks](engineering/MASKS-019.md) and [static lighting](engineering/BAKE-019.md). Keep animated tiles on the game clock. Keep lightmaps on static receivers. For video and masks declare screenEffects in Auto selection so the existing WebGL2 path handles dynamic images. For depth queries request a single WebGL2 viewport.

### In-game playback

```ts
import {GameVideo} from '@morvillestudios/maverick/production'
import type {Viewport3D} from '@morvillestudios/maverick/render3d'

async function openDisplay(view:Viewport3D, url:string, signal:AbortSignal) {
  const clip = await GameVideo.load(url, {loop:true, muted:true, signal})
  return {
    play: () => clip.play(),
    pause: () => clip.pause(),
    seek: (seconds:number) => clip.seek(seconds),
    draw: () => view.render2D({width:320,height:180,items:[
      clip.frame({x:0,y:0,width:320,height:180}),
      {x:8,y:8,width:4,height:4,color:0x00ff00}
    ]}),
    dispose: () => clip.dispose()
  }
}
```

Use a browser-decodable same-origin or CORS-enabled URL or Blob. Call play from a player gesture, handle rejection and set muted and volume on the player as needed. Await seek for a complete frame. Superseded seeks reject with AbortError. An abort cancels waiting for a seek and does not rewind playback. Reuse one frame across panels. GameVideo owns the media element and upload canvas. Dispose on scene exit. Cinemo retains filmmaking and encoding.

### Visibility

```ts
import {VisibilityCells3D, OcclusionQueries3D, type VisibilityBound3D}
  from '@morvillestudios/maverick/production'
import type {Viewport3D,Frame3D} from '@morvillestudios/maverick/render3d'

function room(view:Viewport3D, bounds:VisibilityBound3D[]) {
  const cells = new VisibilityCells3D(
    [{min:[-0.4,-0.4,4.8],max:[0.4,0.4,5.2]}], bounds,
    [{vertices:[[-1,-1,2],[1,-1,2],[1,1,2],[-1,1,2]]}], 1)
  const probes = new OcclusionQueries3D(view)
  return {
    draw(frame:Frame3D, revision:number, width:number, height:number) {
      const camera=frame.camera
      const candidates=cells.visible({camera,width,height},bounds,revision)
      const selected=new Set(probes.visible(camera,candidates,revision).map(b=>b.id))
      const tested=new Set(bounds.map(b=>b.id))
      const nodes=frame.nodes.filter(n=>!tested.has(n.id)||selected.has(n.id))
      return probes.render({...frame,nodes},candidates,revision)
    },
    dispose:()=>probes.dispose()
  }
}
```

Use conservative world-space spheres for optional leaf nodes only. Always retain occluders, parents and required shadow casters. Split panels around openings. Change revision whenever depth contributors, door state or opacity change. Rebuild cells to resume precomputed culling at that revision. Outside the cells and on orthographic cameras only frustum filtering remains in the cell stage. Poll on subsequent frames, with at most 256 probes by default. Results apply only to matching bounds, camera, dimensions and revision. Proxies add draws, so use them for expensive geometry. Camera banks and XR keep their existing culling. Use visibleObjects3D alone for transient blockers or to roll back.
