import { openManagedProject } from './managed-project.mjs';

const ROOT = 'src/content/audio/';
const validId = id => /^[a-z][a-z0-9-]*$/.test(id);
function fail(message) { throw new Error(message); }
async function fileAt(directory, relative) {
  let current = directory;
  const parts = relative.split('/');
  for (const part of parts.slice(0, -1)) current = await current.getDirectoryHandle(part);
  return (await current.getFileHandle(parts.at(-1))).getFile();
}
async function hash(bytes) {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return [...digest].map(byte => byte.toString(16).padStart(2, '0')).join('');
}
function base64(bytes) {
  const array = new Uint8Array(bytes); let binary = '';
  for (let offset = 0; offset < array.length; offset += 0x8000) binary += String.fromCharCode(...array.subarray(offset, offset + 0x8000));
  return btoa(binary);
}
function checkCue(cue) {
  if (!cue || cue.schemaVersion !== 1 || !validId(cue.id) || !['sfx', 'music'].includes(cue.role) ||
      !Number.isFinite(cue.volume) || cue.volume < 0 || cue.volume > 1 || typeof cue.loop !== 'boolean') fail('Use a stable lowercase cue ID, role, volume in 0..1, and loop flag.');
  if (cue.bus !== undefined && (cue.role !== 'sfx' || !validId(cue.bus) || cue.bus === 'master')) fail('SFX bus must be a lowercase ID other than master. Music uses the music bus.');
  if (cue.crossfadeSeconds !== undefined && (cue.role !== 'music' || !Number.isFinite(cue.crossfadeSeconds) || cue.crossfadeSeconds < 0 || cue.crossfadeSeconds > 30)) fail('Music crossfade must be 0..30 seconds.');
  const spatial = cue.spatial;
  if (spatial !== undefined && (cue.role !== 'sfx' || !spatial || !spatial.source ||
      !Number.isFinite(spatial.source.x) || !Number.isFinite(spatial.source.y) ||
      !Number.isFinite(spatial.maxDistance) || spatial.maxDistance <= 0 ||
      spatial.panRange !== undefined && (!Number.isFinite(spatial.panRange) || spatial.panRange <= 0))) fail('SFX spatial source needs finite world X/Y and positive max distance/pan range.');
}
/** Mirrors the CLI's restricted WAV contract for immediate feedback; CLI remains authoritative. */
export function checkPcmWav(bytes) {
  const view = new DataView(bytes), text = (at, size) => String.fromCharCode(...new Uint8Array(bytes, at, size));
  if (bytes.byteLength < 44 || text(0, 4) !== 'RIFF' || text(8, 4) !== 'WAVE' || view.getUint32(4, true) + 8 !== bytes.byteLength) fail('Choose a complete PCM WAV file.');
  let format = null, dataSize = 0;
  for (let offset = 12; offset < bytes.byteLength;) {
    if (offset + 8 > bytes.byteLength) fail('Truncated WAV chunk.');
    const kind = text(offset, 4), length = view.getUint32(offset + 4, true), start = offset + 8, end = start + length;
    if (end > bytes.byteLength) fail(`Truncated WAV ${kind} chunk.`);
    if (kind === 'fmt ') {
      if (format || length < 16) fail('Invalid WAV format chunk.');
      format = { codec: view.getUint16(start, true), channels: view.getUint16(start + 2, true), rate: view.getUint32(start + 4, true), byteRate: view.getUint32(start + 8, true), align: view.getUint16(start + 12, true), bits: view.getUint16(start + 14, true) };
    }
    if (kind === 'data') dataSize += length;
    offset = end + (length & 1);
    if (offset > bytes.byteLength) fail('Truncated WAV padding.');
  }
  if (!format || format.codec !== 1 || ![1, 2].includes(format.channels) || ![8, 16].includes(format.bits) || format.rate < 8000 || format.rate > 192000 || format.align !== format.channels * format.bits / 8 || format.byteRate !== format.rate * format.align || dataSize < format.align || dataSize % format.align !== 0) fail('Only mono/stereo 8/16-bit PCM WAV with audio data is supported.');
}

export async function openAudioProject(directory) {
  const project = await openManagedProject(directory);
  if (project.index.schemaVersion < 3) fail('Audio Studio needs project schema v3 or later. Run upgrade:project preview and apply first.');
  project.soundRevisions = new Map();
  return project;
}

export async function readManagedSound(project, id) {
  const item = project.index.resources.find(resource => resource.kind === 'sound' && resource.id === id && resource.format === 'maverick-sound-v1');
  if (!item) fail(`Unknown managed sound: ${id}`);
  const [cueFile, audioFile] = await Promise.all([fileAt(project.directory, item.data), fileAt(project.directory, item.asset)]);
  const [cueBytes, audioBytes] = await Promise.all([cueFile.arrayBuffer(), audioFile.arrayBuffer()]);
  let cue;
  try { cue = JSON.parse(new TextDecoder().decode(cueBytes)); } catch (error) { fail(`Invalid cue JSON for ${id}: ${error.message}`); }
  checkCue(cue); if (cue.id !== id) fail(`Cue ID mismatch for ${id}.`);
  checkPcmWav(audioBytes);
  project.soundRevisions.set(item.data, await hash(cueBytes)); project.soundRevisions.set(item.asset, await hash(audioBytes));
  return { cue, audioFile, dataPath: item.data, assetPath: item.asset };
}

export async function createSoundSaveBundle(project, cue, audioFile) {
  if (!project || project.index.schemaVersion < 3) fail('Open a schema v3 or later project first.');
  checkCue(cue);
  if (!audioFile) fail('Choose a PCM WAV file.');
  const audio = await audioFile.arrayBuffer(); checkPcmWav(audio);
  const existing = project.index.resources.find(item => item.kind === 'sound' && item.id === cue.id);
  if (existing && existing.format !== 'maverick-sound-v1') fail(`Sound ${cue.id} is code-owned; use another ID.`);
  const dataPath = existing?.data ?? `${ROOT}${cue.id}.sound.json`;
  const assetPath = existing?.asset ?? `${ROOT}${cue.id}.wav`;
  const expectedFiles = { [dataPath]: existing ? project.soundRevisions.get(dataPath) : null, [assetPath]: existing ? project.soundRevisions.get(assetPath) : null };
  if (existing && Object.values(expectedFiles).some(value => !/^[a-f0-9]{64}$/.test(value ?? ''))) fail(`Reopen sound ${cue.id} before saving.`);
  const index = structuredClone(project.index);
  if (!existing) index.resources.push({ kind: 'sound', id: cue.id, format: 'maverick-sound-v1', data: dataPath, asset: assetPath });
  const cueBytes = new TextEncoder().encode(JSON.stringify(cue, null, 2) + '\n');
  return { schemaVersion: 2, expectedRevision: project.revision, expectedFiles, index, writes: [
    { path: dataPath, contentBase64: base64(cueBytes) }, { path: assetPath, contentBase64: base64(audio) }], deletes: [] };
}
