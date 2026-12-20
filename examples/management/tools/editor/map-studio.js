import { ManagedTileMap } from '@morvillestudios/maverick';
import { openMapProject, readManagedMap, createMapSaveBundle, selectSceneMapBundle, deleteManagedMapBundle, stampSceneObject, createStampedSceneBundle } from './map-project.mjs';
import { readSpriteSheet } from './sprite-project.mjs';
import { readManagedScene, readManagedObjectDefinition } from './managed-project.mjs';
import { saveIdeOrExport, showIdeGates } from './ide-service.mjs';
import { validateTerrainRules, paintTerrain, eraseTerrain, normalizeTerrain } from './map-terrain.mjs';
import { importTiledMap, importLDtkMap, roundTripTiledMap, roundTripLDtkMap } from './map-import.mjs';

const $ = id => document.getElementById(id);
const canvas = $('canvas'), ctx = canvas.getContext('2d');
const validId = value => /^[a-z][a-z0-9-]*$/.test(value);
let project = null, data = null, layerIndex = 0, tileIndex = -1, dirty = false, mode = 'paint', drag = null;
let pan = { x: 0, y: 0 }, history = [], future = [], frames = new Map();
let stagedScene = null, sceneDirty = false, sceneHistory = [], sceneFuture = [], footprints = new Map();
const number = id => Number($(id).value);
const currentLayer = () => data?.layers[layerIndex];
const currentTile = () => data?.palette[tileIndex];
function status(message, error = false) { $('status').textContent = message; $('status').style.color = error ? '#ff9999' : ''; }
function handle(error) { if (error?.name !== 'AbortError') status(error.message ?? String(error), true); }
function markTitle() { document.title = dirty || sceneDirty ? '* Maverick Map Studio' : 'Maverick Map Studio'; }
function changed() { dirty = true; markTitle(); draw(); }
function sceneChanged() { sceneDirty = true; markTitle(); draw(); }
function snapshot() { if (!data) return; history.push(structuredClone(data)); if (history.length > 80) history.shift(); future = []; }
function options(select, values, selected) {
  select.replaceChildren();
  for (const { value, label } of values) { const option = document.createElement('option'); option.value = value; option.textContent = label; select.appendChild(option); }
  if (selected !== undefined) select.value = selected;
}
function download(value, name) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(value, null, 2) + '\n'], { type: 'application/json' }));
  const link = document.createElement('a'); link.href = url; link.download = name; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function runtime() { return data ? new ManagedTileMap(data) : null; }
function syncTerrain() {
  const selected = $('terrain-rules').value;
  options($('terrain-rules'), (data.terrainRules ?? []).map(rule => ({ value: rule.id, label: rule.id })), (data.terrainRules ?? []).some(rule => rule.id === selected) ? selected : undefined);
  const base = $('terrain-base').value;
  options($('terrain-base'), data.palette.map(tile => ({ value: tile.id, label: tile.id })), data.palette.some(tile => tile.id === base) ? base : undefined);
  const rule = (data.terrainRules ?? []).find(item => item.id === $('terrain-rules').value);
  const host = $('terrain-variants'); host.replaceChildren();
  if (!rule) { host.textContent = 'Add a rule to edit its 16 neighbor masks.'; return; }
  for (let mask = 0; mask < 16; mask++) {
    const label = document.createElement('label'); label.textContent = `Mask ${mask}`;
    const select = document.createElement('select');
    options(select, data.palette.map(tile => ({ value: tile.id, label: tile.id })), rule.variants[String(mask)]);
    select.onchange = () => { try { const candidate = structuredClone(data); candidate.terrainRules.find(item => item.id === rule.id).variants[String(mask)] = select.value;
      validateTerrainRules(candidate); snapshot(); data = candidate; changed(); } catch (error) { select.value = rule.variants[String(mask)]; handle(error); } };
    label.append(select); host.append(label);
  }
}
function externalTileIds(source, format) {
  const values = [];
  if (format === 'tiled') for (const layer of source.layers ?? []) if (layer?.type === 'tilelayer' && Array.isArray(layer.data)) values.push(...layer.data);
  if (format === 'ldtk') {
    const level = Array.isArray(source.levels) ? source.levels.length === 1 ? source.levels[0] : null : source;
    for (const layer of level?.layerInstances ?? []) {
      const tiles = Array.isArray(layer.gridTiles) && layer.gridTiles.length ? layer.gridTiles : layer.autoLayerTiles;
      if (Array.isArray(tiles) && tiles.length) values.push(...tiles.map(tile => tile.t + 1));
      else if (Array.isArray(layer.intGridCsv)) values.push(...layer.intGridCsv);
    }
  }
  return [...new Set(values.filter(value => Number.isSafeInteger(value) && value > 0))].sort((a, b) => a - b);
}
async function renderExternalMapping() {
  const host = $('import-ids'); host.replaceChildren();
  const file = $('import-file').files?.[0]; if (!file || !data) return;
  const source = JSON.parse(await file.text());
  const ids = externalTileIds(source, $('import-format').value);
  for (const sourceId of ids) {
    const label = document.createElement('label'); label.textContent = `Source tile ${sourceId}`;
    const select = document.createElement('select'); select.dataset.sourceTile = String(sourceId);
    options(select, [{ value: '', label: 'Choose palette tile' }, ...data.palette.map(tile => ({ value: tile.id, label: tile.id }))], '');
    label.append(select); host.append(label);
  }
  status(`Found ${ids.length} source tile IDs. Map each to a Maverick palette tile before staging.`);
}
function sync() {
  if (!data) return;
  $('map-id').value = data.id; $('orientation').value = data.orientation;
  $('columns').value = data.columns; $('rows').value = data.rows;
  $('tile-width').value = data.tileWidth; $('tile-height').value = data.tileHeight;
  $('origin-x').value = data.origin.x; $('origin-y').value = data.origin.y;
  $('raise-map').disabled = data.schemaVersion === 2 || project?.index.schemaVersion < 5;
  $('elevation-step').disabled = $('elevation-height').disabled = data.schemaVersion !== 2;
  $('elevation-step').value = data.elevationStepPixels ?? 16;
  $('west-face').value = data.cliffFaceFrames?.west ?? '';
  $('east-face').value = data.cliffFaceFrames?.east ?? '';
  options($('layers'), data.layers.map((layer, i) => ({ value: String(i), label: `${layer.id}${layer.collisionEnabled ? ' • solid query' : ''}` })), String(layerIndex));
  const layer = currentLayer(); $('visible').checked = layer?.visible ?? true; $('collision').checked = layer?.collisionEnabled ?? false; $('alpha').value = layer?.alpha ?? 1;
  $('layer-pass').disabled = data.schemaVersion !== 2; $('layer-pass').value = layer?.pass ?? 'ground';
  options($('palette'), data.palette.map((tile, i) => ({ value: String(i), label: `${tile.id} → ${tile.sprite}${tile.solid ? ' • solid' : ''}` })), String(tileIndex));
  const tile = currentTile(); $('solid').checked = tile?.solid ?? false; $('frames').value = tile?.sprite ?? '';
  syncTerrain();
  $('map-meta').textContent = project?.index.resources.find(item => item.kind === 'map' && item.id === data.id)?.data ?? `New map ${data.id}; apply its bundle before scene attachment.`;
  $('stamp-scene').textContent = stagedScene ? `Staging ${stagedScene.id}${sceneDirty ? ' • unsaved' : ''}` : 'Select an attached scene to stamp objects.';
  draw();
}
function point(event) {
  const bounds = canvas.getBoundingClientRect(); const zoom = number('zoom');
  const px = (event.clientX - bounds.left) * canvas.width / bounds.width;
  const py = (event.clientY - bounds.top) * canvas.height / bounds.height;
  return { x: px / zoom - pan.x, y: py / zoom - pan.y, px, py };
}
function cellAt(event) {
  const map = runtime(), world = point(event);
  if (data.schemaVersion === 2) {
    const surface = map.pickSurface(world.x, world.y);
    return { col: surface?.surface === 'top' ? surface.col : -1, row: surface?.surface === 'top' ? surface.row : -1, surface, ...world };
  }
  const cell = map.worldToTile(world.x, world.y);
  return { col: cell.x, row: cell.y, ...world };
}
function inBounds(col, row) { return data && col >= 0 && row >= 0 && col < data.columns && row < data.rows; }
function showCoordinates(event) {
  if (!data) return;
  const p = point(event), map = runtime();
  const picked = data.schemaVersion === 2 ? map.pickSurface(p.x, p.y) : null;
  const cell = picked ?? map.worldToTile(p.x, p.y);
  const col = picked?.col ?? cell.x, row = picked?.row ?? cell.y;
  const location = inBounds(col, row) ? `Cell (${col}, ${row})${picked ? ` ${picked.surface}` : ''}` : 'Outside map';
  $('coordinates').textContent = `Canvas (${p.px.toFixed(1)}, ${p.py.toFixed(1)}) · World (${p.x.toFixed(1)}, ${p.y.toFixed(1)}) · ${location}`;
}
function fill(col, row, replacement) {
  const layer = currentLayer(); if (!layer || !inBounds(col, row)) return;
  const target = layer.data[row * data.columns + col]; if (target === replacement) return;
  const todo = [[col, row]], seen = new Set();
  while (todo.length) {
    const [x, y] = todo.pop(); const key = `${x},${y}`;
    if (seen.has(key) || !inBounds(x, y)) continue;
    seen.add(key); const offset = y * data.columns + x;
    if (layer.data[offset] !== target) continue;
    layer.data[offset] = replacement;
    todo.push([x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]);
  }
  if ((data.terrainRules ?? []).length) data = normalizeTerrain(data, layerIndex);
  changed();
}
function paint(event) {
  if (!data || !currentLayer()) return;
  const { col, row, surface } = cellAt(event);
  if (surface && surface.surface !== 'top') return status(`Cliff ${surface.surface} face of (${surface.col}, ${surface.row}) selected; paint the top instead.`);
  if (!inBounds(col, row)) return;
  if (mode === 'stamp') {
    if (dirty) return status('Apply map edits and reopen before stamping scene objects.', true);
    if (!stagedScene) return status('Select a scene attached to this saved map.', true);
    const objectId = $('stamp-object').value;
    if (!objectId) return status('Select an indexed object to stamp.', true);
    const key = `${col},${row}`;
    if (drag?.lastCell === key) return;
    const next = stampSceneObject(project, stagedScene, data, objectId, col, row, footprints.get(objectId) ?? null);
    sceneHistory.push(structuredClone(stagedScene)); if (sceneHistory.length > 80) sceneHistory.shift(); sceneFuture = [];
    stagedScene = next; if (drag) drag.lastCell = key;
    sceneChanged(); status(`Staged ${next.elements.at(-1).name} in ${next.id}. Export the scene bundle to keep it.`);
    return;
  }
  if (mode === 'height-brush') {
    const height = number('elevation-height');
    if (data.schemaVersion !== 2 || !Number.isSafeInteger(height) || height < 0) return status('A raised v2 map and nonnegative integer elevation are required.', true);
    const offset = row * data.columns + col;
    if (data.elevationSteps[offset] !== height) { data.elevationSteps[offset] = height; changed(); }
    return;
  }
  if (mode === 'terrain-brush') {
    const selected = $('terrain-rules').value;
    const next = paintTerrain(data, layerIndex, selected, col, row);
    if (JSON.stringify(next.layers[layerIndex].data) !== JSON.stringify(data.layers[layerIndex].data)) { data = next; changed(); }
    return;
  }
  if (mode === 'erase' && (data.terrainRules ?? []).length) {
    data = eraseTerrain(data, layerIndex, col, row); changed(); return;
  }
  const replacement = mode === 'erase' ? null : currentTile()?.id;
  if (replacement === undefined) return status('Select a palette tile before painting.', true);
  if (mode === 'fill') return fill(col, row, replacement);
  const offset = row * data.columns + col;
  if (currentLayer().data[offset] !== replacement) {
    if ((data.terrainRules ?? []).length) data = eraseTerrain(data, layerIndex, col, row);
    currentLayer().data[offset] = replacement;
    if ((data.terrainRules ?? []).length) data = normalizeTerrain(data, layerIndex);
    changed();
  }
}
function colorFor(id) {
  let hash = 0; for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return `hsl(${hash % 360} 55% 45%)`;
}
function outline(x, y, width, height, iso) {
  ctx.beginPath();
  if (iso) { ctx.moveTo(x + width / 2, y); ctx.lineTo(x + width, y + height / 2); ctx.lineTo(x + width / 2, y + height); ctx.lineTo(x, y + height / 2); }
  else ctx.rect(x, y, width, height);
  ctx.closePath();
}
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#101e30'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (!data) return;
  let map;
  try { map = runtime(); } catch (error) { status(error.message, true); return; }
  const zoom = number('zoom'), width = data.tileWidth * zoom, height = data.tileHeight * zoom, iso = data.orientation === 'isometric';
  const runtimePreview = data.schemaVersion === 2 && data.palette.every(tile => frames.has(tile.sprite));
  if (runtimePreview) {
    const sprites = {
      hasSprite: key => frames.has(key),
      getSprite: key => { const asset = frames.get(key); return { source: key, spriteCoordinates: asset.frame.rect,
        renderOffset: { x: -asset.frame.pivot.x * asset.scale, y: -asset.frame.pivot.y * asset.scale }, scale: asset.scale }; },
      getSource: key => frames.get(key)?.bitmap ?? null,
    };
    ctx.save(); ctx.translate(pan.x * zoom, pan.y * zoom); ctx.scale(zoom, zoom);
    map.draw({ Canvas2DContext: ctx }, sprites);
    ctx.restore();
  } else for (const layer of data.layers) {
    if (!layer.visible) continue;
    ctx.save(); ctx.globalAlpha = layer.alpha;
    for (let row = 0; row < data.rows; row++) for (let col = 0; col < data.columns; col++) {
      const id = layer.data[row * data.columns + col]; if (!id) continue;
      const tile = data.palette.find(item => item.id === id); if (!tile) continue;
      const pos = map.tileToWorld(col, row);
      const x = (pos.x + pan.x - (iso ? data.tileWidth / 2 : 0)) * zoom;
      const y = (pos.y + pan.y) * zoom;
      const asset = frames.get(tile.sprite);
      if (asset) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(asset.bitmap, asset.frame.rect.x, asset.frame.rect.y, asset.frame.rect.width, asset.frame.rect.height, x, y, width, height);
      } else { ctx.fillStyle = colorFor(id); outline(x, y, width, height, iso); ctx.fill(); }
      if (layer.collisionEnabled && tile.solid) { ctx.strokeStyle = '#fb5757'; ctx.lineWidth = 2; outline(x, y, width, height, iso); ctx.stroke(); }
    }
    ctx.restore();
  }
  ctx.strokeStyle = 'rgba(226,232,240,.38)'; ctx.lineWidth = 1;
  for (let row = 0; row < data.rows; row++) for (let col = 0; col < data.columns; col++) {
    const pos = map.tileToWorld(col, row);
    const x = (pos.x + pan.x - (iso ? data.tileWidth / 2 : 0)) * zoom, y = (pos.y + pan.y) * zoom;
    outline(x, y, width, height, iso); ctx.stroke();
    if (data.schemaVersion === 2 && data.elevationSteps[row * data.columns + col] > 0) {
      ctx.fillStyle = '#ffffff'; ctx.font = '12px sans-serif';
      ctx.fillText(String(data.elevationSteps[row * data.columns + col]), x + width / 2 - 4, y + height / 2 + 4);
    }
  }
  if (stagedScene) {
    ctx.save(); ctx.font = '12px sans-serif';
    for (const element of stagedScene.elements) {
      const position = element.gridPlacement ? map.groundAnchor(element.gridPlacement.col, element.gridPlacement.row) : element.pos;
      if (!position) continue;
      const x = (position.x + pan.x) * zoom, y = (position.y + pan.y) * zoom;
      ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.fillText(element.name, x + 10, y - 8);
    }
    ctx.restore();
  }
}
async function loadFrames() {
  for (const asset of frames.values()) asset.bitmap.close();
  frames = new Map();
  const errors = [];
  for (const item of project.index.resources.filter(resource => resource.kind === 'spritesheet' && resource.format === 'maverick-frames-v1')) {
    try {
      const sheet = await readSpriteSheet(project, item.id);
      const bitmap = await createImageBitmap(sheet.imageFile);
      if (bitmap.width !== sheet.metadata.image.width || bitmap.height !== sheet.metadata.image.height) throw new Error('PNG dimensions differ from metadata');
      for (const frame of sheet.metadata.frames) frames.set(`${item.id}/${frame.id}`, { bitmap, frame, scale: sheet.metadata.renderScale });
    } catch (error) { errors.push(`${item.id}: ${error.message}`); }
  }
  options($('frames'), [...frames.keys()].map(value => ({ value, label: value })), undefined);
  for (const side of ['west', 'east']) options($(`${side}-face`), [{ value: '', label: 'No cliff art' }, ...[...frames.keys()].map(value => ({ value, label: value }))], data?.cliffFaceFrames?.[side] ?? '');
  if (errors.length) status(`Image decode failed: ${errors.join('; ')}`, true);
}
async function loadFootprints() {
  footprints = new Map();
  const errors = [];
  const objects = project.index.resources.filter(item => item.kind === 'object' && item.factory !== false);
  for (const item of objects) if (item.format === 'maverick-object-v1') {
    try { footprints.set(item.id, await readManagedObjectDefinition(project, item.id)); }
    catch (error) { errors.push(`${item.id}: ${error.message}`); }
  }
  options($('stamp-object'), objects.map(item => ({ value: item.id, label: `${item.id}${item.format === 'maverick-object-v1' ? ' • footprint' : ''}` })), undefined);
  if (errors.length) status(`Object definitions could not load: ${errors.join('; ')}`, true);
}
async function loadStampScene() {
  if (sceneDirty && !confirm('Discard unsaved object stamps?')) { $('scenes').value = stagedScene?.id ?? ''; return; }
  stagedScene = null; sceneDirty = false; sceneHistory = []; sceneFuture = []; markTitle();
  const sceneId = $('scenes').value;
  const item = project?.index.resources.find(resource => resource.kind === 'scene' && resource.id === sceneId);
  if (data && item?.mapId === data.id) stagedScene = await readManagedScene(project, sceneId);
  $('stamp-scene').textContent = stagedScene ? `Staging ${sceneId} • ${stagedScene.elements.length} objects` : 'Select an attached scene to stamp objects.';
  draw();
}
async function openMap(id) {
  if ((dirty || sceneDirty) && !confirm('Discard unsaved map or object edits?')) return;
  data = await readManagedMap(project, id); layerIndex = 0; tileIndex = data.palette.length ? 0 : -1;
  pan = { x: 0, y: 0 }; history = []; future = []; dirty = false; sceneDirty = false; stagedScene = null;
  markTitle(); sync(); await loadStampScene(); status(`Opened ${id}. Edits remain in memory until a bundle is applied.`);
}
function listMaps() { options($('maps'), project.index.resources.filter(item => item.kind === 'map').map(item => ({ value: item.id, label: `${item.id} — ${item.data}` })), data?.id); }
async function refreshProject(mapId = data?.id) {
  project = await openMapProject(project.directory);
  dirty = false; sceneDirty = false;
  listMaps();
  options($('scenes'), project.index.resources.filter(item => item.kind === 'scene').map(item => ({ value: item.id, label: `${item.id}${item.mapId ? ` → ${item.mapId}` : ''}` })), $('scenes').value);
  if (mapId) await openMap(mapId);
  else { data = null; stagedScene = null; markTitle(); }
}
$('open').onclick = async () => { try {
  if ((dirty || sceneDirty) && !confirm('Discard unsaved map or object edits?')) return;
  project = await openMapProject(await showDirectoryPicker({ mode: 'read' }));
  await showIdeGates(project);
  if (project.index.schemaVersion < 3) throw new Error('Map Studio needs project schema v3 or later. Run upgrade:project preview, then apply.');
  data = null; dirty = false; sceneDirty = false; stagedScene = null; history = []; future = []; listMaps();
  options($('scenes'), project.index.resources.filter(item => item.kind === 'scene').map(item => ({ value: item.id, label: `${item.id}${item.mapId ? ` → ${item.mapId}` : ''}` })), undefined);
  await loadFrames(); await loadFootprints(); markTitle(); status(`Opened ${project.index.projectId}. Select a map or create one.`);
} catch (error) { handle(error); } };
$('maps').onchange = async () => { try { if ($('maps').value) await openMap($('maps').value); } catch (error) { handle(error); } };
$('scenes').onchange = async () => { try { if (project && data) await loadStampScene(); } catch (error) { handle(error); } };
$('new-map').onclick = () => { if (!project) return status('Open a project first.', true); if ((dirty || sceneDirty) && !confirm('Discard unsaved map or object edits?')) return;
  const id = prompt('Stable map ID (lowercase):'); if (!id) return; if (!validId(id) || project.index.resources.some(item => item.kind === 'map' && item.id === id)) return status('Choose a unique lowercase map ID.', true);
  data = { schemaVersion: 1, id, orientation: 'isometric', columns: 10, rows: 8, tileWidth: 64, tileHeight: 32, origin: { x: 450, y: 24 }, palette: [],
    layers: [{ id: 'ground', visible: true, alpha: 1, collisionEnabled: false, data: Array(80).fill(null) }] };
  layerIndex = 0; tileIndex = -1; pan = { x: 0, y: 0 }; history = []; future = []; stagedScene = null; sceneDirty = false; sync(); changed(); status('New map: add a palette tile from a managed sheet, then paint and export.'); };
$('delete-map').onclick = async () => { try { if (!project || !data) return; const id = data.id, bundle = deleteManagedMapBundle(project, id); const saved = await saveIdeOrExport(project, bundle, () => download(bundle, `delete-map-${id}.json`)); if (saved) { await refreshProject(null); status(`Deleted ${id} from project.`); } else status('Delete bundle downloaded. Apply it and reopen the project.'); } catch (error) { handle(error); } };
function resize(nextColumns, nextRows) {
  const oldColumns = data.columns, oldRows = data.rows;
  if (data.schemaVersion === 2) {
    const next = Array(nextColumns * nextRows).fill(0);
    for (let row = 0; row < Math.min(oldRows, nextRows); row++) for (let col = 0; col < Math.min(oldColumns, nextColumns); col++) next[row * nextColumns + col] = data.elevationSteps[row * oldColumns + col];
    data.elevationSteps = next;
  }
  for (const layer of data.layers) {
    const next = Array(nextColumns * nextRows).fill(null);
    for (let row = 0; row < Math.min(oldRows, nextRows); row++) for (let col = 0; col < Math.min(oldColumns, nextColumns); col++) next[row * nextColumns + col] = layer.data[row * oldColumns + col];
    layer.data = next;
  }
  data.columns = nextColumns; data.rows = nextRows;
  if ((data.terrainRules ?? []).length) for (let i = 0; i < data.layers.length; i++) data = normalizeTerrain(data, i);
}
for (const id of ['orientation','columns','rows','tile-width','tile-height','origin-x','origin-y']) $(id).onchange = () => { if (!data) return; const cols = number('columns'), rows = number('rows');
  if (!Number.isInteger(cols) || !Number.isInteger(rows) || cols < 1 || rows < 1 || cols * rows > 1000000 || !Number.isInteger(number('tile-width')) || number('tile-width') < 1 || !Number.isInteger(number('tile-height')) || number('tile-height') < 1) return status('Use positive integer map and tile dimensions (up to one million cells).', true);
  snapshot(); if (cols !== data.columns || rows !== data.rows) resize(cols, rows);
  data.orientation = $('orientation').value; data.tileWidth = number('tile-width'); data.tileHeight = number('tile-height'); data.origin = { x: number('origin-x'), y: number('origin-y') };
  sync(); changed(); };
$('raise-map').onclick = () => { if (!project || !data || project.index.schemaVersion < 5 || data.schemaVersion === 2) return status('Upgrade the project to schema v5 first.', true);
  snapshot(); data.schemaVersion = 2; data.elevationStepPixels = 16; data.elevationSteps = Array(data.columns * data.rows).fill(0);
  data.layers.forEach(layer => { layer.pass = 'ground'; }); sync(); changed(); };
$('elevation-step').onchange = () => { if (!data || data.schemaVersion !== 2) return; const value = number('elevation-step');
  if (!Number.isSafeInteger(value) || value < 1) return status('Elevation step must be a positive integer.', true);
  snapshot(); data.elevationStepPixels = value; changed(); };
for (const side of ['west', 'east']) $(`${side}-face`).onchange = () => { if (!data || data.schemaVersion !== 2) return;
  snapshot(); data.cliffFaceFrames ??= {}; if ($(`${side}-face`).value) data.cliffFaceFrames[side] = $(`${side}-face`).value; else delete data.cliffFaceFrames[side]; changed(); };
$('layers').onchange = () => { layerIndex = Number($('layers').value); sync(); };
$('add-layer').onclick = () => { if (!data) return; const id = prompt('Stable layer ID:'); if (!id) return; if (!validId(id) || data.layers.some(item => item.id === id)) return status('Choose a unique lowercase layer ID.', true);
  snapshot(); data.layers.push({ id, visible: true, alpha: 1, collisionEnabled: false, data: Array(data.columns * data.rows).fill(null) }); layerIndex = data.layers.length - 1; sync(); changed(); };
$('remove-layer').onclick = () => { if (!data || data.layers.length <= 1) return status('Keep at least one layer.', true); snapshot(); data.layers.splice(layerIndex, 1); layerIndex = Math.min(layerIndex, data.layers.length - 1); sync(); changed(); };
for (const [button, delta] of [['up-layer',-1],['down-layer',1]]) $(button).onclick = () => { if (!data || layerIndex + delta < 0 || layerIndex + delta >= data.layers.length) return; snapshot(); [data.layers[layerIndex], data.layers[layerIndex + delta]] = [data.layers[layerIndex + delta], data.layers[layerIndex]]; layerIndex += delta; sync(); changed(); };
for (const id of ['visible','collision','alpha']) $(id).onchange = () => { const layer = currentLayer(); if (!layer) return; const alpha = number('alpha'); if (!Number.isFinite(alpha) || alpha < 0 || alpha > 1) return status('Layer alpha must be between 0 and 1.', true); snapshot(); Object.assign(layer, { visible: $('visible').checked, collisionEnabled: $('collision').checked, alpha }); sync(); changed(); };
$('layer-pass').onchange = () => { const layer = currentLayer(); if (!layer || data?.schemaVersion !== 2) return; snapshot(); layer.pass = $('layer-pass').value; changed(); };
$('palette').onchange = () => { tileIndex = Number($('palette').value); sync(); };
$('add-tile').onclick = () => { if (!data) return; const sprite = $('frames').value; const asset = frames.get(sprite); if (!asset) return status('Import a managed PNG sheet in Sprite Studio first.', true);
  if (asset.frame.pivot.x !== 0 || asset.frame.pivot.y !== 0 || asset.frame.rect.width * asset.scale !== data.tileWidth || asset.frame.rect.height * asset.scale !== data.tileHeight) return status('Tile frame needs top-left pivot and a rendered size matching this map tile.', true);
  const id = prompt('Stable tile ID:'); if (!id) return; if (!validId(id) || data.palette.some(item => item.id === id)) return status('Choose a unique lowercase tile ID.', true);
  snapshot(); data.palette.push({ id, sprite, solid: false }); tileIndex = data.palette.length - 1; sync(); changed(); };
$('remove-tile').onclick = () => { const tile = currentTile(); if (!tile) return;
  if ((data.terrainRules ?? []).some(rule => Object.values(rule.variants).includes(tile.id))) return status(`Remove terrain rules using ${tile.id} before deleting it.`, true);
  snapshot(); for (const layer of data.layers) layer.data = layer.data.map(id => id === tile.id ? null : id); data.palette.splice(tileIndex, 1); tileIndex = data.palette.length ? 0 : -1; sync(); changed(); };
for (const id of ['solid','frames']) $(id).onchange = () => { const tile = currentTile(); if (!tile) return; snapshot(); tile.solid = $('solid').checked; tile.sprite = $('frames').value; sync(); changed(); };
for (const id of ['paint','erase','fill','height-brush','stamp','terrain-brush']) $(id).onclick = () => { mode = id; for (const key of ['paint','erase','fill','height-brush','stamp','terrain-brush']) $(key).classList.toggle('active', key === id); };
$('undo').onclick = () => { if (!history.length || !data) return; future.push(structuredClone(data)); data = history.pop(); layerIndex = Math.min(layerIndex, data.layers.length - 1); tileIndex = Math.min(tileIndex, data.palette.length - 1); sync(); changed(); };
$('redo').onclick = () => { if (!future.length || !data) return; history.push(structuredClone(data)); data = future.pop(); sync(); changed(); };
$('undo-stamp').onclick = () => { if (!sceneHistory.length || !stagedScene) return; sceneFuture.push(structuredClone(stagedScene)); stagedScene = sceneHistory.pop(); sceneChanged(); };
$('redo-stamp').onclick = () => { if (!sceneFuture.length || !stagedScene) return; sceneHistory.push(structuredClone(stagedScene)); stagedScene = sceneFuture.pop(); sceneChanged(); };
$('zoom').oninput = draw;
$('terrain-rules').onchange = syncTerrain;
$('add-terrain').onclick = () => { try {
  if (!data?.palette.length) throw new Error('Add a palette tile before creating terrain rules.');
  const ruleId = prompt('Stable terrain rule ID (lowercase):'); if (ruleId === null) return;
  if (!validId(ruleId) || (data.terrainRules ?? []).some(rule => rule.id === ruleId)) throw new Error('Choose a unique lowercase terrain rule ID.');
  const base = $('terrain-base').value;
  if (!data.palette.some(tile => tile.id === base)) throw new Error('Choose a base palette tile.');
  const candidate = structuredClone(data); candidate.terrainRules ??= [];
  candidate.terrainRules.push({ id: ruleId, variants: Object.fromEntries(Array.from({ length: 16 }, (_, mask) => [String(mask), base])) });
  validateTerrainRules(candidate); snapshot(); data = candidate; sync(); $('terrain-rules').value = ruleId; syncTerrain(); changed();
} catch (error) { handle(error); } };
$('remove-terrain').onclick = () => { if (!data) return; const selected = $('terrain-rules').value;
  if (!(data.terrainRules ?? []).some(rule => rule.id === selected)) return;
  snapshot(); data.terrainRules = data.terrainRules.filter(rule => rule.id !== selected); sync(); changed();
};
$('import-file').onchange = () => renderExternalMapping().catch(handle);
$('import-format').onchange = () => renderExternalMapping().catch(handle);
function externalMapping() {
  const mapping = Object.fromEntries([...$('import-ids').querySelectorAll('select[data-source-tile]')].map(select => [select.dataset.sourceTile, select.value]));
  const override = $('import-mapping').value.trim(); if (override) {
    const extra = JSON.parse(override); if (!extra || typeof extra !== 'object' || Array.isArray(extra)) throw new Error('Advanced mapping must be a JSON object.');
    Object.assign(mapping, extra);
  }
  return mapping;
}
$('import-map').onclick = async () => { try {
  if (!project || !data) throw new Error('Open a managed map with palette tiles first.');
  const file = $('import-file').files?.[0]; if (!file) throw new Error('Choose a TMJ or LDtk JSON file.');
  const raw = await file.text(); let source;
  try { source = JSON.parse(raw); } catch (error) { throw new Error(`Source JSON is invalid: ${error.message}`); }
  const mapping = externalMapping();
  const format = $('import-format').value;
  const result = format === 'tiled' ? importTiledMap(data, source, mapping) : importLDtkMap(data, source, mapping);
  validateTerrainRules(result.map);
  const backup = URL.createObjectURL(new Blob([raw], { type: 'application/json' }));
  const link = document.createElement('a'); link.href = backup; link.download = `${data.id}.original.${format === 'tiled' ? 'tmj' : 'ldtk.json'}`;
  link.click(); setTimeout(() => URL.revokeObjectURL(backup), 1000);
  snapshot(); data = result.map; layerIndex = 0; tileIndex = data.palette.length ? 0 : -1;
  stagedScene = null; sceneDirty = false; sceneHistory = []; sceneFuture = [];
  sync(); changed(); status(`Staged ${format.toUpperCase()} map; original source downloaded. ${result.warnings.join(' ') || 'Save Map to apply the checked import.'}`);
} catch (error) { handle(error); } };
$('roundtrip-map').onclick = async () => { try {
  if (!data) throw new Error('Open a managed map before exporting edited source.');
  const file = $('import-file').files?.[0]; if (!file) throw new Error('Select the original TMJ or LDtk JSON source for round-trip export.');
  const source = JSON.parse(await file.text()), mapping = externalMapping();
  const format = $('import-format').value;
  const result = format === 'tiled' ? roundTripTiledMap(data, source, mapping) : roundTripLDtkMap(data, source, mapping);
  download(result, `${data.id}.edited.${format === 'tiled' ? 'tmj' : 'ldtk.json'}`);
  status(`Exported edited ${format.toUpperCase()} source. Review source-only layers before using it in ${format === 'tiled' ? 'Tiled' : 'LDtk'}.`);
} catch (error) { handle(error); } };
canvas.onpointerdown = event => { if (!data) return; if (event.shiftKey) { const p = point(event); drag = { pan: true, x: p.px, y: p.py, start: { ...pan } }; }
  else { if (mode !== 'stamp') snapshot(); drag = { pan: false, lastCell: null }; try { paint(event); } catch (error) { handle(error); } } canvas.setPointerCapture(event.pointerId); };
canvas.onpointermove = event => { showCoordinates(event); if (!drag) return; if (drag.pan) { const p = point(event), zoom = number('zoom'); pan.x = drag.start.x + (p.px - drag.x) / zoom; pan.y = drag.start.y + (p.py - drag.y) / zoom; draw(); }
  else if (mode !== 'fill') { try { paint(event); } catch (error) { handle(error); } } };
canvas.onpointerup = () => { drag = null; };
$('save').onclick = async () => { try { if (!project || !data) throw new Error('Open or create a map first.'); if (!data.palette.length) throw new Error('Add a palette tile before export.');
  const id = data.id, bundle = createMapSaveBundle(project, data); const saved = await saveIdeOrExport(project, bundle, () => download(bundle, `${id}.map-bundle.json`)); if (saved) { await refreshProject(id); status(`Saved ${id} to project.`); } else status('Map bundle downloaded. Apply it from the game folder, then reopen the project.'); } catch (error) { handle(error); } };
$('save-stamps').onclick = async () => { try {
  if (!project || !data || !stagedScene || !sceneDirty) throw new Error('Stamp an object in an attached scene before export.');
  if (dirty) throw new Error('Apply map edits and reopen before exporting scene stamps.');
  const sceneId = stagedScene.id, bundle = createStampedSceneBundle(project, stagedScene);
  const saved = await saveIdeOrExport(project, bundle, () => download(bundle, `${sceneId}.stamped-scene-bundle.json`));
  if (saved) { await refreshProject(data.id); status(`Saved object stamps in ${sceneId}.`); }
  else status('Scene bundle downloaded. Apply it from the game folder, then reopen the project.');
} catch (error) { handle(error); } };
$('attach').onclick = async () => { try { if (!project || !data) throw new Error('Open a saved map first.'); const id = data.id, bundle = selectSceneMapBundle(project, $('scenes').value, id); const saved = await saveIdeOrExport(project, bundle, () => download(bundle, `attach-${id}.json`)); if (saved) { await refreshProject(id); status(`Attached ${id} to scene.`); } else status('Scene attachment bundle downloaded. Apply and reopen the project.'); } catch (error) { handle(error); } };
$('detach').onclick = async () => { try { if (!project) throw new Error('Open a project first.'); const sceneId = $('scenes').value, bundle = selectSceneMapBundle(project, sceneId, null); const saved = await saveIdeOrExport(project, bundle, () => download(bundle, `detach-map-${sceneId}.json`)); if (saved) { await refreshProject(data?.id); status(`Detached map from ${sceneId}.`); } else status('Scene detachment bundle downloaded. Apply and reopen the project.'); } catch (error) { handle(error); } };
window.addEventListener('beforeunload', event => { if (dirty || sceneDirty) { event.preventDefault(); event.returnValue = ''; } });
