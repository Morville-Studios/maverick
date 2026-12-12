import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { openManagedProject, readManagedScene, createManagedSceneOperation, createManagedObjectOperation, createSceneOperation, selectStartupSceneOperation, duplicateManagedSceneOperation, moveManagedSceneDataOperation, duplicateManagedObjectOperation, moveManagedObjectScriptOperation, deleteManagedResourceOperation } from '../editor/managed-project.mjs';
import { openSpriteProject, readSpriteSheet, spriteSaveBundle } from '../editor/sprite-project.mjs';
import { openMapProject, readManagedMap, createMapSaveBundle, selectSceneMapBundle } from '../editor/map-project.mjs';
import { openUiProject, readManagedUILayout, createUILayoutBundle } from '../editor/ui-project.mjs';
import { createUiTemplate } from '../editor/ui-templates.mjs';
import { renderWizardProject, writeWizardProject } from '../editor/project-wizard-files.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(import.meta.url);
const { applyOperation, validate } = require('../../packages/create-maverick/lib/project.cjs');
const { makePng } = require('../../packages/create-maverick/test/png-fixture.cjs');
globalThis.crypto ??= webcrypto;
const offline = process.argv.includes('--offline') || process.env.MAVERICK_JOURNEY_OFFLINE === '1';
const wizard = process.argv.includes('--wizard');

function directoryHandle(root) {
  return {
    name: path.basename(root),
    async *entries() { for (const name of fs.readdirSync(root)) yield [name, null]; },
    async getDirectoryHandle(name, options = {}) {
      const target = path.join(root, name);
      if (options.create) fs.mkdirSync(target, { recursive: true });
      return directoryHandle(target);
    },
    async getFileHandle(name, options = {}) {
      const target = path.join(root, name);
      if (options.create && !fs.existsSync(target)) fs.writeFileSync(target, '');
      return { async createWritable() { return { async write(bytes) { fs.writeFileSync(target, bytes); }, async close() {} }; }, async getFile() {
        return {
          name, type: name.endsWith('.png') ? 'image/png' : 'application/json',
          async arrayBuffer() { const bytes = fs.readFileSync(target); return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength); },
          async text() { return fs.readFileSync(target, 'utf8'); },
        };
      } };
    },
    async removeEntry(name) {
      const target = path.join(root, name);
      if (fs.statSync(target).isDirectory()) fs.rmdirSync(target);
      else fs.unlinkSync(target);
    },
  };
}

function npm(args, cwd) {
  const cli = process.env.npm_execpath;
  if (!cli || !cli.endsWith('.js')) throw new Error('Run this journey through npm run verify:ide-journey.');
  return execFileSync(process.execPath, [cli, ...args], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
}

const artifacts = path.join(repo, '.artifacts');
fs.mkdirSync(artifacts, { recursive: true });
const root = path.join(fs.mkdtempSync(path.join(artifacts, 'ide-journey-')), 'game');
let stage = 'scaffold';
try {
  console.log(`IDE journey fixture: ${root}`);
  if (wizard) {
    fs.mkdirSync(root);
    const manifest = JSON.parse(fs.readFileSync(path.join(repo, 'tools/editor/new-project-template.json'), 'utf8'));
    await writeWizardProject(directoryHandle(root), renderWizardProject(manifest, { projectName: 'game', projectId: 'journey-game', width: 800, height: 450 }));
  } else execFileSync(process.execPath, [path.join(repo, 'packages/create-maverick/bin/create-maverick.js'), root, '--project-id', 'journey-game', '--width', '800', '--height', '450'], { cwd: repo, stdio: 'pipe' });
  const myGamePath = path.join(root, 'src/game/MyGame.ts');
  const gameBefore = fs.readFileSync(myGamePath);
  const handle = directoryHandle(root);

  stage = 'scene and object operations';
  let project = await openManagedProject(handle);
  applyOperation(root, createManagedSceneOperation(project, 'second'));
  project = await openManagedProject(handle);
  applyOperation(root, createManagedObjectOperation(project, 'new-actor'));
  project = await openManagedProject(handle);
  const scene = await readManagedScene(project, 'second');
  scene.elements.push({ name: 'actor', type: 'new-actor', pos: { x: 80, y: 80 }, size: { width: 32, height: 32, scale: 1 } });
  applyOperation(root, createSceneOperation(project, 'second', scene));
  project = await openManagedProject(handle);
  applyOperation(root, selectStartupSceneOperation(project, 'second'));

  stage = 'sprite authoring';
  const bytes = makePng(32, 32);
  const sheet = { schemaVersion: 1, id: 'tiles', image: { width: 32, height: 32 }, renderScale: 1,
    frames: [{ id: 'grass', rect: { x: 0, y: 0, width: 32, height: 32 }, pivot: { x: 0, y: 0 }, regions: [] }] };
  const image = { name: 'tiles.png', type: 'image/png', async arrayBuffer() { return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength); } };
  applyOperation(root, await spriteSaveBundle(await openSpriteProject(handle), sheet, image, []));

  stage = 'map and scene attachment';
  const map = { schemaVersion: 1, id: 'field', orientation: 'orthogonal', columns: 2, rows: 2, tileWidth: 32, tileHeight: 32,
    origin: { x: 0, y: 0 }, palette: [{ id: 'grass', sprite: 'tiles/grass', solid: false }],
    layers: [{ id: 'ground', visible: true, alpha: 1, collisionEnabled: false, data: ['grass', 'grass', 'grass', 'grass'] }] };
  applyOperation(root, createMapSaveBundle(await openMapProject(handle), map));
  applyOperation(root, selectSceneMapBundle(await openMapProject(handle), 'second', 'field'));

  stage = 'UI authoring';
  const title = createUiTemplate('title', 'title');
  applyOperation(root, createUILayoutBundle(await openUiProject(handle), title));

  stage = 'resource lifecycle';
  project = await openManagedProject(handle);
  applyOperation(root, await duplicateManagedObjectOperation(project, 'new-actor', 'actor-copy'));
  project = await openManagedProject(handle);
  applyOperation(root, await moveManagedObjectScriptOperation(project, 'actor-copy', 'src/content/objects/ActorCopy.ts'));
  project = await openManagedProject(handle);
  applyOperation(root, await duplicateManagedSceneOperation(project, 'second', 'third'));
  project = await openManagedProject(handle);
  applyOperation(root, await moveManagedSceneDataOperation(project, 'third', 'src/content/scenes/third-renamed.scene.json'));
  project = await openManagedProject(handle);
  assert.equal((await readManagedScene(project, 'third')).id, 'third');
  assert.equal(project.index.resources.find(item => item.kind === 'object' && item.id === 'actor-copy').script, 'src/content/objects/ActorCopy.ts');
  applyOperation(root, await deleteManagedResourceOperation(project, 'scene', 'third'));
  project = await openManagedProject(handle);
  applyOperation(root, await deleteManagedResourceOperation(project, 'object', 'actor-copy'));

  stage = 'reopen and check';
  const checked = validate(root);
  assert.equal(checked.index.projectId, 'journey-game');
  assert.equal(checked.index.startupSceneId, 'second');
  assert.equal(checked.index.resources.some(item => item.id === 'third' || item.id === 'actor-copy'), false);
  assert.deepEqual((await readManagedScene(await openManagedProject(handle), 'second')).elements.map(item => item.type), ['new-actor']);
  assert.deepEqual((await readSpriteSheet(await openSpriteProject(handle), 'tiles')).metadata, sheet);
  assert.deepEqual(await readManagedMap(await openMapProject(handle), 'field'), map);
  assert.deepEqual((await readManagedUILayout(await openUiProject(handle), 'title')).layout, title);
  assert.deepEqual(fs.readFileSync(myGamePath), gameBefore, 'resource creation must not edit MyGame.ts');
  assert.match(checked.generated, /getManagedUILayout/);
  assert.match(checked.generated, /getManagedMapData/);
  assert.match(checked.generated, /new-actor/);

  stage = 'pack and install current runtime';
  console.log('Packing current Maverick runtime and installing cached project dependencies...');
  const tarballName = npm(['pack', '--pack-destination', artifacts, '--silent'], repo).trim().split(/\r?\n/).at(-1);
  if (!tarballName?.endsWith('.tgz')) throw new Error('npm pack did not return a tarball.');
  npm(['install', ...(offline ? ['--offline'] : []), '--cache', path.join(artifacts, 'npm-cache'), '--no-audit', '--no-fund', path.join(artifacts, tarballName)], root);

  stage = 'relative-base build';
  console.log('Checking and building generated game...');
  npm(['run', 'build'], root);
  assert.deepEqual(fs.readFileSync(myGamePath), gameBefore, 'build must not edit MyGame.ts');
  const html = fs.readFileSync(path.join(root, 'dist/index.html'), 'utf8');
  assert.match(html, /src="\.\/assets\//);
  assert.ok(fs.readdirSync(path.join(root, 'dist/assets')).some(name => name.endsWith('.js')));
  console.log(`PASS: ${wizard ? 'IDE wizard' : 'CLI scaffold'} → editor bundles → reopen/check → packed runtime → relative build (${root})`);
} catch (error) {
  console.error(`FAIL at ${stage}: ${error.message}`);
  console.error(`Fixture retained for inspection: ${root}`);
  process.exitCode = 1;
}
