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
import { hierarchyRows, editorView } from './scene-hierarchy.mjs';
import { bindCanvas } from './editor-canvas.mjs';
import { bindPlay } from './editor-play.mjs';
import { bindControls } from './editor-controls.mjs';
import { bindProject } from './editor-project.mjs';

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

const state = {
  scene: new Scene(logger, { id: 'level_1', depthSort: true }),
  selectedName: 'hero',
  selectedNames: new Set(['hero']),
  selectionAnchor: 'hero',
  toolMode: 'select',
  brushTile: 1,
  managedProject: null,
  managedSceneId: '',
  managedBaseline: '',
  managedMapData: null,
  managedMap: null,
  managedDefinitions: [],
  managedFrames: new Map(),
};
state.scene.Elements.add(prefabs.create('hero', logger, { name: 'hero', type: 'hero', pos: { x: 80, y: 280 }, size: { width: 28, height: 36, scale: 1 }, zIndex: 2 }, { color: '#00d4ff' }));
state.scene.Elements.add(prefabs.create('platform', logger, { name: 'ledge_1', type: 'platform', pos: { x: 220, y: 240 }, size: { width: 120, height: 20, scale: 1 }, zIndex: 1 }, { color: '#ff8c1a' }));

const undoStack = [];
const redoStack = [];

const canvas = document.getElementById('stage');
const playRoot = document.getElementById('play-root');
const statusEl = document.getElementById('editor-status');
const hierarchyEl = document.getElementById('hierarchy');
const jsonBox = document.getElementById('json-box');
const managedObjectEl = document.getElementById('managed-object');

function hydrateEditorScene(data, targetLogger = logger, project = state.managedProject, mapData = state.managedMapData, definitions = state.managedDefinitions) {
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
  return Boolean(state.managedProject && state.managedSceneId && JSON.stringify(SceneSerializer.serialize(state.scene)) !== state.managedBaseline);
}

function snapshot() {
  undoStack.push({ scene: SceneSerializer.serialize(state.scene), tiles: [...tileData] });
  if (undoStack.length > 40) undoStack.shift();
  redoStack.length = 0;
}

function restoreSnapshot(snap) {
  state.scene = hydrateEditorScene(snap.scene);
  for (let i = 0; i < tileData.length; i++) tileData[i] = snap.tiles[i] ?? 0;
  if (!state.scene.Elements.has(state.selectedName)) state.selectedName = state.scene.Elements.All[0]?.Config.name ?? '';
  state.selectedNames = new Set([...state.selectedNames].filter(name => state.scene.Elements.has(name)));
  if (!state.selectedNames.size && state.selectedName) state.selectedNames.add(state.selectedName);
  syncUI();
}

function applySceneData(data, message) {
  snapshot();
  state.scene = hydrateEditorScene(data);
  state.selectedNames = new Set([...state.selectedNames].filter(name => state.scene.Elements.has(name)));
  state.selectedName = state.selectedNames.has(state.selectedName) ? state.selectedName : [...state.selectedNames][0] ?? '';
  syncUI();
  statusEl.textContent = message;
}

function selectionIsLocked() {
  const locked = editorView(SceneSerializer.serialize(state.scene)).locked;
  return [...state.selectedNames].some(name => locked.has(name));
}

function requireEditableSelection() {
  if (!state.selectedNames.size) throw new Error('Select an object first.');
  if (selectionIsLocked()) throw new Error('Unlock selected objects before editing them.');
}

function chooseHierarchy(name, event) {
  const rows = hierarchyRows(SceneSerializer.serialize(state.scene)).map(row => row.name);
  if (event.shiftKey && state.selectionAnchor && rows.includes(state.selectionAnchor)) {
    const first = rows.indexOf(state.selectionAnchor), last = rows.indexOf(name);
    state.selectedNames = new Set(rows.slice(Math.min(first, last), Math.max(first, last) + 1));
  } else if (event.ctrlKey || event.metaKey) {
    const next = new Set(state.selectedNames);
    if (next.has(name)) next.delete(name); else next.add(name);
    state.selectedNames = next;
    state.selectionAnchor = name;
  } else {
    state.selectedNames = new Set([name]);
    state.selectionAnchor = name;
  }
  state.selectedName = state.selectedNames.has(name) ? name : [...state.selectedNames][0] ?? '';
  syncUI();
}

function syncUI() {
  const data = SceneSerializer.serialize(state.scene);
  const view = editorView(data);
  hierarchyEl.replaceChildren();
  for (const row of hierarchyRows(data)) {
    const el = state.scene.Elements.get(row.name);
    const li = document.createElement('li');
    li.textContent = `${view.hidden.has(row.name) ? '◌ ' : ''}${view.locked.has(row.name) ? '🔒 ' : ''}${el.Config.name} (${el.Config.type})`;
    li.style.paddingLeft = `${10 + row.depth * 14}px`;
    li.setAttribute('role', 'option');
    li.setAttribute('aria-selected', String(state.selectedNames.has(row.name)));
    li.tabIndex = 0;
    if (state.selectedNames.has(row.name)) li.classList.add('active');
    if (view.hidden.has(row.name)) li.classList.add('hidden-object');
    li.addEventListener('click', event => chooseHierarchy(row.name, event));
    li.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); chooseHierarchy(row.name, event); }
    });
    hierarchyEl.appendChild(li);
  }
  const sel = state.selectedName && state.scene.Elements.has(state.selectedName) ? state.scene.Elements.get(state.selectedName) : null;
  const locked = Boolean(sel && view.locked.has(state.selectedName));
  document.getElementById('selection-count').textContent = `${state.selectedNames.size} selected · Ctrl/⌘ or Shift to select more`;
  document.getElementById('btn-lock').textContent = state.selectedNames.size && [...state.selectedNames].every(name => view.locked.has(name)) ? 'Unlock Selected' : 'Lock Selected';
  document.getElementById('btn-hide').textContent = state.selectedNames.size && [...state.selectedNames].every(name => view.hidden.has(name)) ? 'Show Selected' : 'Hide Selected';
  for (const id of ['btn-lock', 'btn-hide', 'btn-delete']) document.getElementById(id).disabled = !state.selectedNames.size;
  for (const button of document.querySelectorAll('[data-align]')) button.disabled = state.selectedNames.size < 2 || selectionIsLocked();
  const parentSelect = document.getElementById('ins-parent');
  parentSelect.replaceChildren(new Option('No parent', ''));
  for (const item of state.scene.Elements.All) if (!state.selectedNames.has(item.Config.name)) parentSelect.add(new Option(item.Config.name, item.Config.name));
  parentSelect.value = sel?.Config.parent ?? '';
  parentSelect.disabled = !sel || locked;
  document.getElementById('ins-name').value = sel?.Config.name ?? '';
  document.getElementById('ins-type').value = sel?.Config.type ?? '';
  const spriteSelect = document.getElementById('ins-sprite');
  spriteSelect.replaceChildren(new Option('Color rectangle', ''));
  for (const id of state.managedFrames.keys()) spriteSelect.add(new Option(id, id));
  if (sel?.Config.sprite && !state.managedFrames.has(sel.Config.sprite)) spriteSelect.add(new Option(sel.Config.sprite + ' (unmanaged)', sel.Config.sprite));
  spriteSelect.value = sel?.Config.sprite ?? '';
  spriteSelect.disabled = !sel || locked || !state.managedProject;
  document.getElementById('ins-sprite-scale').value = sel?.Config.spriteScale ?? 1;
  document.getElementById('ins-sprite-scale').disabled = !sel || locked || !state.managedProject;
  const canPhysics = Boolean(sel && !locked && state.managedProject?.index.schemaVersion >= 6 &&
    state.managedProject.index.resources.some(item => item.kind === 'object' && item.id === sel.Config.type && item.visualFactory));
  document.getElementById('ins-physics').checked = Boolean(sel?.Config.visualPhysics);
  for (const id of ['ins-physics', 'ins-gravity', 'ins-friction', 'ins-maxspeed', 'ins-solid-mask']) document.getElementById(id).disabled = !canPhysics;
  document.getElementById('ins-gravity').value = sel?.Config.visualPhysics?.gravityY ?? 800;
  document.getElementById('ins-friction').value = sel?.Config.visualPhysics?.frictionX ?? 0;
  document.getElementById('ins-maxspeed').value = sel?.Config.visualPhysics?.maxSpeedX ?? 200;
  document.getElementById('ins-solid-mask').value = sel?.Config.visualPhysics?.solidMask ?? 0xffffffff;
  document.getElementById('ins-x').value = sel ? Math.round(sel.Config.pos.x) : '';
  document.getElementById('ins-y').value = sel ? Math.round(sel.Config.pos.y) : '';
  const placement = sel?.Config.gridPlacement;
  const gridEditable = Boolean(sel && state.managedMap && state.scene.getObjectDefinition(sel.Config.type));
  for (const id of ['ins-col', 'ins-row', 'ins-turn']) document.getElementById(id).disabled = !gridEditable || locked;
  document.getElementById('ins-col').value = placement?.col ?? '';
  document.getElementById('ins-row').value = placement?.row ?? '';
  document.getElementById('ins-turn').value = String(placement?.quarterTurns ?? 0);
  const anchor = sel ? state.scene.Elements.getWorldPosition(sel) : null;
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
  const isVisualPrefab = Boolean(sel && state.managedProject?.index.resources.some(item => item.kind === 'object' && item.id === sel.Config.type && item.visualFactory));
  document.getElementById('ins-color').value = sel?.State.color ?? (isVisualPrefab ? '#38bdf8' : '#00d4ff');
  const resource = sel && state.managedProject?.index.resources.find(item => item.kind === 'object' && item.id === sel.Config.type);
  document.getElementById('prefab-origin').textContent = sel
    ? `Factory: ${sel.Config.type}${resource?.visualFactory ? ' (Maverick visual, default state {})' : resource ? ' (scripted defaults in TypeScript)' : ' (editor sample)'}. The JSON below belongs only to ${sel.Config.name}.`
    : 'Select an object to inspect its factory and instance overrides.';
  document.getElementById('ins-state').value = sel ? JSON.stringify(sel.State, null, 2) : '{}';
  document.getElementById('ins-state').disabled = document.getElementById('btn-reset-state').disabled = !sel || locked;

  jsonBox.value = JSON.stringify(data, null, 2);
  drawEditor();
}

const { drawEditor, snappedPosition, footprintFits, placeOnGrid } = bindCanvas(state, {
  SceneSerializer, TILE_SIZE, COLS, ROWS, tileData, canvas, statusEl,
  hydrateEditorScene, syncUI, snapshot, selectionIsLocked, chooseHierarchy,
});
const play = bindPlay(state, {
  Game, SceneSerializer, canvas, playRoot, statusEl, tileData, TILE_SIZE, COLS, ROWS,
  hydrateEditorScene, showProjectError, hasUnsavedManagedEdits,
});
const { refreshLightingFields } = bindControls(state, {
  SceneSerializer, logger, prefabs, tileData, statusEl, jsonBox, managedObjectEl, undoStack, redoStack,
  showProjectError, syncUI, applySceneData, snapshot, restoreSnapshot, requireEditableSelection,
  snappedPosition, footprintFits, placeOnGrid,
});
bindProject(state, {
  SceneSerializer, ManagedTileMap, logger, prefabs, EditorActor, statusEl, managedObjectEl,
  undoStack, redoStack, hydrateEditorScene, showProjectError, hasUnsavedManagedEdits,
  refreshLightingFields, syncUI, applySceneData, play,
});

syncUI();
