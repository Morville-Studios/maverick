import { openManagedProject } from './managed-project.mjs';

const root = 'src/content/ui/';
const validId = value => typeof value === 'string' && /^[a-z][a-z0-9-]*$/.test(value);
function fail(message) { throw new Error(message); }
async function fileAt(directory, relative) {
  let current = directory;
  const parts = relative.split('/');
  for (const part of parts.slice(0, -1)) current = await current.getDirectoryHandle(part);
  return (await current.getFileHandle(parts.at(-1))).getFile();
}
async function sha256(bytes) {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return [...digest].map(byte => byte.toString(16).padStart(2, '0')).join('');
}
function base64(bytes) {
  let binary = '';
  for (let offset = 0; offset < bytes.length; offset += 0x8000) binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  return btoa(binary);
}
function checkLayout(layout) {
  if (layout?.schemaVersion !== 1 || !validId(layout.id) || !Array.isArray(layout.nodes) || !layout.nodes.length) fail('UI layout needs a lowercase ID and at least one widget.');
  const ids = new Set();
  for (const node of layout.nodes) {
    if (!validId(node?.id) || ids.has(node.id)) fail(`Duplicate or invalid UI widget ID: ${String(node?.id)}`);
    ids.add(node.id);
    if (!['panel','label','button','progress','slider','checkbox','text-input'].includes(node.type)) fail(`UI widget ${node.id}: unsupported type`);
    const b = node.bounds;
    if (!b || ![b.x,b.y,b.width,b.height].every(Number.isFinite) || b.width <= 0 || b.height <= 0) fail(`UI widget ${node.id}: invalid bounds`);
    if (['button','slider','checkbox','text-input'].includes(node.type) && !validId(node.command)) fail(`UI widget ${node.id}: command ID required`);
  }
}
export async function openUiProject(directory) {
  const project = await openManagedProject(directory);
  if (project.index.schemaVersion < 4) fail('UI Studio needs project schema v4. Run upgrade:project preview and apply first.');
  project.uiRevisions = new Map();
  return project;
}
export async function readManagedUILayout(project, id) {
  const item = project.index.resources.find(resource => resource.kind === 'ui' && resource.id === id && resource.format === 'maverick-ui-v1');
  if (!item) fail(`Unknown managed UI layout: ${id}`);
  if (!item.data.startsWith(root) || !item.data.endsWith('.ui.json') || item.data.includes('\\') || item.data.split('/').some(part => !part || part === '.' || part === '..')) fail(`Invalid UI data path: ${item.data}`);
  const bytes = await (await fileAt(project.directory, item.data)).arrayBuffer();
  let layout;
  try { layout = JSON.parse(new TextDecoder().decode(bytes)); }
  catch (error) { fail(`${item.data}: invalid JSON: ${error.message}`); }
  checkLayout(layout);
  if (layout.id !== id) fail(`${item.data}: layout ID must match ${id}`);
  project.uiRevisions.set(item.data, await sha256(bytes));
  return { layout, path: item.data };
}
export function createUILayoutBundle(project, layout) {
  if (!project || project.index.schemaVersion < 4) fail('Open a schema v4 project first.');
  checkLayout(layout);
  const existing = project.index.resources.find(item => item.kind === 'ui' && item.id === layout.id);
  if (existing && existing.format !== 'maverick-ui-v1') fail(`UI layout ${layout.id} is code-owned; use another ID.`);
  const data = existing?.data ?? `${root}${layout.id}.ui.json`;
  const expected = existing ? project.uiRevisions.get(data) : null;
  if (existing && !/^[a-f0-9]{64}$/.test(expected ?? '')) fail(`Reopen UI layout ${layout.id} before saving.`);
  const index = structuredClone(project.index);
  if (!existing) index.resources.push({ kind: 'ui', id: layout.id, format: 'maverick-ui-v1', data });
  const bytes = new TextEncoder().encode(JSON.stringify(layout, null, 2) + '\n');
  return { schemaVersion: 2, expectedRevision: project.revision, expectedFiles: { [data]: expected }, index,
    writes: [{ path: data, contentBase64: base64(bytes) }], deletes: [] };
}
