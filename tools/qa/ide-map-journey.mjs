import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { openManagedProject, createManagedSceneOperation, createSceneOperation, readManagedScene, selectStartupSceneOperation } from '../editor/managed-project.mjs';
import { openSpriteProject, readSpriteSheet, spriteSaveBundle } from '../editor/sprite-project.mjs';
import { openMapProject, readManagedMap, createMapSaveBundle, selectSceneMapBundle } from '../editor/map-project.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(import.meta.url);
const { applyOperation, validate, planUpgrade } = require('../../packages/create-maverick/lib/project.cjs');
const { makePng } = require('../../packages/create-maverick/test/png-fixture.cjs');
const { ManagedTileMap } = require('../../dist/cjs/index.js');
globalThis.crypto ??= webcrypto;
const offline = process.env.MAVERICK_JOURNEY_OFFLINE === '1';

function directoryHandle(root) {
  return {
    async getDirectoryHandle(name) { return directoryHandle(path.join(root, name)); },
    async getFileHandle(name) {
      const target = path.join(root, name);
      return { async getFile() {
        return { name, type: name.endsWith('.png') ? 'image/png' : 'application/json',
          async arrayBuffer() { const bytes = fs.readFileSync(target); return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength); },
          async text() { return fs.readFileSync(target, 'utf8'); } };
      } };
    },
  };
}

function npm(args, cwd) {
  const cli = process.env.npm_execpath;
  if (!cli?.endsWith('.js')) throw new Error('Run through npm run verify:ide-map.');
  return execFileSync(process.execPath, [cli, ...args], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
}

function sheet(id, tileWidth, tileHeight) {
  return { schemaVersion: 1, id, image: { width: tileWidth * 2, height: tileHeight }, renderScale: 1,
    frames: ['ground', 'solid'].map((frameId, index) => ({ id: frameId,
      rect: { x: index * tileWidth, y: 0, width: tileWidth, height: tileHeight },
      pivot: { x: 0, y: 0 }, regions: [] })) };
}

function map(id, orientation, sheetId, tileWidth, tileHeight, origin) {
  return { schemaVersion: 1, id, orientation, columns: 3, rows: 2, tileWidth, tileHeight, origin,
    palette: [
      { id: 'ground', sprite: `${sheetId}/ground`, solid: false },
      { id: 'solid', sprite: `${sheetId}/solid`, solid: true },
    ],
    layers: [
      { id: 'ground', visible: true, alpha: 1, collisionEnabled: false, data: Array(6).fill('ground') },
      { id: 'obstacles', visible: true, alpha: 1, collisionEnabled: true, data: [null, 'solid', null, null, null, null] },
    ] };
}

const artifacts = path.join(repo, '.artifacts');
fs.mkdirSync(artifacts, { recursive: true });
const root = path.join(fs.mkdtempSync(path.join(artifacts, 'ide-map-')), 'game');
let stage = 'scaffold';
try {
  console.log(`Map pilot fixture: ${root}`);
  execFileSync(process.execPath, [path.join(repo, 'packages/create-maverick/bin/create-maverick.js'), root, '--project-id', 'map-pilot'], { cwd: repo, stdio: 'pipe' });
  const handle = directoryHandle(root);
  const sheets = [sheet('orth-tiles', 32, 32), sheet('iso-tiles', 64, 32)];

  stage = 'author tile sheets';
  for (const authored of sheets) {
    const bytes = makePng(authored.image.width, authored.image.height);
    const image = { name: `${authored.id}.png`, type: 'image/png', async arrayBuffer() { return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength); } };
    applyOperation(root, await spriteSaveBundle(await openSpriteProject(handle), authored, image, []));
    assert.deepEqual((await readSpriteSheet(await openSpriteProject(handle), authored.id)).metadata, authored);
  }

  stage = 'author and check maps';
  const maps = [
    map('orth-world', 'orthogonal', 'orth-tiles', 32, 32, { x: 32, y: 40 }),
    map('iso-world', 'isometric', 'iso-tiles', 64, 32, { x: 320, y: 40 }),
  ];
  for (const authored of maps) {
    applyOperation(root, createMapSaveBundle(await openMapProject(handle), authored));
    assert.deepEqual(await readManagedMap(await openMapProject(handle), authored.id), authored);
    const runtime = new ManagedTileMap(authored);
    const point = runtime.tileToWorld(1, 1);
    assert.deepEqual(runtime.worldToTile(point.x, point.y), { x: 1, y: 1 });
    assert.equal(runtime.isWalkable(0, 0), true);
    assert.equal(runtime.isWalkable(1, 0), false);
    assert.equal(runtime.isWalkable(-1, 0), false);
    runtime.dispose();
  }
  assert.deepEqual(new ManagedTileMap(maps[0]).worldToTile(64, 40), { x: 1, y: 0 }, 'orthogonal shared edge belongs to next cell');
  assert.deepEqual(new ManagedTileMap(maps[1]).worldToTile(352, 56), { x: 1, y: 0 }, 'isometric shared edge belongs to projected cell');

  const beforeIndex = fs.readFileSync(path.join(root, 'maverick.project.json'));
  const beforeGenerated = fs.readFileSync(path.join(root, 'src/generated/registerProject.ts'));
  const invalid = map('invalid', 'isometric', 'iso-tiles', 64, 32, { x: 320, y: 40 });
  invalid.palette[0].sprite = 'iso-tiles/missing';
  const invalidBundle = createMapSaveBundle(await openMapProject(handle), invalid);
  assert.throws(() => applyOperation(root, invalidBundle), /missing frame/);
  assert.deepEqual(fs.readFileSync(path.join(root, 'maverick.project.json')), beforeIndex);
  assert.deepEqual(fs.readFileSync(path.join(root, 'src/generated/registerProject.ts')), beforeGenerated);

  stage = 'attach maps and place indexed objects';
  let project = await openManagedProject(handle);
  const markerScript = project.index.resources.find(item => item.kind === 'object' && item.id === 'marker').script;
  const markerBytes = fs.readFileSync(path.join(root, markerScript));
  const markerSource = markerBytes.toString('utf8');
  assert.match(markerSource, /#00d4ff/);
  applyOperation(root, { schemaVersion: 2, expectedRevision: project.revision,
    expectedFiles: { [markerScript]: createHash('sha256').update(markerBytes).digest('hex') }, index: project.index,
    writes: [{ path: markerScript, contentBase64: Buffer.from(markerSource.replace('#00d4ff', '#ff00ff')).toString('base64') }], deletes: [] });
  for (const authored of maps) {
    const sceneId = authored.orientation === 'isometric' ? 'iso-scene' : 'orth-scene';
    project = await openManagedProject(handle);
    applyOperation(root, createManagedSceneOperation(project, sceneId));
    project = await openManagedProject(handle);
    const scene = await readManagedScene(project, sceneId);
    const world = new ManagedTileMap(authored).tileToWorld(1, 1);
    scene.depthSort = true;
    scene.elements.push({ name: `${sceneId}-marker`, type: 'marker', pos: world,
      size: { width: 32, height: 32, scale: 1 }, zIndex: 1 });
    applyOperation(root, createSceneOperation(project, sceneId, scene));
    applyOperation(root, selectSceneMapBundle(await openMapProject(handle), sceneId, authored.id));
    project = await openManagedProject(handle);
    assert.deepEqual((await readManagedScene(project, sceneId)).elements[0].pos, world);
    assert.equal(project.index.resources.find(item => item.kind === 'scene' && item.id === sceneId).mapId, authored.id);
  }
  project = await openManagedProject(handle);
  applyOperation(root, selectStartupSceneOperation(project, 'iso-scene'));
  const mapProject = await openMapProject(handle);
  assert.throws(() => selectSceneMapBundle(mapProject, 'iso-scene', 'missing'), /Unknown managed map/);
  const checked = validate(root);
  assert.equal(checked.index.startupSceneId, 'iso-scene');
  assert.match(checked.generated, /getManagedMapData/);
  assert.deepEqual((await readManagedScene(await openManagedProject(handle), 'iso-scene')).elements.map(item => item.type), ['marker']);

  stage = 'packed runtime and built game';
  const tarball = npm(['pack', '--pack-destination', artifacts, '--silent'], repo).trim().split(/\r?\n/).at(-1);
  if (!tarball?.endsWith('.tgz')) throw new Error('npm pack did not return a tarball.');
  npm(['install', ...(offline ? ['--offline'] : []), '--cache', path.join(artifacts, 'npm-cache'), '--no-audit', '--no-fund', path.join(artifacts, tarball)], root);
  npm(['run', 'build'], root);
  const html = fs.readFileSync(path.join(root, 'dist/index.html'), 'utf8');
  assert.match(html, /src="\.\/assets\//);
  stage = 'explicit v5 upgrade and raised-map authoring';
  while (validate(root).index.schemaVersion < 5) applyOperation(root, planUpgrade(root), { upgrade: true });
  let raisedProject = await openMapProject(handle);
  const raised = { ...await readManagedMap(raisedProject, 'iso-world'), schemaVersion: 2,
    elevationStepPixels: 16, elevationSteps: [0, 1, 0, 0, 0, 0],
    cliffFaceFrames: { west: 'iso-tiles/solid', east: 'iso-tiles/solid' } };
  raised.layers = raised.layers.map(layer => ({ ...layer, pass: 'ground' }));
  applyOperation(root, createMapSaveBundle(raisedProject, raised));
  assert.deepEqual(await readManagedMap(await openMapProject(handle), 'iso-world'), raised);
  const objectPath = 'src/content/objects/marker.object.json';
  project = await openManagedProject(handle);
  const objectIndex = structuredClone(project.index);
  const marker = objectIndex.resources.find(item => item.kind === 'object' && item.id === 'marker');
  marker.format = 'maverick-object-v1'; marker.data = objectPath;
  const definition = { schemaVersion: 1, id: 'marker', visualHeight: 48, footprint: [
    { dx: 0, dy: 0, solid: true, interaction: false },
    { dx: 1, dy: 0, solid: false, interaction: true },
    { dx: 1, dy: 1, solid: true, interaction: false },
  ] };
  applyOperation(root, { schemaVersion: 2, expectedRevision: project.revision,
    expectedFiles: { [objectPath]: null }, index: objectIndex,
    writes: [{ path: objectPath, contentBase64: Buffer.from(JSON.stringify(definition)).toString('base64') }], deletes: [] });
  project = await openManagedProject(handle);
  const raisedScene = await readManagedScene(project, 'iso-scene');
  raisedScene.version = 2;
  raisedScene.elements[0].gridPlacement = { col: 1, row: 0, quarterTurns: 1 };
  applyOperation(root, createSceneOperation(project, 'iso-scene', raisedScene));
  const runtimeRaised = new ManagedTileMap(raised);
  assert.deepEqual(runtimeRaised.worldToTile(352, 56), { x: 1, y: 0 });
  assert.deepEqual(runtimeRaised.groundAnchor(1, 0), { x: 352, y: 56 });
  assert.equal(runtimeRaised.isWalkable(1, 0), false);
  runtimeRaised.dispose();
  assert.match(validate(root).generated, /scene.registerObjectDefinition/);
  stage = 'packed raised-map build';
  npm(['run', 'build'], root);
  assert.match(fs.readFileSync(path.join(root, 'dist/index.html'), 'utf8'), /src="\.\/assets\//);
  console.log(`PASS: flat maps and opt-in raised v2 map → rotated footprint → reopen/check → packed relative build (${root})`);
} catch (error) {
  console.error(`FAIL at ${stage}: ${error.message}`);
  console.error(`Fixture retained for inspection: ${root}`);
  process.exitCode = 1;
}
