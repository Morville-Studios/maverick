import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { webcrypto } from 'node:crypto';
import { createRequire } from 'node:module';
import { openUiProject, readManagedUILayout, createUILayoutBundle } from '../editor/ui-project.mjs';

const pilot = process.argv[2];
if (!['circus', 'kungfu'].includes(pilot)) throw new Error('Pass circus or kungfu.');
const root = path.resolve('examples', pilot);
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
async function save(layout) {
  let project = await openUiProject(handle(root));
  if (project.index.resources.some(item => item.kind === 'ui' && item.id === layout.id)) await readManagedUILayout(project, layout.id);
  applyOperation(root, createUILayoutBundle(project, layout));
  project = await openUiProject(handle(root));
  assert.deepEqual((await readManagedUILayout(project, layout.id)).layout, layout);
}
if (pilot === 'circus') {
  await save({ schemaVersion: 1, id: 'managed-title', referenceSize: { width: 256, height: 240 }, nodes: [
    { id: 'start', type: 'button', bounds: { x: 28, y: 201, width: 200, height: 18 }, text: 'START / RESTART', command: 'start-run' },
  ] });
  const titles = ['LION & HOOPS', 'TIGHTROPE', 'ROLLING BALL', 'VAULTING HORSE', 'TRAPEZE'];
  await save({ schemaVersion: 1, id: 'managed-stage-select', referenceSize: { width: 256, height: 240 }, nodes: [
    { id: 'heading', type: 'label', bounds: { x: 24, y: 44, width: 208, height: 14 }, text: 'SELECT STAGE' },
    ...titles.map((title, index) => ({ id: `stage-${index + 1}`, type: 'button', bounds: { x: 24, y: 74 + index * 28, width: 208, height: 22 }, text: `STAGE ${index + 1}: ${title}`, command: `start-stage-${index + 1}` })),
  ] });
  await save({ schemaVersion: 1, id: 'managed-results', referenceSize: { width: 256, height: 240 }, nodes: [
    { id: 'name', type: 'text-input', bounds: { x: 52, y: 138, width: 152, height: 22 }, command: 'save-name', maxLength: 10 },
    { id: 'continue', type: 'button', bounds: { x: 47, y: 168, width: 162, height: 20 }, text: 'CONTINUE', command: 'continue' },
  ] });
} else {
  await save({ schemaVersion: 1, id: 'managed-title', referenceSize: { width: 256, height: 240 }, nodes: [
    { id: 'start', type: 'button', bounds: { x: 64, y: 161, width: 128, height: 15 }, text: 'PRESS START', command: 'start-run' },
    { id: 'normal', type: 'button', bounds: { x: 75, y: 146, width: 56, height: 12 }, text: 'NORMAL', command: 'normal-difficulty' },
    { id: 'hard', type: 'button', bounds: { x: 135, y: 146, width: 56, height: 12 }, text: 'HARD', command: 'hard-difficulty' },
    { id: 'difficulty', type: 'label', bounds: { x: 17, y: 148, width: 50, height: 10 }, text: 'DIFFICULTY' },
  ] });
  await save({ schemaVersion: 1, id: 'managed-pause', referenceSize: { width: 256, height: 240 }, nodes: [
    { id: 'overlay', type: 'panel', bounds: { x: 56, y: 98, width: 144, height: 34 } },
    { id: 'heading', type: 'label', bounds: { x: 56, y: 98, width: 144, height: 34 }, text: 'PAUSED' },
  ] });
}
console.log(JSON.stringify({ pilot, layouts: validate(root).index.resources.filter(item => item.kind === 'ui').map(item => item.id) }));
