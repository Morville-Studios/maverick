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
for (const name of ['lee', 'wang', 'tao', 'chen', 'lang', 'mu']) {
  const id = `${name}-managed`;
  const project = await openSpriteProject(handle(root));
  const { metadata, clips } = await readSpriteSheet(project, id);
  const sheet = structuredClone(metadata);
  for (const [pose, frame] of sheet.frames.entries()) {
    if (frame.id === 'projectile') continue;
    if (name === 'lee') {
      frame.regions = frame.regions.filter(region => region.role !== 'hit');
      if ([2, 3, 5, 6, 7, 8].includes(pose)) {
        const kick = [5, 6, 7].includes(pose), low = [6, 8].includes(pose);
        frame.regions.push({ id: 'hit', role: 'hit', x: frame.pivot.x + 16, y: low ? 120 : 64,
          width: kick ? 96 : 72, height: 64 });
      }
    } else {
      const hurt = frame.regions.find(region => region.role === 'hurt');
      assert.ok(hurt, `${id}/${frame.id} must have a hurt region.`);
      Object.assign(hurt, { x: frame.pivot.x - 48, y: 72, width: 96, height: 240 });
      frame.regions = frame.regions.filter(region => region.role !== 'hit');
      if ([2, 3, 4, 6].includes(pose)) {
        const reach = name === 'wang' && pose === 4 ? 176 : 112;
        frame.regions.push({ id: 'hit', role: 'hit', x: frame.pivot.x - reach, y: 88,
          width: reach * 2, height: 208 });
      }
    }
  }
  const bytes = fs.readFileSync(path.join(root, 'src/content/spritesheets', `${id}.png`));
  const file = { name: `${id}.png`, type: 'image/png', async arrayBuffer() {
    return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
  } };
  applyOperation(root, await spriteSaveBundle(project, sheet, file, clips));
  const reopened = await readSpriteSheet(await openSpriteProject(handle(root)), id);
  assert.deepEqual(reopened.metadata, sheet);
  authored.push({ id, hitFrames: sheet.frames.filter(frame => frame.regions.some(region => region.role === 'hit')).length });
}
console.log(JSON.stringify({ authored }, null, 2));
