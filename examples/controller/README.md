# Sky Runner · Controller playground

[Play Sky Runner](https://maverick.morvillestudios.com/controller/) or open it from the Maverick examples gallery. Collect ten coins while testing a gamepad. Use the arrow keys and Space for a keyboard preview. Only controller input counts toward the checks.

## Run from the repository

From the repository root, install dependencies with `npm ci` and run `npm run build` once. The gallery already includes the shared browser module. Run `npm run demo:controller` to build and open the example. After editing this project, run `npm run build:controller` to refresh the website files.

Run `node --test examples/controller/game.test.mjs` for the jump, landing, wall, pause and restart tests. The root test suite includes them.

## Use the example in your own Vite project

Install `@morvillestudios/maverick` with npm. Use `index.html`, `style.css`, `main.mjs`, `game.mjs` and `art.mjs` as the sample app. The header links are for the Maverick website. Update them for your site. The gallery build script is only for this repository.

- [game.mjs](game.mjs) extends Maverick's `Game`. `KinematicBody.step` applies gravity and moves the runner through `CollisionSystem`. One-way boxes allow jumps through the underside of platforms. Wall contacts stop a dash. The game sets jump speed and counts jumps and coins.
- [main.mjs](main.mjs) uses `GamepadCheck` for button presses, releases, sticks, triggers and simultaneous input. Reports stay local.
- [art.mjs](art.mjs) draws the scene on the game's shared viewport. It reads the simulation without changing it.
