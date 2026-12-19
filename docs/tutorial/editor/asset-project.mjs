import { spriteSaveBundle } from './sprite-project.mjs';
import { createSoundSaveBundle, checkPcmWav } from './audio-project.mjs';
import { createFontSaveBundle, checkTrueType } from './font-project.mjs';

const kinds = {
  spritesheet: { root: 'src/content/spritesheets/', ext: '.png', format: 'maverick-frames-v1' },
  sound: { root: 'src/content/audio/', ext: '.wav', format: 'maverick-sound-v1' },
  font: { root: 'src/content/fonts/', ext: '.ttf', format: 'maverick-font-v1' },
};
const validId = value => /^[a-z][a-z0-9-]*$/.test(value);
function fail(message) { throw new Error(message); }
async function fileAt(directory, relative) {
  let current = directory;
  const parts = relative.split('/');
  for (const part of parts.slice(0, -1)) current = await current.getDirectoryHandle(part);
  return (await current.getFileHandle(parts.at(-1))).getFile();
}
async function existingFile(directory, relative) {
  try { return await fileAt(directory, relative); }
  catch (error) { if (error.name === 'NotFoundError' || error.code === 'ENOENT') return null; throw error; }
}
async function sha256(bytes) {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return [...digest].map(byte => byte.toString(16).padStart(2, '0')).join('');
}
function base64(bytes) {
  let result = '';
  const data = new Uint8Array(bytes);
  for (let i = 0; i < data.length; i += 0x8000) result += String.fromCharCode(...data.subarray(i, i + 0x8000));
  return btoa(result);
}
function provenance(file, licenseNote) {
  if (typeof file?.name !== 'string' || !/^[^/\\\x00-\x1f]{1,200}$/.test(file.name)) fail('Choose a file with a valid name.');
  if (typeof licenseNote !== 'string' || licenseNote.length > 500 || /[\x00-\x08\x0e-\x1f]/.test(licenseNote)) fail('License note must be at most 500 characters.');
  return { originalName: file.name, licenseNote: licenseNote.trim() };
}
function pngSize(bytes) {
  const data = new Uint8Array(bytes), view = new DataView(bytes);
  if (data.length < 24 || [137, 80, 78, 71, 13, 10, 26, 10].some((byte, index) => data[index] !== byte) ||
      String.fromCharCode(...data.subarray(12, 16)) !== 'IHDR') fail('Choose a PNG with a valid IHDR header.');
  const width = view.getUint32(16), height = view.getUint32(20);
  if (!width || !height) fail('PNG dimensions must be positive.');
  return { width, height };
}
export async function inspectAssetFile(project, resource) {
  const contract = kinds[resource.kind];
  if (!contract || resource.format !== contract.format) return null;
  const file = await fileAt(project.directory, resource.asset);
  const bytes = await file.arrayBuffer();
  if (resource.kind === 'spritesheet') {
    const size = pngSize(bytes);
    return { format: 'PNG', facts: `${size.width} × ${size.height} pixels`, bytes: bytes.byteLength };
  }
  if (resource.kind === 'sound') {
    checkPcmWav(bytes);
    const view = new DataView(bytes);
    let channels = 0, rate = 0, bits = 0;
    for (let offset = 12; offset + 8 <= bytes.byteLength;) {
      const length = view.getUint32(offset + 4, true);
      if (String.fromCharCode(...new Uint8Array(bytes, offset, 4)) === 'fmt ') {
        channels = view.getUint16(offset + 10, true); rate = view.getUint32(offset + 12, true); bits = view.getUint16(offset + 22, true); break;
      }
      offset += 8 + length + (length & 1);
    }
    return { format: 'PCM WAV', facts: `${channels} channel${channels === 1 ? '' : 's'} · ${rate} Hz · ${bits}-bit`, bytes: bytes.byteLength };
  }
  checkTrueType(bytes);
  return { format: 'TrueType', facts: `${new DataView(bytes).getUint16(4)} tables`, bytes: bytes.byteLength };
}
export async function createAssetImportBundle(project, kind, id, file, licenseNote = '') {
  const contract = kinds[kind];
  if (!contract || !validId(id) || kind === 'font' && id === 'default') fail('Choose a managed asset kind and a unique lowercase ID.');
  if (project.index.resources.some(item => item.kind === kind && item.id === id)) fail(`${kind}:${id} already exists.`);
  if (!file?.name?.toLowerCase().endsWith(contract.ext)) fail(`Choose a ${contract.ext} file.`);
  const source = provenance(file, licenseNote);
  let bundle;
  if (kind === 'spritesheet') {
    const { width, height } = pngSize(await file.arrayBuffer());
    const sheet = { schemaVersion: 1, id, image: { width, height }, renderScale: 1,
      frames: [{ id: 'full', rect: { x: 0, y: 0, width, height }, pivot: { x: 0, y: 0 }, regions: [] }] };
    bundle = await spriteSaveBundle(project, sheet, file);
  } else if (kind === 'sound') {
    bundle = await createSoundSaveBundle(project, { schemaVersion: 1, id, role: 'sfx', volume: 1, loop: false }, file);
  } else {
    bundle = await createFontSaveBundle(project, { schemaVersion: 1, id, size: '16px', color: '#ffffff', weight: 'normal', style: 'normal' }, file);
  }
  bundle.index.resources.find(item => item.kind === kind && item.id === id).provenance = source;
  return bundle;
}
export async function createAssetPathMoveBundle(project, kind, id, destination) {
  const contract = kinds[kind];
  const resource = project.index.resources.find(item => item.kind === kind && item.id === id && item.format === contract?.format);
  if (!resource) fail(`Unknown managed asset ${kind}:${id}.`);
  if (typeof destination !== 'string' || !new RegExp(`^[a-z][a-z0-9-]*(?:/[a-z][a-z0-9-]*)*\\${contract.ext}$`).test(destination)) {
    fail(`Use a lowercase path inside ${contract.root} ending in ${contract.ext}.`);
  }
  const next = contract.root + destination;
  if (next === resource.asset) fail('Choose a different asset path.');
  if (await existingFile(project.directory, next)) fail(`Asset path already exists: ${next}`);
  const original = await fileAt(project.directory, resource.asset);
  const bytes = await original.arrayBuffer();
  const index = structuredClone(project.index);
  index.resources.find(item => item.kind === kind && item.id === id).asset = next;
  return { schemaVersion: 2, expectedRevision: project.revision,
    expectedFiles: { [resource.asset]: await sha256(bytes), [next]: null }, index,
    writes: [{ path: next, contentBase64: base64(bytes) }], deletes: [resource.asset] };
}
