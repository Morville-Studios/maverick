const INDEX_FILE = 'maverick.project.json';
const SCENE_ROOT = 'src/content/scenes/';

function fail(message) { throw new Error(message); }

function assertScenePath(value) {
  if (typeof value !== 'string' || !value.startsWith(SCENE_ROOT) || !value.endsWith('.json') ||
      value.includes('\\') || value.split('/').some(part => part === '' || part === '.' || part === '..')) {
    fail(`Invalid indexed scene data path: ${String(value)}`);
  }
  return value;
}

function assertObjectScriptPath(value) {
  if (typeof value !== 'string' || !value.startsWith('src/content/objects/') || !value.endsWith('.ts') ||
      value.includes('\\') || value.split('/').some(part => part === '' || part === '.' || part === '..')) {
    fail(`Invalid indexed object script path: ${String(value)}`);
  }
  return value;
}

async function fileAt(directory, relative) {
  const parts = relative.split('/');
  let current = directory;
  try {
    for (const part of parts.slice(0, -1)) current = await current.getDirectoryHandle(part);
    return await (await current.getFileHandle(parts.at(-1))).getFile();
  } catch (error) {
    fail(`Cannot read ${relative}: ${error.message}`);
  }
}

function parseIndex(source) {
  let index;
  try { index = JSON.parse(source); }
  catch (error) { fail(`Invalid ${INDEX_FILE}: ${error.message}`); }
  if (![1, 2, 3, 4, 5, 6].includes(index?.schemaVersion)) fail(`Unsupported project schema ${String(index?.schemaVersion)}; migrate the project with the CLI first.`);
  if (typeof index.projectId !== 'string' || !Array.isArray(index.resources)) fail(`Invalid ${INDEX_FILE}: missing project ID or resources.`);
  const scenes = index.resources.filter(item => item?.kind === 'scene' && item.data).map(item => {
    if (typeof item.id !== 'string') fail('Indexed scene is missing an ID.');
    assertScenePath(item.data);
    return { id: item.id, path: item.data };
  });
  return { index, scenes };
}

async function sha256(bytes) {
  if (!globalThis.crypto?.subtle) fail('Secure browser context required to compute the project revision.');
  const digest = new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256', bytes));
  return [...digest].map(byte => byte.toString(16).padStart(2, '0')).join('');
}

/** Reads only; all writes must use the transactional Node project service. */
export async function openManagedProject(directory) {
  const file = await fileAt(directory, INDEX_FILE);
  const bytes = await file.arrayBuffer();
  const { index, scenes } = parseIndex(new TextDecoder().decode(bytes));
  return { directory, index, scenes, revision: await sha256(bytes), sceneRevisions: new Map() };
}

export async function readManagedScene(project, id) {
  const resource = project.scenes.find(item => item.id === id);
  if (!resource) fail(`Scene ${id} has no indexed SceneSerializer data file.`);
  const file = await fileAt(project.directory, resource.path);
  let data;
  const bytes = await file.arrayBuffer();
  try { data = JSON.parse(new TextDecoder().decode(bytes)); }
  catch (error) { fail(`${resource.path}: invalid JSON: ${error.message}`); }
  if (![1, ...(project.index.schemaVersion >= 5 ? [2] : [])].includes(data?.version) || data.id !== id || !Array.isArray(data.elements)) {
    fail(`${resource.path}: expected SceneSerializer v1${project.index.schemaVersion >= 5 ? ' or v2' : ''} with scene ID ${id}.`);
  }
  project.sceneRevisions.set(resource.path, await sha256(bytes));
  return data;
}

function encodeBase64(source) {
  const bytes = new TextEncoder().encode(source);
  let binary = '';
  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  }
  return btoa(binary);
}

export function createSceneOperation(project, id, sceneData) {
  const resource = project.scenes.find(item => item.id === id);
  if (!resource || !project.index.resources.some(item => item.kind === 'scene' && item.id === id && item.data === resource.path)) {
    fail(`Scene ${id} is no longer indexed in this project view.`);
  }
  if (![1, 2].includes(sceneData?.version) || sceneData.id !== id || !Array.isArray(sceneData.elements)) {
    fail(`Scene ${id}: export requires matching SceneSerializer v1 or v2 data.`);
  }
  if (project.index.schemaVersion < 5 && sceneData.version === 2) {
    if (sceneData.elements.some(element => element.gridPlacement !== undefined)) fail(`Scene ${id}: grid placement requires project schema v5.`);
    sceneData = { ...sceneData, version: 1 };
  }
  if (!/^[a-f0-9]{64}$/.test(project.revision)) fail('Invalid project revision; reopen the project.');
  const sceneRevision = project.sceneRevisions.get(resource.path);
  if (!/^[a-f0-9]{64}$/.test(sceneRevision ?? '')) fail(`Scene ${id} must be reopened before export.`);
  return {
    schemaVersion: 2,
    expectedRevision: project.revision,
    expectedFiles: { [resource.path]: sceneRevision },
    index: project.index,
    writes: [{ path: resource.path, contentBase64: encodeBase64(JSON.stringify(sceneData, null, 2) + '\n') }],
    deletes: [],
  };
}

export async function readManagedObjectDefinition(project, id) {
  const item = project.index.resources.find(resource => resource.kind === 'object' && resource.id === id && resource.format === 'maverick-object-v1');
  if (!item?.data) fail(`Unknown managed object definition: ${id}`);
  const file = await fileAt(project.directory, item.data);
  const data = JSON.parse(await file.text());
  if (data.schemaVersion !== 1 || data.id !== id || !Array.isArray(data.footprint)) fail(`Invalid managed object definition: ${id}`);
  return data;
}

function requireV2(project) {
  if (project.index.schemaVersion < 2) fail('Create and startup operations require project schema v2 or later. Run upgrade:project first.');
  if (!/^[a-f0-9]{64}$/.test(project.revision)) fail('Invalid project revision; reopen the project.');
}

function assertNewId(project, kind, id) {
  if (typeof id !== 'string' || !/^[a-z][a-z0-9-]*$/.test(id)) fail(`Invalid ${kind} ID: ${String(id)}`);
  if (project.index.resources.some(item => item.kind === kind && item.id === id)) fail(`${kind} '${id}' already exists.`);
}

export function createManagedSceneOperation(project, id) {
  requireV2(project);
  assertNewId(project, 'scene', id);
  const path = `${SCENE_ROOT}${id}.scene.json`;
  if (project.index.resources.some(item => Object.values(item).includes(path))) fail(`File already indexed: ${path}`);
  const index = { ...project.index, resources: [...project.index.resources, { kind: 'scene', id, data: path }] };
  const data = { version: 1, id, depthSort: false, elements: [] };
  return { schemaVersion: 2, expectedRevision: project.revision, expectedFiles: { [path]: null }, index,
    writes: [{ path, contentBase64: encodeBase64(JSON.stringify(data, null, 2) + '\n') }], deletes: [] };
}

export function createManagedObjectOperation(project, id) {
  requireV2(project);
  assertNewId(project, 'object', id);
  const className = id.split('-').map(part => part[0].toUpperCase() + part.slice(1)).join('');
  const exportName = `create${className}`;
  const path = `src/content/objects/${className}.ts`;
  if (project.index.resources.some(item => Object.values(item).includes(path))) fail(`File already indexed: ${path}`);
  const source = `import { GameElement, type ElementFactory } from '@morvillestudios/maverick';\n\nexport const ${exportName}: ElementFactory = (logger, config, state) => new ${className}(logger, config, state);\n\nclass ${className} extends GameElement {\n  onUpdate(): void {}\n  onDraw(game: import('@morvillestudios/maverick').Game): void {\n    const pos = this.Config.pos ?? { x: 0, y: 0 };\n    const size = this.Config.size ?? { width: 32, height: 32, scale: 1 };\n    game.Viewport.drawRect(pos.x, pos.y, size.width, size.height, '#00d4ff');\n  }\n}\n`;
  const index = { ...project.index, resources: [...project.index.resources, { kind: 'object', id, script: path, export: exportName }] };
  return { schemaVersion: 2, expectedRevision: project.revision, expectedFiles: { [path]: null }, index,
    writes: [{ path, contentBase64: encodeBase64(source) }], deletes: [] };
}

/** Creates a v6 object that uses Maverick's built-in drawing factory and no authored object script. */
export function createVisualObjectOperation(project, id) {
  if (project?.index.schemaVersion < 6) fail('Visual objects require project schema v6. Preview and apply an upgrade first.');
  assertNewId(project, 'object', id);
  const relative = `src/content/objects/${id}.object.json`;
  if (project.index.resources.some(item => Object.values(item).includes(relative))) fail(`File already indexed: ${relative}`);
  const index = { ...project.index, resources: [...project.index.resources,
    { kind: 'object', id, format: 'maverick-object-v1', data: relative, visualFactory: true }] };
  const data = { schemaVersion: 1, id, visualHeight: 0,
    footprint: [{ dx: 0, dy: 0, solid: true, interaction: false }] };
  return { schemaVersion: 2, expectedRevision: project.revision, expectedFiles: { [relative]: null }, index,
    writes: [{ path: relative, contentBase64: encodeBase64(JSON.stringify(data, null, 2) + '\n') }], deletes: [] };
}

export function selectStartupSceneOperation(project, id) {
  requireV2(project);
  if (!project.index.resources.some(item => item.kind === 'scene' && item.id === id)) fail(`Unknown startup scene: ${id}`);
  return { schemaVersion: 2, expectedRevision: project.revision, expectedFiles: {},
    index: { ...project.index, startupSceneId: id }, writes: [], deletes: [] };
}

/** Copies a data-only scene under a new stable ID. Scripted scenes need an explicit class decision. */
export async function duplicateManagedSceneOperation(project, sourceId, newId) {
  requireV2(project);
  assertNewId(project, 'scene', newId);
  const source = project.index.resources.find(item => item.kind === 'scene' && item.id === sourceId);
  if (!source?.data || source.script) fail(`Scene '${sourceId}' must be data-only to duplicate automatically.`);
  const data = await readManagedScene(project, sourceId);
  const target = `${SCENE_ROOT}${newId}.scene.json`;
  if (project.index.resources.some(item => Object.values(item).includes(target))) fail(`File already indexed: ${target}`);
  const index = { ...project.index, resources: [...project.index.resources, { ...source, id: newId, data: target }] };
  return { schemaVersion: 2, expectedRevision: project.revision, expectedFiles: { [target]: null }, index,
    writes: [{ path: target, contentBase64: encodeBase64(JSON.stringify({ ...data, id: newId }, null, 2) + '\n') }], deletes: [] };
}

/** Moves a scene JSON file while preserving its scene ID and all references. */
export async function moveManagedSceneDataOperation(project, id, target) {
  requireV2(project);
  assertScenePath(target);
  const source = project.index.resources.find(item => item.kind === 'scene' && item.id === id);
  if (!source?.data) fail(`Scene '${id}' has no indexed data file.`);
  if (target === source.data || project.index.resources.some(item => Object.values(item).includes(target))) fail(`File already indexed: ${target}`);
  const file = await fileAt(project.directory, source.data);
  const bytes = await file.arrayBuffer();
  const content = new TextDecoder().decode(bytes);
  const data = JSON.parse(content);
  if (data.version !== 1 || data.id !== id || !Array.isArray(data.elements)) fail(`Scene '${id}' has invalid data.`);
  const resources = project.index.resources.map(item => item === source ? { ...item, data: target } : item);
  return { schemaVersion: 2, expectedRevision: project.revision,
    expectedFiles: { [source.data]: await sha256(bytes), [target]: null }, index: { ...project.index, resources },
    writes: [{ path: target, contentBase64: encodeBase64(content) }], deletes: [source.data] };
}

/** Copies an object script beside its source so relative imports retain their meaning. */
export async function duplicateManagedObjectOperation(project, sourceId, newId) {
  requireV2(project);
  assertNewId(project, 'object', newId);
  const source = project.index.resources.find(item => item.kind === 'object' && item.id === sourceId);
  if (!source?.script || source.data || source.asset) fail(`Object '${sourceId}' must be script-only to duplicate automatically.`);
  assertObjectScriptPath(source.script);
  const target = source.script.slice(0, source.script.lastIndexOf('/') + 1) + `${newId}.ts`;
  if (project.index.resources.some(item => Object.values(item).some(value => typeof value === 'string' && value.toLowerCase() === target.toLowerCase()))) fail(`File already indexed: ${target}`);
  const bytes = await (await fileAt(project.directory, source.script)).arrayBuffer();
  const index = { ...project.index, resources: [...project.index.resources, { ...source, id: newId, script: target }] };
  return { schemaVersion: 2, expectedRevision: project.revision,
    expectedFiles: { [source.script]: await sha256(bytes), [target]: null }, index,
    writes: [{ path: target, contentBase64: encodeBase64(new TextDecoder().decode(bytes)) }], deletes: [] };
}

/** Renames an object script file in place without changing its stable resource ID. */
export async function moveManagedObjectScriptOperation(project, id, target) {
  requireV2(project);
  assertObjectScriptPath(target);
  const source = project.index.resources.find(item => item.kind === 'object' && item.id === id);
  if (!source?.script || source.data || source.asset) fail(`Object '${id}' must be script-only to rename its file automatically.`);
  assertObjectScriptPath(source.script);
  if (target.slice(0, target.lastIndexOf('/')) !== source.script.slice(0, source.script.lastIndexOf('/'))) {
    fail(`Object '${id}' file rename must stay in its current directory so relative imports remain valid.`);
  }
  if (target.toLowerCase() === source.script.toLowerCase() || project.index.resources.some(item => Object.values(item).some(value => typeof value === 'string' && value.toLowerCase() === target.toLowerCase()))) fail(`File already indexed: ${target}`);
  const bytes = await (await fileAt(project.directory, source.script)).arrayBuffer();
  const resources = project.index.resources.map(item => item === source ? { ...item, script: target } : item);
  return { schemaVersion: 2, expectedRevision: project.revision,
    expectedFiles: { [source.script]: await sha256(bytes), [target]: null }, index: { ...project.index, resources },
    writes: [{ path: target, contentBase64: encodeBase64(new TextDecoder().decode(bytes)) }], deletes: [source.script] };
}

/** Deletes a data-only non-startup scene or an unreferenced indexed object. */
export async function deleteManagedResourceOperation(project, kind, id) {
  requireV2(project);
  if (!['scene', 'object'].includes(kind)) fail(`Unsupported delete kind: ${String(kind)}`);
  const resource = project.index.resources.find(item => item.kind === kind && item.id === id);
  if (!resource) fail(`Unknown ${kind}: ${id}`);
  if (kind === 'scene' && (project.index.startupSceneId === id || resource.script)) fail(`Scene '${id}' is startup or scripted; deletion needs a reviewed plan.`);
  if (kind === 'object') {
    for (const scene of project.scenes) {
      const data = await readManagedScene(project, scene.id);
      if (data.elements.some(element => element.type === id)) fail(`Object '${id}' is used by scene '${scene.id}'.`);
    }
  }
  const paths = [resource.data, resource.script, resource.asset].filter(Boolean);
  const expectedFiles = {};
  for (const relative of paths) expectedFiles[relative] = await sha256(await (await fileAt(project.directory, relative)).arrayBuffer());
  return { schemaVersion: 2, expectedRevision: project.revision, expectedFiles,
    index: { ...project.index, resources: project.index.resources.filter(item => item !== resource) },
    writes: [], deletes: paths };
}
