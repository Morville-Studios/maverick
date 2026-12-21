# Maverick Market

This Maverick-owned example tests a small connected 2.5D management game. Its two indexed isometric maps and object footprint are editable in Map Studio, Object Studio and Scene Editor. Scene Editor's lighting controls edit the lanterns stored in each scene. UI Studio edits the title, HUD, inventory, settings and five-slot save screens.

Before publication, follow the [archive checks](../../docs/engineering/npm-release.md#prepare-and-inspect) from the repository root, then run `npm --prefix examples/spatial run install:candidates`. Change into `examples/management`. After publication use `npm install`. Run `npm test`, `npm run build` and `npm run dev`.

Use Tab and Enter to choose Start, Walk to store and Collect. Travel to Market, then choose Walk to store and Deliver. The store button finds the shortest walk to a free adjacent tile even after edits in Map Studio. The objective announces arrival or an unavailable route. The HUD and save menus use the `liveLabels` option of `mountManagedUI` for polite status updates in the native controls.

Alternatively, click or tap a traversable tile to move, and press Enter or Collect beside the gold Farm store to collect supplies. Travel to Market, move beside its store, and press Enter or Deliver to transfer one supply per action. Inventory displays the total delivered. The four-way route follows walkable cells and updates when interrupted by manual controls. The store footprint blocks movement. Use Travel to move between Farm and Market; Settings toggles the authored night lighting. Inventory and save/load screens are modal. The five slots retain location, supplies, completed deliveries and lighting. Saving over a slot opens a second modal for confirmation. Older saves begin with zero deliveries. Invalid locations and malformed saves leave the current run intact. The page also exposes native controls for keyboard and screen-reader interaction.

The game-specific rules live in `src/game/World.ts`; map, scene, object and UI resources are indexed in `maverick.project.json`. This is a capability example, not an Ekonomiya conversion.
