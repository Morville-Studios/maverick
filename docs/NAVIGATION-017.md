# Moving characters and NPCs

Use @morvillestudios/maverick/production for the new helpers. Existing NavigationGrid3D, NavigationAgent3D and CharacterController3D remain available from /render3d. Positions are in metres, +Y up. Angles use radians. Feed fixed steps in seconds. Keep one writer of each character's position.

```ts
import { generateTerrain3D, NavigationMesh3D, GroundController3D,
  PatrolPursuit3D } from '@morvillestudios/maverick/production'

const data = generateTerrain3D({
  columns: 12, rows: 8, cellSize: 1, elevation: (x, z) => x * 0.08
})
const surface = new NavigationMesh3D({
  ...data, radius: 0.25, height: 1.8, maxSlopeRadians: Math.PI / 6
})
const hero = new GroundController3D({surface, position: [1, 0.08, 2]})
hero.step(1 / 60, {x: 1}, [])
const route = surface.findPath(hero.state, {x: 8, y: 0.64, z: 5})
const npc = new PatrolPursuit3D({
  route: [{x: 4, z: 2}, {x: 7, z: 2}], range: 10, fieldOfView: Math.PI / 2
})
const intent = npc.tick(1 / 60, {x: 4, z: 2, heading: -Math.PI / 2}, [
  {id: 'hero', ...hero.state}
])
```

- **Terrain**. Generate a bounded height field or pass shared-index triangles. Sampling a face returns its elevation, upward normal and walkability. Supply a height ceiling to select lower floors. Grid cells share the mesh's centre elevations. Pass the same XZ origin and cell size when using TerrainGrid3D. Omitted cells make holes.
- **Navigation**. Supply walkable centre space inset from exposed edges. Navmesh portals use shared edges at least one diameter wide. Ground both endpoints within 0.1 mm. Paths minimize portal count, include endpoints and use edge midpoints. A dynamic box may close a route even if a narrower alternative exists inside a face. Use finer triangles around tight corners. Return [] means unreachable. Schedule findPathIncremental generators with CrowdPlanner3D and replace on obstacle changes. Each search captures obstacle positions on first advance. This API consumes an authored or generated surface. It does not bake arbitrary scenes.
- **Character**. Provide boxes for ceilings, walls and stairs. Moving platforms require stable unique platform IDs and current bounds each tick. Translation carries grounded passengers. Rotating and deforming platforms are unsupported. Inspect crushed when a rider cannot fit. Crouch stays active under low ceilings. Steep walk surfaces force downhill sliding. A supplied mesh is a floor under the foot centre, so add solids at any impassable boundary. Use fixed steps up to 0.25 seconds and size terrain features for the selected movement speed.
- **Decisions**. PatrolPursuit3D returns an intent. Supply eligible targets, eye heights and blocking boxes. It chooses the nearest visible candidate by horizontal distance, tracks the last sighting, then resumes patrol. Send changed goals to a navigation agent. The game owns factions and consequences. For more complex decisions compose reactive conditions, actions, selectors and sequences with BehaviorTree3D. Each action returns success, failure or running. Stop preempted work in the action's stop callback and reset the tree on despawn.
- **Crowds**. Feed steerCrowd3D unique IDs, feet, radius, height and horizontal velocity requests. Apply all returned velocities simultaneously over the requested step through the game's chosen motion controller. The solver predicts local occupancy, reserves swept space and allows stationary agents to hold position. It assumes disjoint starting bodies. Use route replanning for dead ends. Keep traffic reservation in Room simulations where already provided.

For rollback, switch to existing grid navigation and controller paths. These opt-in features require no schema, editor or backend change.
