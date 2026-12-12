import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { webcrypto } from 'node:crypto';
import { createRequire } from 'node:module';
import { openSpriteProject, readSpriteSheet, spriteSaveBundle } from '../editor/sprite-project.mjs';

const root = path.resolve('examples/circus');
globalThis.crypto ??= webcrypto;
const { applyOperation, validate } = createRequire(import.meta.url)('../../packages/create-maverick/lib/project.cjs');
function directoryHandle(directory) {
  return {
    async getDirectoryHandle(name) { return directoryHandle(path.join(directory, name)); },
    async getFileHandle(name) {
      const bytes = fs.readFileSync(path.join(directory, name));
      return { async getFile() { return { name, type: name.endsWith('.png') ? 'image/png' : 'application/json',
        async arrayBuffer() { return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength); },
        async text() { return bytes.toString('utf8'); } }; } };
    },
  };
}
const opened = await openSpriteProject(directoryHandle(root));
const saved = await readSpriteSheet(opened, 'performer-managed');
const metadata = structuredClone(saved.metadata);
const jump = metadata.frames.find(frame => frame.id === 'pose-2');
assert.ok(jump);
const trigger = { id: 'landing-trigger', role: 'trigger', x: 76, y: 112, width: 40, height: 30 };
const existing = jump.regions.find(region => region.id === trigger.id);
if (existing) assert.deepEqual(existing, trigger);
else {
  jump.regions.push(trigger);
  const imageBytes = fs.readFileSync(path.join(root, 'src/content/spritesheets/performer-managed.png'));
  const imageFile = { name: 'performer-managed.png', type: 'image/png', async arrayBuffer() {
    return imageBytes.buffer.slice(imageBytes.byteOffset, imageBytes.byteOffset + imageBytes.byteLength);
  } };
  applyOperation(root, await spriteSaveBundle(opened, metadata, imageFile, saved.clips));
}
const reopened = await readSpriteSheet(await openSpriteProject(directoryHandle(root)), 'performer-managed');
assert.deepEqual(reopened.metadata, metadata);
assert.deepEqual(reopened.clips, saved.clips);
assert.equal(validate(root).index.schemaVersion, 5);
console.log('Circus landing trigger saved and reopened through Sprite Studio.');
