import { openManagedProject } from './managed-project.mjs';
import { validateVisualBehavior } from '@morvillestudios/maverick';

const ROOT = 'src/content/behaviors/';
const ID = /^[a-z][a-z0-9-]*$/;
function fail(message) { throw new Error(message); }
function pathFor(id) { return `${ROOT}${id}.behavior.json`; }
function checkProgram(program) {
  if (program?.schemaVersion !== 1 || !ID.test(program.id) || !Array.isArray(program.requiredExtensions)) fail('Behavior needs a stable ID, schema v1 and extension declarations.');
  const extensions = Object.fromEntries(program.requiredExtensions.map(entry => [entry.id, { parameters: entry.parameters, run() {} }]));
  validateVisualBehavior(program, extensions);
}
async function fileAt(directory, relative) {
  let handle = directory;
  for (const part of relative.split('/').slice(0, -1)) handle = await handle.getDirectoryHandle(part);
  return (await handle.getFileHandle(relative.split('/').at(-1))).getFile();
}
async function sha256(bytes) {
  if (!globalThis.crypto?.subtle) fail('Secure browser context required for checked behavior edits.');
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return Array.from(digest, byte => byte.toString(16).padStart(2, '0')).join('');
}
function base64(bytes) {
  let binary = '';
  for (let offset = 0; offset < bytes.length; offset += 0x8000) binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  return btoa(binary);
}

export async function openBehaviorProject(directory) {
  const project = await openManagedProject(directory);
  if (project.index.schemaVersion < 6) fail('Behavior Studio requires project schema v6. Run upgrade:project preview and apply first.');
  project.behaviorRevisions = new Map();
  project.sceneData = new Map();
  project.sceneRevisions = new Map();
  for (const item of project.index.resources.filter(resource => resource.kind === 'scene' && resource.data)) {
    const bytes = await (await fileAt(directory, item.data)).arrayBuffer();
    project.sceneData.set(item.id, JSON.parse(new TextDecoder().decode(bytes)));
    project.sceneRevisions.set(item.data, await sha256(bytes));
  }
  return project;
}

export async function readManagedBehavior(project, id) {
  const item = project.index.resources.find(resource => resource.kind === 'behavior' && resource.id === id && resource.format === 'maverick-behavior-v1');
  if (!item || item.data !== pathFor(id)) fail(`Unknown or noncanonical behavior: ${id}`);
  const bytes = await (await fileAt(project.directory, item.data)).arrayBuffer();
  let program;
  try { program = JSON.parse(new TextDecoder().decode(bytes)); }
  catch (error) { fail(`${item.data}: invalid JSON: ${error.message}`); }
  checkProgram(program);
  if (program.id !== id) fail(`${item.data}: behavior ID must match ${id}`);
  project.behaviorRevisions.set(item.data, await sha256(bytes));
  return { program, path: item.data };
}

/** Exports a checked create/edit plus scene attachment; Node applies it transactionally. */
export function createBehaviorBundle(project, program, sceneId, objectName = '') {
  if (!project || project.index.schemaVersion < 6) fail('Open a schema v6 project first.');
  checkProgram(program);
  const scene = project.index.resources.find(item => item.kind === 'scene' && item.id === sceneId);
  if (!scene) fail(`Unknown scene: ${sceneId}`);
  const existing = project.index.resources.find(item => item.kind === 'behavior' && item.id === program.id);
  if (existing && (existing.format !== 'maverick-behavior-v1' || existing.data !== pathFor(program.id))) fail(`Behavior ${program.id} has an incompatible resource path.`);
  const data = existing?.data ?? pathFor(program.id);
  const expected = existing ? project.behaviorRevisions.get(data) : null;
  if (existing && !/^[a-f0-9]{64}$/.test(expected ?? '')) fail(`Reopen behavior ${program.id} before exporting edits.`);
  const index = structuredClone(project.index);
  if (!existing) index.resources.push({ kind: 'behavior', id: program.id, data, format: 'maverick-behavior-v1' });
  const target = index.resources.find(item => item.kind === 'scene' && item.id === sceneId);
  const writes = [];
  const expectedFiles = { [data]: expected };
  if (objectName) {
    const sceneData = structuredClone(project.sceneData?.get(sceneId));
    const object = sceneData?.elements?.find(item => item.name === objectName);
    if (!object) fail(`Unknown scene object: ${objectName}`);
    object.behaviorIds = [...new Set([...(object.behaviorIds ?? []), program.id])];
    expectedFiles[target.data] = project.sceneRevisions?.get(target.data);
    if (!/^[a-f0-9]{64}$/.test(expectedFiles[target.data] ?? '')) fail(`Reopen scene ${sceneId} before exporting object attachment.`);
    writes.push({ path: target.data, contentBase64: base64(new TextEncoder().encode(JSON.stringify(sceneData, null, 2) + '\n')) });
  } else target.behaviorIds = [...new Set([...(target.behaviorIds ?? []), program.id])];
  const bytes = new TextEncoder().encode(JSON.stringify(program, null, 2) + '\n');
  writes.push({ path: data, contentBase64: base64(bytes) });
  return { schemaVersion: 2, expectedRevision: project.revision, expectedFiles, index, writes, deletes: [] };
}
