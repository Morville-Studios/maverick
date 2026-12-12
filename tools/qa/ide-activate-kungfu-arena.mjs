import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { webcrypto } from 'node:crypto';
import { createRequire } from 'node:module';
import { openManagedProject, readManagedScene, createSceneOperation } from '../editor/managed-project.mjs';

const root = path.resolve('examples/kungfu');
const require = createRequire(import.meta.url);
const { applyOperation, validate } = require('../../packages/create-maverick/lib/project.cjs');
globalThis.crypto ??= webcrypto;
assert.equal(validate(root).index.schemaVersion, 5);
function handle(directory) {
  return { async getDirectoryHandle(name) { return handle(path.join(directory, name)); },
    async getFileHandle(name) { const target = path.join(directory, name); return { async getFile() {
      const bytes = fs.readFileSync(target);
      return { async arrayBuffer() { return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength); } };
    } }; } };
}
const id = 'managed-arena-preview';
const project = await openManagedProject(handle(root));
const scene = await readManagedScene(project, id);
assert.equal(scene.elements.length, 1);
scene.elements = [
  { name: 'lee-spawn', type: 'managed-opponent', pos: { x: 64, y: 191 }, size: { width: 24, height: 48, scale: 1 }, zIndex: 0, state: { kind: 'fighter-spawn' } },
  { name: 'opponent-spawn', type: 'managed-opponent', pos: { x: 168, y: 191 }, size: { width: 24, height: 48, scale: 1 }, zIndex: 0, state: { kind: 'fighter-spawn' } },
  { name: 'arena-bounds', type: 'managed-opponent', pos: { x: 35, y: 0 }, size: { width: 187, height: 240, scale: 1 }, zIndex: 0, state: { kind: 'arena-bounds' } },
];
applyOperation(root, createSceneOperation(project, id, scene));
assert.deepEqual(await readManagedScene(await openManagedProject(handle(root)), id), scene);
console.log(JSON.stringify({ scene: id, markers: scene.elements.map(item => item.name) }));
