import {
  Game,
  GameElement,
  PrefabRegistry,
  Scene,
  SceneSerializer,
  GameLog,
  GameLogLevels,
} from './maverick.esm.js';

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
let toolMode = 'select'; // 'select' | 'tile'
let brushTile = 1;
let dragging = false;
let dragOffset = { x: 0, y: 0 };
let activePlayGame = null;

const undoStack = [];
const redoStack = [];

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const playRoot = document.getElementById('play-root');
const statusEl = document.getElementById('editor-status');
const hierarchyEl = document.getElementById('hierarchy');
const jsonBox = document.getElementById('json-box');

function snapshot() {
  undoStack.push({ scene: SceneSerializer.serialize(scene), tiles: [...tileData] });
  if (undoStack.length > 40) undoStack.shift();
  redoStack.length = 0;
}

function restoreSnapshot(snap) {
  scene = SceneSerializer.deserialize(snap.scene, logger, prefabs);
  for (let i = 0; i < tileData.length; i++) tileData[i] = snap.tiles[i] ?? 0;
  if (!scene.Elements.has(selectedName)) selectedName = scene.Elements.All[0]?.Config.name ?? '';
  syncUI();
}

function syncUI() {
  hierarchyEl.innerHTML = '';
  for (const el of scene.Elements.All) {
    const li = document.createElement('li');
    li.textContent = `${el.Config.name} (${el.Config.type})`;
    if (el.Config.name === selectedName) li.classList.add('active');
    li.addEventListener('click', () => {
      selectedName = el.Config.name;
      syncUI();
    });
    hierarchyEl.appendChild(li);
  }
  const sel = selectedName && scene.Elements.has(selectedName) ? scene.Elements.get(selectedName) : null;
  document.getElementById('ins-name').value = sel?.Config.name ?? '';
  document.getElementById('ins-type').value = sel?.Config.type ?? '';
  document.getElementById('ins-x').value = sel ? Math.round(sel.Config.pos.x) : '';
  document.getElementById('ins-y').value = sel ? Math.round(sel.Config.pos.y) : '';
  document.getElementById('ins-w').value = sel ? Math.round(sel.Config.size.width) : '';
  document.getElementById('ins-h').value = sel ? Math.round(sel.Config.size.height) : '';
  document.getElementById('ins-z').value = sel ? sel.Config.zIndex : 0;
  document.getElementById('ins-alpha').value = sel ? (sel.Config.alpha ?? 1) : 1;
  document.getElementById('ins-color').value = sel?.State.color ?? '#00d4ff';

  jsonBox.value = JSON.stringify(SceneSerializer.serialize(scene), null, 2);
  drawEditor();
}

function drawEditor() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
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
  const sorted = [...scene.Elements.All].sort((a, b) => (a.Config.zIndex ?? 0) - (b.Config.zIndex ?? 0));
  for (const el of sorted) {
    const { x, y } = el.Config.pos;
    const { width, height } = el.Config.size;
    ctx.save();
    ctx.globalAlpha = el.Config.alpha ?? 1;
    ctx.fillStyle = el.State.color || '#00d4ff';
    ctx.fillRect(x, y, width, height);
    if (el.Config.name === selectedName) {
      ctx.strokeStyle = '#ff8c1a';
      ctx.lineWidth = 2;
      ctx.strokeRect(x - 2, y - 2, width + 4, height + 4);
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

canvas.addEventListener('mousedown', (ev) => {
  const pt = canvasCoords(ev);
  if (toolMode === 'tile') {
    snapshot();
    dragging = true;
    paintAt(pt);
    return;
  }
  const hit = [...scene.Elements.All].reverse().find((el) => {
    const { x, y } = el.Config.pos;
    const { width, height } = el.Config.size;
    return pt.x >= x && pt.x <= x + width && pt.y >= y && pt.y <= y + height;
  });
  if (hit) {
    snapshot();
    selectedName = hit.Config.name;
    dragging = true;
    dragOffset = { x: pt.x - hit.Config.pos.x, y: pt.y - hit.Config.pos.y };
    syncUI();
  }
});

canvas.addEventListener('mousemove', (ev) => {
  if (!dragging) return;
  const pt = canvasCoords(ev);
  if (toolMode === 'tile') {
    paintAt(pt);
    return;
  }
  if (selectedName && scene.Elements.has(selectedName)) {
    const el = scene.Elements.get(selectedName);
    el.Config.pos.x = Math.round(pt.x - dragOffset.x);
    el.Config.pos.y = Math.round(pt.y - dragOffset.y);
    syncUI();
  }
});

window.addEventListener('mouseup', () => { dragging = false; });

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
    snapshot();
    const el = scene.Elements.get(selectedName);
    el.Config.pos.x = Number(document.getElementById('ins-x').value) || 0;
    el.Config.pos.y = Number(document.getElementById('ins-y').value) || 0;
    el.Config.size.width = Math.max(4, Number(document.getElementById('ins-w').value) || 10);
    el.Config.size.height = Math.max(4, Number(document.getElementById('ins-h').value) || 10);
    el.Config.zIndex = Number(document.getElementById('ins-z').value) || 0;
    el.Config.alpha = Math.min(1, Math.max(0, Number(document.getElementById('ins-alpha').value) || 1));
    el.State.color = document.getElementById('ins-color').value;
    syncUI();
  });
});

let counter = 1;
function addPrefab(type, color) {
  snapshot();
  const name = `${type}_${counter++}`;
  const el = prefabs.create(type, logger, { name, type, pos: { x: 160 + (counter * 20) % 240, y: 120 }, size: { width: 32, height: 32, scale: 1 }, zIndex: 1 }, { color });
  scene.Elements.add(el);
  selectedName = name;
  syncUI();
}

document.getElementById('add-hero').addEventListener('click', () => addPrefab('hero', '#00d4ff'));
document.getElementById('add-npc').addEventListener('click', () => addPrefab('npc', '#34d399'));
document.getElementById('add-platform').addEventListener('click', () => addPrefab('platform', '#ff8c1a'));

document.getElementById('btn-delete').addEventListener('click', () => {
  if (!selectedName || !scene.Elements.has(selectedName)) return;
  snapshot();
  scene.Elements.remove(selectedName);
  selectedName = scene.Elements.All[0]?.Config.name ?? '';
  syncUI();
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
  activePlayGame.step(1 / 60);
  statusEl.textContent = 'Stepped 1 fixed frame (16.67ms).';
});

playBtn.addEventListener('click', () => {
  if (activePlayGame) {
    activePlayGame.unmount();
    activePlayGame = null;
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

  const serialized = SceneSerializer.serialize(scene);
  class PlayPreviewGame extends Game {
    onReady() {
      this.Input.bindAction('left', ['ArrowLeft', 'a', 'A']);
      this.Input.bindAction('right', ['ArrowRight', 'd', 'D']);
      this.Input.bindAction('up', ['ArrowUp', 'w', 'W']);
      this.Input.bindAction('down', ['ArrowDown', 's', 'S']);
      const liveScene = SceneSerializer.deserialize(serialized, this.Logger, prefabs);
      this.Scenes.add(liveScene);
      this.Scenes.switchTo(liveScene.Id, this);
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
  activePlayGame = new PlayPreviewGame({
    name: 'EditorPreview',
    viewport: { width: 640, height: 384, fps: 60, bgColor: '#0a101d', showPerfStats: true },
  });
  activePlayGame.mount(playRoot);
  pauseBtn.style.display = 'inline-block';
  stepBtn.style.display = 'inline-block';
  pauseBtn.textContent = '⏸ Pause';
  playBtn.textContent = '■ Stop Scene';
  statusEl.textContent = 'Play mode active: click canvas and use WASD / Arrow Keys to test Hero!';
});

syncUI();
