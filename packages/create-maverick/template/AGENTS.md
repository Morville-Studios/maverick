# Maverick project instructions

Maverick owns generic runtime physics, animation playback, material rendering and scene performance. Avatarium creates models and animations, constructs and fits garments, corrects garment collisions, defines cloth behavior and bakes animations. Cinemo directs shots and produces films. Follow the ownership and review rules in the installed AI guide.

## First step for every task

Check what Maverick already provides before planning or writing code, even when the request never mentions the engine. Read the installed [AI guide](node_modules/@morvillestudios/maverick/docs/AI-GUIDE.md), check the installed version, public exports and type declarations, and inspect how this project already uses them. For each requirement, identify the Maverick API to reuse and the game-specific decisions that remain.

Use the public `@morvillestudios/maverick` package and its documented subpaths. Do not duplicate engine behavior in this project, copy engine or demo source, or add a parallel library for an existing capability.

- Use the game clock, scene manager and shared Three.js viewport for rendering. Keep a single game loop and canvas.
- Use Maverick for model loading, asset caching, rigs, animation playback, camera controls, shading and effects.
- Use Maverick movement, physics and collision queries for gravity, contacts, navigation and sight. Use its input, UI, audio and persistence systems.
- Keep content, controls, tuning, scoring, dialogue and other game rules here. Configure the engine and compose its APIs to deliver the requested behavior.

If a capability appears missing, verify the version, declarations and supported configuration. Explain the specific gap and propose a reusable Maverick change. Do not silently add a local replacement. Continue work that uses existing APIs.

Edit authored resources and source files. Leave `src/generated` to the generator. After changing the index, run `npm run generate:project`. Test real engine behavior, run `npm test` and `npm run build`, and check the game in a browser. Before finishing, review the diff for duplicated engine work and remove it.
