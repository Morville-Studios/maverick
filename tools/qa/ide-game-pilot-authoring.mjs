import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash, webcrypto } from 'node:crypto';
import { createRequire } from 'node:module';
import { openSpriteProject, readSpriteSheet, spriteSaveBundle } from '../editor/sprite-project.mjs';
import { openAudioProject, readManagedSound, createSoundSaveBundle } from '../editor/audio-project.mjs';
import { openUiProject, readManagedUILayout, createUILayoutBundle } from '../editor/ui-project.mjs';
import { openManagedProject, readManagedScene, createManagedObjectOperation, createManagedSceneOperation, createSceneOperation } from '../editor/managed-project.mjs';

const pilot = process.argv[2], root = path.resolve(process.argv[3] ?? '');
const inPlace = process.argv[4] === '--in-place';
const isFixture = root.includes(`${path.sep}.artifacts${path.sep}`);
const isExample = root === path.resolve('examples', pilot ?? '');
if (!['circus', 'kungfu'].includes(pilot) || !(isFixture || (inPlace && isExample)) || !fs.existsSync(path.join(root, 'maverick.project.json'))) {
  throw new Error('Pass circus|kungfu and a disposable upgraded game inside .artifacts, or its matching example with --in-place.');
}
globalThis.crypto ??= webcrypto;
const require = createRequire(import.meta.url);
const { applyOperation, revision, validate } = require('../../packages/create-maverick/lib/project.cjs');
assert.equal(validate(root).index.schemaVersion, 5);

function directoryHandle(directory) {
  return {
    async getDirectoryHandle(name) { return directoryHandle(path.join(directory, name)); },
    async getFileHandle(name) {
      const target = path.join(directory, name);
      return { async getFile() {
        const bytes = fs.readFileSync(target);
        return { name, type: name.endsWith('.png') ? 'image/png' : 'application/json',
          async arrayBuffer() { return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength); },
          async text() { return bytes.toString('utf8'); } };
      } };
    },
  };
}
function pngFile(relative) {
  const bytes = fs.readFileSync(path.join(root, relative));
  assert.equal(bytes.toString('ascii', 1, 4), 'PNG');
  return { bytes, width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20),
    file: { name: path.basename(relative), type: 'image/png', async arrayBuffer() { return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength); } } };
}
async function saveSheet(sheet, source, clips = []) {
  applyOperation(root, await spriteSaveBundle(await openSpriteProject(directoryHandle(root)), sheet, source.file, clips));
  const reopened = await readSpriteSheet(await openSpriteProject(directoryHandle(root)), sheet.id);
  assert.deepEqual(reopened.metadata, sheet);
  assert.deepEqual(reopened.clips.map(item => item.id).sort(), clips.map(item => item.id).sort());
}
function checkedEdit(relative, oldText, newText) {
  const target = path.join(root, relative), source = fs.readFileSync(target, 'utf8');
  assert.ok(source.includes(oldText), `${relative}: expected source fragment missing`);
  assert.equal(source.indexOf(oldText), source.lastIndexOf(oldText), `${relative}: source fragment is ambiguous`);
  const next = source.replace(oldText, newText);
  const before = fs.readFileSync(target);
  applyOperation(root, { schemaVersion: 2, codePaths: true, expectedRevision: revision(root),
    expectedFiles: { [relative]: createHash('sha256').update(before).digest('hex') }, index: validate(root).index,
    writes: [{ path: relative, contentBase64: Buffer.from(next).toString('base64') }], deletes: [] });
  assert.equal(fs.readFileSync(target, 'utf8'), next);
}

const backgroundName = pilot === 'circus' ? 'logo' : 'title';
const backgroundSource = pngFile(`src/content/spritesheets/${backgroundName}.png`);
await saveSheet({ schemaVersion: 1, id: `${backgroundName}-managed`,
  image: { width: backgroundSource.width, height: backgroundSource.height }, renderScale: 1,
  frames: [{ id: 'full', rect: { x: 0, y: 0, width: backgroundSource.width, height: backgroundSource.height },
    pivot: { x: 0, y: 0 }, regions: [] }] }, backgroundSource);

const actorName = pilot === 'circus' ? 'performer' : 'lee';
const actorSource = pngFile(`src/content/spritesheets/${actorName}.png`);
const count = pilot === 'circus' ? 4 : 11, frameWidth = pilot === 'circus' ? 128 : 224;
const pivots = pilot === 'circus' ? Array(count).fill(0) : [102, 110, 130, 145, 75, 100, 110, 150, 105, 92, 92];
assert.equal(actorSource.width, count * frameWidth);
const actorSheet = { schemaVersion: 1, id: `${actorName}-managed`,
  image: { width: actorSource.width, height: actorSource.height }, renderScale: pilot === 'circus' ? 0.25 : 0.375,
  frames: Array.from({ length: count }, (_, i) => ({ id: `pose-${i}`,
    rect: { x: i * frameWidth, y: 0, width: frameWidth, height: actorSource.height },
    pivot: { x: pivots[i], y: pilot === 'circus' ? 32 : 192 },
    regions: [{ id: 'body', role: 'body', x: pilot === 'circus' ? 28 : 60, y: 20,
      width: pilot === 'circus' ? 64 : 100, height: pilot === 'circus' ? 130 : 180 },
    { id: 'hurt', role: 'hurt', x: pilot === 'circus' ? 24 : 54, y: 16,
      width: pilot === 'circus' ? 72 : 112, height: pilot === 'circus' ? 136 : 188 },
    ...(i === (pilot === 'circus' ? 1 : 4) ? [{ id: 'hit', role: 'hit', x: pilot === 'circus' ? 88 : 160,
      y: pilot === 'circus' ? 54 : 70, width: pilot === 'circus' ? 52 : 90, height: 42 }] : []),
    ...(pilot === 'circus' && i === 2 ? [{ id: 'landing-trigger', role: 'trigger', x: 76,
      y: 112, width: 40, height: 30 }] : [])] })) };
const clips = [
  { schemaVersion: 1, id: `${actorName}-managed-idle`, sheet: actorSheet.id, frames: ['pose-0', 'pose-1'], fps: 8, loop: true },
  { schemaVersion: 1, id: `${actorName}-managed-attack`, sheet: actorSheet.id, frames: [`pose-${pilot === 'circus' ? 1 : 4}`], fps: 8, loop: false },
];
await saveSheet(actorSheet, actorSource, clips);

// Save and reopen the other authoring surfaces against the same upgraded project.
const cueId = pilot === 'circus' ? 'managed-stage-clear' : 'managed-attack';
const audioRelative = pilot === 'circus' ? 'src/content/audio/clear.wav' : 'src/content/audio/sfx-attack.wav';
const audioBytes = fs.readFileSync(path.join(root, audioRelative));
const cue = { schemaVersion: 1, id: cueId, role: 'sfx', volume: pilot === 'circus' ? 0.8 : 0.55, loop: false };
applyOperation(root, await createSoundSaveBundle(await openAudioProject(directoryHandle(root)), cue,
  { name: path.basename(audioRelative), type: 'audio/wav', async arrayBuffer() {
    return audioBytes.buffer.slice(audioBytes.byteOffset, audioBytes.byteOffset + audioBytes.byteLength);
  } }));
assert.deepEqual((await readManagedSound(await openAudioProject(directoryHandle(root)), cueId)).cue, cue);

const layout = { schemaVersion: 1, id: pilot === 'circus' ? 'managed-stage-select' : 'managed-pause', nodes: [
  { id: 'heading', type: 'label', bounds: { x: 24, y: 32, width: 200, height: 24 }, text: pilot === 'circus' ? 'SELECT STAGE' : 'PAUSED' },
  { id: 'action', type: 'button', bounds: { x: 24, y: 72, width: 200, height: 32 }, text: pilot === 'circus' ? 'START' : 'RESUME', command: 'continue' },
] };
applyOperation(root, createUILayoutBundle(await openUiProject(directoryHandle(root)), layout));
assert.deepEqual((await readManagedUILayout(await openUiProject(directoryHandle(root)), layout.id)).layout, layout);

const objectId = pilot === 'circus' ? 'managed-stage-hazard' : 'managed-opponent';
applyOperation(root, createManagedObjectOperation(await openManagedProject(directoryHandle(root)), objectId));
const sceneId = pilot === 'circus' ? 'managed-stage-preview' : 'managed-arena-preview';
applyOperation(root, createManagedSceneOperation(await openManagedProject(directoryHandle(root)), sceneId));
const sceneProject = await openManagedProject(directoryHandle(root));
const scene = await readManagedScene(sceneProject, sceneId);
scene.elements.push({ name: objectId, type: objectId, pos: { x: 128, y: 160 },
  size: { width: 32, height: 48, scale: 1 }, zIndex: 0, state: {} });
applyOperation(root, createSceneOperation(sceneProject, sceneId, scene));
assert.deepEqual(await readManagedScene(await openManagedProject(directoryHandle(root)), sceneId), scene);

const gamePath = pilot === 'circus' ? 'src/game/CircusGame.js' : 'src/game/KungFuGame.ts';
if (pilot === 'circus') {
  checkedEdit(gamePath, "import { registerProject } from '../generated/registerProject.js';", "import { registerProject } from '../generated/registerProject.js';\nimport performerSheet from '../content/spritesheets/performer-managed.frames.json' with { type: 'json' };");
  checkedEdit(gamePath, `    for (let i = 0; i < 4; i++) {
      this.Sprites.addSprite(\`perf_\${i}\`, 'performer', {
        source: 'performer',
        spriteCoordinates: { x: i * 32 * S, y: 0, width: 32 * S, height: 40 * S },
        renderOffset: { x: 0, y: -8 },
        scale: 1 / S,
      });`, `    // The managed frame data stays usable by this legacy JavaScript runtime.
    for (let i = 0; i < performerSheet.frames.length; i++) {
      const frame = performerSheet.frames[i];
      this.Sprites.addSprite(\`perf_\${i}\`, 'performer', {
        source: 'performer', spriteCoordinates: frame.rect,
        renderOffset: { x: -frame.pivot.x * performerSheet.renderScale, y: -frame.pivot.y * performerSheet.renderScale },
        scale: performerSheet.renderScale,
      });`);
  checkedEdit('src/content/scenes/TitleScene.js', "import { W } from '../systems/constants.js';", "import { W } from '../systems/constants.js';\nimport logoSheet from '../spritesheets/logo-managed.frames.json' with { type: 'json' };");
  checkedEdit('src/content/scenes/TitleScene.js', "    const logo = this.game.Sprites.getSource('logo');", "    const logoFrame = logoSheet.frames[0];\n    const logo = this.game.Sprites.getSource('logo');");
  checkedEdit('src/content/scenes/TitleScene.js', '      ctx.drawImage(logo, 16, 4, 224, 63);',
    '      const crop = logoFrame.rect;\n      ctx.drawImage(logo, crop.x, crop.y, crop.width, crop.height, 16, 4, 224, 63);');
} else {
  checkedEdit(gamePath, "import { registerProject } from '../generated/registerProject.js';", "import { getManagedSheet, registerProject } from '../generated/registerProject.js';");
  checkedEdit(gamePath, `    for (let pose = 0; pose < 11; pose++) {
      this.Sprites.addSprite(\`lee_\${pose}\`, 'lee', {
        source: 'lee',
        spriteCoordinates: { x: pose * cell, y: 0, width: cell, height: cell },
        renderOffset: { x: -BODY_PIVOTS.lee[pose] * scale, y: -192 * scale },
        scale,
      });
    }`, `    const leeSheet = getManagedSheet('lee-managed');
    for (let pose = 0; pose < leeSheet.frames.length; pose++) {
      const frame = leeSheet.frames[pose];
      this.Sprites.addSprite(\`lee_\${pose}\`, 'lee', {
        source: 'lee', spriteCoordinates: frame.rect,
        renderOffset: { x: -frame.pivot.x * leeSheet.renderScale, y: -frame.pivot.y * leeSheet.renderScale },
        scale: leeSheet.renderScale,
      });
    }`);
  checkedEdit('src/content/scenes/TitleScene.ts', "    const bg = this.game.Sprites.getSource('title');", "    const titleFrame = this.game.Sprites.getSprite('title-managed/full');\n    const bg = this.game.Sprites.getSource(titleFrame.source);");
  checkedEdit('src/content/scenes/TitleScene.ts', '      ctx.drawImage(bg, 0, 0, W, H);',
    '      const crop = titleFrame.spriteCoordinates;\n      ctx.drawImage(bg, crop.x, crop.y, crop.width, crop.height, 0, 0, W, H);');
}
const checked = validate(root);
assert.match(checked.generated, /getManagedSheet/);
console.log(JSON.stringify({ pilot, root, schema: checked.index.schemaVersion,
  managedSheets: checked.index.resources.filter(item => item.kind === 'spritesheet' && item.format === 'maverick-frames-v1').map(item => item.id),
  managedClips: checked.index.resources.filter(item => item.kind === 'animation' && item.format === 'maverick-clip-v1').map(item => item.id),
  managedScene: sceneId, managedObject: objectId, managedUi: layout.id, managedSound: cueId }, null, 2));
