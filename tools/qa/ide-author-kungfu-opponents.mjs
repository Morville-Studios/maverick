import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { webcrypto } from 'node:crypto';
import { createRequire } from 'node:module';
import { openSpriteProject, readSpriteSheet, spriteSaveBundle } from '../editor/sprite-project.mjs';

const root = path.resolve('examples/kungfu');
const require = createRequire(import.meta.url);
const { applyOperation, validate } = require('../../packages/create-maverick/lib/project.cjs');
globalThis.crypto ??= webcrypto;
assert.equal(validate(root).index.schemaVersion, 5);
const pivots = {
  wang: [145, 145, 155, 155, 100, 100, 124, 100, 116],
  tao: [150, 130, 130, 125, 125, 95, 95, 115, 115],
  chen: [112, 100, 105, 150, 105, 105, 88, 85, 115],
  lang: [144, 104, 100, 100, 100, 102, 102, 122, 122],
  mu: [130, 135, 130, 95, 95, 105, 105, 115, 115],
};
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
for (const [name, offsets] of Object.entries(pivots)) {
  const source = fs.readFileSync(path.join(root, 'src/content/spritesheets', `${name}.png`));
  assert.equal(source.toString('ascii', 1, 4), 'PNG');
  const width = source.readUInt32BE(16), height = source.readUInt32BE(20);
  assert.equal(height, 224);
  assert.ok(width === 2016 || width === 2240);
  const frames = offsets.map((pivot, index) => ({ id: `pose-${index}`,
    rect: { x: index * 224, y: 0, width: 224, height: 224 }, pivot: { x: pivot, y: 192 },
    regions: [{ id: 'body', role: 'body', x: 58, y: 20, width: 108, height: 180 },
      { id: 'hurt', role: 'hurt', x: 52, y: 16, width: 120, height: 188 },
      ...([4, 6].includes(index) ? [{ id: 'hit', role: 'hit', x: 150, y: 65, width: 74, height: 54 }] : [])] }));
  if (width === 2240) frames.push({ id: 'projectile', rect: { x: 9 * 224, y: 0, width: 224, height: 224 },
    pivot: { x: name === 'chen' ? 112 : 96, y: name === 'chen' ? 112 : 96 },
    regions: [{ id: 'body', role: 'body', x: 70, y: 70, width: 84, height: 84 }] });
  const sheet = { schemaVersion: 1, id: `${name}-managed`, image: { width, height }, renderScale: 0.375, frames };
  const clips = [
    { schemaVersion: 1, id: `${name}-managed-idle`, sheet: sheet.id, frames: ['pose-0', 'pose-1'], fps: 8, loop: true },
    { schemaVersion: 1, id: `${name}-managed-attack`, sheet: sheet.id, frames: ['pose-2', 'pose-4', 'pose-6'], fps: 12, loop: false },
  ];
  const file = { name: `${name}.png`, type: 'image/png', async arrayBuffer() {
    return source.buffer.slice(source.byteOffset, source.byteOffset + source.byteLength);
  } };
  applyOperation(root, await spriteSaveBundle(await openSpriteProject(handle(root)), sheet, file, clips));
  const reopened = await readSpriteSheet(await openSpriteProject(handle(root)), sheet.id);
  assert.deepEqual(reopened.metadata, sheet);
  assert.deepEqual(reopened.clips.map(item => item.id).sort(), clips.map(item => item.id).sort());
  authored.push({ id: sheet.id, frames: frames.length, clips: clips.length });
}
console.log(JSON.stringify({ authored }, null, 2));
