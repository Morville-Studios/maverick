import { openManagedProject } from './managed-project.mjs';

const fixedPaths = ['src/main.ts', 'src/main.js'];
const authoredPattern = /^src\/(?:game|content\/systems)\/[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*\.[cm]?[jt]s$/;
function fail(message) { throw new Error(message); }
async function fileAt(directory, relative) {
  let current = directory;
  const parts = relative.split('/');
  for (const part of parts.slice(0, -1)) current = await current.getDirectoryHandle(part);
  return (await current.getFileHandle(parts.at(-1))).getFile();
}
async function hash(bytes) {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return Array.from(digest, byte => byte.toString(16).padStart(2, '0')).join('');
}
function base64(bytes) {
  let result = '';
  for (let at = 0; at < bytes.length; at += 0x8000) result += String.fromCharCode(...bytes.subarray(at, at + 0x8000));
  return btoa(result);
}
async function authoredPaths(directory, prefix) {
  const found = [];
  let handle = directory;
  try { for (const part of prefix.split('/')) handle = await handle.getDirectoryHandle(part); }
  catch (error) { if (error?.name === 'NotFoundError' || error?.code === 'ENOENT') return found; throw new Error(`${prefix}: unable to open source directory`, { cause: error }); }
  if (typeof handle.entries !== 'function') throw new Error(`${prefix}: directory enumeration is unavailable`);
  let started = false;
  try {
    for await (const [name, entry] of handle.entries()) {
      started = true;
      const relative = `${prefix}/${name}`;
      if (entry.kind === 'directory') found.push(...await authoredPaths(directory, relative));
      else if (authoredPattern.test(relative)) found.push(relative);
    }
  } catch (error) { if (!started && (error?.name === 'NotFoundError' || error?.code === 'ENOENT')) return found; throw new Error(`${prefix}: unable to enumerate source directory`, { cause: error }); }
  return found;
}

/** Lists code-owned and indexed authored scripts. Generated registration is never listed. */
export async function openCodeProject(directory) {
  const project = await openManagedProject(directory);
  const paths = new Set(fixedPaths);
  for (const item of project.index.resources) if (item.script && /\.[cm]?[jt]s$/.test(item.script)) paths.add(item.script);
  for (const prefix of ['src/game', 'src/content/systems']) for (const relative of await authoredPaths(directory, prefix)) paths.add(relative);
  const available = [];
  for (const relative of paths) {
    try { await fileAt(directory, relative); available.push(relative); }
    catch (error) {
      if (error?.name === 'NotFoundError' || error?.code === 'ENOENT') {
        if (project.index.resources.some(item => item.script === relative)) throw new Error(`${relative}: indexed script is missing`, { cause: error });
      } else throw new Error(`${relative}: unable to read authored source`, { cause: error });
    }
  }
  project.codePaths = available.sort();
  project.codeRevisions = new Map();
  return project;
}

export async function readCodeSource(project, relative) {
  if (!project?.codePaths?.includes(relative)) fail(`Unknown authored source path: ${String(relative)}`);
  const bytes = await (await fileAt(project.directory, relative)).arrayBuffer();
  if (bytes.byteLength > 1024 * 1024) fail(`${relative}: source exceeds 1 MiB editor limit`);
  const source = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  project.codeRevisions.set(relative, await hash(bytes));
  return { path: relative, source };
}

/** Exports an exact-file precondition and full source for the project transaction service. */
export function createCodeSaveBundle(project, relative, source) {
  if (!project?.codePaths?.includes(relative)) fail(`Unknown authored source path: ${String(relative)}`);
  const expected = project.codeRevisions?.get(relative);
  if (!/^[a-f0-9]{64}$/.test(expected ?? '')) fail(`${relative}: open this source before saving`);
  if (typeof source !== 'string' || source.includes('\0')) fail(`${relative}: invalid source text`);
  const bytes = new TextEncoder().encode(source);
  if (bytes.byteLength > 1024 * 1024) fail(`${relative}: source exceeds 1 MiB editor limit`);
  return { schemaVersion: 2, codePaths: true, expectedRevision: project.revision,
    expectedFiles: { [relative]: expected }, index: structuredClone(project.index),
    writes: [{ path: relative, contentBase64: base64(bytes) }], deletes: [] };
}

/** Creates a new game system script without placing it in generated registration. */
export function createSystemScriptBundle(project, id) {
  if (!project?.index || typeof id !== 'string' || !/^[a-z][a-z0-9-]*$/.test(id)) fail('System script ID must be lowercase letters, digits and hyphens.');
  const relative = `src/content/systems/${id}.ts`;
  if (project.codePaths?.includes(relative)) fail(`${relative}: script already exists`);
  const source = `/** Authored game rules for ${id}. Keep rendering and browser adapters separate. */\nexport function update${id.split('-').map(part => part[0].toUpperCase() + part.slice(1)).join('')}(_deltaSeconds: number): void {\n  // Add game rules here.\n}\n`;
  return { schemaVersion: 2, codePaths: true, expectedRevision: project.revision,
    expectedFiles: { [relative]: null }, index: structuredClone(project.index),
    writes: [{ path: relative, contentBase64: base64(new TextEncoder().encode(source)) }], deletes: [] };
}
