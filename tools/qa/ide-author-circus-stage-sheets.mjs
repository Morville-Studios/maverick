import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { webcrypto } from 'node:crypto';
import { createRequire } from 'node:module';
import { openSpriteProject, readSpriteSheet, spriteSaveBundle } from '../editor/sprite-project.mjs';

const root = path.resolve('examples/circus');
const require = createRequire(import.meta.url);
const { applyOperation, validate } = require('../../packages/create-maverick/lib/project.cjs');
globalThis.crypto ??= webcrypto;
assert.equal(validate(root).index.schemaVersion, 5);
const sheets = [
  { name: 'crowd', count: 2, cell: [512, 192], pivot: [0, 0] },
  { name: 'walker', count: 4, cell: [96, 96], pivot: [0, 0] },
  { name: 'ball', count: 4, cell: [96, 96], pivot: [0, 0] },
  { name: 'horse', count: 4, cell: [192, 192], pivot: [32, 64] },
  { name: 'monkey', count: 3, cell: [96, 96], pivot: [0, 0] },
  { name: 'trapeze', count: 5, cell: [96, 96], pivot: [0, 0] },
];
function handle(directory) {
  return { async getDirectoryHandle(name) { return handle(path.join(directory, name)); },
    async getFileHandle(name) { const target = path.join(directory, name); return { async getFile() {
      const bytes = fs.readFileSync(target);
      return { name, type: name.endsWith('.png') ? 'image/png' : 'application/json',
        async arrayBuffer() { return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength); },
        async text() { return bytes.toString('utf8'); } };
    } }; } };
}
const authored = [];
for (const item of sheets) {
  const source = fs.readFileSync(path.join(root, 'src/content/spritesheets', `${item.name}.png`));
  assert.equal(source.toString('ascii', 1, 4), 'PNG');
  const width = source.readUInt32BE(16), height = source.readUInt32BE(20);
  assert.equal(width, item.count * item.cell[0]);
  assert.equal(height, item.cell[1]);
  const frames = Array.from({ length: item.count }, (_, index) => ({ id: `frame-${index}`,
    rect: { x: index * item.cell[0], y: 0, width: item.cell[0], height: item.cell[1] },
    pivot: { x: item.pivot[0], y: item.pivot[1] },
    regions: [{ id: 'body', role: 'body', x: 0, y: 0, width: item.cell[0], height: item.cell[1] }] }));
  const sheet = { schemaVersion: 1, id: `${item.name}-managed`, image: { width, height }, renderScale: 0.25, frames };
  const clips = [{ schemaVersion: 1, id: `${item.name}-managed-cycle`, sheet: sheet.id,
    frames: frames.map(frame => frame.id), fps: item.name === 'crowd' ? 2 : 8, loop: true }];
  const file = { name: `${item.name}.png`, type: 'image/png', async arrayBuffer() {
    return source.buffer.slice(source.byteOffset, source.byteOffset + source.byteLength);
  } };
  applyOperation(root, await spriteSaveBundle(await openSpriteProject(handle(root)), sheet, file, clips));
  const reopened = await readSpriteSheet(await openSpriteProject(handle(root)), sheet.id);
  assert.deepEqual(reopened.metadata, sheet);
  assert.deepEqual(reopened.clips, clips);
  authored.push({ id: sheet.id, frames: frames.length });
}
console.log(JSON.stringify({ authored }, null, 2));
