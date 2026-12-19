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
  if (layout.modal !== undefined && typeof layout.modal !== 'boolean') fail('UI layout modal must be true or false.');
  const ids = new Set();
  for (const node of layout.nodes) {
    if (!validId(node?.id) || ids.has(node.id)) fail(`Duplicate or invalid UI widget ID: ${String(node?.id)}`);
    ids.add(node.id);
    if (!['panel','label','button','progress','slider','checkbox','text-input','scroll','dialog'].includes(node.type)) fail(`UI widget ${node.id}: unsupported type`);
    const b = node.bounds;
    if (!b || ![b.x,b.y,b.width,b.height].every(Number.isFinite) || b.width <= 0 || b.height <= 0) fail(`UI widget ${node.id}: invalid bounds`);
    if (['button','slider','checkbox','text-input'].includes(node.type) && !validId(node.command)) fail(`UI widget ${node.id}: command ID required`);
    if (node.type === 'scroll' && (!Array.isArray(node.children) || !node.children.length || node.children.some(id => !validId(id)) || !Number.isFinite(node.contentHeight) || node.contentHeight < b.height)) fail(`UI widget ${node.id}: invalid scroll children or height`);
    if (node.type === 'dialog' && ((node.text === undefined && node.textKey === undefined) || !Array.isArray(node.choices) || node.choices.some(choice => !choice?.label || !validId(choice.command)) || (!node.command && !node.choices.length))) fail(`UI widget ${node.id}: invalid dialog text or choices`);
    if (node.nineSlice !== undefined && (node.type !== 'panel' || !/^[a-z][a-z0-9-]*\/[a-z][a-z0-9-]*$/.test(node.nineSlice?.frame) || !Number.isSafeInteger(node.nineSlice.border) || node.nineSlice.border < 1)) fail(`UI widget ${node.id}: invalid nine-slice frame or border`);
  }
  const owners = new Set();
  for (const node of layout.nodes) if (node.type === 'scroll') for (const id of node.children) {
    const child = layout.nodes.find(candidate => candidate.id === id);
    if (!child || child.type === 'scroll' || id === node.id || owners.has(id)) fail(`UI widget ${node.id}: invalid or multiply owned scroll child ${id}`);
    owners.add(id);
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
