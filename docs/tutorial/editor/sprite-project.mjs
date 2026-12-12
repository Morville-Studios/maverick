import { openManagedProject } from './managed-project.mjs';

const ROOT = 'src/content/';
const idPattern = /^[a-z][a-z0-9-]*$/;

function fail(message) { throw new Error(message); }
function pathFor(kind, id) {
  if (!idPattern.test(id)) fail(`Use a lowercase ID with letters, digits, and hyphens: ${id}`);
  return kind === 'spritesheet' ? `${ROOT}spritesheets/${id}.frames.json` : `${ROOT}animations/${id}.json`;
}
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
  let binary = '';
  const array = new Uint8Array(bytes);
  for (let i = 0; i < array.length; i += 0x8000) binary += String.fromCharCode(...array.subarray(i, i + 0x8000));
  return btoa(binary);
}
function jsonBytes(value) { return new TextEncoder().encode(JSON.stringify(value, null, 2) + '\n'); }
export async function openSpriteProject(directory) { return openManagedProject(directory); }

/** Reads an opt-in managed sheet, its PNG, and linked clips without writing to the folder. */
export async function readSpriteSheet(project, id) {
  const resource = project.index.resources.find(item => item.kind === 'spritesheet' && item.id === id && item.format === 'maverick-frames-v1');
  if (!resource) fail(`Unknown managed sheet: ${id}`);
  const [metadataFile, imageFile] = await Promise.all([fileAt(project.directory, resource.data), fileAt(project.directory, resource.asset)]);
  const metadata = JSON.parse(await metadataFile.text());
  const clips = [];
  for (const clipResource of project.index.resources.filter(item => item.kind === 'animation' && item.format === 'maverick-clip-v1')) {
    const file = await fileAt(project.directory, clipResource.data);
    const data = JSON.parse(await file.text());
    if (data.sheet === id) clips.push(data);
  }
  return { metadata, imageFile, clips };
}

/** Bundles PNG, metadata, and clip edits with per-file preconditions; Node applies atomically. */
export async function spriteSaveBundle(project, sheet, imageFile, clips = [], removedClipIds = []) {
  if (project.index.schemaVersion < 2) fail('Upgrade this project to schema v2 or later first.');
  if (!idPattern.test(sheet.id)) fail(`Invalid sheet ID: ${sheet.id}`);
  if (!imageFile || imageFile.type !== 'image/png') fail('Choose a PNG image.');
  if (!Array.isArray(sheet.frames) || sheet.frames.length === 0) fail('Add at least one frame.');
  const existingSheet = project.index.resources.find(item => item.kind === 'spritesheet' && item.id === sheet.id);
  if (existingSheet && existingSheet.format !== 'maverick-frames-v1') fail(`Sheet ${sheet.id} is legacy metadata; use a new ID.`);
  const dataPath = existingSheet?.data ?? pathFor('spritesheet', sheet.id);
  const imagePath = existingSheet?.asset ?? `${ROOT}spritesheets/${sheet.id}.png`;
  const index = structuredClone(project.index);
  if (!existingSheet) index.resources.push({ kind: 'spritesheet', id: sheet.id, format: 'maverick-frames-v1', data: dataPath, asset: imagePath });
  const writes = new Map([[dataPath, jsonBytes(sheet)], [imagePath, new Uint8Array(await imageFile.arrayBuffer())]]);
  const deletes = [];
  for (const id of removedClipIds) {
    const existing = index.resources.find(item => item.kind === 'animation' && item.id === id && item.format === 'maverick-clip-v1');
    if (!existing) fail(`Cannot delete unknown managed clip ${id}.`);
    if (clips.some(clip => clip.id === id)) fail(`Clip ${id} is both saved and deleted.`);
    deletes.push(existing.data);
    index.resources.splice(index.resources.indexOf(existing), 1);
  }
  for (const clip of clips) {
    if (!idPattern.test(clip.id)) fail(`Invalid clip ID: ${clip.id}`);
    if (clip.sheet !== sheet.id) fail(`Clip ${clip.id} belongs to another sheet.`);
    const existing = index.resources.find(item => item.kind === 'animation' && item.id === clip.id);
    if (existing && existing.format !== 'maverick-clip-v1') fail(`Clip ${clip.id} is legacy metadata.`);
    const clipPath = existing?.data ?? pathFor('animation', clip.id);
    if (!existing) index.resources.push({ kind: 'animation', id: clip.id, format: 'maverick-clip-v1', data: clipPath });
    writes.set(clipPath, jsonBytes(clip));
  }
  const expectedFiles = {};
  for (const relative of [...writes.keys(), ...deletes]) {
    try { expectedFiles[relative] = await hash(await (await fileAt(project.directory, relative)).arrayBuffer()); }
    catch (error) {
      if (error.name !== 'NotFoundError' && error.code !== 'ENOENT') throw error;
      expectedFiles[relative] = null;
    }
  }
  return { schemaVersion: 2, expectedRevision: project.revision, expectedFiles, index,
    writes: [...writes].map(([path, bytes]) => ({ path, contentBase64: base64(bytes) })), deletes };
}
