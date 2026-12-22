import { editorView, setEditorFlag, reparentElements, setInstanceState, alignElements, removeElements } from './scene-hierarchy.mjs';
import { setSceneLight, removeSceneLight } from './scene-lighting.mjs';

export function bindControls(state, {
  SceneSerializer, logger, prefabs, tileData, statusEl, jsonBox, managedObjectEl, undoStack, redoStack,
  showProjectError, syncUI, applySceneData, snapshot, restoreSnapshot, requireEditableSelection,
  snappedPosition, footprintFits, placeOnGrid,
}) {
  function refreshLightingFields() {
    const data = state.scene.Config.metadata?.maverickLighting;
    if (data?.format !== 'maverick-lighting-v1' || !Array.isArray(data.lights)) { document.getElementById('light-ambient-color').value = '#050814'; document.getElementById('light-ambient-alpha').value = 0.65; return; }
    document.getElementById('light-ambient-color').value = data.ambientColor;
    document.getElementById('light-ambient-alpha').value = data.ambientAlpha;
    const light = data.lights.find(item => item.id === document.getElementById('light-id').value) ?? data.lights[0];
    if (!light) return;
    for (const [field, value] of Object.entries({ id: light.id, x: light.x, y: light.y, radius: light.radius, color: light.color ?? '#ffd17a', intensity: light.intensity ?? 1 })) document.getElementById(`light-${field}`).value = value;
  }
  document.getElementById('light-id').addEventListener('change', () => {
    const id = document.getElementById('light-id').value;
    const data = state.scene.Config.metadata?.maverickLighting;
    if (data?.format === 'maverick-lighting-v1' && Array.isArray(data.lights) && data.lights.some(light => light.id === id)) refreshLightingFields();
  });
  document.getElementById('light-save').addEventListener('click', () => {
    try {
      const value = id => document.getElementById(id).value;
      const settings = { ambientColor: value('light-ambient-color'), ambientAlpha: Number(value('light-ambient-alpha')) };
      const light = { id: value('light-id'), x: Number(value('light-x')), y: Number(value('light-y')), radius: Number(value('light-radius')), color: value('light-color'), intensity: Number(value('light-intensity')) };
      applySceneData(setSceneLight(SceneSerializer.serialize(state.scene), settings, light), `Updated light ${light.id}. Save the scene to apply it.`);
    } catch (error) { showProjectError(error); }
  });
  document.getElementById('light-remove').addEventListener('click', () => {
    try { const id = document.getElementById('light-id').value; applySceneData(removeSceneLight(SceneSerializer.serialize(state.scene), id), `Removed light ${id}. Save the scene to apply it.`); }
    catch (error) { showProjectError(error); }
  });

  ['ins-x', 'ins-y', 'ins-w', 'ins-h', 'ins-z', 'ins-alpha', 'ins-color'].forEach((id) => {
    document.getElementById(id).addEventListener('change', () => {
      if (!state.selectedName || !state.scene.Elements.has(state.selectedName)) return;
      try { requireEditableSelection(); } catch (error) { showProjectError(error); syncUI(); return; }
      snapshot();
      const el = state.scene.Elements.get(state.selectedName);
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
      const overrides = JSON.parse(event.target.value);
      applySceneData(setInstanceState(SceneSerializer.serialize(state.scene), state.selectedName, overrides), `Updated ${state.selectedName}'s instance state overrides.`);
    } catch (error) { showProjectError(error); syncUI(); }
  });

  document.getElementById('btn-reset-state').addEventListener('click', () => {
    try {
      requireEditableSelection();
      applySceneData(setInstanceState(SceneSerializer.serialize(state.scene), state.selectedName, {}), `Reset ${state.selectedName}'s instance state overrides to factory defaults.`);
    } catch (error) { showProjectError(error); syncUI(); }
  });

  for (const id of ['ins-sprite', 'ins-sprite-scale']) document.getElementById(id).addEventListener('change', () => {
    if (!state.selectedName || !state.scene.Elements.has(state.selectedName)) return;
    try {
      requireEditableSelection();
      const sprite = document.getElementById('ins-sprite').value;
      const scale = Number(document.getElementById('ins-sprite-scale').value);
      if (sprite && !state.managedFrames.has(sprite)) throw new Error(`Choose an indexed managed sprite frame: ${sprite}`);
      if (!Number.isFinite(scale) || scale <= 0) throw new Error('Sprite scale must be greater than zero.');
      snapshot();
      const element = state.scene.Elements.get(state.selectedName);
      element.Config.sprite = sprite;
      element.Config.spriteScale = scale;
      syncUI();
    } catch (error) { showProjectError(error); syncUI(); }
  });

  for (const id of ['ins-physics', 'ins-gravity', 'ins-friction', 'ins-maxspeed', 'ins-solid-mask']) document.getElementById(id).addEventListener('change', () => {
    try {
      if (!state.selectedName || !state.scene.Elements.has(state.selectedName)) return;
      requireEditableSelection();
      const element = state.scene.Elements.get(state.selectedName);
      if (state.managedProject?.index.schemaVersion < 6 || !state.managedProject?.index.resources.some(item => item.kind === 'object' && item.id === element.Config.type && item.visualFactory)) throw new Error('2D body physics needs a schema v6 visual object.');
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
      if (!state.selectedName || !state.scene.Elements.has(state.selectedName)) return;
      requireEditableSelection();
      const element = state.scene.Elements.get(state.selectedName);
      const col = Number(document.getElementById('ins-col').value), row = Number(document.getElementById('ins-row').value);
      const quarterTurns = Number(document.getElementById('ins-turn').value);
      snapshot(); placeOnGrid(element, col, row, quarterTurns); syncUI();
    } catch (error) { showProjectError(error); syncUI(); }
  });

  document.getElementById('ins-parent').addEventListener('change', event => {
    try {
      requireEditableSelection();
      const next = reparentElements(SceneSerializer.serialize(state.scene), state.selectedNames, event.target.value || null);
      applySceneData(next, `${state.selectedNames.size} object(s) reparented without moving in world space.`);
    } catch (error) { showProjectError(error); syncUI(); }
  });

  for (const flag of ['locked', 'hidden']) document.getElementById(flag === 'locked' ? 'btn-lock' : 'btn-hide').addEventListener('click', () => {
    try {
      if (!state.selectedNames.size) throw new Error('Select an object first.');
      const data = SceneSerializer.serialize(state.scene);
      const enabled = ![...state.selectedNames].every(name => editorView(data)[flag].has(name));
      applySceneData(setEditorFlag(data, state.selectedNames, flag, enabled), `${state.selectedNames.size} object(s) ${enabled ? flag : `un${flag}`}.`);
    } catch (error) { showProjectError(error); }
  });

  document.querySelectorAll('[data-align]').forEach(button => button.addEventListener('click', () => {
    try {
      requireEditableSelection();
      const [axis, edge] = button.dataset.align.split('-');
      applySceneData(alignElements(SceneSerializer.serialize(state.scene), state.selectedNames, axis, edge), `Aligned ${state.selectedNames.size} objects.`);
    } catch (error) { showProjectError(error); }
  }));

  let counter = 1;
  function addPrefab(type, color) {
    snapshot();
    const name = `${type}_${counter++}`;
    const el = prefabs.create(type, logger, { name, type, pos: snappedPosition({ x: 160 + (counter * 20) % 240, y: 120 }), size: { width: 32, height: 32, scale: 1 }, zIndex: 1 }, { color });
    state.scene.Elements.add(el);
    state.selectedName = name;
    state.selectedNames = new Set([name]);
    state.selectionAnchor = name;
    syncUI();
  }

  document.getElementById('add-hero').addEventListener('click', () => addPrefab('hero', '#00d4ff'));
  document.getElementById('add-npc').addEventListener('click', () => addPrefab('npc', '#34d399'));
  document.getElementById('add-platform').addEventListener('click', () => addPrefab('platform', '#ff8c1a'));
  document.getElementById('add-managed-object').addEventListener('click', () => {
    if (!state.managedProject || !managedObjectEl.value) return;
    addPrefab(managedObjectEl.value, '#00d4ff');
    const element = state.scene.Elements.get(state.selectedName);
    if (state.managedMap && state.scene.getObjectDefinition(element.Config.type)) {
      let found = false;
      for (let row = 0; row < state.managedMap.Rows && !found; row++) for (let col = 0; col < state.managedMap.Columns && !found; col++) {
        if (footprintFits(element.Config.type, col, row, 0)) { placeOnGrid(element, col, row, 0); found = true; }
      }
      if (!found) { state.scene.Elements.remove(element.Config.name); showProjectError(new Error('The object footprint does not fit on this map.')); }
      syncUI();
    }
  });

  document.getElementById('btn-delete').addEventListener('click', () => {
    try {
      requireEditableSelection();
      const data = SceneSerializer.serialize(state.scene);
      const next = removeElements(data, state.selectedNames);
      const retained = new Set(next.elements.map(element => element.name));
      const locked = editorView(data).locked;
      if (data.elements.some(element => !retained.has(element.name) && locked.has(element.name))) throw new Error('Unlock selected descendants before deleting their parent.');
      applySceneData(next, `Deleted ${data.elements.length - next.elements.length} object(s), including descendants.`);
    } catch (error) { showProjectError(error); }
  });

  document.getElementById('btn-undo').addEventListener('click', () => {
    if (undoStack.length === 0) return;
    redoStack.push({ scene: SceneSerializer.serialize(state.scene), tiles: [...tileData] });
    restoreSnapshot(undoStack.pop());
  });

  document.getElementById('btn-redo').addEventListener('click', () => {
    if (redoStack.length === 0) return;
    undoStack.push({ scene: SceneSerializer.serialize(state.scene), tiles: [...tileData] });
    restoreSnapshot(redoStack.pop());
  });

  document.getElementById('mode-select').addEventListener('click', () => {
    state.toolMode = 'select';
    document.getElementById('tile-palette').style.display = 'none';
    statusEl.textContent = 'Select / Move mode: drag elements on canvas.';
  });

  document.getElementById('mode-tile').addEventListener('click', () => {
    if (state.managedProject) { statusEl.textContent = 'Open Map Studio to paint managed map cells.'; return; }
    state.toolMode = 'tile';
    document.getElementById('tile-palette').style.display = 'flex';
    statusEl.textContent = 'Tile Paint mode: click or drag on grid cells.';
  });

  document.querySelectorAll('#tile-palette button').forEach((btn) => {
    btn.addEventListener('click', () => { state.brushTile = Number(btn.dataset.tile); });
  });

  document.getElementById('btn-export').addEventListener('click', () => {
    jsonBox.value = JSON.stringify(SceneSerializer.serialize(state.scene), null, 2);
    statusEl.textContent = 'Exported SceneSerializer v1 JSON to Inspector.';
  });

  document.getElementById('btn-import').addEventListener('click', () => {
    try {
      snapshot();
      const parsed = JSON.parse(jsonBox.value);
      state.scene = SceneSerializer.deserialize(parsed, logger, prefabs);
      state.selectedName = state.scene.Elements.All[0]?.Config.name ?? '';
      state.selectedNames = new Set(state.selectedName ? [state.selectedName] : []);
      state.selectionAnchor = state.selectedName;
      syncUI();
      statusEl.textContent = `Imported scene '${state.scene.Id}' (${state.scene.Elements.All.length} elements).`;
    } catch (err) {
      statusEl.textContent = `Import error: ${err.message}`;
    }
  });

  return { refreshLightingFields };
}
