import { editorView, translateElements, resizeElement } from './scene-hierarchy.mjs';

export function bindCanvas(state, {
  SceneSerializer, TILE_SIZE, COLS, ROWS, tileData, canvas, statusEl,
  hydrateEditorScene, syncUI, snapshot, selectionIsLocked, chooseHierarchy,
}) {
  const ctx = canvas.getContext('2d');

  let dragging = false;
  let dragOffset = { x: 0, y: 0 };
  let dragOrigin = null;
  let dragScene = null;
  let dragNames = [];
  let dragHandle = null;

  function drawEditor() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (state.managedMapData && state.managedMap) {
      const iso = state.managedMapData.orientation === 'isometric';
      for (const layer of state.managedMapData.layers) {
        if (!layer.visible) continue;
        ctx.save(); ctx.globalAlpha = layer.alpha;
        for (let row = 0; row < state.managedMapData.rows; row++) for (let col = 0; col < state.managedMapData.columns; col++) {
          const id = layer.data[row * state.managedMapData.columns + col];
          if (!id) continue;
          const tile = state.managedMapData.palette.find(item => item.id === id);
          const pos = state.managedMap.tileToWorld(col, row);
          const x = pos.x - (iso ? state.managedMapData.tileWidth / 2 : 0), y = pos.y;
          let hash = 0; for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
          ctx.fillStyle = `hsl(${hash % 360} 50% 40%)`;
          ctx.beginPath();
          if (iso) { ctx.moveTo(x + state.managedMapData.tileWidth / 2, y); ctx.lineTo(x + state.managedMapData.tileWidth, y + state.managedMapData.tileHeight / 2); ctx.lineTo(x + state.managedMapData.tileWidth / 2, y + state.managedMapData.tileHeight); ctx.lineTo(x, y + state.managedMapData.tileHeight / 2); }
          else ctx.rect(x, y, state.managedMapData.tileWidth, state.managedMapData.tileHeight);
          ctx.closePath(); ctx.fill();
          if (layer.collisionEnabled && tile?.solid) { ctx.strokeStyle = '#ef4444'; ctx.stroke(); }
        }
        ctx.restore();
      }
    } else if (!state.managedProject) {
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
    const lighting = state.scene.Config.metadata?.maverickLighting;
    for (const light of lighting?.format === 'maverick-lighting-v1' && Array.isArray(lighting.lights) ? lighting.lights : []) {
      if (!light || ![light.x, light.y, light.radius].every(Number.isFinite) || light.radius <= 0) continue;
      ctx.save(); ctx.strokeStyle = light.color ?? '#ffd17a'; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.arc(light.x, light.y, light.radius, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = ctx.strokeStyle; ctx.fillText(light.id, light.x + 5, light.y); ctx.restore();
    }
    const view = editorView(SceneSerializer.serialize(state.scene));
    const sorted = [...state.scene.Elements.All].sort((a, b) => (a.Config.zIndex ?? 0) - (b.Config.zIndex ?? 0));
    for (const el of sorted) {
      if (view.hidden.has(el.Config.name)) continue;
      const { x, y } = state.scene.Elements.getWorldPosition(el);
      const { width, height } = el.Config.size;
      ctx.save();
      ctx.globalAlpha = el.Config.alpha ?? 1;
      const sprite = state.managedFrames.get(el.Config.sprite);
      if (sprite) {
        const { image, frame } = sprite;
        const scale = sprite.scale * (el.Config.spriteScale ?? 1);
        ctx.drawImage(image, frame.rect.x, frame.rect.y, frame.rect.width, frame.rect.height,
          x - frame.pivot.x * scale, y - frame.pivot.y * scale, frame.rect.width * scale, frame.rect.height * scale);
      } else {
        const visualPrefab = state.managedProject?.index.resources.some(item => item.kind === 'object' && item.id === el.Config.type && item.visualFactory);
        ctx.fillStyle = el.State.color || (visualPrefab ? '#38bdf8' : '#00d4ff');
        ctx.fillRect(x, y, width * el.Config.size.scale, height * el.Config.size.scale);
      }
      if (state.selectedNames.has(el.Config.name)) {
        ctx.strokeStyle = '#ff8c1a';
        ctx.lineWidth = 2;
        const scaledWidth = width * el.Config.size.scale, scaledHeight = height * el.Config.size.scale;
        ctx.strokeRect(x - 2, y - 2, scaledWidth + 4, scaledHeight + 4);
        if (state.selectedNames.size === 1 && !view.locked.has(el.Config.name) && !el.Config.gridPlacement) {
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
    // The CSS border surrounds the drawable area, including when the stage shrinks.
    const width = rect.width - 2 * canvas.clientLeft;
    const height = rect.height - 2 * canvas.clientTop;
    return {
      x: ((ev.clientX - rect.left - canvas.clientLeft) / width) * canvas.width,
      y: ((ev.clientY - rect.top - canvas.clientTop) / height) * canvas.height,
    };
  }

  function selectedResizeHandle(point, view) {
    if (state.selectedNames.size !== 1 || !state.selectedName || !state.scene.Elements.has(state.selectedName) || view.locked.has(state.selectedName)) return null;
    const element = state.scene.Elements.get(state.selectedName);
    if (element.Config.gridPlacement) return null;
    const world = state.scene.Elements.getWorldPosition(element);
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
    if (!state.managedMap || !state.managedMapData || !document.getElementById('snap-map').checked) return pos;
    const cell = state.managedMap.worldToTile(pos.x, pos.y);
    if (cell.x < 0 || cell.y < 0 || cell.x >= state.managedMapData.columns || cell.y >= state.managedMapData.rows) return pos;
    const world = state.managedMap.tileToWorld(cell.x, cell.y);
    return state.managedMapData.orientation === 'isometric'
      ? { x: world.x, y: world.y + state.managedMapData.tileHeight / 2 }
      : { x: world.x + state.managedMapData.tileWidth / 2, y: world.y + state.managedMapData.tileHeight / 2 };
  }

  function footprintFits(type, col, row, quarterTurns) {
    const definition = state.scene.getObjectDefinition(type);
    if (!state.managedMap || !definition) return false;
    return definition.footprint.every(cell => {
      let dx = cell.dx, dy = cell.dy;
      for (let i = 0; i < quarterTurns; i++) [dx, dy] = [-dy, dx];
      return col + dx >= 0 && row + dy >= 0 && col + dx < state.managedMap.Columns && row + dy < state.managedMap.Rows;
    });
  }

  function placeOnGrid(element, col, row, quarterTurns) {
    if (!Number.isSafeInteger(col) || !Number.isSafeInteger(row) || !Number.isSafeInteger(quarterTurns) || quarterTurns < 0 || quarterTurns > 3 ||
        !footprintFits(element.Config.type, col, row, quarterTurns)) throw new Error('The rotated footprint must fit entirely inside the attached map.');
    element.Config.gridPlacement = { col, row, quarterTurns };
    element.Config.pos = state.managedMap.groundAnchor(col, row);
  }

  canvas.addEventListener('mousedown', (ev) => {
    const pt = canvasCoords(ev);
    if (state.toolMode === 'tile') {
      snapshot();
      dragging = true;
      paintAt(pt);
      return;
    }
    const view = editorView(SceneSerializer.serialize(state.scene));
    const handle = selectedResizeHandle(pt, view);
    if (handle) {
      snapshot(); dragging = true; dragHandle = handle; dragOrigin = pt;
      dragScene = SceneSerializer.serialize(state.scene); dragNames = [state.selectedName];
      canvas.style.cursor = `${handle}-resize`;
      return;
    }
    const hit = [...state.scene.Elements.All].reverse().find((el) => {
      if (view.hidden.has(el.Config.name)) return false;
      const { x, y } = state.scene.Elements.getWorldPosition(el);
      const { width, height } = el.Config.size;
      return pt.x >= x && pt.x <= x + width * el.Config.size.scale && pt.y >= y && pt.y <= y + height * el.Config.size.scale;
    });
    if (hit) {
      if (ev.ctrlKey || ev.metaKey || ev.shiftKey) { chooseHierarchy(hit.Config.name, ev); return; }
      if (!state.selectedNames.has(hit.Config.name)) state.selectedNames = new Set([hit.Config.name]);
      state.selectedName = hit.Config.name;
      state.selectionAnchor = hit.Config.name;
      if (view.locked.has(hit.Config.name) || selectionIsLocked()) { syncUI(); return; }
      if (state.selectedNames.size > 1 && [...state.selectedNames].some(name => state.scene.Elements.get(name).Config.gridPlacement)) {
        statusEl.textContent = 'Move map-placed objects individually by grid cell.';
        syncUI(); return;
      }
      snapshot();
      dragging = true;
      dragOrigin = pt;
      dragScene = SceneSerializer.serialize(state.scene);
      dragNames = [...state.selectedNames];
      const world = state.scene.Elements.getWorldPosition(hit);
      dragOffset = { x: pt.x - world.x, y: pt.y - world.y };
      syncUI();
    }
  });

  canvas.addEventListener('mousemove', (ev) => {
    const pt = canvasCoords(ev);
    if (!dragging) {
      const handle = state.toolMode === 'select' ? selectedResizeHandle(pt, editorView(SceneSerializer.serialize(state.scene))) : null;
      canvas.style.cursor = handle ? `${handle}-resize` : 'default';
      return;
    }
    if (state.toolMode === 'tile') {
      paintAt(pt);
      return;
    }
    if (dragHandle && dragScene) {
      const dx = Math.round(pt.x - dragOrigin.x), dy = Math.round(pt.y - dragOrigin.y);
      state.scene = hydrateEditorScene(resizeElement(dragScene, state.selectedName, dragHandle, dx, dy));
      syncUI();
      return;
    }
    if (dragNames.length && state.selectedName && state.scene.Elements.has(state.selectedName)) {
      const el = state.scene.Elements.get(state.selectedName);
      const pos = snappedPosition({ x: pt.x - dragOffset.x, y: pt.y - dragOffset.y });
      if (dragNames.length === 1 && el.Config.gridPlacement && state.managedMap) {
        const cell = state.managedMap.worldToTile(pos.x, pos.y);
        if (footprintFits(el.Config.type, cell.x, cell.y, el.Config.gridPlacement.quarterTurns)) placeOnGrid(el, cell.x, cell.y, el.Config.gridPlacement.quarterTurns);
      } else {
        const dx = Math.round(pt.x - dragOrigin.x), dy = Math.round(pt.y - dragOrigin.y);
        state.scene = hydrateEditorScene(translateElements(dragScene, dragNames, dx, dy));
      }
      syncUI();
    }
  });

  window.addEventListener('mouseup', () => { dragging = false; dragScene = null; dragOrigin = null; dragNames = []; dragHandle = null; canvas.style.cursor = 'default'; });

  function paintAt(pt) {
    const c = Math.floor(pt.x / TILE_SIZE);
    const r = Math.floor(pt.y / TILE_SIZE);
    if (c >= 0 && c < COLS && r >= 0 && r < ROWS) {
      tileData[r * COLS + c] = state.brushTile;
      drawEditor();
    }
  }

  return { drawEditor, snappedPosition, footprintFits, placeOnGrid };
}
