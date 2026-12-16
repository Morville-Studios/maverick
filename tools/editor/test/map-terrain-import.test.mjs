import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { validateTerrainRules, paintTerrain, eraseTerrain, normalizeTerrain } from '../map-terrain.mjs';
import { importTiledMap, importLDtkMap, roundTripTiledMap, roundTripLDtkMap } from '../map-import.mjs';
import { openMapProject, readManagedMap, createMapSaveBundle } from '../map-project.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const require = createRequire(import.meta.url);
const { applyOperation, validate } = require('../../../packages/create-maverick/lib/project.cjs');
function folder(root) { return {
  async getDirectoryHandle(name) { return folder(path.join(root, name)); },
  async getFileHandle(name) { return { async getFile() { const bytes = fs.readFileSync(path.join(root, name)); return {
    async arrayBuffer() { return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength); }, async text() { return bytes.toString('utf8'); },
  }; } }; },
}; }

const variants = () => Object.fromEntries(Array.from({ length: 16 }, (_, mask) => [String(mask), `edge-${mask}`]));
const map = () => ({ schemaVersion: 1, id: 'field', orientation: 'orthogonal', columns: 3, rows: 2, tileWidth: 32, tileHeight: 32,
  origin: { x: 0, y: 0 }, palette: [{ id: 'grass', sprite: 'grass', solid: false }, ...Array.from({ length: 16 }, (_, mask) => ({ id: `edge-${mask}`, sprite: 'grass', solid: false }))],
  layers: [{ id: 'ground', visible: true, alpha: 1, collisionEnabled: false, data: Array(6).fill(null) }],
  terrainRules: [{ id: 'shore', variants: variants() }] });

test('terrain rules resolve neighbor masks, erase, and preserve checked save data', () => {
  const initial = map(); validateTerrainRules(initial);
  const one = paintTerrain(initial, 0, 'shore', 0, 0);
  const two = paintTerrain(one, 0, 'shore', 1, 0);
  assert.equal(two.layers[0].data[0], 'edge-2');
  assert.equal(two.layers[0].data[1], 'edge-8');
  assert.equal(initial.layers[0].data[0], null, 'painting must leave undo input unchanged');
  const erased = eraseTerrain(two, 0, 1, 0);
  assert.equal(erased.layers[0].data[0], 'edge-0');
  assert.equal(erased.layers[0].data[1], null);
  const direct = structuredClone(initial); direct.layers[0].data[0] = 'edge-0'; direct.layers[0].data[1] = 'edge-0';
  assert.deepEqual(normalizeTerrain(direct, 0).layers[0].data.slice(0, 2), ['edge-2', 'edge-8']);
  const project = { index: { schemaVersion: 3, projectId: 'terrain-test', resources: [] }, revision: 'a'.repeat(64), mapRevisions: new Map() };
  const bundle = createMapSaveBundle(project, two);
  const saved = JSON.parse(Buffer.from(bundle.writes[0].contentBase64, 'base64').toString('utf8'));
  assert.deepEqual(saved.terrainRules, two.terrainRules);
  assert.deepEqual(saved.layers[0].data, two.layers[0].data);
});

test('terrain rules reject missing masks, palette references and ambiguous membership', () => {
  const invalid = map(); delete invalid.terrainRules[0].variants['15'];
  assert.throws(() => validateTerrainRules(invalid), /16 neighbor masks/);
  invalid.terrainRules[0].variants['15'] = 'missing';
  assert.throws(() => validateTerrainRules(invalid), /palette tile/);
  invalid.terrainRules[0].variants['15'] = 'edge-15';
  invalid.terrainRules.push({ id: 'other', variants: Object.fromEntries(Array.from({ length: 16 }, (_, i) => [String(i), 'edge-1'])) });
  assert.throws(() => validateTerrainRules(invalid), /belongs to both/);
});

test('managed project checker accepts terrain rules and rejects invalid checked replacements before writing', async t => {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'maverick-terrain-check-'));
  t.after(() => { if (!path.resolve(parent).startsWith(path.resolve(os.tmpdir()) + path.sep)) throw new Error('Unsafe cleanup'); fs.rmSync(parent, { recursive: true, force: true }); });
  const root = path.join(parent, 'game');
  execFileSync(process.execPath, [path.join(repo, 'packages/create-maverick/bin/create-maverick.js'), root], { cwd: repo });
  let project = await openMapProject(folder(root));
  applyOperation(root, createMapSaveBundle(project, map()));
  assert.equal(validate(root).index.resources.some(item => item.kind === 'map' && item.id === 'field'), true);
  const file = path.join(root, 'src/content/maps/field.map.json');
  const before = fs.readFileSync(file);
  project = await openMapProject(folder(root));
  await readManagedMap(project, 'field');
  const bad = map(); bad.terrainRules[0].variants['3'] = 'missing';
  const invalidBundle = createMapSaveBundle(project, map());
  invalidBundle.writes[0].contentBase64 = Buffer.from(JSON.stringify(bad)).toString('base64');
  assert.throws(() => applyOperation(root, invalidBundle), /terrain.*palette tile|terrain.*unknown palette tile/i);
  assert.deepEqual(fs.readFileSync(file), before);
});

test('finite Tiled TMJ imports layers with explicit palette mappings and diagnoses unsupported data', () => {
  const source = { type: 'map', orientation: 'orthogonal', width: 2, height: 2, tilewidth: 32, tileheight: 32,
    layers: [{ type: 'objectgroup', name: 'Actors', objects: [] }, { type: 'tilelayer', name: 'Ground', data: [1, 0, 2, 1], visible: true, opacity: 0.8 }] };
  const result = importTiledMap(map(), source, { '1': 'grass', '2': 'edge-0' });
  assert.deepEqual(result.map.layers[0].data, ['grass', null, 'edge-0', 'grass']);
  assert.equal(result.map.columns, 2); assert.equal(result.warnings.length, 1);
  assert.throws(() => importTiledMap(map(), source, { '1': 'grass' }), /source tile 2 needs a mapping/);
  assert.throws(() => importTiledMap(map(), { ...source, infinite: true }, { '1': 'grass', '2': 'edge-0' }), /Infinite/);
  assert.throws(() => importTiledMap(map(), { ...source, layers: [{ type: 'tilelayer', name: 'Bad', data: [0x80000001, 0, 0, 0] }] }, {}), /flipped or rotated/);
});

test('embedded LDtk level imports tile and int-grid layers in world draw order', () => {
  const source = { layerInstances: [
    { __identifier: 'Collision', __gridSize: 32, __cWid: 2, __cHei: 2, intGridCsv: [0, 2, 0, 0] },
    { __identifier: 'Ground', __gridSize: 32, __cWid: 2, __cHei: 2, gridTiles: [{ px: [0, 0], t: 0 }, { px: [32, 0], t: 1 }] },
  ] };
  const result = importLDtkMap(map(), source, { '1': 'grass', '2': 'edge-0' });
  assert.deepEqual(result.map.layers.map(layer => layer.id), ['ground', 'collision']);
  assert.deepEqual(result.map.layers[0].data, ['grass', 'edge-0', null, null]);
  assert.deepEqual(result.map.layers[1].data, [null, 'edge-0', null, null]);
  assert.throws(() => importLDtkMap(map(), { levels: [{ externalRelPath: 'x' }] }, {}), /embedded layerInstances/);
  assert.throws(() => importLDtkMap(map(), { layerInstances: [{ ...source.layerInstances[1], gridTiles: [{ px: [1, 0], t: 0 }] }] }, { '1': 'grass' }), /position or ID/);
});

test('Tiled round-trip patches supported cells and preserves source-only layers', () => {
  const source = { type: 'map', orientation: 'orthogonal', width: 3, height: 2, tilewidth: 32, tileheight: 32,
    tilesets: [{ firstgid: 1, source: 'art.tsx' }], layers: [
      { type: 'tilelayer', name: 'Ground', data: [1, 0, 0, 0, 0, 0] },
      { type: 'objectgroup', name: 'Spawn', objects: [{ id: 4, x: 12, y: 18 }] },
    ] };
  const edited = importTiledMap(map(), source, { '1': 'grass', '2': 'edge-0' }).map;
  edited.layers[0].data[1] = 'edge-0';
  const exported = roundTripTiledMap(edited, source, { '1': 'grass', '2': 'edge-0' });
  assert.deepEqual(exported.layers[0].data, [1, 2, 0, 0, 0, 0]);
  assert.deepEqual(exported.layers[1], source.layers[1]);
  assert.deepEqual(exported.tilesets, source.tilesets);
  assert.deepEqual(source.layers[0].data, [1, 0, 0, 0, 0, 0]);
  assert.throws(() => roundTripTiledMap({ ...edited, columns: 4 }, source, { '1': 'grass', '2': 'edge-0' }), /geometry/);
  assert.throws(() => roundTripTiledMap(edited, source, { '1': 'grass', '2': 'grass' }), /multiple source IDs/);
});

test('LDtk round-trip rewrites tile and int-grid cells while retaining entities', () => {
  const source = { layerInstances: [
    { __identifier: 'Entities', __gridSize: 32, __cWid: 2, __cHei: 2, entityInstances: [{ __identifier: 'Player' }] },
    { __identifier: 'Collision', __gridSize: 32, __cWid: 2, __cHei: 2, intGridCsv: [0, 2, 0, 0] },
    { __identifier: 'Ground', __gridSize: 32, __cWid: 2, __cHei: 2, gridTiles: [{ px: [0, 0], t: 0, custom: 'keep' }] },
  ] };
  const mapping = { '1': 'grass', '2': 'edge-0' };
  const edited = importLDtkMap(map(), source, mapping).map;
  edited.layers[0].data[1] = 'edge-0';
  edited.layers[1].data[0] = 'grass';
  const exported = roundTripLDtkMap(edited, source, mapping);
  assert.deepEqual(exported.layerInstances[0], source.layerInstances[0]);
  assert.equal(exported.layerInstances[2].gridTiles[0].custom, 'keep');
  assert.deepEqual(exported.layerInstances[2].gridTiles.map(tile => tile.t), [0, 1]);
  assert.deepEqual(exported.layerInstances[1].intGridCsv, [1, 2, 0, 0]);
  assert.deepEqual(importLDtkMap(map(), exported, mapping).map.layers.map(layer => layer.data), edited.layers.map(layer => layer.data));
});
