# Maverick Market

This Maverick-owned example tests a small connected 2.5D management game. Its two indexed isometric maps and object footprint are editable in Map Studio, Object Studio and Scene Editor. Scene Editor's lighting controls edit the lanterns stored in each scene. UI Studio edits the title, HUD, inventory, settings and five-slot save screens.

Install the current local Maverick package and dependencies, then run `npm run dev`. Build with `npm run build`. Use a packed build from this checkout while these engine changes are under development.

Start the game, click or tap a traversable tile to move, and press Enter next to the gold store to collect supplies. The store footprint blocks movement. Use Travel to move between Farm and Market; Settings toggles the authored night lighting. Inventory and save/load screens are modal. The five slots retain location, supplies and lighting. The page also exposes native controls for keyboard and screen-reader interaction.

The game-specific rules live in `src/game/World.ts`; map, scene, object and UI resources are indexed in `maverick.project.json`. This is a capability example, not an Ekonomiya conversion.
