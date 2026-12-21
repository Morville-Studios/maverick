import {defaults,loadingOperation} from '../loading-project.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { webcrypto } from 'node:crypto';
import { createRequire } from 'node:module';
import { openManagedProject, readManagedScene, createSceneOperation, createManagedSceneOperation, createManagedObjectOperation, createVisualObjectOperation, selectStartupSceneOperation, duplicateManagedSceneOperation, moveManagedSceneDataOperation, duplicateManagedObjectOperation, moveManagedObjectScriptOperation, deleteManagedResourceOperation } from '../managed-project.mjs';
import { openSpriteProject, readSpriteSheet, spriteSaveBundle } from '../sprite-project.mjs';
import { openMapProject, readManagedMap, createMapSaveBundle, selectSceneMapBundle, deleteManagedMapBundle } from '../map-project.mjs';
import { openObjectProject, readObjectFootprint, createObjectFootprintBundle } from '../object-project.mjs';
import { openAudioProject, readManagedSound, createSoundSaveBundle, checkPcmWav } from '../audio-project.mjs';
import { openFontProject, readManagedFont, createFontSaveBundle, checkTrueType } from '../font-project.mjs';
import { inspectProjectResources } from '../project-browser.mjs';
import { createAssetImportBundle, createAssetPathMoveBundle, inspectAssetFile } from '../asset-project.mjs';
import { openUiProject, readManagedUILayout, createUILayoutBundle } from '../ui-project.mjs';
import { createUiTemplate, UI_TEMPLATE_NAMES } from '../ui-templates.mjs';
import { openCodeProject, readCodeSource, createCodeSaveBundle, createSystemScriptBundle } from '../code-project.mjs';

const require = createRequire(import.meta.url);
const { applyOperation, revision, validate, planUpgrade } = require('../../../packages/create-maverick/lib/project.cjs');
const { makePng } = require('../../../packages/create-maverick/test/png-fixture.cjs');
const { makeWav } = require('../../../packages/create-maverick/test/wav-fixture.cjs');
const { makeTtf } = require('../../../packages/create-maverick/test/ttf-fixture.cjs');
globalThis.crypto ??= webcrypto;

test('managed modal UI survives checked save and rejects invalid metadata', async t => {
  const root = starter(t);
  while (validate(root).index.schemaVersion < 4) applyOperation(root, planUpgrade(root), { upgrade: true });
  let project = await openUiProject(directoryHandle(root));
  const layout = { ...createUiTemplate('title', 'modal-screen'), modal: true };
  applyOperation(root, createUILayoutBundle(project, layout));
  project = await openUiProject(directoryHandle(root));
  assert.equal((await readManagedUILayout(project, 'modal-screen')).layout.modal, true);
  assert.throws(() => createUILayoutBundle(project, { ...layout, modal: 'yes' }), /modal/);
  validate(root);
});

test('scene lighting checked save rejects invalid data without changing the scene', async t => {
  const root = starter(t), project = await openManagedProject(directoryHandle(root));
  const scene = await readManagedScene(project, 'starter');
  scene.metadata = { ...scene.metadata, maverickLighting: { format: 'maverick-lighting-v1', ambientColor: '#050814', ambientAlpha: 0.6, lights: [{ id: 'lamp', x: 10, y: 20, radius: 30, color: '#ffeeaa', intensity: 1 }] } };
  applyOperation(root, createSceneOperation(project, 'starter', scene));
  const reopened = await openManagedProject(directoryHandle(root)), valid = await readManagedScene(reopened, 'starter');
  const target = path.join(root, reopened.scenes.find(item => item.id === 'starter').path), before = fs.readFileSync(target);
  valid.metadata.maverickLighting.lights[0].radius = -1;
  assert.throws(() => applyOperation(root, createSceneOperation(reopened, 'starter', valid)), /invalid managed light/);
  assert.deepEqual(fs.readFileSync(target), before);
});

test('managed assets import, reopen, move and reject stale operations', async t => {
  const root = starter(t);
  while (validate(root).index.schemaVersion < 6) applyOperation(root, planUpgrade(root), { upgrade: true });
  for (const [kind, id, name, bytes, type] of [
    ['spritesheet', 'hero', 'source.png', makePng(), 'image/png'],
    ['sound', 'jump', 'source.wav', makeWav(), 'audio/wav'],
    ['font', 'heading', 'source.ttf', makeTtf(), 'font/ttf'],
  ]) {
    let project = await openManagedProject(directoryHandle(root));
    const file = { name, type, async arrayBuffer() { return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength); } };
    applyOperation(root, await createAssetImportBundle(project, kind, id, file, 'In house'));
    project = await openManagedProject(directoryHandle(root));
    const resource = project.index.resources.find(item => item.kind === kind && item.id === id);
    assert.deepEqual(resource.provenance, { originalName: name, licenseNote: 'In house' });
    assert.ok((await inspectAssetFile(project, resource)).bytes > 0);
    await assert.rejects(createAssetPathMoveBundle(project, kind, id, `../${name}`), /lowercase path/);
    await assert.rejects(createAssetPathMoveBundle(project, kind, id, resource.asset.split('/').at(-1)), /different asset path/);
    const move = await createAssetPathMoveBundle(project, kind, id, `archive/${name}`);
    applyOperation(root, move);
    assert.throws(() => applyOperation(root, move), /changed|revision/i);
    assert.equal(validate(root).index.resources.find(item => item.kind === kind && item.id === id).asset.endsWith(`archive/${name}`), true);
    assert.deepEqual(fs.readFileSync(path.join(root, path.dirname(resource.asset), 'archive', name)), bytes);
  }
});

test('project browser reports managed behavior and UI asset references', async t => {
  const root = starter(t);
  const project = await openManagedProject(directoryHandle(root));
  const add = (kind, id, format, data, contents) => {
    const target = path.join(root, data); fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, JSON.stringify(contents)); project.index.resources.push({ kind, id, format, data });
  };
  project.index.resources.push({ kind: 'sound', id: 'bell' }, { kind: 'font', id: 'body' }, { kind: 'spritesheet', id: 'art' }, { kind: 'animation', id: 'walk' });
  add('behavior', 'rules', 'maverick-behavior-v1', 'src/content/behaviors/rules.json', { rules: [{ id: 'start', actions: [{ kind: 'play-sound', sound: 'bell' }, { kind: 'set-sprite', frame: 'art/idle' }, { kind: 'play-animation', clip: 'walk' }] }] });
  add('ui', 'menu', 'maverick-ui-v1', 'src/content/ui/menu.json', { nodes: [{ id: 'label', fontId: 'body' }, { id: 'panel', nineSlice: { frame: 'art/panel' } }] });
  const items = await inspectProjectResources(project);
  const uses = (kind, id) => items.find(item => item.kind === kind && item.id === id).usedBy;
  assert.deepEqual(uses('sound', 'bell'), ['behavior:rules/start']);
  assert.deepEqual(uses('font', 'body'), ['ui:menu/label']);
  assert.deepEqual(uses('animation', 'walk'), ['behavior:rules/start']);
  assert.deepEqual(uses('spritesheet', 'art'), ['behavior:rules/start', 'ui:menu/panel']);
});

test('Code Studio lists authored TypeScript and JavaScript and exports checked source edits', async t => {
  const root = starter(t);
  fs.writeFileSync(path.join(root, 'src/game/PilotGame.ts'), 'export class PilotGame {}\n');
  fs.mkdirSync(path.join(root, 'src/content/systems'), { recursive: true });
  fs.writeFileSync(path.join(root, 'src/content/systems/rules.js'), 'export const score = 1;\n');
  const project = await openCodeProject(directoryHandle(root));
  assert.ok(project.codePaths.includes('src/game/MyGame.ts'));
  assert.ok(project.codePaths.includes('src/game/PilotGame.ts'));
  assert.ok(project.codePaths.includes('src/content/systems/rules.js'));
  assert.ok(project.codePaths.includes('src/main.ts'));
  assert.ok(project.codePaths.includes('src/content/objects/Marker.ts'));
  assert.equal(project.codePaths.some(value => value.startsWith('src/generated/')), false);
  const relative = 'src/game/MyGame.ts';
  const { source } = await readCodeSource(project, relative);
  const bundle = createCodeSaveBundle(project, relative, source + '\n// Code Studio edit\n');
  assert.equal(bundle.codePaths, true);
  assert.equal(bundle.expectedFiles[relative].length, 64);
  assert.throws(() => createCodeSaveBundle(project, 'src/generated/registerProject.ts', source), /Unknown authored/);
  applyOperation(root, bundle);
  assert.match(fs.readFileSync(path.join(root, relative), 'utf8'), /Code Studio edit/);
  assert.deepEqual(validate(root).index, project.index);
  const codeProject = await openCodeProject(directoryHandle(root));
  const jsSource = await readCodeSource(codeProject, 'src/content/systems/rules.js');
  applyOperation(root, createCodeSaveBundle(codeProject, jsSource.path, jsSource.source.replace('1', '2')));
  assert.match(fs.readFileSync(path.join(root, jsSource.path), 'utf8'), /score = 2/);
  assert.throws(() => applyOperation(root, bundle), /Project file changed/);
  const system = createSystemScriptBundle(await openCodeProject(directoryHandle(root)), 'scoring');
  assert.equal(system.writes[0].path, 'src/content/systems/scoring.ts');
  applyOperation(root, system);
  assert.match(fs.readFileSync(path.join(root, 'src/content/systems/scoring.ts'), 'utf8'), /updateScoring/);
  assert.deepEqual(validate(root).index, project.index);
});

function directoryHandle(root) {
  return {
    async *entries() {
      for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
        yield [entry.name, entry.isDirectory()
          ? { kind: 'directory', ...directoryHandle(path.join(root, entry.name)) }
          : { kind: 'file' }];
      }
    },
    async getDirectoryHandle(name) { return directoryHandle(path.join(root, name)); },
    async getFileHandle(name) {
      const target = path.join(root, name);
      fs.statSync(target);
      return { async getFile() {
        return {
          name, type: name.endsWith('.png') ? 'image/png' : 'application/json',
          async arrayBuffer() { const bytes = fs.readFileSync(target); return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength); },
          async text() { return fs.readFileSync(target, 'utf8'); },
        };
      } };
    },
  };
}

test('sprite editor bundles PNG, nonuniform frames and clip; reopens and checks file revisions', async t => {
  const root = starter(t);
  let project = await openSpriteProject(directoryHandle(root));
  const sheet = { schemaVersion: 1, id: 'fighter', image: { width: 96, height: 64 }, renderScale: 2, frames: [
    { id: 'idle', rect: { x: 0, y: 0, width: 32, height: 64 }, pivot: { x: 16, y: 56 }, regions: [{ id: 'body', role: 'body', x: 8, y: 8, width: 16, height: 48 }] },
    { id: 'attack', rect: { x: 48, y: 0, width: 48, height: 64 }, pivot: { x: 16, y: 56 }, regions: [{ id: 'hit', role: 'hit', x: 30, y: 12, width: 22, height: 16 }] },
  ] };
  const bytes = makePng();
  const image = { name: 'fighter.png', type: 'image/png', async arrayBuffer() { return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength); } };
  const clip = { schemaVersion: 1, id: 'fighter-attack', sheet: 'fighter', frames: ['idle', 'attack'], fps: 8, loop: false };
  const bundle = await spriteSaveBundle(project, sheet, image, [clip]);
  assert.equal(bundle.expectedFiles['src/content/spritesheets/fighter.png'], null);
  applyOperation(root, bundle);
  project = await openSpriteProject(directoryHandle(root));
  const reopened = await readSpriteSheet(project, 'fighter');
  assert.deepEqual(reopened.metadata, sheet);
  assert.deepEqual(reopened.clips, [clip]);
  assert.deepEqual(Buffer.from(await reopened.imageFile.arrayBuffer()), bytes);
  const edited = { ...sheet, frames: [...sheet.frames].reverse() };
  const next = await spriteSaveBundle(project, edited, reopened.imageFile, [clip]);
  assert.match(next.expectedFiles['src/content/spritesheets/fighter.frames.json'], /^[a-f0-9]{64}$/);
  const before = fs.readFileSync(path.join(root, 'src/content/spritesheets/fighter.frames.json'));
  fs.writeFileSync(path.join(root, 'src/content/spritesheets/fighter.frames.json'), JSON.stringify(sheet));
  assert.throws(() => applyOperation(root, next), /Project file changed/);
  fs.writeFileSync(path.join(root, 'src/content/spritesheets/fighter.frames.json'), before);
  const removal = await spriteSaveBundle(project, sheet, reopened.imageFile, [], ['fighter-attack']);
  assert.deepEqual(removal.deletes, ['src/content/animations/fighter-attack.json']);
  applyOperation(root, removal);
  assert.equal(validate(root).index.resources.some(item => item.kind === 'animation' && item.id === 'fighter-attack'), false);
});

function starter(t) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'maverick-editor-'));
  t.after(() => fs.rmSync(temp, { recursive: true, force: true }));
  const root = path.join(temp, 'game');
  execFileSync(process.execPath, [path.resolve('packages/create-maverick/bin/create-maverick.js'), root]);
  return root;
}

function starterV3(t) {
  const root = starter(t);
  const indexPath = path.join(root, 'maverick.project.json');
  const index = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
  index.schemaVersion = 3;
  fs.writeFileSync(indexPath, JSON.stringify(index, null, 2) + '\n');
  fs.writeFileSync(path.join(root, 'src/generated/registerProject.ts'), require('../../../packages/create-maverick/lib/project.cjs').renderGenerated(index));
  validate(root);
  return root;
}

test('Scene Editor creates a checked data-only visual object in v6', async t => {
  const root = starter(t);
  while (validate(root).index.schemaVersion < 6) applyOperation(root, planUpgrade(root), { upgrade: true });
  let project = await openManagedProject(directoryHandle(root));
  const bundle = createVisualObjectOperation(project, 'visual-hero');
  assert.equal(bundle.index.resources.find(item => item.id === 'visual-hero').visualFactory, true);
  applyOperation(root, bundle);
  assert.equal(validate(root).index.resources.find(item => item.id === 'visual-hero').script, undefined);
  project = await openManagedProject(directoryHandle(root));
  const object = await readObjectFootprint(await openObjectProject(directoryHandle(root)), 'visual-hero');
  assert.deepEqual(object.footprint, [{ dx: 0, dy: 0, solid: true, interaction: false }]);
  assert.throws(() => createVisualObjectOperation(project, 'visual-hero'), /already exists/);
  applyOperation(root, await deleteManagedResourceOperation(project, 'object', 'visual-hero'));
  validate(root);
});

test('Audio Studio bundle saves and reopens a cue and rejects stale WAV edits', async t => {
  const root = starter(t);
  let project = await openAudioProject(directoryHandle(root));
  const cue = { schemaVersion: 1, id: 'jump', role: 'sfx', volume: 0.65, loop: false };
  const bytes = makeWav();
  const audioFile = { name: 'jump.wav', async arrayBuffer() { return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength); } };
  checkPcmWav(await audioFile.arrayBuffer());
  assert.throws(() => checkPcmWav(new TextEncoder().encode('broken').buffer), /PCM WAV/);
  const first = await createSoundSaveBundle(project, cue, audioFile);
  assert.equal(first.expectedFiles['src/content/audio/jump.wav'], null);
  applyOperation(root, first);
  project = await openAudioProject(directoryHandle(root));
  const reopened = await readManagedSound(project, 'jump');
  assert.deepEqual(reopened.cue, cue);
  assert.deepEqual(Buffer.from(await reopened.audioFile.arrayBuffer()), bytes);
  const edit = await createSoundSaveBundle(project, { ...cue, volume: 0.4 }, reopened.audioFile);
  assert.match(edit.expectedFiles['src/content/audio/jump.wav'], /^[a-f0-9]{64}$/);
  const target = path.join(root, 'src/content/audio/jump.wav');
  const changedWav = makeWav(); changedWav.writeInt16LE(123, 44);
  fs.writeFileSync(target, changedWav);
  assert.throws(() => applyOperation(root, edit), /Project file changed/);
  fs.writeFileSync(target, bytes);
  applyOperation(root, edit);
  assert.equal((await readManagedSound(await openAudioProject(directoryHandle(root)), 'jump')).cue.volume, 0.4);
});

test('Font Studio bundle saves and reopens style and TTF and rejects stale edits', async t => {
  const root = starter(t), style = { schemaVersion: 1, id: 'heading', size: '24px', color: '#ffffff', weight: 'bold', style: 'normal' };
  let project = await openFontProject(directoryHandle(root));
  const bytes = makeTtf();
  const fontFile = { name: 'heading.ttf', async arrayBuffer() { return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength); } };
  checkTrueType(await fontFile.arrayBuffer());
  assert.throws(() => checkTrueType(new TextEncoder().encode('broken').buffer), /TrueType/);
  const first = await createFontSaveBundle(project, style, fontFile);
  assert.equal(first.expectedFiles['src/content/fonts/heading.ttf'], null);
  applyOperation(root, first);
  project = await openFontProject(directoryHandle(root));
  const opened = await readManagedFont(project, 'heading');
  assert.deepEqual(opened.style, style);
  assert.deepEqual(Buffer.from(await opened.fontFile.arrayBuffer()), bytes);
  const edit = await createFontSaveBundle(project, { ...style, color: '#ff0000' }, opened.fontFile);
  assert.match(edit.expectedFiles['src/content/fonts/heading.ttf'], /^[a-f0-9]{64}$/);
  const target = path.join(root, 'src/content/fonts/heading.ttf'), changed = Buffer.from(bytes);
  changed[changed.length - 1] = 1; fs.writeFileSync(target, changed);
  assert.throws(() => applyOperation(root, edit), /Project file changed/);
  fs.writeFileSync(target, bytes);
  applyOperation(root, edit);
  assert.equal((await readManagedFont(await openFontProject(directoryHandle(root)), 'heading')).style.color, '#ff0000');
});

test('UI Studio bundle saves and reopens layout and rejects stale edits', async t => {
  const root = starterV3(t);
  await assert.rejects(openUiProject(directoryHandle(root)), /schema v4/);
  applyOperation(root, planUpgrade(root), { upgrade: true });
  let project = await openUiProject(directoryHandle(root));
  const layout = { schemaVersion: 1, id: 'title', referenceSize: { width: 640, height: 360 }, nodes: [
    { id: 'heading', type: 'label', bounds: { x: 20, y: 20, width: 200, height: 40 }, text: 'Play Maverick' },
    { id: 'start', type: 'button', bounds: { x: 20, y: 90, width: 100, height: 30 }, text: 'Start', command: 'start-game', focusOrder: 1, anchors: { horizontal: 'center', vertical: 'bottom' } },
  ] };
  const first = createUILayoutBundle(project, layout);
  assert.equal(first.expectedFiles['src/content/ui/title.ui.json'], null);
  applyOperation(root, first);
  project = await openUiProject(directoryHandle(root));
  assert.deepEqual((await readManagedUILayout(project, 'title')).layout, layout);
  const edit = createUILayoutBundle(project, { ...layout, nodes: [{ ...layout.nodes[0], text: 'New title' }, layout.nodes[1]] });
  const file = path.join(root, 'src/content/ui/title.ui.json'), old = fs.readFileSync(file);
  fs.writeFileSync(file, JSON.stringify(layout));
  assert.throws(() => applyOperation(root, edit), /Project file changed/);
  fs.writeFileSync(file, old);
  applyOperation(root, edit);
  assert.equal((await readManagedUILayout(await openUiProject(directoryHandle(root)), 'title')).layout.nodes[0].text, 'New title');
});

test('UI Studio starter templates pass the managed project checker with stable command IDs', async t => {
  const root = starter(t);
  for (const name of UI_TEMPLATE_NAMES) {
    const id = `template-${name}`;
    const layout = createUiTemplate(name, id);
    assert.equal(new Set(layout.nodes.map(node => node.id)).size, layout.nodes.length);
    const project = await openUiProject(directoryHandle(root));
    applyOperation(root, createUILayoutBundle(project, layout));
  }
  assert.equal(validate(root).index.resources.filter(item => item.kind === 'ui').length, UI_TEMPLATE_NAMES.length);
  assert.throws(() => createUiTemplate('unknown', 'test'), /Unknown UI template/);
});

test('map editor bundles save, reopen, attach, and reject stale or referenced deletion', async t => {
  const root = starter(t);
  let project = await openMapProject(directoryHandle(root));
  const map = { schemaVersion: 1, id: 'courtyard', orientation: 'orthogonal', columns: 2, rows: 2, tileWidth: 32, tileHeight: 32,
    origin: { x: 16, y: 16 }, palette: [{ id: 'grass', sprite: 'legacy-grass', solid: false }],
    layers: [{ id: 'ground', visible: true, alpha: 1, collisionEnabled: true, data: ['grass', null, null, 'grass'] }] };
  const bundle = createMapSaveBundle(project, map);
  assert.equal(bundle.expectedFiles['src/content/maps/courtyard.map.json'], null);
  applyOperation(root, bundle);
  project = await openMapProject(directoryHandle(root));
  assert.deepEqual(await readManagedMap(project, 'courtyard'), map);
  const changed = structuredClone(map); changed.layers[0].data[1] = 'grass';
  const edit = createMapSaveBundle(project, changed);
  const relative = 'src/content/maps/courtyard.map.json';
  const original = fs.readFileSync(path.join(root, relative));
  fs.writeFileSync(path.join(root, relative), JSON.stringify(map));
  assert.throws(() => applyOperation(root, edit), /Project file changed/);
  fs.writeFileSync(path.join(root, relative), original);
  applyOperation(root, selectSceneMapBundle(project, 'starter', 'courtyard'));
  project = await openMapProject(directoryHandle(root));
  await readManagedMap(project, 'courtyard');
  assert.throws(() => deleteManagedMapBundle(project, 'courtyard'), /detach/);
  applyOperation(root, selectSceneMapBundle(project, 'starter', null));
  project = await openMapProject(directoryHandle(root));
  await readManagedMap(project, 'courtyard');
  applyOperation(root, deleteManagedMapBundle(project, 'courtyard'));
  assert.equal(validate(root).index.resources.some(item => item.kind === 'map'), false);
});

test('Map Studio adapter converts a v1 map to v2 only after explicit project upgrade', async t => {
  const root = starter(t);
  let project = await openMapProject(directoryHandle(root));
  const map = { schemaVersion: 2, id: 'raised', orientation: 'isometric', columns: 2, rows: 2,
    tileWidth: 64, tileHeight: 32, origin: { x: 160, y: 16 }, elevationStepPixels: 16,
    elevationSteps: [0, 1, 0, 0], palette: [{ id: 'ground', sprite: 'legacy-ground', solid: false }],
    layers: [{ id: 'base', visible: true, alpha: 1, collisionEnabled: false, pass: 'ground', data: ['ground', 'ground', 'ground', 'ground'] }] };
  assert.throws(() => createMapSaveBundle(project, map), /schema v5/);
  while (validate(root).index.schemaVersion < 5) applyOperation(root, planUpgrade(root), { upgrade: true });
  project = await openMapProject(directoryHandle(root));
  applyOperation(root, createMapSaveBundle(project, map));
  project = await openMapProject(directoryHandle(root));
  assert.deepEqual(await readManagedMap(project, 'raised'), map);
  const edited = { ...map, elevationSteps: [0, 2, 0, 0] };
  applyOperation(root, createMapSaveBundle(project, edited));
  assert.equal(JSON.parse(fs.readFileSync(path.join(root, 'src/content/maps/raised.map.json'))).elevationSteps[1], 2);
});

test('Object Studio adapter creates and reopens checked footprint definitions', async t => {
  const root = starter(t);
  let project = await openObjectProject(directoryHandle(root));
  const data = { schemaVersion: 1, id: 'marker', visualHeight: 32, footprint: [
    { dx: 0, dy: 0, solid: true, interaction: false },
    { dx: 1, dy: 0, solid: false, interaction: true },
  ] };
  assert.throws(() => createObjectFootprintBundle(project, 'marker', data), /schema v5/);
  while (validate(root).index.schemaVersion < 5) applyOperation(root, planUpgrade(root), { upgrade: true });
  project = await openObjectProject(directoryHandle(root));
  const invalid = structuredClone(data); invalid.footprint.push({ ...invalid.footprint[0] });
  assert.throws(() => createObjectFootprintBundle(project, 'marker', invalid), /duplicate footprint/);
  applyOperation(root, createObjectFootprintBundle(project, 'marker', data));
  project = await openObjectProject(directoryHandle(root));
  assert.deepEqual(await readObjectFootprint(project, 'marker'), data);
  const changed = { ...data, visualHeight: 48 };
  applyOperation(root, createObjectFootprintBundle(project, 'marker', changed));
  assert.equal(JSON.parse(fs.readFileSync(path.join(root, 'src/content/objects/marker.object.json'))).visualHeight, 48);
});

test('indexed scene round-trips through the browser bundle and transactional CLI', async t => {
  const root = starter(t);
  const index = validate(root).index;
  const scenePath = 'src/content/scenes/starter.scene.json';
  const initial = { version: 1, id: 'starter', depthSort: true, elements: [] };
  applyOperation(root, {
    schemaVersion: 1, expectedRevision: revision(root), index,
    writes: [{ path: scenePath, contentBase64: Buffer.from(JSON.stringify(initial)).toString('base64') }], deletes: [],
  });
  const project = await openManagedProject(directoryHandle(root));
  assert.equal(project.revision, revision(root));
  assert.deepEqual(project.scenes, [{ id: 'starter', path: scenePath }]);
  const edited = await readManagedScene(project, 'starter');
  edited.elements.push({ name: 'sign', type: 'marker', pos: { x: 12, y: 25 }, size: { width: 20, height: 10, scale: 1 }, zIndex: 1, state: { label: 'Café' } });
  const bundle = createSceneOperation(project, 'starter', edited);
  assert.equal(bundle.schemaVersion, 2);
  assert.equal(bundle.writes[0].path, scenePath);
  const invalid = { ...bundle, writes: [{ path: scenePath, contentBase64: Buffer.from(JSON.stringify({ ...edited, id: 'wrong' })).toString('base64') }] };
  assert.throws(() => applyOperation(root, invalid), /must be SceneSerializer v1 JSON with matching id/);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(root, scenePath), 'utf8')), initial);
  applyOperation(root, bundle);
  validate(root);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(root, scenePath), 'utf8')), edited);
  assert.throws(() => applyOperation(root, bundle), /Project file changed/);
});

test('checker rejects an indexed scene file with a mismatched ID', t => {
  const root = starter(t);
  const index = validate(root).index;
  const scenePath = 'src/content/scenes/starter.scene.json';
  applyOperation(root, {
    schemaVersion: 1, expectedRevision: revision(root), index,
    writes: [{ path: scenePath, contentBase64: Buffer.from('{"version":1,"id":"starter","elements":[]}').toString('base64') }], deletes: [],
  });
  fs.writeFileSync(path.join(root, scenePath), '{"version":1,"id":"wrong","elements":[]}');
  assert.throws(() => validate(root), /must be SceneSerializer v1 JSON with matching id/);
});

test('project reader rejects unsupported index and mismatched scene identity', async t => {
  const root = starter(t);
  const indexPath = path.join(root, 'maverick.project.json');
  const index = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
  index.schemaVersion = 7;
  fs.writeFileSync(indexPath, JSON.stringify(index));
  await assert.rejects(openManagedProject(directoryHandle(root)), /Unsupported project schema 7/);
  index.schemaVersion = 3;
  index.resources[0].data = 'src/content/scenes/starter.scene.json';
  fs.writeFileSync(indexPath, JSON.stringify(index));
  fs.writeFileSync(path.join(root, index.resources[0].data), JSON.stringify({ version: 1, id: 'wrong', elements: [] }));
  const project = await openManagedProject(directoryHandle(root));
  await assert.rejects(readManagedScene(project, 'starter'), /expected SceneSerializer v1 with scene ID starter/);
  assert.throws(() => createSceneOperation(project, 'starter', { version: 1, id: 'wrong', elements: [] }), /matching SceneSerializer/);
});

test('editor bundles create playable indexed scenes and objects and select startup', async t => {
  const root = starter(t);
  let project = await openManagedProject(directoryHandle(root));
  const sceneBundle = createManagedSceneOperation(project, 'second');
  assert.equal(sceneBundle.expectedFiles['src/content/scenes/second.scene.json'], null);
  applyOperation(root, sceneBundle);
  assert.throws(() => applyOperation(root, sceneBundle), /Project index changed/);
  project = await openManagedProject(directoryHandle(root));
  assert.deepEqual((await readManagedScene(project, 'second')).elements, []);
  applyOperation(root, createManagedObjectOperation(project, 'new-actor'));
  project = await openManagedProject(directoryHandle(root));
  applyOperation(root, selectStartupSceneOperation(project, 'second'));
  const checked = validate(root).index;
  assert.equal(checked.startupSceneId, 'second');
  assert.ok(checked.resources.some(item => item.kind === 'object' && item.id === 'new-actor'));
  assert.match(fs.readFileSync(path.join(root, 'src/generated/registerProject.ts'), 'utf8'), /getStartupSceneId/);
});

test('project browser reports indexed paths and known references without claiming code usage', async t => {
  const root = starter(t);
  let project = await openManagedProject(directoryHandle(root));
  applyOperation(root, createManagedSceneOperation(project, 'second'));
  project = await openManagedProject(directoryHandle(root));
  const data = await readManagedScene(project, 'second');
  data.elements.push({ name: 'actor', type: 'marker', pos: { x: 0, y: 0 }, size: { width: 16, height: 16, scale: 1 } });
  applyOperation(root, createSceneOperation(project, 'second', data));
  project = await openManagedProject(directoryHandle(root));
  const sheet = { schemaVersion: 1, id: 'field-sprites', image: { width: 96, height: 64 }, renderScale: 1,
    frames: [{ id: 'tile', rect: { x: 0, y: 0, width: 32, height: 32 }, pivot: { x: 0, y: 0 }, regions: [] }] };
  const png = makePng();
  const image = { name: 'field-sprites.png', type: 'image/png', async arrayBuffer() { return png.buffer.slice(png.byteOffset, png.byteOffset + png.byteLength); } };
  const clip = { schemaVersion: 1, id: 'field-loop', sheet: 'field-sprites', frames: ['tile'], fps: 2, loop: true };
  applyOperation(root, await spriteSaveBundle(await openSpriteProject(directoryHandle(root)), sheet, image, [clip]));
  project = await openManagedProject(directoryHandle(root));
  const map = { schemaVersion: 1, id: 'field', orientation: 'orthogonal', columns: 1, rows: 1, tileWidth: 32, tileHeight: 32,
    origin: { x: 0, y: 0 }, palette: [{ id: 'grass', sprite: 'field-sprites/tile', solid: false }],
    layers: [{ id: 'ground', visible: true, alpha: 1, collisionEnabled: false, data: ['grass'] }] };
  applyOperation(root, createMapSaveBundle(project, map));
  project = await openManagedProject(directoryHandle(root));
  applyOperation(root, selectSceneMapBundle(project, 'second', 'field'));
  project = await openManagedProject(directoryHandle(root));
  const resources = await inspectProjectResources(project);
  const marker = resources.find(item => item.kind === 'object' && item.id === 'marker');
  assert.deepEqual(marker.usedBy.sort(), ['scene:second', 'scene:starter']);
  assert.deepEqual(marker.paths, ['src/content/objects/Marker.ts']);
  assert.equal(marker.codeReferencesUnknown, true);
  assert.deepEqual(resources.find(item => item.kind === 'scene' && item.id === 'second').paths,
    ['src/content/scenes/second.scene.json']);
  assert.deepEqual(resources.find(item => item.kind === 'map' && item.id === 'field').usedBy, ['scene:second']);
  assert.deepEqual(resources.find(item => item.kind === 'spritesheet' && item.id === 'field-sprites').usedBy.sort(),
    ['animation:field-loop', 'map:field']);
});

test('scene duplicate, file move and unused delete preserve stable IDs and preconditions', async t => {
  const root = starter(t);
  let project = await openManagedProject(directoryHandle(root));
  await assert.rejects(deleteManagedResourceOperation(project, 'scene', 'starter'), /startup or scripted/);
  await assert.rejects(deleteManagedResourceOperation(project, 'object', 'marker'), /used by scene/);
  applyOperation(root, createManagedSceneOperation(project, 'second'));
  project = await openManagedProject(directoryHandle(root));
  applyOperation(root, await duplicateManagedSceneOperation(project, 'second', 'third'));
  project = await openManagedProject(directoryHandle(root));
  const move = await moveManagedSceneDataOperation(project, 'third', 'src/content/scenes/maps/third.json');
  const oldPath = path.join(root, 'src/content/scenes/third.scene.json');
  const original = fs.readFileSync(oldPath);
  fs.writeFileSync(oldPath, Buffer.from('{"version":1,"id":"third","elements":[]}'));
  assert.throws(() => applyOperation(root, move), /Project file changed/);
  fs.writeFileSync(oldPath, original);
  applyOperation(root, move);
  project = await openManagedProject(directoryHandle(root));
  assert.equal(project.scenes.find(item => item.id === 'third').path, 'src/content/scenes/maps/third.json');
  assert.equal((await readManagedScene(project, 'third')).id, 'third');
  applyOperation(root, await deleteManagedResourceOperation(project, 'scene', 'third'));
  assert.equal(validate(root).index.resources.some(item => item.kind === 'scene' && item.id === 'third'), false);
  project = await openManagedProject(directoryHandle(root));
  applyOperation(root, createManagedObjectOperation(project, 'unused'));
  project = await openManagedProject(directoryHandle(root));
  applyOperation(root, await deleteManagedResourceOperation(project, 'object', 'unused'));
  validate(root);
});

test('object duplicate and source rename keep stable IDs and reject stale or unsafe operations', async t => {
  const root = starter(t);
  let project = await openManagedProject(directoryHandle(root));
  const copy = await duplicateManagedObjectOperation(project, 'marker', 'marker-copy');
  const sourcePath = path.join(root, 'src/content/objects/Marker.ts');
  const sourceBytes = fs.readFileSync(sourcePath);
  fs.writeFileSync(sourcePath, `${sourceBytes.toString()}\n// concurrent change\n`);
  assert.throws(() => applyOperation(root, copy), /Project file changed.*Marker\.ts/);
  assert.equal(validate(root).index.resources.some(item => item.id === 'marker-copy'), false);
  fs.writeFileSync(sourcePath, sourceBytes);
  applyOperation(root, copy);
  project = await openManagedProject(directoryHandle(root));
  const copied = project.index.resources.find(item => item.kind === 'object' && item.id === 'marker-copy');
  assert.equal(copied.script, 'src/content/objects/marker-copy.ts');
  assert.equal(copied.export, 'createMarker');
  assert.deepEqual(fs.readFileSync(path.join(root, copied.script)), sourceBytes);
  await assert.rejects(duplicateManagedObjectOperation(project, 'marker', 'marker-copy'), /already exists/);
  await assert.rejects(moveManagedObjectScriptOperation(project, 'marker-copy', 'src/content/objects/nested/copy.ts'), /current directory/);
  await assert.rejects(moveManagedObjectScriptOperation(project, 'marker-copy', '../outside.ts'), /Invalid indexed object script path/);
  const moved = await moveManagedObjectScriptOperation(project, 'marker-copy', 'src/content/objects/RenamedCopy.ts');
  applyOperation(root, moved);
  assert.equal(fs.existsSync(path.join(root, copied.script)), false);
  assert.deepEqual(fs.readFileSync(path.join(root, 'src/content/objects/RenamedCopy.ts')), sourceBytes);
  const checked = validate(root);
  assert.equal(checked.index.resources.find(item => item.kind === 'object' && item.id === 'marker-copy').script, 'src/content/objects/RenamedCopy.ts');
  assert.match(checked.generated, /marker-copy/);
  project = await openManagedProject(directoryHandle(root));
  applyOperation(root, await deleteManagedResourceOperation(project, 'object', 'marker-copy'));
  assert.equal(validate(root).index.resources.some(item => item.kind === 'object' && item.id === 'marker-copy'), false);
});

test('loading settings round-trip through CLI validation, generated startup and the IDE', async t => {
  const root = starter(t);
  const project = await openManagedProject(directoryHandle(root));
  const settings = { ...defaults, label:'Preparing the stage', logo:'marker', shared:[],
    scenes:{ starter:{ required:['spritesheet:marker'], optional:[] } } };
  const operation = loadingOperation(project,'starter',settings);
  applyOperation(root,operation);
  const reopened = await openManagedProject(directoryHandle(root));
  assert.deepEqual(reopened.index.loading,settings);
  const generated = fs.readFileSync(path.join(root,'src/generated/registerProject.ts'),'utf8');
  assert.match(generated,/Preparing the stage/);
  assert.match(generated,/spritesheet:marker/);
  assert.throws(()=>applyOperation(root,operation));
  validate(root);
});
