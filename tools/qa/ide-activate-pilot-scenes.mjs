import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash, webcrypto } from 'node:crypto';
import { createRequire } from 'node:module';
import { openManagedProject, readManagedScene } from '../editor/managed-project.mjs';

const pilot = process.argv[2];
if (pilot !== 'circus') throw new Error('Pass circus.');
const root = path.resolve('examples', pilot);
const require = createRequire(import.meta.url);
const { applyOperation, revision, validate } = require('../../packages/create-maverick/lib/project.cjs');
globalThis.crypto ??= webcrypto;
const index = validate(root).index;
assert.equal(index.schemaVersion, 5);
const scene = index.resources.find(item => item.kind === 'scene' && item.id === 'stage1');
assert.ok(scene?.script && !scene.data, 'Stage 1 must still be an unconverted scripted scene.');
const dataPath = 'src/content/scenes/stage1.scene.json';
assert.ok(!fs.existsSync(path.join(root, dataPath)));
const positions = [310, 620, 930, 1240, 1550, 1860, 2170, 2480, 2790, 3020];
const data = { version: 1, id: 'stage1', depthSort: false, elements: positions.map((x, index) => ({
  name: `pot-${index + 1}`, type: 'managed-stage-hazard', pos: { x, y: 172 },
  size: { width: 24, height: 32, scale: 1 }, zIndex: 0, state: { kind: 'pot' },
})) };
const next = structuredClone(index);
next.resources.find(item => item.kind === 'scene' && item.id === 'stage1').data = dataPath;
applyOperation(root, { schemaVersion: 2, expectedRevision: revision(root), expectedFiles: { [dataPath]: null }, index: next,
  writes: [{ path: dataPath, contentBase64: Buffer.from(JSON.stringify(data, null, 2) + '\n').toString('base64') }], deletes: [] });
function handle(directory) {
  return { async getDirectoryHandle(name) { return handle(path.join(directory, name)); },
    async getFileHandle(name) { const target = path.join(directory, name); return { async getFile() {
      const bytes = fs.readFileSync(target);
      return { async arrayBuffer() { return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength); } };
    } }; } };
}
const reopened = await readManagedScene(await openManagedProject(handle(root)), 'stage1');
assert.deepEqual(reopened, data);
assert.equal(createHash('sha256').update(fs.readFileSync(path.join(root, dataPath))).digest('hex').length, 64);
console.log(JSON.stringify({ pilot, scene: data.id, hazards: data.elements.length }));
