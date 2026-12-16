import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const root = path.join(repo, '.artifacts', `visual-v6-qa-${process.pid}`);
if (fs.existsSync(root)) throw new Error(`Fixture already exists: ${root}`);
const require = createRequire(import.meta.url);
const { validate, revision, planUpgrade, applyOperation } = require('../../packages/create-maverick/lib/project.cjs');
const { makeWav } = require('../../packages/create-maverick/test/wav-fixture.cjs');
const { makePng } = require('../../packages/create-maverick/test/png-fixture.cjs');
const { groundTilesPng } = require('../../packages/create-maverick/lib/starter-scenes/ground-tile.cjs');
execFileSync(process.execPath, [path.join(repo, 'packages/create-maverick/bin/create-maverick.js'), root,
  '--project-id', 'visual-v6-qa', '--template', 'blank'], { cwd: repo });
applyOperation(root, planUpgrade(root), { upgrade: true });
applyOperation(root, planUpgrade(root), { upgrade: true });
const index = structuredClone(validate(root).index);
const starterPath = 'src/content/scenes/starter.scene.json';
const starterBytes = fs.readFileSync(path.join(root, starterPath));
const starter = JSON.parse(starterBytes);
starter.elements.push({ name: 'hero', type: 'visual-hero', pos: { x: 24, y: 160 },
  size: { width: 32, height: 32, scale: 1 }, sprite: 'hero-sheet/idle', zIndex: 1, state: { color: '#38bdf8' } });
starter.elements.push({ name: 'target', type: 'visual-target', pos: { x: 70, y: 160 },
  size: { width: 32, height: 32, scale: 1 }, sprite: 'target-sheet/idle', zIndex: 1, state: {} });
const nextScenePath = 'src/content/scenes/next.scene.json';
const playScenePath = 'src/content/scenes/play.scene.json';
const titleScenePath = 'src/content/scenes/title.scene.json';
const pauseScenePath = 'src/content/scenes/pause.scene.json';
const isoScenePath = 'src/content/scenes/market.scene.json';
const titleUiPath = 'src/content/ui/title-ui.ui.json';
const hudUiPath = 'src/content/ui/hud-ui.ui.json';
const pauseUiPath = 'src/content/ui/pause-ui.ui.json';
const isoUiPath = 'src/content/ui/market-ui.ui.json';
const titleBehaviorPath = 'src/content/behaviors/title-rules.behavior.json';
const pauseBehaviorPath = 'src/content/behaviors/pause-rules.behavior.json';
const isoBehaviorPath = 'src/content/behaviors/market-rules.behavior.json';
const mapPath = 'src/content/maps/ground.map.json';
const groundSheetPath = 'src/content/spritesheets/ground.frames.json', groundPngPath = 'src/content/spritesheets/ground.png';
const objectPath = 'src/content/objects/visual-hero.object.json';
const targetObjectPath = 'src/content/objects/visual-target.object.json';
const floorObjectPath = 'src/content/objects/visual-floor.object.json';
const behaviorPath = 'src/content/behaviors/movement.behavior.json';
const actorBehaviorPath = 'src/content/behaviors/actor-rules.behavior.json';
const soundPath = 'src/content/audio/jump.sound.json', wavPath = 'src/content/audio/jump.wav';
const sheetPath = 'src/content/spritesheets/hero-sheet.frames.json', pngPath = 'src/content/spritesheets/hero-sheet.png';
const clipPath = 'src/content/animations/hero-attack.clip.json';
const targetSheetPath = 'src/content/spritesheets/target-sheet.frames.json', targetPngPath = 'src/content/spritesheets/target-sheet.png';
const floorSheetPath = 'src/content/spritesheets/floor-sheet.frames.json', floorPngPath = 'src/content/spritesheets/floor-sheet.png';
index.resources.push({ kind: 'scene', id: 'next', data: nextScenePath });
index.resources.push({ kind: 'scene', id: 'play', data: playScenePath, behaviorIds: ['movement'] });
index.resources.push({ kind: 'scene', id: 'title', data: titleScenePath, behaviorIds: ['title-rules'] });
index.resources.push({ kind: 'scene', id: 'pause', data: pauseScenePath, behaviorIds: ['pause-rules'] });
index.resources.push({ kind: 'scene', id: 'market', data: isoScenePath, behaviorIds: ['market-rules'], mapId: 'ground' });
index.resources.push({ kind: 'ui', id: 'title-ui', format: 'maverick-ui-v1', data: titleUiPath });
index.resources.push({ kind: 'ui', id: 'hud-ui', format: 'maverick-ui-v1', data: hudUiPath });
index.resources.push({ kind: 'ui', id: 'pause-ui', format: 'maverick-ui-v1', data: pauseUiPath });
index.resources.push({ kind: 'ui', id: 'market-ui', format: 'maverick-ui-v1', data: isoUiPath });
index.resources.push({ kind: 'behavior', id: 'title-rules', format: 'maverick-behavior-v1', data: titleBehaviorPath });
index.resources.push({ kind: 'behavior', id: 'pause-rules', format: 'maverick-behavior-v1', data: pauseBehaviorPath });
index.resources.push({ kind: 'behavior', id: 'market-rules', format: 'maverick-behavior-v1', data: isoBehaviorPath });
index.resources.push({ kind: 'map', id: 'ground', format: 'maverick-map-v1', data: mapPath });
index.resources.push({ kind: 'spritesheet', id: 'ground', format: 'maverick-frames-v1', data: groundSheetPath, asset: groundPngPath });
index.startupSceneId = 'title';
index.resources.push({ kind: 'object', id: 'visual-hero', format: 'maverick-object-v1', data: objectPath, visualFactory: true });
index.resources.push({ kind: 'object', id: 'visual-target', format: 'maverick-object-v1', data: targetObjectPath, visualFactory: true });
index.resources.push({ kind: 'object', id: 'visual-floor', format: 'maverick-object-v1', data: floorObjectPath, visualFactory: true });
index.resources.push({ kind: 'behavior', id: 'movement', format: 'maverick-behavior-v1', data: behaviorPath });
index.resources.push({ kind: 'behavior', id: 'actor-rules', format: 'maverick-behavior-v1', data: actorBehaviorPath });
index.resources.push({ kind: 'sound', id: 'jump', format: 'maverick-sound-v1', data: soundPath, asset: wavPath });
index.resources.push({ kind: 'spritesheet', id: 'hero-sheet', format: 'maverick-frames-v1', data: sheetPath, asset: pngPath });
index.resources.push({ kind: 'animation', id: 'hero-attack', format: 'maverick-clip-v1', data: clipPath });
index.resources.push({ kind: 'spritesheet', id: 'target-sheet', format: 'maverick-frames-v1', data: targetSheetPath, asset: targetPngPath });
index.resources.push({ kind: 'spritesheet', id: 'floor-sheet', format: 'maverick-frames-v1', data: floorSheetPath, asset: floorPngPath });
const behavior = { schemaVersion: 1, id: 'movement', variables: [
  { id: 'score', type: 'number', initial: 0, scope: 'save' },
  { id: 'enemy-health', type: 'number', initial: 30, scope: 'scene' },
  { id: 'attack-ready', type: 'boolean', initial: true, scope: 'scene' },
  { id: 'ai-phase', type: 'string', initial: 'patrol', scope: 'scene' },
], requiredExtensions: [],
  timelines: [{ id: 'attack-lunge', duration: 0.5, loop: false,
    tracks: [{ object: 'hero', property: 'x', keyframes: [{ time: 0, value: 24 }, { time: 0.5, value: 124 }] }],
    cues: [{ time: 0.25, signal: 'attack-impact' }] }], rules: [
  { id: 'walk', event: { kind: 'input', action: 'right', phase: 'pressed' }, conditions: [], actions: [
    { kind: 'set-velocity', object: 'hero', axis: 'x', value: 120 },
  ] },
  { id: 'stop-walk', event: { kind: 'input', action: 'right', phase: 'just-released' }, conditions: [], actions: [
    { kind: 'set-velocity', object: 'hero', axis: 'x', value: 0 },
  ] },
  { id: 'jump', event: { kind: 'input', action: 'jump', phase: 'just-pressed' }, conditions: [], actions: [
    { kind: 'jump-object', object: 'hero', speed: 260 }, { kind: 'play-sound', sound: 'jump' },
    { kind: 'play-animation', object: 'hero', clip: 'hero-attack', restart: true },
    { kind: 'play-timeline', timeline: 'attack-lunge', restart: true },
  ] },
  { id: 'idle', event: { kind: 'signal', id: 'idle' }, conditions: [], actions: [
    { kind: 'set-sprite', object: 'hero', frame: 'hero-sheet/idle' },
  ] },
  { id: 'attack-impact', event: { kind: 'signal', id: 'attack-impact' }, conditions: [], actions: [
    { kind: 'add', variable: 'score', value: 7 },
  ] },
  { id: 'attack', event: { kind: 'signal', id: 'attack' },
    conditions: [{ variable: 'attack-ready', operator: 'eq', value: true }], actions: [
      { kind: 'set', variable: 'attack-ready', value: false },
      { kind: 'play-animation', object: 'hero', clip: 'hero-attack', restart: true },
      { kind: 'play-timeline', timeline: 'attack-lunge', restart: true },
      { kind: 'start-timer', timer: 'attack-cooldown', restart: true },
    ] },
  { id: 'attack-cooldown', event: { kind: 'timer', id: 'attack-cooldown', seconds: 0.5, repeat: false, autostart: false },
    conditions: [], actions: [{ kind: 'set', variable: 'attack-ready', value: true }] },
  { id: 'ai-alert', event: { kind: 'timer', id: 'ai-alert', seconds: 0.25, repeat: false },
    conditions: [], actions: [{ kind: 'set', variable: 'ai-phase', value: 'alert' }] },
  { id: 'hit-target', event: { kind: 'contact', left: 'hero', right: 'target', leftRole: 'hit', rightRole: 'hurt', phase: 'enter' },
    conditions: [], actions: [{ kind: 'add', variable: 'score', value: 10 }, { kind: 'add', variable: 'enemy-health', value: -10 }] },
  { id: 'pause-game', event: { kind: 'signal', id: 'pause-game' }, conditions: [], actions: [{ kind: 'switch-scene', scene: 'pause' }] },
  { id: 'enter-market', event: { kind: 'signal', id: 'enter-market' }, conditions: [], actions: [{ kind: 'switch-scene', scene: 'market' }] },
  { id: 'save-score', event: { kind: 'signal', id: 'save-score' }, conditions: [], actions: [{ kind: 'save-state', slot: 'slot-1' }] },
  { id: 'load-score', event: { kind: 'signal', id: 'load-score' }, conditions: [], actions: [{ kind: 'load-state', slot: 'slot-1' }] },
  { id: 'next', event: { kind: 'input', action: 'confirm', phase: 'just-pressed' }, conditions: [], actions: [
    { kind: 'switch-scene', scene: 'next' },
  ] },
] };
const marketBehavior = { schemaVersion: 1, id: 'market-rules',
  variables: [{ id: 'supplies', type: 'number', initial: 0, scope: 'save' }], requiredExtensions: [], rules: [
    { id: 'step-east', event: { kind: 'input', action: 'right', phase: 'just-pressed' }, conditions: [],
      actions: [{ kind: 'move-grid-object', object: 'hero', dc: 1, dr: 0 }] },
    { id: 'collect', event: { kind: 'input', action: 'confirm', phase: 'just-pressed' }, conditions: [],
      actions: [{ kind: 'interact-grid', actor: 'hero', target: 'store', signal: 'collected' }] },
    { id: 'collected', event: { kind: 'signal', id: 'collected' }, conditions: [],
      actions: [{ kind: 'add', variable: 'supplies', value: 1 }, { kind: 'start-timer', timer: 'income', restart: true }] },
    { id: 'income', event: { kind: 'timer', id: 'income', seconds: 0.25, repeat: false, autostart: false },
      conditions: [], actions: [{ kind: 'add', variable: 'supplies', value: 1 }] },
    { id: 'leave-market', event: { kind: 'input', action: 'down', phase: 'just-pressed' },
      conditions: [{ variable: 'supplies', operator: 'gte', value: 2 }],
      actions: [{ kind: 'switch-scene', scene: 'next' }] },
    { id: 'save-on-exit', event: { kind: 'exit' }, conditions: [], actions: [{ kind: 'save-state', slot: 'market-slot' }] },
  ] };
const actorBehavior = { schemaVersion: 1, id: 'actor-rules',
  variables: [{ id: 'steps', type: 'number', initial: 0, scope: 'scene' }], requiredExtensions: [], rules: [
    { id: 'count', event: { kind: 'timer', id: 'pulse', seconds: 0.5, repeat: true },
      conditions: [], actions: [{ kind: 'add', variable: 'steps', value: 1 }] },
    { id: 'nudge', event: { kind: 'signal', id: 'nudge' }, conditions: [],
      actions: [{ kind: 'move-object', object: 'self', vx: 10, vy: 0 },
        { kind: 'start-timer', timer: 'cooldown', restart: true }] },
    { id: 'cooldown', event: { kind: 'timer', id: 'cooldown', seconds: 0.25, repeat: false, autostart: false },
      conditions: [], actions: [{ kind: 'add', variable: 'steps', value: 1 }, { kind: 'stop-timer', timer: 'pulse' }] },
  ] };
const files = new Map([
  [starterPath, Buffer.from(JSON.stringify(starter, null, 2) + '\n')],
  [nextScenePath, Buffer.from(JSON.stringify({ version: 2, id: 'next', elements: [] }, null, 2) + '\n')],
  [playScenePath, Buffer.from(JSON.stringify({ version: 2, id: 'play', metadata: { visualUiLayoutId: 'hud-ui' },
    elements: [
      ...starter.elements.slice(-2).map(element => ({ ...element, behaviorIds: ['actor-rules'],
        ...(element.name === 'hero' ? { visualPhysics: { gravityY: 500, maxSpeedX: 200 } } : {}) })),
      { name: 'floor', type: 'visual-floor', pos: { x: 0, y: 200 }, size: { width: 320, height: 16, scale: 1 },
        sprite: 'floor-sheet/solid', zIndex: 0, state: {} },
    ] }, null, 2) + '\n')],
  [titleScenePath, Buffer.from(JSON.stringify({ version: 2, id: 'title', metadata: { visualUiLayoutId: 'title-ui' }, elements: [] }, null, 2) + '\n')],
  [pauseScenePath, Buffer.from(JSON.stringify({ version: 2, id: 'pause', metadata: { visualUiLayoutId: 'pause-ui' }, elements: [] }, null, 2) + '\n')],
  [isoScenePath, Buffer.from(JSON.stringify({ version: 2, id: 'market', metadata: { visualUiLayoutId: 'market-ui' }, elements: [
    { name: 'hero', type: 'visual-hero', pos: { x: 288, y: 148 }, size: { width: 32, height: 32, scale: 1 },
      sprite: 'hero-sheet/idle', zIndex: 1, state: {}, gridPlacement: { col: 1, row: 2, quarterTurns: 0 } },
    { name: 'store', type: 'visual-target', pos: { x: 352, y: 180 }, size: { width: 32, height: 32, scale: 1 },
      sprite: 'target-sheet/idle', zIndex: 1, state: {}, gridPlacement: { col: 3, row: 2, quarterTurns: 0 } },
  ] }, null, 2) + '\n')],
  [titleUiPath, Buffer.from(JSON.stringify({ schemaVersion: 1, id: 'title-ui', nodes: [
    { id: 'start', type: 'button', text: 'Start', command: 'start', bounds: { x: 40, y: 40, width: 120, height: 40 } },
  ] }, null, 2) + '\n')],
  [hudUiPath, Buffer.from(JSON.stringify({ schemaVersion: 1, id: 'hud-ui', nodes: [
    { id: 'score', type: 'label', text: 'Score: ', variableBinding: 'movement.score', bounds: { x: 12, y: 12, width: 150, height: 30 } },
    { id: 'save', type: 'button', text: 'Save', command: 'save-score', bounds: { x: 12, y: 48, width: 90, height: 30 } },
    { id: 'load', type: 'button', text: 'Load', command: 'load-score', bounds: { x: 108, y: 48, width: 90, height: 30 } },
    { id: 'attack', type: 'button', text: 'Attack', command: 'attack', bounds: { x: 208, y: 48, width: 90, height: 30 } },
    { id: 'pause', type: 'button', text: 'Pause', command: 'pause-game', bounds: { x: 308, y: 48, width: 90, height: 30 } },
    { id: 'map', type: 'button', text: 'Map', command: 'enter-market', bounds: { x: 408, y: 48, width: 90, height: 30 } },
  ] }, null, 2) + '\n')],
  [isoUiPath, Buffer.from(JSON.stringify({ schemaVersion: 1, id: 'market-ui', nodes: [
    { id: 'supplies', type: 'label', text: 'Supplies: ', variableBinding: 'market-rules.supplies', bounds: { x: 12, y: 12, width: 150, height: 30 } },
  ] }, null, 2) + '\n')],
  [pauseUiPath, Buffer.from(JSON.stringify({ schemaVersion: 1, id: 'pause-ui', nodes: [
    { id: 'resume', type: 'button', text: 'Resume', command: 'resume-game', bounds: { x: 40, y: 40, width: 120, height: 40 } },
  ] }, null, 2) + '\n')],
  [titleBehaviorPath, Buffer.from(JSON.stringify({ schemaVersion: 1, id: 'title-rules', variables: [], requiredExtensions: [], rules: [
    { id: 'start-game', event: { kind: 'signal', id: 'start' }, conditions: [], actions: [{ kind: 'switch-scene', scene: 'play' }] },
  ] }, null, 2) + '\n')],
  [pauseBehaviorPath, Buffer.from(JSON.stringify({ schemaVersion: 1, id: 'pause-rules', variables: [], requiredExtensions: [], rules: [
    { id: 'resume', event: { kind: 'signal', id: 'resume-game' }, conditions: [], actions: [{ kind: 'switch-scene', scene: 'play' }] },
  ] }, null, 2) + '\n')],
  [isoBehaviorPath, Buffer.from(JSON.stringify(marketBehavior, null, 2) + '\n')],
  [mapPath, Buffer.from(JSON.stringify({ schemaVersion: 1, id: 'ground', orientation: 'isometric', columns: 6, rows: 6,
    tileWidth: 64, tileHeight: 32, origin: { x: 320, y: 100 },
    palette: [{ id: 'grass', sprite: 'ground/grass', solid: false }],
    layers: [{ id: 'ground', visible: true, alpha: 1, collisionEnabled: true, data: Array(36).fill('grass') }] }, null, 2) + '\n')],
  [groundSheetPath, Buffer.from(JSON.stringify({ schemaVersion: 1, id: 'ground', image: { width: 128, height: 32 }, renderScale: 1,
    frames: [{ id: 'grass', rect: { x: 0, y: 0, width: 64, height: 32 }, pivot: { x: 0, y: 0 }, regions: [] }] }, null, 2) + '\n')],
  [groundPngPath, groundTilesPng()],
  [objectPath, Buffer.from(JSON.stringify({ schemaVersion: 1, id: 'visual-hero', visualHeight: 0,
    footprint: [{ dx: 0, dy: 0, solid: true, interaction: false }] }, null, 2) + '\n')],
  [targetObjectPath, Buffer.from(JSON.stringify({ schemaVersion: 1, id: 'visual-target', visualHeight: 0,
    footprint: [{ dx: 0, dy: 0, solid: true, interaction: true }] }, null, 2) + '\n')],
  [floorObjectPath, Buffer.from(JSON.stringify({ schemaVersion: 1, id: 'visual-floor', visualHeight: 0,
    footprint: [{ dx: 0, dy: 0, solid: true, interaction: false }] }, null, 2) + '\n')],
  [behaviorPath, Buffer.from(JSON.stringify(behavior, null, 2) + '\n')],
  [actorBehaviorPath, Buffer.from(JSON.stringify(actorBehavior, null, 2) + '\n')],
  [soundPath, Buffer.from(JSON.stringify({ schemaVersion: 1, id: 'jump', role: 'sfx', volume: 1, loop: false,
    bus: 'effects', spatial: { source: { x: 24, y: 160 }, maxDistance: 600, panRange: 360 } }, null, 2) + '\n')],
  [wavPath, makeWav()],
  [sheetPath, Buffer.from(JSON.stringify({ schemaVersion: 1, id: 'hero-sheet', image: { width: 96, height: 64 }, renderScale: 1,
    frames: [
      { id: 'idle', rect: { x: 0, y: 0, width: 32, height: 32 }, pivot: { x: 16, y: 16 },
        regions: [{ id: 'body', role: 'body', x: 0, y: 0, width: 32, height: 32 }] },
      { id: 'attack', rect: { x: 48, y: 0, width: 32, height: 32 }, pivot: { x: 16, y: 16 },
        regions: [{ id: 'body', role: 'body', x: 0, y: 0, width: 32, height: 32 },
          { id: 'hit', role: 'hit', x: 0, y: 0, width: 32, height: 32 }] },
    ] }, null, 2) + '\n')],
  [pngPath, makePng()],
  [clipPath, Buffer.from(JSON.stringify({ schemaVersion: 1, id: 'hero-attack', sheet: 'hero-sheet',
    frames: ['idle', 'attack'], fps: 10, loop: false }, null, 2) + '\n')],
  [targetSheetPath, Buffer.from(JSON.stringify({ schemaVersion: 1, id: 'target-sheet', image: { width: 32, height: 32 }, renderScale: 1,
    frames: [{ id: 'idle', rect: { x: 0, y: 0, width: 32, height: 32 }, pivot: { x: 16, y: 16 },
      regions: [{ id: 'hurt', role: 'hurt', x: 0, y: 0, width: 32, height: 32 }] }] }, null, 2) + '\n')],
  [targetPngPath, makePng(32, 32)],
  [floorSheetPath, Buffer.from(JSON.stringify({ schemaVersion: 1, id: 'floor-sheet', image: { width: 320, height: 16 }, renderScale: 1,
    frames: [{ id: 'solid', rect: { x: 0, y: 0, width: 320, height: 16 }, pivot: { x: 0, y: 0 },
      regions: [{ id: 'body', role: 'body', x: 0, y: 0, width: 320, height: 16 }] }] }, null, 2) + '\n')],
  [floorPngPath, makePng(320, 16)],
]);
const bundle = writes => ({ schemaVersion: 2, expectedRevision: revision(root),
  expectedFiles: Object.fromEntries([...writes.keys()].map(relative => [relative, relative === starterPath ? crypto.createHash('sha256').update(starterBytes).digest('hex') : null])),
  index, writes: [...writes].map(([relative, bytes]) => ({ path: relative, contentBase64: bytes.toString('base64') })), deletes: [] });
for (const [mutate, message] of [
  [data => { data.rules.find(rule => rule.id === 'hit-target').event.right = 'missing'; }, /unknown contact object missing/],
  [data => { data.rules.find(rule => rule.id === 'hit-target').event.leftRole = 'missing'; }, /invalid or duplicate rule/],
  [data => { data.rules.find(rule => rule.id === 'idle').actions[0].frame = 'hero-sheet/missing'; }, /unknown managed frame/],
  [data => { data.rules.find(rule => rule.id === 'jump').actions[2].clip = 'missing'; }, /unknown managed clip/],
  [data => { data.rules.find(rule => rule.id === 'jump').actions[0].object = 'target'; }, /kinematic target target needs visual physics/],
  [data => { data.timelines[0].tracks[0].object = 'missing'; }, /unknown object instance missing/],
  [data => { data.rules.find(rule => rule.id === 'jump').actions.at(-1).timeline = 'missing'; }, /unknown or invalid timeline/],
]) {
  const invalid = structuredClone(behavior); mutate(invalid);
  const writes = new Map(files); writes.set(behaviorPath, Buffer.from(JSON.stringify(invalid)));
  assert.throws(() => applyOperation(root, bundle(writes)), message);
  assert.equal(fs.existsSync(path.join(root, behaviorPath)), false);
}
for (const [mutate, message] of [
  [data => { data.rules.find(rule => rule.id === 'cooldown').event.seconds = 0; }, /invalid or duplicate timer/],
  [data => { data.rules.find(rule => rule.id === 'nudge').actions[1].timer = 'missing'; }, /invalid start-timer action/],
]) {
  const invalid = structuredClone(actorBehavior); mutate(invalid);
  const writes = new Map(files); writes.set(actorBehaviorPath, Buffer.from(JSON.stringify(invalid)));
  assert.throws(() => applyOperation(root, bundle(writes)), message);
  assert.equal(fs.existsSync(path.join(root, actorBehaviorPath)), false);
}
for (const [mutate, message] of [
  [data => { data.rules.find(rule => rule.id === 'step-east').actions[0].dc = 2; }, /invalid move-grid-object action/],
  [data => { data.rules.find(rule => rule.id === 'step-east').actions[0].object = 'missing'; }, /grid target missing needs a grid placement/],
  [data => { data.rules.find(rule => rule.id === 'collect').actions[0].target = 'missing'; }, /grid target missing needs a grid placement/],
  [data => { data.rules.find(rule => rule.id === 'save-on-exit').actions[0] = { kind: 'switch-scene', scene: 'next' }; }, /exit cannot switch scenes/],
]) {
  const invalid = structuredClone(marketBehavior); mutate(invalid);
  const writes = new Map(files); writes.set(isoBehaviorPath, Buffer.from(JSON.stringify(invalid)));
  assert.throws(() => applyOperation(root, bundle(writes)), message);
  assert.equal(fs.existsSync(path.join(root, isoBehaviorPath)), false);
}
const invalidUi = JSON.parse(files.get(hudUiPath));
invalidUi.nodes[0].variableBinding = 'movement.missing';
const invalidUiWrites = new Map(files);
invalidUiWrites.set(hudUiPath, Buffer.from(JSON.stringify(invalidUi)));
assert.throws(() => applyOperation(root, bundle(invalidUiWrites)), /references missing visual variable/);
assert.equal(fs.existsSync(path.join(root, hudUiPath)), false);
const invalidOwner = JSON.parse(files.get(playScenePath));
invalidOwner.elements[0].behaviorIds = ['missing'];
const invalidOwnerWrites = new Map(files);
invalidOwnerWrites.set(playScenePath, Buffer.from(JSON.stringify(invalidOwner)));
assert.throws(() => applyOperation(root, bundle(invalidOwnerWrites)), /unknown behavior missing/);
assert.equal(fs.existsSync(path.join(root, playScenePath)), false);
const invalidPhysics = JSON.parse(files.get(playScenePath));
invalidPhysics.elements[0].visualPhysics.gravityY = 'fast';
const invalidPhysicsWrites = new Map(files);
invalidPhysicsWrites.set(playScenePath, Buffer.from(JSON.stringify(invalidPhysics)));
assert.throws(() => applyOperation(root, bundle(invalidPhysicsWrites)), /invalid visual physics/);
assert.equal(fs.existsSync(path.join(root, playScenePath)), false);
const missingBody = JSON.parse(files.get(sheetPath));
missingBody.frames.find(frame => frame.id === 'idle').regions = [];
const missingBodyWrites = new Map(files);
missingBodyWrites.set(sheetPath, Buffer.from(JSON.stringify(missingBody)));
assert.throws(() => applyOperation(root, bundle(missingBodyWrites)), /needs a body region/);
assert.equal(fs.existsSync(path.join(root, sheetPath)), false);
applyOperation(root, bundle(files));
validate(root);
const gameSource = path.join(root, 'src/game/MyGame.ts');
fs.writeFileSync(gameSource, fs.readFileSync(gameSource, 'utf8').replace(
  "bgColor: '#0f172a' } });",
  "bgColor: '#0f172a' } });\n    (window as Window & { __qaGame?: MyGame }).__qaGame = this;"));
console.log(root);
