import { dependencies, loadingAssets, resolveBundles, assetFile } from './loading-project.mjs';
import { inspectProjectResources } from './project-browser.mjs';
import {
  Game,
  GameElement,
  PrefabRegistry,
  Scene,
  SceneSerializer,
  GameLog,
  GameLogLevels,
  ManagedTileMap,
} from '@morvillestudios/maverick';
import { openManagedProject, readManagedScene, readManagedObjectDefinition, createSceneOperation, createManagedSceneOperation, createManagedObjectOperation, createVisualObjectOperation, selectStartupSceneOperation, duplicateManagedSceneOperation, moveManagedSceneDataOperation, duplicateManagedObjectOperation, moveManagedObjectScriptOperation, deleteManagedResourceOperation } from './managed-project.mjs';
import { readManagedMap, selectSceneMapBundle } from './map-project.mjs';
import { readSpriteSheet } from './sprite-project.mjs';
import { hierarchyRows, editorView, setEditorFlag, reparentElements, translateElements, resizeElement, setInstanceState, alignElements, removeElements } from './scene-hierarchy.mjs';
import { applyIdeBundle, detectIdeService, runIdeCheck, runIdeRecover, downloadIdeWebExport, showIdeError } from './ide-service.mjs';
import { setSceneLight, removeSceneLight } from './scene-lighting.mjs';
import { attachPlayProfiler } from './play-profiler.mjs';
import { attachSceneBreakpoints, breakpointKey, sceneHookLines } from './play-breakpoints.mjs';
import { openBreakpointState } from './play-breakpoint-state.mjs';

const TILE_SIZE = 32;
const COLS = 20;
const ROWS = 12;

const logger = new GameLog('editor', GameLogLevels.info);
const prefabs = new PrefabRegistry();

class EditorActor extends GameElement {
  onUpdate(game, dt) {
    if (this.Config.type === 'hero') {
      const speed = 160;
      if (game.Input.isActionPressed('left')) this.Config.pos.x -= speed * dt;
      if (game.Input.isActionPressed('right')) this.Config.pos.x += speed * dt;
      if (game.Input.isActionPressed('up')) this.Config.pos.y -= speed * dt;
      if (game.Input.isActionPressed('down')) this.Config.pos.y += speed * dt;
    }
  }
  onDraw(game) {
    const { x, y } = this.Config.pos;
    const { width, height } = this.Config.size;
    game.Viewport.drawRect(x, y, width, height, this.State.color || '#00d4ff', '#f8fafc', 1);
  }
}

['default', 'hero', 'npc', 'platform'].forEach((type) => {
  prefabs.register(type, (l, c, s) => new EditorActor(l, c, s));
});

const tileData = new Array(COLS * ROWS).fill(0);
for (let c = 0; c < COLS; c++) tileData[(ROWS - 1) * COLS + c] = 2;

let scene = new Scene(logger, { id: 'level_1', depthSort: true });
scene.Elements.add(prefabs.create('hero', logger, { name: 'hero', type: 'hero', pos: { x: 80, y: 280 }, size: { width: 28, height: 36, scale: 1 }, zIndex: 2 }, { color: '#00d4ff' }));
scene.Elements.add(prefabs.create('platform', logger, { name: 'ledge_1', type: 'platform', pos: { x: 220, y: 240 }, size: { width: 120, height: 20, scale: 1 }, zIndex: 1 }, { color: '#ff8c1a' }));

let selectedName = 'hero';
let selectedNames = new Set(['hero']);
let selectionAnchor = 'hero';
let toolMode = 'select'; // 'select' | 'tile'
let brushTile = 1;
let dragging = false;
let dragOffset = { x: 0, y: 0 };
let dragOrigin = null;
let dragScene = null;
let dragNames = [];
let dragHandle = null;
let activePlayGame = null;
let playInspectorTimer = null;
let playTrace = [];
let playTraceRestorers = [];
let playTraceChannel = null;
let playDebugCanvas = null;
let playDrawMs = null;
let restorePlayDraw = null;
let playProfiler = null;
let restorePlayBreakpoints = null;
let sourceHit = null;
let playStepping = false;
let breakpointState = null;
const playSourceLines = new Map();
let sourceGeneration = 0;
async function indexPlaySource(project, scenes) {
  const generation = ++sourceGeneration;
  playSourceLines.clear();
  for (const scene of scenes) {
    const script = project?.index.resources.find(item => item.kind === 'scene' && item.id === scene.Id)?.script;
    if (!script) continue;
    try {
      const parts = script.split('/'); let folder = project.directory;
      for (const part of parts.slice(0, -1)) folder = await folder.getDirectoryHandle(part);
      const source = await (await (await folder.getFileHandle(parts.at(-1))).getFile()).text();
      if (generation !== sourceGeneration) return;
      for (const [method, line] of Object.entries(sceneHookLines(source))) {
        playSourceLines.set(scene.Id + ':' + method, line);
      }
    } catch { /* Source links remain available without a line number. */ }
  }
}
function detachPlayTrace() {
  for (const restore of playTraceRestorers.splice(0)) restore();
  playTraceChannel?.close(); playTraceChannel = null;
  playTrace = [];
}
function attachPlayTrace(game, project) {
  detachPlayTrace();
  if (typeof BroadcastChannel === 'function') playTraceChannel = new BroadcastChannel(`maverick-play-trace:${project.index.projectId}`);
  const attached = new Set();
  const behaviorIds = project.index.resources.filter(item => item.kind === 'behavior').map(item => item.id);
  const watch = (runner, label) => {
    if (!runner || attached.has(runner)) return;
    attached.add(runner);
    const previous = runner.onTrace;
    runner.onTrace = (ruleId, event) => {
      previous?.(ruleId, event);
      playTrace.push(`${label}/${ruleId} ← ${event.kind}${event.kind === 'input' ? ':' + event.action + ':' + event.phase : event.kind === 'signal' ? ':' + event.id : ''}`);
      if (playTrace.length > 20) playTrace.shift();
      playTraceChannel?.postMessage({ projectId: project.index.projectId, behaviorId: label.split('/').at(-1), ruleId, eventKind: event.kind });
      renderPlayInspector();
    };
    playTraceRestorers.push(() => { if (!runner.IsDisposed) runner.onTrace = previous; });
  };
  for (const resource of project.index.resources.filter(item => item.kind === 'scene')) {
    if (!game.Scenes.has(resource.id)) continue;
    const scene = game.Scenes.get(resource.id);
    for (const id of resource.behaviorIds ?? []) watch(scene.getVisualBehavior(id), `${resource.id}/${id}`);
    for (const element of scene.Elements.All) for (const id of behaviorIds) {
      watch(scene.getObjectVisualBehavior(element.Config.name, id), `${resource.id}/${element.Config.name}/${id}`);
    }
  }
}
function renderCollisionOverlay(game) {
  const source = game.Viewport.Canvas;
  if (!source || !document.getElementById('play-collisions').checked) {
    playDebugCanvas?.remove(); playDebugCanvas = null;
    return;
  }
  if (!playDebugCanvas) {
    playDebugCanvas = document.createElement('canvas');
    playDebugCanvas.id = 'play-collision-overlay';
    Object.assign(playDebugCanvas.style, { position: 'absolute', pointerEvents: 'none', background: 'transparent', border: '0', borderRadius: '0', maxWidth: 'none', height: 'auto', zIndex: '10' });
    playRoot.style.position = 'relative';
    playRoot.appendChild(playDebugCanvas);
  }
  const width = game.Viewport.Config.width, height = game.Viewport.Config.height;
  if (playDebugCanvas.width !== width || playDebugCanvas.height !== height) { playDebugCanvas.width = width; playDebugCanvas.height = height; }
  const rootBox = playRoot.getBoundingClientRect(), sourceBox = source.getBoundingClientRect();
  Object.assign(playDebugCanvas.style, { left: `${sourceBox.left - rootBox.left}px`, top: `${sourceBox.top - rootBox.top}px`, width: `${sourceBox.width}px`, height: `${sourceBox.height}px` });
  const ctx = playDebugCanvas.getContext('2d');
  ctx.clearRect(0, 0, width, height);
  const scene = game.Scenes.Current;
  const camera = scene?.Camera;
  const elements = scene?.Elements.All ?? game.Elements.All;
  let count = 0;
  for (const element of elements) {
    const collision = element.Config.collisions;
    if (!collision?.Active) continue;
    for (const box of collision.Boxes) {
      if (++count > 500) return;
      const corners = [{ x: box.XPos, y: box.YPos }, { x: box.X2Pos, y: box.YPos }, { x: box.X2Pos, y: box.Y2Pos }, { x: box.XPos, y: box.Y2Pos }]
        .map(point => camera ? camera.worldToScreen(point) : point);
      ctx.beginPath(); ctx.moveTo(corners[0].x, corners[0].y);
      for (const corner of corners.slice(1)) ctx.lineTo(corner.x, corner.y);
      ctx.closePath(); ctx.fillStyle = 'rgba(239,68,68,.18)'; ctx.fill();
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2; ctx.stroke();
    }
  }
}
function attachPlayDraw(game) {
  restorePlayDraw?.();
  const original = game.onDraw;
  game.onDraw = function (...args) { const start = performance.now(); try { return original.apply(this, args); } finally { playDrawMs = performance.now() - start; } };
  restorePlayDraw = () => { game.onDraw = original; playDrawMs = null; };
}
function renderPlayInspector() {
  const output = document.getElementById('play-inspector');
  const game = activePlayGame, current = game?.Scenes.Current;
  if (!game) { output.textContent = 'Start Play to inspect the active scene.'; document.getElementById('play-profile').replaceChildren(); return; }
  const lines = [`Game: ${game.Config.name}`, `Scene: ${current?.Id ?? 'none'}`, `Input focus: ${game.IsFocused ? 'yes' : 'no'}`];
  if (sourceHit) lines.push('Before ' + sourceHit.path + ':' + sourceHit.line, ...sourceHit.locals);
  if (loadingSnapshot) {
    const {phase,stage,completed,total,error} = loadingSnapshot;
    lines.push('Load: ' + phase + ' ' + (stage ?? '') + ' ' + completed + '/' + total + (error?.assetId ? ' ' + error.assetId : ''));
  }
  if (current?.Map) lines.push(`Map: ${current.Map.Id} ${current.Map.Columns}×${current.Map.Rows}`);
  if (playDrawMs !== null) lines.push(`Last draw: ${playDrawMs.toFixed(2)} ms`);
  const heap = performance.memory?.usedJSHeapSize;
  lines.push(`JS heap: ${Number.isFinite(heap) ? (heap / 1048576).toFixed(1) + ' MiB' : 'unavailable in this browser'}`);
  const actions = game.Input.getActionStates();
  lines.push(`Input actions: ${actions.length ? actions.map(item => `${item.action}=${item.pressed ? 'held' : 'up'}${item.justPressed ? '↑' : item.justReleased ? '↓' : ''}`).join(', ') : 'none bound'}`);
  const camera = current?.Camera;
  if (camera) lines.push(`Camera: (${camera.x.toFixed(1)}, ${camera.y.toFixed(1)}) zoom ${camera.zoom.toFixed(2)} rotation ${camera.rotation.toFixed(2)}`);
  const elements = current?.Elements.All ?? game.Elements.All;
  lines.push(`Objects: ${elements.length}`);
  for (const item of elements.slice(0, 100)) {
    const pos = item.getWorldPosition();
    let state = '';
    try { state = JSON.stringify(item.State); } catch { state = '[unavailable]'; }
    lines.push(`${item.Config.name} : ${item.Config.type} @ (${pos.x.toFixed(1)}, ${pos.y.toFixed(1)})${item.Config.parent ? ` parent ${item.Config.parent}` : ''}`);
    if (state && state !== '{}') lines.push(`  state ${state.slice(0, 240)}`);
  }
  if (elements.length > 100) lines.push(`… ${elements.length - 100} more objects`);
  if (playTrace.length) lines.push('Recent behavior rules:', ...playTrace);
  output.textContent = lines.join('\n');
  if (sourceHit) {
    const link = document.createElement('a');
    link.href = './code-studio.html?path=' + encodeURIComponent(sourceHit.path) + '&line=' + sourceHit.line;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = 'Open paused line in Code Studio';
    output.prepend(link, '\n');
  }
  const profile = document.getElementById('play-profile'); profile.replaceChildren();
  for (const item of playProfiler?.report({ detailed: true }) ?? []) {
    const row = document.createElement('div'); row.textContent = `${item.label}: self ${item.self.toFixed(2)} ms, avg ${item.average.toFixed(2)} ms, p95 ${item.p95.toFixed(2)} ms, max ${item.maximum.toFixed(2)} ms (${item.count} samples)`;
    const match = /^scene:([^ ]+) /.exec(item.label);
    const script = match && managedProject?.index.resources.find(resource => resource.kind === 'scene' && resource.id === match[1])?.script;
    if (script) { const link = document.createElement('a'); const method = item.label.endsWith(' update') ? 'update' : 'draw'; const line = playSourceLines.get(`${match[1]}:${method}`); link.href = `./code-studio.html?path=${encodeURIComponent(script)}${line ? `&line=${line}` : ''}`; link.textContent = ' Open source'; row.append(link); }
    profile.append(row);
  }
  renderCollisionOverlay(game);
}
function populateBreakpoints(select, ids, selected) {
  select.replaceChildren(new Option('No breakpoint', ''));
  select.setAttribute('aria-label', 'Pause after scene update or draw');
  for (const id of ids) for (const phase of ['update', 'draw']) {
    select.add(new Option('After ' + id + ' ' + phase, breakpointKey(id, phase)));
  }
  select.value = selected;
  if (select.selectedIndex < 0) select.value = '';
}
function startPlayInspector() {
  clearInterval(playInspectorTimer);
  attachPlayDraw(activePlayGame);
  const scenes = (managedProject?.index.resources ?? []).filter(item => item.kind === 'scene' && activePlayGame.Scenes.has(item.id)).map(item => activePlayGame.Scenes.get(item.id));
  if (!scenes.length && activePlayGame.Scenes.Current) scenes.push(activePlayGame.Scenes.Current);
  void indexPlaySource(managedProject, scenes);
  const breakSelect = document.getElementById('play-break-scene'), selectedBreak = breakSelect.value;
  populateBreakpoints(breakSelect, scenes.map(scene => scene.Id), selectedBreak);
  playProfiler = attachPlayProfiler(activePlayGame, scenes);
  restorePlayBreakpoints = attachSceneBreakpoints(activePlayGame, scenes,
    id => !playStepping && !playPaused && document.getElementById('play-break-scene').value === id,
    (id, phase) => { if (!activePlayGame.IsPaused) activePlayGame.pause(); playPaused = true; pauseBtn.textContent = '▶ Resume'; statusEl.textContent = `Paused after scene ${id} ${phase}.`; renderPlayInspector(); },
    hit => {
      sourceHit = hit;
      if (!playStepping && !playPaused) {
        if (!activePlayGame.IsPaused) activePlayGame.pause();
        playPaused = true;
        pauseBtn.textContent = '▶ Resume';
      }
      statusEl.textContent = 'Paused after frame. Locals captured before ' + hit.path + ':' + hit.line;
      renderPlayInspector();
    });
  renderPlayInspector();
  playInspectorTimer = setInterval(renderPlayInspector, 200);
}
function stopPlayInspector() {
  sourceHit = null;
  sourceGeneration++; playSourceLines.clear();
  clearInterval(playInspectorTimer); playInspectorTimer = null;
  restorePlayBreakpoints?.(); restorePlayBreakpoints = null;
  playProfiler?.dispose(); playProfiler = null;
  restorePlayDraw?.(); restorePlayDraw = null;
  playDebugCanvas?.remove(); playDebugCanvas = null;
  renderPlayInspector();
}
document.getElementById('reset-play-profile').addEventListener('click', () => { playProfiler?.reset(); renderPlayInspector(); });

const undoStack = [];
const redoStack = [];

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const playRoot = document.getElementById('play-root');
const statusEl = document.getElementById('editor-status');
const hierarchyEl = document.getElementById('hierarchy');
const jsonBox = document.getElementById('json-box');
const projectNameEl = document.getElementById('project-name');
const projectScenesEl = document.getElementById('project-scenes');
const projectScenePathEl = document.getElementById('project-scene-path');
const managedObjectEl = document.getElementById('managed-object');
const saveBundleBtn = document.getElementById('btn-save-bundle');
const saveLocalBtn = document.getElementById('btn-save-local');
const projectMapEl = document.getElementById('project-map');
const mapAttachBtn = document.getElementById('btn-map-attach');
const projectUiEl = document.getElementById('project-ui');
const uiAttachBtn = document.getElementById('btn-ui-attach');
let managedProject = null;
let managedSceneId = '';
let managedBaseline = '';
let managedMapData = null;
let managedMap = null;
let managedDefinitions = [];
let managedFrames = new Map();

async function loadManagedFrames(project) {
  const sheets = project.index.resources.filter(item => item.kind === 'spritesheet' && item.format === 'maverick-frames-v1');
  const loaded = await Promise.all(sheets.map(async item => {
    const { metadata, imageFile } = await readSpriteSheet(project, item.id);
    const url = URL.createObjectURL(imageFile);
    const image = new Image();
    try { image.src = url; await image.decode(); }
    finally { URL.revokeObjectURL(url); }
    return metadata.frames.map(frame => [item.id + '/' + frame.id, { image, frame, scale: metadata.renderScale }]);
  }));
  return new Map(loaded.flat());
}

function hydrateEditorScene(data, targetLogger = logger, project = managedProject, mapData = managedMapData, definitions = managedDefinitions) {
  if (!project) return SceneSerializer.deserialize(data, targetLogger, prefabs);
  const next = new Scene(targetLogger, { id: data.id, depthSort: data.depthSort, metadata: data.metadata });
  if (mapData) next.setMap(new ManagedTileMap(mapData));
  for (const definition of definitions) next.registerObjectDefinition(definition);
  SceneSerializer.populate(next, data, prefabs);
  return next;
}

function showProjectError(error) {
  statusEl.textContent = `Project error: ${error.message}`;
}

function hasUnsavedManagedEdits() {
  return Boolean(managedProject && managedSceneId && JSON.stringify(SceneSerializer.serialize(scene)) !== managedBaseline);
}

async function selectManagedScene(id, project = managedProject) {
  if (activePlayGame) throw new Error('Stop Play Scene before opening another scene.');
  if (project === managedProject && id !== managedSceneId && hasUnsavedManagedEdits() &&
      !window.confirm('Discard unsaved scene edits before switching scenes?')) return false;
  const data = await readManagedScene(project, id);
  for (const item of project.index.resources.filter(resource => resource.kind === 'object')) {
    if (!prefabs.has(item.id)) prefabs.register(item.id, (l, c, s) => new EditorActor(l, c, s));
  }
  for (const item of data.elements) {
    if (typeof item.type === 'string' && !prefabs.has(item.type)) prefabs.register(item.type, (l, c, s) => new EditorActor(l, c, s));
  }
  const mapId = project.index.resources.find(item => item.kind === 'scene' && item.id === id)?.mapId;
  const mapData = mapId ? await readManagedMap(project, mapId) : null;
  const nextMap = mapData ? new ManagedTileMap(mapData) : null;
  const definitions = await Promise.all(project.index.resources.filter(item => item.kind === 'object' && item.format === 'maverick-object-v1')
    .map(item => readManagedObjectDefinition(project, item.id)));
  const frames = await loadManagedFrames(project);
  const nextScene = hydrateEditorScene(data, logger, project, mapData, definitions);
  managedProject = project;
  managedMapData = mapData;
  managedMap = nextMap;
  managedDefinitions = definitions;
  managedFrames = frames;
  scene = nextScene;
  managedSceneId = id;
  managedBaseline = JSON.stringify(SceneSerializer.serialize(scene));
  refreshLightingFields();
  selectedName = scene.Elements.All[0]?.Config.name ?? '';
  selectedNames = new Set(selectedName ? [selectedName] : []);
  selectionAnchor = selectedName;
  undoStack.length = 0;
  redoStack.length = 0;
  projectScenesEl.value = id;
  projectNameEl.textContent = project.index.projectId;
  projectScenePathEl.textContent = project.scenes.find(item => item.id === id).path;
  projectMapEl.replaceChildren(new Option('No map', ''));
  for (const item of project.index.resources.filter(item => item.kind === 'map')) projectMapEl.add(new Option(item.id, item.id));
  projectMapEl.value = mapId ?? '';
  projectMapEl.disabled = project.index.schemaVersion < 3;
  mapAttachBtn.disabled = project.index.schemaVersion < 3;
  projectUiEl.replaceChildren(new Option('No scene UI', ''));
  for (const item of project.index.resources.filter(resource => resource.kind === 'ui' && resource.format === 'maverick-ui-v1')) projectUiEl.add(new Option(item.id, item.id));
  projectUiEl.value = data.metadata?.visualUiLayoutId ?? '';
  const canAttachUi = project.index.schemaVersion >= 6 && !project.index.resources.find(item => item.kind === 'scene' && item.id === id)?.script;
  projectUiEl.disabled = !canAttachUi;
  uiAttachBtn.disabled = !canAttachUi;
  document.getElementById('mode-tile').disabled = project.index.schemaVersion >= 3;
  toolMode = 'select';
  document.getElementById('tile-palette').style.display = 'none';
  saveBundleBtn.disabled = false;
  syncUI();
  statusEl.textContent = `Opened ${id}. Changes remain in memory until the save bundle is applied.`;
  return true;
}

mapAttachBtn.addEventListener('click', () => {
  try {
    if (hasUnsavedManagedEdits()) throw new Error('Apply the current scene save bundle and reopen before changing its map.');
    downloadBundle(selectSceneMapBundle(managedProject, managedSceneId, projectMapEl.value || null), `map-${managedSceneId}`);
  } catch (error) { showProjectError(error); }
});

uiAttachBtn.addEventListener('click', () => {
  try {
    if (!managedProject || !managedSceneId) throw new Error('Open a managed scene first.');
    const selected = projectUiEl.value;
    const data = SceneSerializer.serialize(scene);
    data.metadata = { ...(data.metadata ?? {}) };
    if (selected) data.metadata.visualUiLayoutId = selected;
    else delete data.metadata.visualUiLayoutId;
    applySceneData(data, selected ? `Attached UI layout ${selected}. Save the scene to use it in Play.` : 'Removed scene UI layout. Save the scene to apply it.');
  } catch (error) { showProjectError(error); }
});

function refreshLightingFields() {
  const data = scene.Config.metadata?.maverickLighting;
  if (data?.format !== 'maverick-lighting-v1' || !Array.isArray(data.lights)) { document.getElementById('light-ambient-color').value = '#050814'; document.getElementById('light-ambient-alpha').value = 0.65; return; }
  document.getElementById('light-ambient-color').value = data.ambientColor;
  document.getElementById('light-ambient-alpha').value = data.ambientAlpha;
  const light = data.lights.find(item => item.id === document.getElementById('light-id').value) ?? data.lights[0];
  if (!light) return;
  for (const [field, value] of Object.entries({ id: light.id, x: light.x, y: light.y, radius: light.radius, color: light.color ?? '#ffd17a', intensity: light.intensity ?? 1 })) document.getElementById(`light-${field}`).value = value;
}
document.getElementById('light-id').addEventListener('change', () => {
  const id = document.getElementById('light-id').value;
  const data = scene.Config.metadata?.maverickLighting;
  if (data?.format === 'maverick-lighting-v1' && Array.isArray(data.lights) && data.lights.some(light => light.id === id)) refreshLightingFields();
});
document.getElementById('light-save').addEventListener('click', () => {
  try {
    const value = id => document.getElementById(id).value;
    const settings = { ambientColor: value('light-ambient-color'), ambientAlpha: Number(value('light-ambient-alpha')) };
    const light = { id: value('light-id'), x: Number(value('light-x')), y: Number(value('light-y')), radius: Number(value('light-radius')), color: value('light-color'), intensity: Number(value('light-intensity')) };
    applySceneData(setSceneLight(SceneSerializer.serialize(scene), settings, light), `Updated light ${light.id}. Save the scene to apply it.`);
  } catch (error) { showProjectError(error); }
});
document.getElementById('light-remove').addEventListener('click', () => {
  try { const id = document.getElementById('light-id').value; applySceneData(removeSceneLight(SceneSerializer.serialize(scene), id), `Removed light ${id}. Save the scene to apply it.`); }
  catch (error) { showProjectError(error); }
});

document.getElementById('btn-open-project').addEventListener('click', async () => {
  try {
    if (activePlayGame) throw new Error('Stop Play Scene before opening another project.');
    if (hasUnsavedManagedEdits() && !window.confirm('Discard unsaved scene edits before opening another project?')) return;
    if (!window.showDirectoryPicker) throw new Error('Folder access is unavailable here. Open this editor on localhost or HTTPS in a supported browser.');
    const directory = await window.showDirectoryPicker({ mode: 'read' });
    const project = await openManagedProject(directory);
    if (project.scenes.length === 0) throw new Error('This project has no indexed scene JSON. Script-only scenes cannot be edited in this first managed-project slice.');
    await selectManagedScene(project.scenes[0].id, project);
    const directSave = await detectIdeService(project);
    saveLocalBtn.disabled = !directSave;
    document.getElementById('btn-export-web').disabled = !directSave;
    document.getElementById('btn-recover').disabled = !directSave;
    for (const control of document.querySelectorAll('[data-ide-check]')) control.disabled = !directSave;
    projectScenesEl.replaceChildren();
    for (const item of project.scenes) {
      const option = document.createElement('option');
      option.value = item.id;
      option.textContent = `${item.id} — ${item.path}`;
      projectScenesEl.appendChild(option);
    }
    const breaks = document.getElementById('play-break-scene');
    populateBreakpoints(breaks, project.scenes.map(item => item.id), '');
    breakpointState?.close(); breakpointState = openBreakpointState(project.index.projectId, id => { breaks.value = id; }); breaks.value = breakpointState.value;
    projectScenesEl.disabled = false;
    projectScenesEl.value = project.scenes[0].id;
    managedObjectEl.replaceChildren();
    for (const item of project.index.resources.filter(resource => resource.kind === 'object')) {
      const option = document.createElement('option');
      option.value = item.id;
      option.textContent = item.id;
      managedObjectEl.appendChild(option);
    }
    managedObjectEl.disabled = managedObjectEl.options.length === 0;
    document.getElementById('add-managed-object').disabled = managedObjectEl.disabled;
    for (const id of ['add-hero', 'add-npc', 'add-platform']) document.getElementById(id).disabled = true;
  } catch (error) {
    if (error.name !== 'AbortError') showProjectError(error);
  }
});
document.getElementById('play-break-scene').addEventListener('change', event => { breakpointState?.set(event.target.value); });

projectScenesEl.addEventListener('change', async () => {
  try {
    const changed = await selectManagedScene(projectScenesEl.value);
    if (!changed) projectScenesEl.value = managedSceneId;
  }
  catch (error) { showProjectError(error); projectScenesEl.value = managedSceneId; }
});

function downloadBundle(bundle, label) {
  const blob = new Blob([JSON.stringify(bundle, null, 2) + '\n'], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${managedProject.index.projectId}-${label}-operation.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  statusEl.textContent = `Operation bundle exported for ${label}. Apply it with the project's apply:project command, then reopen the folder.`;
}

saveBundleBtn.addEventListener('click', () => {
  try {
    if (!managedProject || !managedSceneId) throw new Error('Open an indexed scene first.');
    const bundle = createSceneOperation(managedProject, managedSceneId, SceneSerializer.serialize(scene));
    downloadBundle(bundle, managedSceneId);
  } catch (error) { showProjectError(error); }
});

saveLocalBtn.addEventListener('click', async () => {
  try {
    if (!managedProject || !managedSceneId) throw new Error('Open an indexed scene first.');
    const id = managedSceneId;
    const bundle = createSceneOperation(managedProject, id, SceneSerializer.serialize(scene));
    await applyIdeBundle(managedProject, bundle);
    const reopened = await openManagedProject(managedProject.directory);
    await selectManagedScene(id, reopened);
    statusEl.textContent = `Saved ${id} to ${reopened.index.projectId}, checked and reopened.`;
  } catch (error) { showProjectError(error); }
});
for (const control of document.querySelectorAll('[data-ide-check]')) control.addEventListener('click', async () => {
  const output = document.getElementById('ide-check-output');
  try {
    if (!managedProject) throw new Error('Open a managed project first.');
    output.textContent = `Running ${control.dataset.ideCheck}…`;
    const result = await runIdeCheck(managedProject, control.dataset.ideCheck);
    output.textContent = result.output || `${control.dataset.ideCheck} passed.`;
    statusEl.textContent = `${control.dataset.ideCheck} completed for ${managedProject.index.projectId}.`;
  } catch (error) { showIdeError(output, error); showProjectError(error); }
});
document.getElementById('btn-export-web').addEventListener('click', async () => {
  const output = document.getElementById('ide-check-output');
  try {
    if (!managedProject) throw new Error('Open a managed project first.');
    output.textContent = 'Checking, building and exporting web game…';
    await downloadIdeWebExport(managedProject);
    output.textContent = 'Checked web build exported as a ZIP.';
    statusEl.textContent = `Exported ${managedProject.index.projectId} for web hosting.`;
  } catch (error) { showIdeError(output, error); showProjectError(error); }
});
document.getElementById('btn-recover').addEventListener('click', async () => {
  const output = document.getElementById('ide-check-output');
  try {
    if (!managedProject) throw new Error('Open a managed project first.');
    const result = await runIdeRecover(managedProject);
    output.textContent = `${result.output}\nReopen the project folder to refresh the editor.`;
    statusEl.textContent = `Recovered ${managedProject.index.projectId}. Reopen the project folder.`;
  } catch (error) { showIdeError(output, error); showProjectError(error); }
});

document.getElementById('btn-new-scene').addEventListener('click', () => {
  try {
    if (!managedProject) throw new Error('Open a managed project first.');
    const id = window.prompt('New scene ID (lowercase letters, digits, hyphens):');
    if (id === null) return;
    downloadBundle(createManagedSceneOperation(managedProject, id), `new-scene-${id}`);
  } catch (error) { showProjectError(error); }
});

document.getElementById('btn-new-object').addEventListener('click', () => {
  try {
    if (!managedProject) throw new Error('Open a managed project first.');
    const id = window.prompt('New object ID (lowercase letters, digits, hyphens):');
    if (id === null) return;
    downloadBundle(createManagedObjectOperation(managedProject, id), `new-object-${id}`);
  } catch (error) { showProjectError(error); }
});

document.getElementById('btn-new-visual-object').addEventListener('click', async () => {
  try {
    requireSavedManagedView();
    const id = window.prompt('New visual object ID (lowercase letters, digits, hyphens):');
    if (id === null) return;
    const bundle = createVisualObjectOperation(managedProject, id);
    if (!await detectIdeService(managedProject)) return downloadBundle(bundle, `new-visual-object-${id}`);
    await applyIdeBundle(managedProject, bundle);
    const reopened = await openManagedProject(managedProject.directory);
    await selectManagedScene(managedSceneId, reopened);
    managedObjectEl.value = id;
    statusEl.textContent = `Created visual object ${id}. Select it and click + Object to place it.`;
  } catch (error) { showProjectError(error); }
});

document.getElementById('btn-startup-scene').addEventListener('click', () => {
  try {
    if (!managedProject || !managedSceneId) throw new Error('Open a managed scene first.');
    downloadBundle(selectStartupSceneOperation(managedProject, managedSceneId), `startup-${managedSceneId}`);
  } catch (error) { showProjectError(error); }
});

function requireSavedManagedView() {
  if (!managedProject || !managedSceneId) throw new Error('Open a managed scene first.');
  if (hasUnsavedManagedEdits()) throw new Error('Apply the current scene save bundle and reopen the project before changing resources.');
}

document.getElementById('btn-duplicate-scene').addEventListener('click', async () => {
  try {
    requireSavedManagedView();
    const id = window.prompt('ID for the duplicated data-only scene:');
    if (id === null) return;
    downloadBundle(await duplicateManagedSceneOperation(managedProject, managedSceneId, id), `duplicate-scene-${id}`);
  } catch (error) { showProjectError(error); }
});

document.getElementById('btn-move-scene').addEventListener('click', async () => {
  try {
    requireSavedManagedView();
    const current = managedProject.scenes.find(item => item.id === managedSceneId).path;
    const target = window.prompt('New scene JSON path inside src/content/scenes/:', current);
    if (target === null) return;
    downloadBundle(await moveManagedSceneDataOperation(managedProject, managedSceneId, target), `move-scene-${managedSceneId}`);
  } catch (error) { showProjectError(error); }
});

document.getElementById('btn-duplicate-object').addEventListener('click', async () => {
  try {
    requireSavedManagedView();
    const source = managedObjectEl.value;
    if (!source) throw new Error('Choose an indexed object first.');
    const id = window.prompt(`New stable ID for a copy of object '${source}':`);
    if (id === null) return;
    downloadBundle(await duplicateManagedObjectOperation(managedProject, source, id), `duplicate-object-${id}`);
  } catch (error) { showProjectError(error); }
});

document.getElementById('btn-move-object').addEventListener('click', async () => {
  try {
    requireSavedManagedView();
    const id = managedObjectEl.value;
    if (!id) throw new Error('Choose an indexed object first.');
    const current = managedProject.index.resources.find(item => item.kind === 'object' && item.id === id)?.script;
    const target = window.prompt(`New source filename for object '${id}' (stable ID stays the same):`, current);
    if (target === null) return;
    downloadBundle(await moveManagedObjectScriptOperation(managedProject, id, target), `rename-object-file-${id}`);
  } catch (error) { showProjectError(error); }
});

document.getElementById('btn-delete-scene').addEventListener('click', async () => {
  try {
    requireSavedManagedView();
    if (!window.confirm(`Delete data-only scene '${managedSceneId}'? Indexed references are checked; review any TypeScript or dynamic ID references first.`)) return;
    downloadBundle(await deleteManagedResourceOperation(managedProject, 'scene', managedSceneId), `delete-scene-${managedSceneId}`);
  } catch (error) { showProjectError(error); }
});

document.getElementById('btn-delete-object').addEventListener('click', async () => {
  try {
    requireSavedManagedView();
    const id = managedObjectEl.value;
    if (!id) throw new Error('Choose an indexed object first.');
    if (!window.confirm(`Delete unused object '${id}'? Indexed scene references are checked; review TypeScript or dynamic ID references first.`)) return;
    downloadBundle(await deleteManagedResourceOperation(managedProject, 'object', id), `delete-object-${id}`);
  } catch (error) { showProjectError(error); }
});

function snapshot() {
  undoStack.push({ scene: SceneSerializer.serialize(scene), tiles: [...tileData] });
  if (undoStack.length > 40) undoStack.shift();
  redoStack.length = 0;
}

function restoreSnapshot(snap) {
  scene = hydrateEditorScene(snap.scene);
  for (let i = 0; i < tileData.length; i++) tileData[i] = snap.tiles[i] ?? 0;
  if (!scene.Elements.has(selectedName)) selectedName = scene.Elements.All[0]?.Config.name ?? '';
  selectedNames = new Set([...selectedNames].filter(name => scene.Elements.has(name)));
  if (!selectedNames.size && selectedName) selectedNames.add(selectedName);
  syncUI();
}

function applySceneData(data, message) {
  snapshot();
  scene = hydrateEditorScene(data);
  selectedNames = new Set([...selectedNames].filter(name => scene.Elements.has(name)));
  selectedName = selectedNames.has(selectedName) ? selectedName : [...selectedNames][0] ?? '';
  syncUI();
  statusEl.textContent = message;
}

function selectionIsLocked() {
  const locked = editorView(SceneSerializer.serialize(scene)).locked;
  return [...selectedNames].some(name => locked.has(name));
}

function requireEditableSelection() {
  if (!selectedNames.size) throw new Error('Select an object first.');
  if (selectionIsLocked()) throw new Error('Unlock selected objects before editing them.');
}

function chooseHierarchy(name, event) {
  const rows = hierarchyRows(SceneSerializer.serialize(scene)).map(row => row.name);
  if (event.shiftKey && selectionAnchor && rows.includes(selectionAnchor)) {
    const first = rows.indexOf(selectionAnchor), last = rows.indexOf(name);
    selectedNames = new Set(rows.slice(Math.min(first, last), Math.max(first, last) + 1));
  } else if (event.ctrlKey || event.metaKey) {
    const next = new Set(selectedNames);
    if (next.has(name)) next.delete(name); else next.add(name);
    selectedNames = next;
    selectionAnchor = name;
  } else {
    selectedNames = new Set([name]);
    selectionAnchor = name;
  }
  selectedName = selectedNames.has(name) ? name : [...selectedNames][0] ?? '';
  syncUI();
}

function syncUI() {
  const data = SceneSerializer.serialize(scene);
  const view = editorView(data);
  hierarchyEl.replaceChildren();
  for (const row of hierarchyRows(data)) {
    const el = scene.Elements.get(row.name);
    const li = document.createElement('li');
    li.textContent = `${view.hidden.has(row.name) ? '◌ ' : ''}${view.locked.has(row.name) ? '🔒 ' : ''}${el.Config.name} (${el.Config.type})`;
    li.style.paddingLeft = `${10 + row.depth * 14}px`;
    li.setAttribute('role', 'option');
    li.setAttribute('aria-selected', String(selectedNames.has(row.name)));
    li.tabIndex = 0;
    if (selectedNames.has(row.name)) li.classList.add('active');
    if (view.hidden.has(row.name)) li.classList.add('hidden-object');
    li.addEventListener('click', event => chooseHierarchy(row.name, event));
    li.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); chooseHierarchy(row.name, event); }
    });
    hierarchyEl.appendChild(li);
  }
  const sel = selectedName && scene.Elements.has(selectedName) ? scene.Elements.get(selectedName) : null;
  const locked = Boolean(sel && view.locked.has(selectedName));
  document.getElementById('selection-count').textContent = `${selectedNames.size} selected · Ctrl/⌘ or Shift to select more`;
  document.getElementById('btn-lock').textContent = selectedNames.size && [...selectedNames].every(name => view.locked.has(name)) ? 'Unlock Selected' : 'Lock Selected';
  document.getElementById('btn-hide').textContent = selectedNames.size && [...selectedNames].every(name => view.hidden.has(name)) ? 'Show Selected' : 'Hide Selected';
  for (const id of ['btn-lock', 'btn-hide', 'btn-delete']) document.getElementById(id).disabled = !selectedNames.size;
  for (const button of document.querySelectorAll('[data-align]')) button.disabled = selectedNames.size < 2 || selectionIsLocked();
  const parentSelect = document.getElementById('ins-parent');
  parentSelect.replaceChildren(new Option('No parent', ''));
  for (const item of scene.Elements.All) if (!selectedNames.has(item.Config.name)) parentSelect.add(new Option(item.Config.name, item.Config.name));
  parentSelect.value = sel?.Config.parent ?? '';
  parentSelect.disabled = !sel || locked;
  document.getElementById('ins-name').value = sel?.Config.name ?? '';
  document.getElementById('ins-type').value = sel?.Config.type ?? '';
  const spriteSelect = document.getElementById('ins-sprite');
  spriteSelect.replaceChildren(new Option('Color rectangle', ''));
  for (const id of managedFrames.keys()) spriteSelect.add(new Option(id, id));
  if (sel?.Config.sprite && !managedFrames.has(sel.Config.sprite)) spriteSelect.add(new Option(sel.Config.sprite + ' (unmanaged)', sel.Config.sprite));
  spriteSelect.value = sel?.Config.sprite ?? '';
  spriteSelect.disabled = !sel || locked || !managedProject;
  document.getElementById('ins-sprite-scale').value = sel?.Config.spriteScale ?? 1;
  document.getElementById('ins-sprite-scale').disabled = !sel || locked || !managedProject;
  const canPhysics = Boolean(sel && !locked && managedProject?.index.schemaVersion >= 6 &&
    managedProject.index.resources.some(item => item.kind === 'object' && item.id === sel.Config.type && item.visualFactory));
  document.getElementById('ins-physics').checked = Boolean(sel?.Config.visualPhysics);
  for (const id of ['ins-physics', 'ins-gravity', 'ins-friction', 'ins-maxspeed', 'ins-solid-mask']) document.getElementById(id).disabled = !canPhysics;
  document.getElementById('ins-gravity').value = sel?.Config.visualPhysics?.gravityY ?? 800;
  document.getElementById('ins-friction').value = sel?.Config.visualPhysics?.frictionX ?? 0;
  document.getElementById('ins-maxspeed').value = sel?.Config.visualPhysics?.maxSpeedX ?? 200;
  document.getElementById('ins-solid-mask').value = sel?.Config.visualPhysics?.solidMask ?? 0xffffffff;
  document.getElementById('ins-x').value = sel ? Math.round(sel.Config.pos.x) : '';
  document.getElementById('ins-y').value = sel ? Math.round(sel.Config.pos.y) : '';
  const placement = sel?.Config.gridPlacement;
  const gridEditable = Boolean(sel && managedMap && scene.getObjectDefinition(sel.Config.type));
  for (const id of ['ins-col', 'ins-row', 'ins-turn']) document.getElementById(id).disabled = !gridEditable || locked;
  document.getElementById('ins-col').value = placement?.col ?? '';
  document.getElementById('ins-row').value = placement?.row ?? '';
  document.getElementById('ins-turn').value = String(placement?.quarterTurns ?? 0);
  const anchor = sel ? scene.Elements.getWorldPosition(sel) : null;
  const canvasBounds = canvas.getBoundingClientRect();
  document.getElementById('ins-coordinates').textContent = anchor
    ? `World anchor (${anchor.x.toFixed(1)}, ${anchor.y.toFixed(1)}) · Canvas screen (${(anchor.x * canvasBounds.width / canvas.width).toFixed(1)}, ${(anchor.y * canvasBounds.height / canvas.height).toFixed(1)})`
    : 'Select an object to inspect its world anchor and preview canvas position.';
  document.getElementById('ins-x').disabled = document.getElementById('ins-y').disabled = Boolean(placement) || locked || !sel;
  for (const id of ['ins-w', 'ins-h', 'ins-z', 'ins-alpha', 'ins-color']) document.getElementById(id).disabled = locked || !sel;
  document.getElementById('ins-w').value = sel ? Math.round(sel.Config.size.width) : '';
  document.getElementById('ins-h').value = sel ? Math.round(sel.Config.size.height) : '';
  document.getElementById('ins-z').value = sel ? sel.Config.zIndex : 0;
  document.getElementById('ins-alpha').value = sel ? (sel.Config.alpha ?? 1) : 1;
  const isVisualPrefab = Boolean(sel && managedProject?.index.resources.some(item => item.kind === 'object' && item.id === sel.Config.type && item.visualFactory));
  document.getElementById('ins-color').value = sel?.State.color ?? (isVisualPrefab ? '#38bdf8' : '#00d4ff');
  const resource = sel && managedProject?.index.resources.find(item => item.kind === 'object' && item.id === sel.Config.type);
  document.getElementById('prefab-origin').textContent = sel
    ? `Factory: ${sel.Config.type}${resource?.visualFactory ? ' (Maverick visual, default state {})' : resource ? ' (scripted defaults in TypeScript)' : ' (editor sample)'}. The JSON below belongs only to ${sel.Config.name}.`
    : 'Select an object to inspect its factory and instance overrides.';
  document.getElementById('ins-state').value = sel ? JSON.stringify(sel.State, null, 2) : '{}';
  document.getElementById('ins-state').disabled = document.getElementById('btn-reset-state').disabled = !sel || locked;

  jsonBox.value = JSON.stringify(data, null, 2);
  drawEditor();
}

function drawEditor() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (managedMapData && managedMap) {
    const iso = managedMapData.orientation === 'isometric';
    for (const layer of managedMapData.layers) {
      if (!layer.visible) continue;
      ctx.save(); ctx.globalAlpha = layer.alpha;
      for (let row = 0; row < managedMapData.rows; row++) for (let col = 0; col < managedMapData.columns; col++) {
        const id = layer.data[row * managedMapData.columns + col];
        if (!id) continue;
        const tile = managedMapData.palette.find(item => item.id === id);
        const pos = managedMap.tileToWorld(col, row);
        const x = pos.x - (iso ? managedMapData.tileWidth / 2 : 0), y = pos.y;
        let hash = 0; for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
        ctx.fillStyle = `hsl(${hash % 360} 50% 40%)`;
        ctx.beginPath();
        if (iso) { ctx.moveTo(x + managedMapData.tileWidth / 2, y); ctx.lineTo(x + managedMapData.tileWidth, y + managedMapData.tileHeight / 2); ctx.lineTo(x + managedMapData.tileWidth / 2, y + managedMapData.tileHeight); ctx.lineTo(x, y + managedMapData.tileHeight / 2); }
        else ctx.rect(x, y, managedMapData.tileWidth, managedMapData.tileHeight);
        ctx.closePath(); ctx.fill();
        if (layer.collisionEnabled && tile?.solid) { ctx.strokeStyle = '#ef4444'; ctx.stroke(); }
      }
      ctx.restore();
    }
  } else if (!managedProject) {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const t = tileData[r * COLS + c];
      if (t === 1) {
        ctx.fillStyle = '#14532d';
        ctx.fillRect(c * TILE_SIZE, r * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      } else if (t === 2) {
        ctx.fillStyle = '#334155';
        ctx.fillRect(c * TILE_SIZE, r * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      }
      ctx.strokeStyle = 'rgba(148,163,184,0.12)';
      ctx.strokeRect(c * TILE_SIZE, r * TILE_SIZE, TILE_SIZE, TILE_SIZE);
    }
  }
  }
  const lighting = scene.Config.metadata?.maverickLighting;
  for (const light of lighting?.format === 'maverick-lighting-v1' && Array.isArray(lighting.lights) ? lighting.lights : []) {
    if (!light || ![light.x, light.y, light.radius].every(Number.isFinite) || light.radius <= 0) continue;
    ctx.save(); ctx.strokeStyle = light.color ?? '#ffd17a'; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.arc(light.x, light.y, light.radius, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = ctx.strokeStyle; ctx.fillText(light.id, light.x + 5, light.y); ctx.restore();
  }
  const view = editorView(SceneSerializer.serialize(scene));
  const sorted = [...scene.Elements.All].sort((a, b) => (a.Config.zIndex ?? 0) - (b.Config.zIndex ?? 0));
  for (const el of sorted) {
    if (view.hidden.has(el.Config.name)) continue;
    const { x, y } = scene.Elements.getWorldPosition(el);
    const { width, height } = el.Config.size;
    ctx.save();
    ctx.globalAlpha = el.Config.alpha ?? 1;
    const sprite = managedFrames.get(el.Config.sprite);
    if (sprite) {
      const { image, frame } = sprite;
      const scale = sprite.scale * (el.Config.spriteScale ?? 1);
      ctx.drawImage(image, frame.rect.x, frame.rect.y, frame.rect.width, frame.rect.height,
        x - frame.pivot.x * scale, y - frame.pivot.y * scale, frame.rect.width * scale, frame.rect.height * scale);
    } else {
      const visualPrefab = managedProject?.index.resources.some(item => item.kind === 'object' && item.id === el.Config.type && item.visualFactory);
      ctx.fillStyle = el.State.color || (visualPrefab ? '#38bdf8' : '#00d4ff');
      ctx.fillRect(x, y, width * el.Config.size.scale, height * el.Config.size.scale);
    }
    if (selectedNames.has(el.Config.name)) {
      ctx.strokeStyle = '#ff8c1a';
      ctx.lineWidth = 2;
      const scaledWidth = width * el.Config.size.scale, scaledHeight = height * el.Config.size.scale;
      ctx.strokeRect(x - 2, y - 2, scaledWidth + 4, scaledHeight + 4);
      if (selectedNames.size === 1 && !view.locked.has(el.Config.name) && !el.Config.gridPlacement) {
        ctx.fillStyle = '#ff8c1a';
        for (const corner of ['nw', 'ne', 'sw', 'se']) {
          const hx = x + (corner.includes('e') ? scaledWidth : 0);
          const hy = y + (corner.includes('s') ? scaledHeight : 0);
          ctx.fillRect(hx - 5, hy - 5, 10, 10);
          ctx.strokeStyle = '#07111e'; ctx.lineWidth = 1;
          ctx.strokeRect(hx - 5, hy - 5, 10, 10);
        }
      }
    }
    if (view.locked.has(el.Config.name)) {
      ctx.strokeStyle = '#94a3b8';
      ctx.setLineDash([4, 3]);
      ctx.strokeRect(x - 4, y - 4, width * el.Config.size.scale + 8, height * el.Config.size.scale + 8);
    }
    ctx.fillStyle = '#f8fafc';
    ctx.font = '10px sans-serif';
    ctx.fillText(el.Config.name, x, y - 4);
    ctx.restore();
  }
}

function canvasCoords(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * canvas.width,
    y: ((ev.clientY - rect.top) / rect.height) * canvas.height,
  };
}

function selectedResizeHandle(point, view) {
  if (selectedNames.size !== 1 || !selectedName || !scene.Elements.has(selectedName) || view.locked.has(selectedName)) return null;
  const element = scene.Elements.get(selectedName);
  if (element.Config.gridPlacement) return null;
  const world = scene.Elements.getWorldPosition(element);
  const width = element.Config.size.width * element.Config.size.scale;
  const height = element.Config.size.height * element.Config.size.scale;
  for (const corner of ['nw', 'ne', 'sw', 'se']) {
    const x = world.x + (corner.includes('e') ? width : 0);
    const y = world.y + (corner.includes('s') ? height : 0);
    if (Math.abs(point.x - x) <= 7 && Math.abs(point.y - y) <= 7) return corner;
  }
  return null;
}

function snappedPosition(pos) {
  if (!managedMap || !managedMapData || !document.getElementById('snap-map').checked) return pos;
  const cell = managedMap.worldToTile(pos.x, pos.y);
  if (cell.x < 0 || cell.y < 0 || cell.x >= managedMapData.columns || cell.y >= managedMapData.rows) return pos;
  const world = managedMap.tileToWorld(cell.x, cell.y);
  return managedMapData.orientation === 'isometric'
    ? { x: world.x, y: world.y + managedMapData.tileHeight / 2 }
    : { x: world.x + managedMapData.tileWidth / 2, y: world.y + managedMapData.tileHeight / 2 };
}

function footprintFits(type, col, row, quarterTurns) {
  const definition = scene.getObjectDefinition(type);
  if (!managedMap || !definition) return false;
  return definition.footprint.every(cell => {
    let dx = cell.dx, dy = cell.dy;
    for (let i = 0; i < quarterTurns; i++) [dx, dy] = [-dy, dx];
    return col + dx >= 0 && row + dy >= 0 && col + dx < managedMap.Columns && row + dy < managedMap.Rows;
  });
}

function placeOnGrid(element, col, row, quarterTurns) {
  if (!Number.isSafeInteger(col) || !Number.isSafeInteger(row) || !Number.isSafeInteger(quarterTurns) || quarterTurns < 0 || quarterTurns > 3 ||
      !footprintFits(element.Config.type, col, row, quarterTurns)) throw new Error('The rotated footprint must fit entirely inside the attached map.');
  element.Config.gridPlacement = { col, row, quarterTurns };
  element.Config.pos = managedMap.groundAnchor(col, row);
}

canvas.addEventListener('mousedown', (ev) => {
  const pt = canvasCoords(ev);
  if (toolMode === 'tile') {
    snapshot();
    dragging = true;
    paintAt(pt);
    return;
  }
  const view = editorView(SceneSerializer.serialize(scene));
  const handle = selectedResizeHandle(pt, view);
  if (handle) {
    snapshot(); dragging = true; dragHandle = handle; dragOrigin = pt;
    dragScene = SceneSerializer.serialize(scene); dragNames = [selectedName];
    canvas.style.cursor = `${handle}-resize`;
    return;
  }
  const hit = [...scene.Elements.All].reverse().find((el) => {
    if (view.hidden.has(el.Config.name)) return false;
    const { x, y } = scene.Elements.getWorldPosition(el);
    const { width, height } = el.Config.size;
    return pt.x >= x && pt.x <= x + width * el.Config.size.scale && pt.y >= y && pt.y <= y + height * el.Config.size.scale;
  });
  if (hit) {
    if (ev.ctrlKey || ev.metaKey || ev.shiftKey) { chooseHierarchy(hit.Config.name, ev); return; }
    if (!selectedNames.has(hit.Config.name)) selectedNames = new Set([hit.Config.name]);
    selectedName = hit.Config.name;
    selectionAnchor = hit.Config.name;
    if (view.locked.has(hit.Config.name) || selectionIsLocked()) { syncUI(); return; }
    if (selectedNames.size > 1 && [...selectedNames].some(name => scene.Elements.get(name).Config.gridPlacement)) {
      statusEl.textContent = 'Move map-placed objects individually by grid cell.';
      syncUI(); return;
    }
    snapshot();
    dragging = true;
    dragOrigin = pt;
    dragScene = SceneSerializer.serialize(scene);
    dragNames = [...selectedNames];
    const world = scene.Elements.getWorldPosition(hit);
    dragOffset = { x: pt.x - world.x, y: pt.y - world.y };
    syncUI();
  }
});

canvas.addEventListener('mousemove', (ev) => {
  const pt = canvasCoords(ev);
  if (!dragging) {
    const handle = toolMode === 'select' ? selectedResizeHandle(pt, editorView(SceneSerializer.serialize(scene))) : null;
    canvas.style.cursor = handle ? `${handle}-resize` : 'default';
    return;
  }
  if (toolMode === 'tile') {
    paintAt(pt);
    return;
  }
  if (dragHandle && dragScene) {
    const dx = Math.round(pt.x - dragOrigin.x), dy = Math.round(pt.y - dragOrigin.y);
    scene = hydrateEditorScene(resizeElement(dragScene, selectedName, dragHandle, dx, dy));
    syncUI();
    return;
  }
  if (dragNames.length && selectedName && scene.Elements.has(selectedName)) {
    const el = scene.Elements.get(selectedName);
    const pos = snappedPosition({ x: pt.x - dragOffset.x, y: pt.y - dragOffset.y });
    if (dragNames.length === 1 && el.Config.gridPlacement && managedMap) {
      const cell = managedMap.worldToTile(pos.x, pos.y);
      if (footprintFits(el.Config.type, cell.x, cell.y, el.Config.gridPlacement.quarterTurns)) placeOnGrid(el, cell.x, cell.y, el.Config.gridPlacement.quarterTurns);
    } else {
      const dx = Math.round(pt.x - dragOrigin.x), dy = Math.round(pt.y - dragOrigin.y);
      scene = hydrateEditorScene(translateElements(dragScene, dragNames, dx, dy));
    }
    syncUI();
  }
});

window.addEventListener('mouseup', () => { dragging = false; dragScene = null; dragOrigin = null; dragNames = []; dragHandle = null; canvas.style.cursor = 'default'; });

function paintAt(pt) {
  const c = Math.floor(pt.x / TILE_SIZE);
  const r = Math.floor(pt.y / TILE_SIZE);
  if (c >= 0 && c < COLS && r >= 0 && r < ROWS) {
    tileData[r * COLS + c] = brushTile;
    drawEditor();
  }
}

['ins-x', 'ins-y', 'ins-w', 'ins-h', 'ins-z', 'ins-alpha', 'ins-color'].forEach((id) => {
  document.getElementById(id).addEventListener('change', () => {
    if (!selectedName || !scene.Elements.has(selectedName)) return;
    try { requireEditableSelection(); } catch (error) { showProjectError(error); syncUI(); return; }
    snapshot();
    const el = scene.Elements.get(selectedName);
    if (!el.Config.gridPlacement) {
      el.Config.pos.x = Number(document.getElementById('ins-x').value) || 0;
      el.Config.pos.y = Number(document.getElementById('ins-y').value) || 0;
    }
    el.Config.size.width = Math.max(4, Number(document.getElementById('ins-w').value) || 10);
    el.Config.size.height = Math.max(4, Number(document.getElementById('ins-h').value) || 10);
    el.Config.zIndex = Number(document.getElementById('ins-z').value) || 0;
    const alpha = Number(document.getElementById('ins-alpha').value);
    el.Config.alpha = Number.isFinite(alpha) ? Math.min(1, Math.max(0, alpha)) : 1;
    el.State.color = document.getElementById('ins-color').value;
    syncUI();
  });
});

document.getElementById('ins-state').addEventListener('change', event => {
  try {
    requireEditableSelection();
    const state = JSON.parse(event.target.value);
    applySceneData(setInstanceState(SceneSerializer.serialize(scene), selectedName, state), `Updated ${selectedName}'s instance state overrides.`);
  } catch (error) { showProjectError(error); syncUI(); }
});

document.getElementById('btn-reset-state').addEventListener('click', () => {
  try {
    requireEditableSelection();
    applySceneData(setInstanceState(SceneSerializer.serialize(scene), selectedName, {}), `Reset ${selectedName}'s instance state overrides to factory defaults.`);
  } catch (error) { showProjectError(error); syncUI(); }
});

for (const id of ['ins-sprite', 'ins-sprite-scale']) document.getElementById(id).addEventListener('change', () => {
  if (!selectedName || !scene.Elements.has(selectedName)) return;
  try {
    requireEditableSelection();
    const sprite = document.getElementById('ins-sprite').value;
    const scale = Number(document.getElementById('ins-sprite-scale').value);
    if (sprite && !managedFrames.has(sprite)) throw new Error(`Choose an indexed managed sprite frame: ${sprite}`);
    if (!Number.isFinite(scale) || scale <= 0) throw new Error('Sprite scale must be greater than zero.');
    snapshot();
    const element = scene.Elements.get(selectedName);
    element.Config.sprite = sprite;
    element.Config.spriteScale = scale;
    syncUI();
  } catch (error) { showProjectError(error); syncUI(); }
});

for (const id of ['ins-physics', 'ins-gravity', 'ins-friction', 'ins-maxspeed', 'ins-solid-mask']) document.getElementById(id).addEventListener('change', () => {
  try {
    if (!selectedName || !scene.Elements.has(selectedName)) return;
    requireEditableSelection();
    const element = scene.Elements.get(selectedName);
    if (managedProject?.index.schemaVersion < 6 || !managedProject?.index.resources.some(item => item.kind === 'object' && item.id === element.Config.type && item.visualFactory)) throw new Error('2D body physics needs a schema v6 visual object.');
    const gravityY = Number(document.getElementById('ins-gravity').value);
    const frictionX = Number(document.getElementById('ins-friction').value);
    const maxSpeedX = Number(document.getElementById('ins-maxspeed').value);
    const solidMask = Number(document.getElementById('ins-solid-mask').value);
    if (![gravityY, frictionX, maxSpeedX, solidMask].every(Number.isFinite) || frictionX < 0 || maxSpeedX < 0 || !Number.isSafeInteger(solidMask) || solidMask < 0 || solidMask > 0xffffffff) throw new Error('Physics values must be finite; friction and speed cannot be negative, and mask must be a 32-bit integer.');
    snapshot();
    element.Config.visualPhysics = document.getElementById('ins-physics').checked ? { gravityY, frictionX, maxSpeedX, solidMask } : undefined;
    syncUI();
  } catch (error) { showProjectError(error); syncUI(); }
});

for (const id of ['ins-col', 'ins-row', 'ins-turn']) document.getElementById(id).addEventListener('change', () => {
  try {
    if (!selectedName || !scene.Elements.has(selectedName)) return;
    requireEditableSelection();
    const element = scene.Elements.get(selectedName);
    const col = Number(document.getElementById('ins-col').value), row = Number(document.getElementById('ins-row').value);
    const quarterTurns = Number(document.getElementById('ins-turn').value);
    snapshot(); placeOnGrid(element, col, row, quarterTurns); syncUI();
  } catch (error) { showProjectError(error); syncUI(); }
});

document.getElementById('ins-parent').addEventListener('change', event => {
  try {
    requireEditableSelection();
    const next = reparentElements(SceneSerializer.serialize(scene), selectedNames, event.target.value || null);
    applySceneData(next, `${selectedNames.size} object(s) reparented without moving in world space.`);
  } catch (error) { showProjectError(error); syncUI(); }
});

for (const flag of ['locked', 'hidden']) document.getElementById(flag === 'locked' ? 'btn-lock' : 'btn-hide').addEventListener('click', () => {
  try {
    if (!selectedNames.size) throw new Error('Select an object first.');
    const data = SceneSerializer.serialize(scene);
    const enabled = ![...selectedNames].every(name => editorView(data)[flag].has(name));
    applySceneData(setEditorFlag(data, selectedNames, flag, enabled), `${selectedNames.size} object(s) ${enabled ? flag : `un${flag}`}.`);
  } catch (error) { showProjectError(error); }
});

document.querySelectorAll('[data-align]').forEach(button => button.addEventListener('click', () => {
  try {
    requireEditableSelection();
    const [axis, edge] = button.dataset.align.split('-');
    applySceneData(alignElements(SceneSerializer.serialize(scene), selectedNames, axis, edge), `Aligned ${selectedNames.size} objects.`);
  } catch (error) { showProjectError(error); }
}));

let counter = 1;
function addPrefab(type, color) {
  snapshot();
  const name = `${type}_${counter++}`;
  const el = prefabs.create(type, logger, { name, type, pos: snappedPosition({ x: 160 + (counter * 20) % 240, y: 120 }), size: { width: 32, height: 32, scale: 1 }, zIndex: 1 }, { color });
  scene.Elements.add(el);
  selectedName = name;
  selectedNames = new Set([name]);
  selectionAnchor = name;
  syncUI();
}

document.getElementById('add-hero').addEventListener('click', () => addPrefab('hero', '#00d4ff'));
document.getElementById('add-npc').addEventListener('click', () => addPrefab('npc', '#34d399'));
document.getElementById('add-platform').addEventListener('click', () => addPrefab('platform', '#ff8c1a'));
document.getElementById('add-managed-object').addEventListener('click', () => {
  if (!managedProject || !managedObjectEl.value) return;
  addPrefab(managedObjectEl.value, '#00d4ff');
  const element = scene.Elements.get(selectedName);
  if (managedMap && scene.getObjectDefinition(element.Config.type)) {
    let found = false;
    for (let row = 0; row < managedMap.Rows && !found; row++) for (let col = 0; col < managedMap.Columns && !found; col++) {
      if (footprintFits(element.Config.type, col, row, 0)) { placeOnGrid(element, col, row, 0); found = true; }
    }
    if (!found) { scene.Elements.remove(element.Config.name); showProjectError(new Error('The object footprint does not fit on this map.')); }
    syncUI();
  }
});

document.getElementById('btn-delete').addEventListener('click', () => {
  try {
    requireEditableSelection();
    const data = SceneSerializer.serialize(scene);
    const next = removeElements(data, selectedNames);
    const retained = new Set(next.elements.map(element => element.name));
    const locked = editorView(data).locked;
    if (data.elements.some(element => !retained.has(element.name) && locked.has(element.name))) throw new Error('Unlock selected descendants before deleting their parent.');
    applySceneData(next, `Deleted ${data.elements.length - next.elements.length} object(s), including descendants.`);
  } catch (error) { showProjectError(error); }
});

document.getElementById('btn-undo').addEventListener('click', () => {
  if (undoStack.length === 0) return;
  redoStack.push({ scene: SceneSerializer.serialize(scene), tiles: [...tileData] });
  restoreSnapshot(undoStack.pop());
});

document.getElementById('btn-redo').addEventListener('click', () => {
  if (redoStack.length === 0) return;
  undoStack.push({ scene: SceneSerializer.serialize(scene), tiles: [...tileData] });
  restoreSnapshot(redoStack.pop());
});

document.getElementById('mode-select').addEventListener('click', () => {
  toolMode = 'select';
  document.getElementById('tile-palette').style.display = 'none';
  statusEl.textContent = 'Select / Move mode: drag elements on canvas.';
});

document.getElementById('mode-tile').addEventListener('click', () => {
  if (managedProject) { statusEl.textContent = 'Open Map Studio to paint managed map cells.'; return; }
  toolMode = 'tile';
  document.getElementById('tile-palette').style.display = 'flex';
  statusEl.textContent = 'Tile Paint mode: click or drag on grid cells.';
});

document.querySelectorAll('#tile-palette button').forEach((btn) => {
  btn.addEventListener('click', () => { brushTile = Number(btn.dataset.tile); });
});

document.getElementById('btn-export').addEventListener('click', () => {
  jsonBox.value = JSON.stringify(SceneSerializer.serialize(scene), null, 2);
  statusEl.textContent = 'Exported SceneSerializer v1 JSON to Inspector.';
});

document.getElementById('btn-import').addEventListener('click', () => {
  try {
    snapshot();
    const parsed = JSON.parse(jsonBox.value);
    scene = SceneSerializer.deserialize(parsed, logger, prefabs);
    selectedName = scene.Elements.All[0]?.Config.name ?? '';
    selectedNames = new Set(selectedName ? [selectedName] : []);
    selectionAnchor = selectedName;
    syncUI();
    statusEl.textContent = `Imported scene '${scene.Id}' (${scene.Elements.All.length} elements).`;
  } catch (err) {
    statusEl.textContent = `Import error: ${err.message}`;
  }
});

const playBtn = document.getElementById('btn-play');
const pauseBtn = document.getElementById('btn-pause');
const stepBtn = document.getElementById('btn-step');
let playPaused = false;

pauseBtn.addEventListener('click', () => {
  if (!activePlayGame) return;
  activePlayGame.pause();
  playPaused = !playPaused;
  if (!playPaused) sourceHit = null;
  pauseBtn.textContent = playPaused ? '▶ Resume' : '⏸ Pause';
  statusEl.textContent = playPaused ? 'Play mode paused — click Step to advance 1 frame.' : 'Play mode resumed.';
});

stepBtn.addEventListener('click', () => {
  if (!activePlayGame) return;
  if (!playPaused) {
    activePlayGame.pause();
    playPaused = true;
  }
  pauseBtn.textContent = '▶ Resume';
  playStepping = true;
  try { activePlayGame.stepOnce(1 / Math.max(1, activePlayGame.Viewport.Config.fps ?? 60)); }
  finally { playStepping = false; }
  renderPlayInspector();
  statusEl.textContent = 'Stepped 1 fixed frame.';
});

let loadingSnapshot, unsubscribeLoading;
const inspectionURLs = [];

function observeLaunch(game, request, success) {
  activePlayGame = game;
  playBtn.textContent = 'Stop Scene';
  statusEl.textContent = 'Preparing scene...';
  startPlayInspector();
  if (!request) {
    statusEl.textContent = success;
    pauseBtn.style.display = stepBtn.style.display = 'inline-block';
    return;
  }
  unsubscribeLoading = game.Loading.subscribe(snapshot => {
    if (activePlayGame !== game) return;
    loadingSnapshot = snapshot;
    const ready = snapshot.phase === 'active';
    pauseBtn.style.display = stepBtn.style.display = ready ? 'inline-block' : 'none';
    statusEl.textContent = ready ? success : snapshot.error?.message ?? 'Preparing scene...';
    renderPlayInspector();
  });
  request.ready.catch(error => {
    if (activePlayGame === game) showProjectError(error);
  });
}

async function inspectionLaunch(game, data, quickPlay) {
  const settings = managedProject?.index.loading ?? {};
  const liveScene = hydrateEditorScene(data, game.Logger);
  const local = settings.scenes?.[data.id];
  const entries = [];
  let logo;
  if (managedProject) {
    const resources = await inspectProjectResources(managedProject);
    const refs = dependencies(resources, data.id);
    const {fallback} = resolveBundles(managedProject.index,resources,{shared:[],scenes:{},...settings});
    for (const key of fallback) refs.add(key);
    for (const element of data.elements) {
      if (element.sprite) refs.add('spritesheet:' + element.sprite.split('/')[0]);
    }
    const keys = new Set([...(settings.shared ?? []), ...(local?.required ?? [])]);
    for (const key of loadingAssets(managedProject.index)) if (refs.has(key)) keys.add(key);
    const all = new Set([...keys, ...(local?.optional ?? [])]);
    if (settings.logo) all.add('spritesheet:' + settings.logo);
    for (const key of all) {
      try {
        const url = URL.createObjectURL(await assetFile(managedProject, key));
        inspectionURLs.push(url);
        if (key === 'spritesheet:' + settings.logo) logo = url;
        entries.push({ key, url, optional: !keys.has(key) });
      } catch (error) { if (keys.has(key)) throw error; }
    }
  }
  liveScene.onPreload = batch => {
    for (const {key,url,optional} of entries) {
      const kind = key.split(':')[0];
      const method = { spritesheet:'image', sound:'audio', font:'font' }[kind];
      batch[method](key,url,optional);
    }
  };
  game.Scenes.add(liveScene);
  if (typeof game.launch !== 'function') {
    const initialize = game.onReady.bind(game);
    game.onReady = () => { initialize(); game.Scenes.switchTo(data.id,game); };
    game.mount(playRoot);
    return null;
  }
  game.mount(playRoot, {deferStart:true});
  return game.launch(data.id, {quickPlay, logo, logoAlt:settings.logoAlt, label:settings.label, accent:settings.accent, background:settings.background});
}

function releasePreview() {
  unsubscribeLoading?.();
  unsubscribeLoading = loadingSnapshot = undefined;
  const managed = activePlayGame?.Loading;
  activePlayGame?.unmount();
  if (managed && activePlayGame.Loading === managed) activePlayGame.terminate();
  activePlayGame = null;
  for (const url of inspectionURLs.splice(0)) URL.revokeObjectURL(url);
}

playBtn.addEventListener('click', async () => {
  const quickPlay = !document.getElementById('full-launch').checked;
  if (activePlayGame) {
    detachPlayTrace();
    releasePreview();
    stopPlayInspector();
    playPaused = false;
    playRoot.style.display = 'none';
    pauseBtn.style.display = 'none';
    stepBtn.style.display = 'none';
    pauseBtn.textContent = '⏸ Pause';
    canvas.style.display = 'block';
    playBtn.textContent = '▶ Play Scene';
    statusEl.textContent = 'Returned to Edit mode.';
    return;
  }

  if (managedProject && window.__MAVERICK_HOSTED_PROJECT_ID__) {
    if (managedProject.index.projectId !== window.__MAVERICK_HOSTED_PROJECT_ID__) {
      showProjectError(new Error('The selected folder does not match this hosted editor project.'));
      return;
    }
    if (hasUnsavedManagedEdits()) {
      showProjectError(new Error('Apply the scene save bundle and reopen the project before playing its saved scene.'));
      return;
    }
    let game;
    try {
      const { MyGame } = await import('../../src/game/MyGame.ts');
      game = new MyGame();
      canvas.style.display = 'none';
      playRoot.style.display = 'block';
      if (typeof game.launchProject === 'function' && typeof game.launch === 'function') {
        game.mount(playRoot, {deferStart:true});
        const id = quickPlay ? managedSceneId : managedProject.index.startupSceneId;
        const request = game.launchProject(id,quickPlay);
        attachPlayTrace(game, managedProject);
        observeLaunch(game, request, "Playing saved scene '" + id + "' with the project's real classes.");
        return;
      }
      game.mount(playRoot);
      if (!game.Scenes.has(managedSceneId)) throw new Error(`Scene '${managedSceneId}' is absent from the compiled game. Run check:project and rebuild.`);
      if (game.Scenes.Current?.Id !== managedSceneId) game.Scenes.switchTo(managedSceneId, game);
      attachPlayTrace(game, managedProject);
      activePlayGame = game;
      startPlayInspector();
      pauseBtn.style.display = 'inline-block';
      stepBtn.style.display = 'inline-block';
      pauseBtn.textContent = '⏸ Pause';
      playBtn.textContent = '■ Stop Scene';
      statusEl.textContent = `Playing saved scene '${managedSceneId}' with the project's real classes.`;
    } catch (error) {
      detachPlayTrace();
      game?.unmount();
      playRoot.style.display = 'none';
      canvas.style.display = 'block';
      showProjectError(error);
    }
    return;
  }

  const serialized = SceneSerializer.serialize(scene);
  class PlayPreviewGame extends Game {
    onReady() {
      this.Input.bindAction('left', ['ArrowLeft', 'a', 'A']);
      this.Input.bindAction('right', ['ArrowRight', 'd', 'D']);
      this.Input.bindAction('up', ['ArrowUp', 'w', 'W']);
      this.Input.bindAction('down', ['ArrowDown', 's', 'S']);
    }
    onDisengaged() {}
    onDraw(dt, perf) {
      this.Viewport.clear();
      const c = this.Viewport.Canvas2DContext;
      for (let r = 0; r < ROWS; r++) {
        for (let col = 0; col < COLS; col++) {
          const t = tileData[r * COLS + col];
          if (t === 1) { c.fillStyle = '#14532d'; c.fillRect(col * TILE_SIZE, r * TILE_SIZE, TILE_SIZE, TILE_SIZE); }
          else if (t === 2) { c.fillStyle = '#334155'; c.fillRect(col * TILE_SIZE, r * TILE_SIZE, TILE_SIZE, TILE_SIZE); }
        }
      }
      super.onDraw(dt, perf);
    }
  }

  canvas.style.display = 'none';
  playRoot.style.display = 'block';
  const preview = new PlayPreviewGame({
    name: 'EditorPreview',
    viewport: { width: 640, height: 384, fps: 60, bgColor: '#0a101d', showPerfStats: true },
  });
  playBtn.disabled = true;
  try {
    const request = await inspectionLaunch(preview, serialized, quickPlay);
    observeLaunch(preview,request,managedProject ? 'Inspection preview active. Build and run the managed project to test its real scene and object classes.' : 'Play mode active: click canvas and use WASD / Arrow Keys to test Hero!');
  } catch (error) {
    preview.unmount();
    releasePreview();
    playRoot.style.display = 'none';
    canvas.style.display = 'block';
    showProjectError(error);
  } finally { playBtn.disabled = false; }
});

syncUI();
