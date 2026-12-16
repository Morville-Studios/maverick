'use strict';

const zlib = require('node:zlib');

function json(value) { return JSON.stringify(value, null, 2) + '\n'; }
function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const name = Buffer.from(type, 'ascii'), length = Buffer.alloc(4), checksum = Buffer.alloc(4);
  length.writeUInt32BE(data.length); checksum.writeUInt32BE(crc32(Buffer.concat([name, data])));
  return Buffer.concat([length, name, data, checksum]);
}
/** Locally generated starter art; every frame is editable or replaceable in Sprite Studio. */
function spritePng(width, height, left = [56, 189, 248], right = [251, 146, 60]) {
  const header = Buffer.alloc(13), raw = Buffer.alloc((1 + width * 4) * height);
  header.writeUInt32BE(width, 0); header.writeUInt32BE(height, 4); header[8] = 8; header[9] = 6;
  for (let y = 0; y < height; y++) {
    const row = y * (1 + width * 4);
    for (let x = 0; x < width; x++) {
      const color = x < width / 2 ? left : right, offset = row + 1 + x * 4;
      raw[offset] = color[0]; raw[offset + 1] = color[1]; raw[offset + 2] = color[2]; raw[offset + 3] = 255;
    }
  }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', header),
    chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
function jumpWav() {
  const samples = 800, bytes = Buffer.alloc(44 + samples * 2);
  bytes.write('RIFF', 0); bytes.writeUInt32LE(bytes.length - 8, 4); bytes.write('WAVE', 8);
  bytes.write('fmt ', 12); bytes.writeUInt32LE(16, 16); bytes.writeUInt16LE(1, 20);
  bytes.writeUInt16LE(1, 22); bytes.writeUInt32LE(8000, 24); bytes.writeUInt32LE(16000, 28);
  bytes.writeUInt16LE(2, 32); bytes.writeUInt16LE(16, 34);
  bytes.write('data', 36); bytes.writeUInt32LE(samples * 2, 40);
  for (let i = 0; i < samples; i++) bytes.writeInt16LE(Math.round(Math.sin(i * Math.PI / 20) * 8000), 44 + i * 2);
  return bytes;
}

/** A complete data-only 2D game used by the visual creator workflow. */
function visualGameTemplate() {
  const resources = [
    { kind: 'scene', id: 'starter', data: 'src/content/scenes/starter.scene.json', behaviorIds: ['stage-rules'] },
    { kind: 'scene', id: 'title', data: 'src/content/scenes/title.scene.json', behaviorIds: ['title-rules'] },
    { kind: 'scene', id: 'next', data: 'src/content/scenes/next.scene.json' },
    { kind: 'object', id: 'hero', format: 'maverick-object-v1', data: 'src/content/objects/hero.object.json', visualFactory: true },
    { kind: 'object', id: 'target', format: 'maverick-object-v1', data: 'src/content/objects/target.object.json', visualFactory: true },
    { kind: 'object', id: 'floor', format: 'maverick-object-v1', data: 'src/content/objects/floor.object.json', visualFactory: true },
    { kind: 'spritesheet', id: 'hero-sheet', format: 'maverick-frames-v1', data: 'src/content/spritesheets/hero-sheet.frames.json', asset: 'src/content/spritesheets/hero-sheet.png' },
    { kind: 'spritesheet', id: 'target-sheet', format: 'maverick-frames-v1', data: 'src/content/spritesheets/target-sheet.frames.json', asset: 'src/content/spritesheets/target-sheet.png' },
    { kind: 'spritesheet', id: 'floor-sheet', format: 'maverick-frames-v1', data: 'src/content/spritesheets/floor-sheet.frames.json', asset: 'src/content/spritesheets/floor-sheet.png' },
    { kind: 'animation', id: 'hero-attack', format: 'maverick-clip-v1', data: 'src/content/animations/hero-attack.clip.json' },
    { kind: 'sound', id: 'jump', format: 'maverick-sound-v1', data: 'src/content/audio/jump.sound.json', asset: 'src/content/audio/jump.wav' },
    { kind: 'ui', id: 'title-ui', format: 'maverick-ui-v1', data: 'src/content/ui/title-ui.ui.json' },
    { kind: 'ui', id: 'hud-ui', format: 'maverick-ui-v1', data: 'src/content/ui/hud-ui.ui.json' },
    { kind: 'ui', id: 'results-ui', format: 'maverick-ui-v1', data: 'src/content/ui/results-ui.ui.json' },
    { kind: 'behavior', id: 'title-rules', format: 'maverick-behavior-v1', data: 'src/content/behaviors/title-rules.behavior.json' },
    { kind: 'behavior', id: 'stage-rules', format: 'maverick-behavior-v1', data: 'src/content/behaviors/stage-rules.behavior.json' },
  ];
  const files = new Map();
  const put = (relative, value) => files.set(relative, Buffer.from(json(value)));
  const footprint = [{ dx: 0, dy: 0, solid: true, interaction: false }];
  for (const id of ['hero', 'target', 'floor']) put(`src/content/objects/${id}.object.json`,
    { schemaVersion: 1, id, visualHeight: 0, footprint });
  put('src/content/scenes/title.scene.json', { version: 2, id: 'title', metadata: { visualUiLayoutId: 'title-ui' }, elements: [] });
  put('src/content/scenes/next.scene.json', { version: 2, id: 'next', metadata: { visualUiLayoutId: 'results-ui' }, elements: [] });
  put('src/content/scenes/starter.scene.json', { version: 2, id: 'starter', metadata: { visualUiLayoutId: 'hud-ui' }, elements: [
    { name: 'hero', type: 'hero', pos: { x: 24, y: 160 }, size: { width: 32, height: 32, scale: 1 }, sprite: 'hero-sheet/idle', zIndex: 1, state: {}, visualPhysics: { gravityY: 500, maxSpeedX: 200 } },
    { name: 'target', type: 'target', pos: { x: 100, y: 160 }, size: { width: 32, height: 32, scale: 1 }, sprite: 'target-sheet/idle', zIndex: 1, state: {} },
    { name: 'floor', type: 'floor', pos: { x: 0, y: 200 }, size: { width: 320, height: 16, scale: 1 }, sprite: 'floor-sheet/solid', zIndex: 0, state: {} },
  ] });
  put('src/content/spritesheets/hero-sheet.frames.json', { schemaVersion: 1, id: 'hero-sheet', image: { width: 96, height: 64 }, renderScale: 1, frames: [
    { id: 'idle', rect: { x: 0, y: 0, width: 32, height: 32 }, pivot: { x: 16, y: 16 }, regions: [
      { id: 'body', role: 'body', x: 0, y: 0, width: 32, height: 32 },
    ] },
    { id: 'attack', rect: { x: 48, y: 0, width: 32, height: 32 }, pivot: { x: 16, y: 16 }, regions: [
      { id: 'body', role: 'body', x: 0, y: 0, width: 32, height: 32 },
      { id: 'hit', role: 'hit', x: 0, y: 0, width: 32, height: 32 },
    ] },
  ] });
  put('src/content/spritesheets/target-sheet.frames.json', { schemaVersion: 1, id: 'target-sheet', image: { width: 32, height: 32 }, renderScale: 1, frames: [
    { id: 'idle', rect: { x: 0, y: 0, width: 32, height: 32 }, pivot: { x: 16, y: 16 }, regions: [
      { id: 'hurt', role: 'hurt', x: 0, y: 0, width: 32, height: 32 },
    ] },
  ] });
  put('src/content/spritesheets/floor-sheet.frames.json', { schemaVersion: 1, id: 'floor-sheet', image: { width: 320, height: 16 }, renderScale: 1, frames: [
    { id: 'solid', rect: { x: 0, y: 0, width: 320, height: 16 }, pivot: { x: 0, y: 0 }, regions: [
      { id: 'body', role: 'body', x: 0, y: 0, width: 320, height: 16 },
    ] },
  ] });
  files.set('src/content/spritesheets/hero-sheet.png', spritePng(96, 64));
  files.set('src/content/spritesheets/target-sheet.png', spritePng(32, 32, [251, 191, 36], [251, 191, 36]));
  files.set('src/content/spritesheets/floor-sheet.png', spritePng(320, 16, [100, 116, 139], [100, 116, 139]));
  put('src/content/animations/hero-attack.clip.json', { schemaVersion: 1, id: 'hero-attack', sheet: 'hero-sheet', frames: ['idle', 'attack'], fps: 10, loop: false });
  put('src/content/audio/jump.sound.json', { schemaVersion: 1, id: 'jump', role: 'sfx', volume: 0.8, loop: false });
  files.set('src/content/audio/jump.wav', jumpWav());
  put('src/content/ui/title-ui.ui.json', { schemaVersion: 1, id: 'title-ui', nodes: [
    { id: 'start', type: 'button', text: 'Start game', command: 'start', bounds: { x: 40, y: 40, width: 150, height: 42 } },
  ] });
  put('src/content/ui/hud-ui.ui.json', { schemaVersion: 1, id: 'hud-ui', nodes: [
    { id: 'score', type: 'label', text: 'Score: ', variableBinding: 'stage-rules.score', bounds: { x: 12, y: 12, width: 160, height: 30 } },
    { id: 'save', type: 'button', text: 'Save', command: 'save-score', bounds: { x: 12, y: 48, width: 90, height: 30 } },
    { id: 'load', type: 'button', text: 'Load', command: 'load-score', bounds: { x: 108, y: 48, width: 90, height: 30 } },
    { id: 'next', type: 'button', text: 'Next', command: 'next', bounds: { x: 204, y: 48, width: 90, height: 30 } },
  ] });
  put('src/content/ui/results-ui.ui.json', { schemaVersion: 1, id: 'results-ui', nodes: [
    { id: 'complete', type: 'label', text: 'Stage complete', bounds: { x: 40, y: 40, width: 240, height: 42 } },
  ] });
  put('src/content/behaviors/title-rules.behavior.json', { schemaVersion: 1, id: 'title-rules', variables: [], requiredExtensions: [], rules: [
    { id: 'start', event: { kind: 'signal', id: 'start' }, conditions: [], actions: [{ kind: 'switch-scene', scene: 'starter' }] },
  ] });
  put('src/content/behaviors/stage-rules.behavior.json', { schemaVersion: 1, id: 'stage-rules',
    variables: [{ id: 'score', type: 'number', initial: 0, scope: 'save' }], requiredExtensions: [], rules: [
      { id: 'walk', event: { kind: 'input', action: 'right', phase: 'pressed' }, conditions: [], actions: [{ kind: 'set-velocity', object: 'hero', axis: 'x', value: 120 }] },
      { id: 'stop-walk', event: { kind: 'input', action: 'right', phase: 'just-released' }, conditions: [], actions: [{ kind: 'set-velocity', object: 'hero', axis: 'x', value: 0 }] },
      { id: 'jump', event: { kind: 'input', action: 'jump', phase: 'just-pressed' }, conditions: [], actions: [
        { kind: 'jump-object', object: 'hero', speed: 260 }, { kind: 'play-sound', sound: 'jump' },
      ] },
      { id: 'attack', event: { kind: 'input', action: 'confirm', phase: 'just-pressed' }, conditions: [], actions: [
        { kind: 'play-animation', object: 'hero', clip: 'hero-attack', restart: true },
      ] },
      { id: 'hit', event: { kind: 'contact', left: 'hero', right: 'target', leftRole: 'hit', rightRole: 'hurt', phase: 'enter' },
        conditions: [], actions: [{ kind: 'add', variable: 'score', value: 10 }] },
      { id: 'save', event: { kind: 'signal', id: 'save-score' }, conditions: [], actions: [{ kind: 'save-state', slot: 'slot-1' }] },
      { id: 'load', event: { kind: 'signal', id: 'load-score' }, conditions: [], actions: [{ kind: 'load-state', slot: 'slot-1' }] },
      { id: 'next', event: { kind: 'signal', id: 'next' }, conditions: [], actions: [{ kind: 'switch-scene', scene: 'next' }] },
    ] });
  return { resources, files };
}

module.exports = { visualGameTemplate };
