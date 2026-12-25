# Browser tile maps in 1.0.0

## Acceptance

- G117 extends the existing G006 grid and TileMap importer. Preserve the [Tiled JSON](https://doc.mapeditor.org/en/stable/reference/json-map-format/) orientation, shift axis, odd/even index and hex side length. Test every combination with 1,000 signed center round trips, exact corners and shared edges, sprite destinations, picking, draw order and camera culling. Reject invalid projection options. Preserve orthogonal, isometric, LDtk and managed-map behavior.
- G118 reads per-frame millisecond durations and local atlas IDs from inline Tiled tilesets. Verify forward and reverse seeks, boundaries, wrap, multiple tilesets, immutable logical IDs, malformed references and durations, sprite crop selection and cache invalidation limited to changed chunks. Use the existing SpriteManager and viewport. The fixed-FPS AnimationPlayer cannot represent varying Tiled frame durations directly.

The tests are in [tile-import019.test.ts](../../test/tile-import019.test.ts). Game projects own their tilesets and playback clock. To roll back, keep the previous package with its previous map exports.

## Use a map

Export a finite Tiled JSON map with numeric layer arrays and inline atlas tilesets. Register your atlas crops with SpriteManager and map global tile IDs to the sprite keys. Resolve external tilesets before import if they supply animations. This importer does not decode compressed layers, infinite chunks or flip/rotation flags.

```ts
import { TileMap } from '@morvillestudios/maverick'

const level = TileMap.fromTiled({
  width: 2, height: 1, tilewidth: 40, tileheight: 24,
  orientation: 'hexagonal', staggeraxis: 'x', staggerindex: 'odd', hexsidelength: 8,
  layers: [{ name: 'ground', type: 'tilelayer', data: [5, 5] }],
  tilesets: [{ firstgid: 5, tilecount: 2, tiles: [{
    id: 0, animation: [{ tileid: 0, duration: 60 }, { tileid: 1, duration: 140 }]
  }] }]
}, { '5': 'water/a', '6': 'water/b' })

const center = level.tileToWorld(1, 0) // { x: 44, y: 24 }
const cell = level.worldToTile(center.x, center.y) // { x: 1, y: 0 }
level.setAnimationTime(60)
level.getTile('ground', cell.x, cell.y) // logical tile 5
level.getDisplayTile('ground', cell.x, cell.y) // image 6
```

Call `setAnimationTime` with elapsed game milliseconds before `draw(viewport, sprites, camera)`. At 200 ms the cycle repeats. Setting 0 restores the initial image. Time must be finite and nonnegative. Animated cells across the map share one timeline per source tile. Frame durations must be positive integer milliseconds. Collision and navigation use logical tile IDs throughout.

## Coordinates

Orthogonal tile positions still give the top left and isometric positions give the top vertex. Hexagonal and staggered positions give cell centers. The map origin is the top left of the unshifted first cell's bounding rectangle. Even staggering can move cell (0,0) by half a tile. The X axis shifts columns down and Y shifts rows right. Hexagonal maps default to a side length of half the axial extent. Staggered maps use diamonds. Exact shared edges belong to the lower row index, then the lower column index. Picking works outside the map, while `getTile` returns null there. Use `level.layout?.neighbors(x, y)` for offset-grid neighbors and filter to the playable area.

## Verification

Isolated TypeScript compilation and 26 tests across tile imports, animation, managed maps, elevation and existing 2D runtime regressions passed. The G117 cases cover eight combinations and 8,000 signed center round trips. G118 covers unequal durations, two atlas offsets, 200,000,060 ms seek, reverse playback, redraws and removal. The release ledger records combined package and browser verification.
