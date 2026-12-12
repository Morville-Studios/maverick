import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { openMapProject, readManagedMap, createMapSaveBundle, selectSceneMapBundle, stampSceneObject, createStampedSceneBundle } from '../map-project.mjs';
import { readManagedScene } from '../managed-project.mjs';
import { openObjectProject, createObjectFootprintBundle } from '../object-project.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const require = createRequire(import.meta.url);
const { applyOperation, planUpgrade, validate } = require('../../../packages/create-maverick/lib/project.cjs');

function folder(root) {
  return {
    async getDirectoryHandle(name) { return folder(path.join(root, name)); },
    async getFileHandle(name) { return { async getFile() {
      const bytes = fs.readFileSync(path.join(root, name));
      return { async arrayBuffer() { return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength); }, async text() { return bytes.toString('utf8'); } };
    } }; },
  };
}
function fixture(t) {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'maverick-map-stamp-'));
  const root = path.join(parent, 'stamp-game');
  t.after(() => { if (!path.resolve(parent).startsWith(path.resolve(os.tmpdir()) + path.sep)) throw new Error('Unsafe fixture cleanup'); fs.rmSync(parent, { recursive: true, force: true }); });
  execFileSync(process.execPath, [path.join(repo, 'packages/create-maverick/bin/create-maverick.js'), root], { cwd: repo });
  return root;
}

const mapData = { schemaVersion: 1, id: 'field', orientation: 'orthogonal', columns: 2, rows: 2,
  tileWidth: 32, tileHeight: 32, origin: { x: 0, y: 0 },
  palette: [{ id: 'grass', sprite: 'legacy-grass', solid: false }],
  layers: [{ id: 'ground', visible: true, alpha: 1, collisionEnabled: false, data: ['grass', 'grass', 'grass', 'grass'] }] };

test('Map Studio object stamp exports a checked scene and reopens at the runtime cell anchor', async t => {
  const root = fixture(t);
  let project = await openMapProject(folder(root));
  applyOperation(root, createMapSaveBundle(project, mapData));
  project = await openMapProject(folder(root));
  applyOperation(root, selectSceneMapBundle(project, 'starter', 'field'));
  project = await openMapProject(folder(root));
  const map = await readManagedMap(project, 'field');
  const source = await readManagedScene(project, 'starter');
  const first = stampSceneObject(project, source, map, 'marker', 1, 1);
  const second = stampSceneObject(project, first, map, 'marker', 1, 1);
  assert.equal(first.elements.at(-1).name, 'marker-1-1');
  assert.equal(second.elements.at(-1).name, 'marker-1-1-2');
  assert.deepEqual(second.elements.at(-1).pos, { x: 48, y: 48 });
  assert.equal(source.elements.length, 1, 'staging leaves the opened scene intact');
  assert.throws(() => stampSceneObject(project, source, map, 'missing', 0, 0), /no SceneSerializer factory/);
  assert.throws(() => stampSceneObject(project, source, map, 'marker', 2, 0), /outside map/);
  applyOperation(root, createStampedSceneBundle(project, second));
  assert.equal(validate(root).index.resources.find(item => item.id === 'starter').mapId, 'field');
  const reopened = await openMapProject(folder(root));
  const saved = await readManagedScene(reopened, 'starter');
  assert.deepEqual(saved.elements.slice(-2), second.elements.slice(-2));
  const stale = createStampedSceneBundle(reopened, stampSceneObject(reopened, saved, map, 'marker', 0, 0));
  fs.writeFileSync(path.join(root, 'src/content/scenes/starter.scene.json'), JSON.stringify({ ...saved, depthSort: true }));
  assert.throws(() => applyOperation(root, stale), /Project file changed/);
});

test('v5 footprint stamp promotes scene to v2 and rejects out-of-bounds placement', async t => {
  const root = fixture(t);
  while (validate(root).index.schemaVersion < 5) applyOperation(root, planUpgrade(root), { upgrade: true });
  let project = await openMapProject(folder(root));
  applyOperation(root, createMapSaveBundle(project, mapData));
  project = await openMapProject(folder(root));
  applyOperation(root, selectSceneMapBundle(project, 'starter', 'field'));
  const definition = { schemaVersion: 1, id: 'marker', footprint: [
    { dx: 0, dy: 0, solid: true, interaction: false }, { dx: 1, dy: 0, solid: true, interaction: false },
  ] };
  const objectProject = await openObjectProject(folder(root));
  applyOperation(root, createObjectFootprintBundle(objectProject, 'marker', definition));
  project = await openMapProject(folder(root));
  const map = await readManagedMap(project, 'field');
  const scene = await readManagedScene(project, 'starter');
  assert.throws(() => stampSceneObject(project, scene, map, 'marker', 1, 0, definition), /Footprint.*outside/);
  const stamped = stampSceneObject(project, scene, map, 'marker', 0, 0, definition);
  assert.equal(stamped.version, 2);
  assert.deepEqual(stamped.elements.at(-1).gridPlacement, { col: 0, row: 0, quarterTurns: 0 });
  applyOperation(root, createStampedSceneBundle(project, stamped));
  assert.equal(validate(root).index.schemaVersion, 5);
  const reopened = await openMapProject(folder(root));
  assert.equal((await readManagedScene(reopened, 'starter')).elements.at(-1).name, 'marker-0-0');
});
