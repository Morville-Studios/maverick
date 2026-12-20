import { openManagedProject, createSceneOperation } from './managed-project.mjs';
import { ManagedTileMap } from '@morvillestudios/maverick';
import { validateTerrainRules } from './map-terrain.mjs';

const MAP_ROOT = 'src/content/maps/';
const idPattern = /^[a-z][a-z0-9-]*$/;
function fail(message) { throw new Error(message); }
async function fileAt(directory, relative) {
  const parts = relative.split('/'); let current = directory;
  for (const part of parts.slice(0, -1)) current = await current.getDirectoryHandle(part);
  return (await current.getFileHandle(parts.at(-1))).getFile();
}
async function sha256(bytes) {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return [...digest].map(byte => byte.toString(16).padStart(2, '0')).join('');
}
function base64(source) {
  const bytes = new TextEncoder().encode(source); let binary = '';
  for (let offset = 0; offset < bytes.length; offset += 0x8000) binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  return btoa(binary);
}
function requireV3(project) {
  if (project.index.schemaVersion < 3) fail('Managed maps require project schema v3 or later. Run upgrade:project preview and apply first.');
  if (!/^[a-f0-9]{64}$/.test(project.revision)) fail('Invalid project revision; reopen the project.');
}

export async function openMapProject(directory) {
  const project = await openManagedProject(directory);
  project.mapRevisions = new Map();
  return project;
}

export async function readManagedMap(project, id) {
  const item = project.index.resources.find(resource => resource.kind === 'map' && resource.id === id && ['maverick-map-v1', 'maverick-map-v2'].includes(resource.format));
  if (!item) fail(`Unknown managed map: ${id}`);
  const bytes = await (await fileAt(project.directory, item.data)).arrayBuffer();
  let data;
  try { data = JSON.parse(new TextDecoder().decode(bytes)); }
  catch (error) { fail(`map:${id}: invalid JSON in ${item.data}: ${error.message}`); }
  if (data.schemaVersion !== (item.format === 'maverick-map-v2' ? 2 : 1) || data.id !== id) fail(`map:${id}: data ID or version mismatch in ${item.data}`);
  project.mapRevisions ??= new Map();
  project.mapRevisions.set(item.data, await sha256(bytes));
  return data;
}

export function createMapSaveBundle(project, data) {
  requireV3(project);
  validateTerrainRules(data);
  if (!data || !idPattern.test(data.id)) fail(`Invalid map ID: ${String(data?.id)}`);
  if (![1, 2].includes(data.schemaVersion) || (data.schemaVersion === 2 && project.index.schemaVersion < 5)) fail('Raised maps require an upgraded project schema v5.');
  const format = data.schemaVersion === 2 ? 'maverick-map-v2' : 'maverick-map-v1';
  const existing = project.index.resources.find(item => item.kind === 'map' && item.id === data.id);
  if (existing && !['maverick-map-v1', 'maverick-map-v2'].includes(existing.format)) fail(`Map ${data.id} is not a managed map.`);
  const relative = existing?.data ?? `${MAP_ROOT}${data.id}.map.json`;
  const expected = existing ? project.mapRevisions?.get(relative) : null;
  if (existing && !/^[a-f0-9]{64}$/.test(expected ?? '')) fail(`Map ${data.id} must be reopened before export.`);
  const index = { ...project.index, resources: existing ? project.index.resources.map(item => item === existing ? { ...item, format } : item) : [...project.index.resources, { kind: 'map', id: data.id, format, data: relative }] };
  return { schemaVersion: 2, expectedRevision: project.revision, expectedFiles: { [relative]: expected }, index,
    writes: [{ path: relative, contentBase64: base64(JSON.stringify(data, null, 2) + '\n') }], deletes: [] };
}

/** The scene index owns the association; SceneSerializer v1 object data stays unchanged. */
export function selectSceneMapBundle(project, sceneId, mapId) {
  requireV3(project);
  if (mapId !== null && !project.index.resources.some(item => item.kind === 'map' && item.id === mapId)) fail(`Unknown managed map: ${mapId}`);
  let found = false;
  const resources = project.index.resources.map(item => {
    if (item.kind !== 'scene' || item.id !== sceneId) return item;
    found = true;
    const next = { ...item };
    if (mapId === null) delete next.mapId;
    else next.mapId = mapId;
    return next;
  });
  if (!found) fail(`Unknown indexed scene: ${sceneId}`);
  return { schemaVersion: 2, expectedRevision: project.revision, expectedFiles: {}, index: { ...project.index, resources }, writes: [], deletes: [] };
}

export function deleteManagedMapBundle(project, id) {
  requireV3(project);
  const item = project.index.resources.find(resource => resource.kind === 'map' && resource.id === id);
  if (!item) fail(`Unknown managed map: ${id}`);
  const scene = project.index.resources.find(resource => resource.kind === 'scene' && resource.mapId === id);
  if (scene) fail(`Map ${id} is attached to scene ${scene.id}; detach it first.`);
  const expected = project.mapRevisions?.get(item.data);
  if (!/^[a-f0-9]{64}$/.test(expected ?? '')) fail(`Map ${id} must be reopened before deletion.`);
  return { schemaVersion: 2, expectedRevision: project.revision, expectedFiles: { [item.data]: expected },
    index: { ...project.index, resources: project.index.resources.filter(resource => resource !== item) }, writes: [], deletes: [item.data] };
}

/** Stage an indexed object in an attached scene using the runtime map's cell anchor. */
export function stampSceneObject(project, scene, mapData, objectId, col, row, footprint = null) {
  requireV3(project);
  const sceneItem = project.index.resources.find(item => item.kind === 'scene' && item.id === scene?.id);
  const objectItem = project.index.resources.find(item => item.kind === 'object' && item.id === objectId);
  const mapItem = project.index.resources.find(item => item.kind === 'map' && item.id === mapData?.id);
  if (!sceneItem?.data || sceneItem.mapId !== mapData?.id || !mapItem?.data) fail(`Scene ${String(scene?.id)} must be attached to saved map ${String(mapData?.id)} before stamping.`);
  if (!objectItem || objectItem.factory === false) fail(`Object ${String(objectId)} has no SceneSerializer factory.`);
  if (!Number.isSafeInteger(col) || !Number.isSafeInteger(row) || col < 0 || row < 0 || col >= mapData.columns || row >= mapData.rows) fail(`Stamp cell (${col}, ${row}) is outside map ${mapData.id}.`);
  if (![1, 2].includes(scene.version) || !Array.isArray(scene.elements)) fail(`Scene ${scene.id} has invalid authored data.`);
  if (objectItem.format === 'maverick-object-v1' && (!footprint || footprint.id !== objectId || !Array.isArray(footprint.footprint))) fail(`Object ${objectId} needs its managed footprint before stamping.`);
  if (footprint && (project.index.schemaVersion < 5 || objectItem.format !== 'maverick-object-v1')) fail(`Object ${objectId} cannot use a managed footprint in this project.`);
  if (footprint) for (const cell of footprint.footprint) {
    if (!Number.isSafeInteger(cell.dx) || !Number.isSafeInteger(cell.dy) || col + cell.dx < 0 || row + cell.dy < 0 || col + cell.dx >= mapData.columns || row + cell.dy >= mapData.rows) fail(`Footprint for ${objectId} extends outside map ${mapData.id}.`);
  }
  const map = new ManagedTileMap(mapData);
  const position = map.groundAnchor(col, row);
  const base = `${objectId}-${col}-${row}`;
  const names = new Set(scene.elements.map(element => element.name));
  let name = base, suffix = 2;
  while (names.has(name)) name = `${base}-${suffix++}`;
  const element = { name, type: objectId, pos: position,
    size: { width: mapData.tileWidth, height: mapData.tileHeight, scale: 1 }, zIndex: 0, state: {} };
  if (footprint) element.gridPlacement = { col, row, quarterTurns: 0 };
  const next = structuredClone(scene);
  next.version = footprint ? 2 : scene.version;
  next.elements.push(element);
  return next;
}

/** Export a staged scene through the same revision-checked operation as Scene Studio. */
export function createStampedSceneBundle(project, scene) {
  return createSceneOperation(project, scene.id, scene);
}
