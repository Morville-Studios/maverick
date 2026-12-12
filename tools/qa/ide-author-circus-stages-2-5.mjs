import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { webcrypto } from 'node:crypto';
import { createRequire } from 'node:module';
import { openManagedProject, readManagedScene } from '../editor/managed-project.mjs';

const root = path.resolve('examples/circus');
const require = createRequire(import.meta.url);
const { applyOperation, revision, validate } = require('../../packages/create-maverick/lib/project.cjs');
globalThis.crypto ??= webcrypto;
const hazard = (name, x, y, width, height, state) => ({ name, type: 'managed-stage-hazard',
  pos: { x, y }, size: { width, height, scale: 1 }, zIndex: 0, state });
const springs = [
  [240, 156, 32], [460, 156, 32], [545, 156, 32], [760, 142, 64],
  [980, 156, 64], [1180, 156, 32], [1265, 142, 32], [1460, 156, 64],
  [1700, 156, 32], [1785, 156, 32], [2020, 142, 64], [2260, 156, 64],
  [2480, 156, 32], [2565, 142, 32], [2780, 156, 64], [2980, 156, 32],
];
const layouts = {
  stage2: [hazard('monkey-spawn', 24, 110, 24, 24, { kind: 'monkey-spawn', interval: 1.7, spacing: 24 })],
  stage3: [hazard('start-ball', 40, 180, 24, 24, { kind: 'ball', vx: -22, scored: true }),
    ...[150, 270, 390].map((x, i) => hazard(`ball-${i + 1}`, x, 180, 24, 24, { kind: 'ball', vx: -42, scored: false }))],
  stage4: springs.map(([x, y, width], i) => hazard(`spring-${i + 1}`, x, y, width, 16, { kind: 'spring' })),
  stage5: Array.from({ length: 20 }, (_, i) => hazard(`rope-${i + 1}`, 110 + i * 155, 42, 24, 108,
    { kind: 'rope', length: 108, phase: i * 0.9, amplitude: 0.62 })),
};
function handle(directory) {
  return { async getDirectoryHandle(name) { return handle(path.join(directory, name)); },
    async getFileHandle(name) { const target = path.join(directory, name); return { async getFile() {
      const bytes = fs.readFileSync(target);
      return { async arrayBuffer() { return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength); } };
    } }; } };
}
const authored = [];
for (const [id, elements] of Object.entries(layouts)) {
  const index = validate(root).index;
  assert.equal(index.schemaVersion, 5);
  const scene = index.resources.find(item => item.kind === 'scene' && item.id === id);
  assert.ok(scene?.script && !scene.data, `${id} must be a script-only scene before authoring.`);
  const dataPath = `src/content/scenes/${id}.scene.json`;
  assert.ok(!fs.existsSync(path.join(root, dataPath)));
  const data = { version: 1, id, depthSort: false, elements };
  const next = structuredClone(index);
  next.resources.find(item => item.kind === 'scene' && item.id === id).data = dataPath;
  applyOperation(root, { schemaVersion: 2, expectedRevision: revision(root), expectedFiles: { [dataPath]: null }, index: next,
    writes: [{ path: dataPath, contentBase64: Buffer.from(JSON.stringify(data, null, 2) + '\n').toString('base64') }], deletes: [] });
  assert.deepEqual(await readManagedScene(await openManagedProject(handle(root)), id), data);
  authored.push({ id, elements: elements.length });
}
console.log(JSON.stringify({ authored }, null, 2));
