import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { webcrypto } from 'node:crypto';
import { createRequire } from 'node:module';
import { openAudioProject, readManagedSound, createSoundSaveBundle } from '../editor/audio-project.mjs';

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
      return { name, type: name.endsWith('.wav') ? 'audio/wav' : 'application/json',
        async arrayBuffer() { return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength); },
        async text() { return bytes.toString('utf8'); } };
    } }; } };
}
const id = pilot === 'circus' ? 'managed-stage-clear' : 'managed-attack';
let project = await openAudioProject(handle(root));
const { cue, audioFile } = await readManagedSound(project, id);
const targetVolume = pilot === 'circus' ? 0.8 : 0.55;
if (cue.volume !== targetVolume) {
  applyOperation(root, await createSoundSaveBundle(project, { ...cue, volume: targetVolume }, audioFile));
  project = await openAudioProject(handle(root));
}
assert.equal((await readManagedSound(project, id)).cue.volume, targetVolume);
console.log(JSON.stringify({ pilot, cue: id, volume: targetVolume }));
