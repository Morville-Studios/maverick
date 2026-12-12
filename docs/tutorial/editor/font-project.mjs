import { openManagedProject } from './managed-project.mjs';

const ROOT = 'src/content/fonts/';
const validId = id => /^[a-z][a-z0-9-]*$/.test(id) && id !== 'default';
function fail(message) { throw new Error(message); }
async function fileAt(directory, relative) {
  let current = directory; const parts = relative.split('/');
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
export function checkTrueType(bytes) {
  const view = new DataView(bytes), chars = (at, count) => String.fromCharCode(...new Uint8Array(bytes, at, count));
  if (bytes.byteLength < 12 || view.getUint32(0) !== 0x00010000) fail('Choose a TrueType .ttf font.');
  const count = view.getUint16(4);
  if (!count || count > 128 || 12 + count * 16 > bytes.byteLength) fail('Invalid TrueType table directory.');
  const tags = new Set();
  for (let i = 0; i < count; i++) {
    const at = 12 + i * 16, tag = chars(at, 4), offset = view.getUint32(at + 8), length = view.getUint32(at + 12);
    if (tags.has(tag) || !length || offset < 12 + count * 16 || offset + length > bytes.byteLength) fail(`Invalid or duplicate TrueType table ${tag}.`);
    tags.add(tag);
  }
  for (const tag of ['head', 'maxp', 'cmap', 'glyf', 'loca']) if (!tags.has(tag)) fail(`Missing TrueType table ${tag}.`);
}
function checkStyle(style) {
  if (!style || style.schemaVersion !== 1 || !validId(style.id) || !/^(?:[1-9]\d?|1\d\d|2[0-4]\d|25[0-6])px$/.test(style.size) || !/^#[a-fA-F0-9]{6}$/.test(style.color) || !['normal', 'bold'].includes(style.weight) || !['normal', 'italic'].includes(style.style)) fail('Use a stable lowercase non-default ID, size 1–256px, six-digit hex color, weight and style.');
}
export async function openFontProject(directory) {
  const project = await openManagedProject(directory);
  if (project.index.schemaVersion < 3) fail('Font Studio needs project schema v3 or later. Run upgrade:project preview and apply first.');
  project.fontRevisions = new Map(); return project;
}
export async function readManagedFont(project, id) {
  const item = project.index.resources.find(resource => resource.kind === 'font' && resource.id === id && resource.format === 'maverick-font-v1');
  if (!item) fail(`Unknown managed font: ${id}`);
  const [dataFile, fontFile] = await Promise.all([fileAt(project.directory, item.data), fileAt(project.directory, item.asset)]);
  const [dataBytes, fontBytes] = await Promise.all([dataFile.arrayBuffer(), fontFile.arrayBuffer()]);
  let style;
  try { style = JSON.parse(new TextDecoder().decode(dataBytes)); } catch (error) { fail(`Invalid font JSON for ${id}: ${error.message}`); }
  checkStyle(style); if (style.id !== id) fail(`Font ID mismatch for ${id}.`); checkTrueType(fontBytes);
  project.fontRevisions.set(item.data, await hash(dataBytes)); project.fontRevisions.set(item.asset, await hash(fontBytes));
  return { style, fontFile, dataPath: item.data, assetPath: item.asset };
}
export async function createFontSaveBundle(project, style, fontFile) {
  if (!project || project.index.schemaVersion < 3) fail('Open a schema v3 or later project first.');
  checkStyle(style); if (!fontFile) fail('Choose a TrueType font.');
  const font = await fontFile.arrayBuffer(); checkTrueType(font);
  const existing = project.index.resources.find(item => item.kind === 'font' && item.id === style.id);
  if (existing && existing.format !== 'maverick-font-v1') fail(`Font ${style.id} is code-owned; use another ID.`);
  const dataPath = existing?.data ?? `${ROOT}${style.id}.font.json`, assetPath = existing?.asset ?? `${ROOT}${style.id}.ttf`;
  const expectedFiles = { [dataPath]: existing ? project.fontRevisions.get(dataPath) : null, [assetPath]: existing ? project.fontRevisions.get(assetPath) : null };
  if (existing && Object.values(expectedFiles).some(value => !/^[a-f0-9]{64}$/.test(value ?? ''))) fail(`Reopen font ${style.id} before saving.`);
  const index = structuredClone(project.index);
  if (!existing) index.resources.push({ kind: 'font', id: style.id, format: 'maverick-font-v1', data: dataPath, asset: assetPath });
  const styleBytes = new TextEncoder().encode(JSON.stringify(style, null, 2) + '\n');
  return { schemaVersion: 2, expectedRevision: project.revision, expectedFiles, index,
    writes: [{ path: dataPath, contentBase64: base64(styleBytes) }, { path: assetPath, contentBase64: base64(font) }], deletes: [] };
}
