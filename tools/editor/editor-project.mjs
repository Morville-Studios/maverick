import { openManagedProject, readManagedScene, readManagedObjectDefinition, createSceneOperation, createManagedSceneOperation, createManagedObjectOperation, createVisualObjectOperation, selectStartupSceneOperation, duplicateManagedSceneOperation, moveManagedSceneDataOperation, duplicateManagedObjectOperation, moveManagedObjectScriptOperation, deleteManagedResourceOperation } from './managed-project.mjs';
import { readManagedMap, selectSceneMapBundle } from './map-project.mjs';
import { readSpriteSheet } from './sprite-project.mjs';
import { applyIdeBundle, detectIdeService, runIdeCheck, runIdeRecover, downloadIdeWebExport, showIdeError } from './ide-service.mjs';

export function bindProject(state, {
  SceneSerializer, ManagedTileMap, logger, prefabs, EditorActor, statusEl, managedObjectEl,
  undoStack, redoStack, hydrateEditorScene, showProjectError, hasUnsavedManagedEdits,
  refreshLightingFields, syncUI, applySceneData, play,
}) {
  const projectNameEl = document.getElementById('project-name');
  const projectScenesEl = document.getElementById('project-scenes');
  const projectScenePathEl = document.getElementById('project-scene-path');
  const saveBundleBtn = document.getElementById('btn-save-bundle');
  const saveLocalBtn = document.getElementById('btn-save-local');
  const projectMapEl = document.getElementById('project-map');
  const mapAttachBtn = document.getElementById('btn-map-attach');
  const projectUiEl = document.getElementById('project-ui');
  const uiAttachBtn = document.getElementById('btn-ui-attach');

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

  async function selectManagedScene(id, project = state.managedProject) {
    if (play.isPlaying()) throw new Error('Stop Play Scene before opening another scene.');
    if (project === state.managedProject && id !== state.managedSceneId && hasUnsavedManagedEdits() &&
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
    state.managedProject = project;
    state.managedMapData = mapData;
    state.managedMap = nextMap;
    state.managedDefinitions = definitions;
    state.managedFrames = frames;
    state.scene = nextScene;
    state.managedSceneId = id;
    state.managedBaseline = JSON.stringify(SceneSerializer.serialize(state.scene));
    refreshLightingFields();
    state.selectedName = state.scene.Elements.All[0]?.Config.name ?? '';
    state.selectedNames = new Set(state.selectedName ? [state.selectedName] : []);
    state.selectionAnchor = state.selectedName;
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
    state.toolMode = 'select';
    document.getElementById('tile-palette').style.display = 'none';
    saveBundleBtn.disabled = false;
    syncUI();
    statusEl.textContent = `Opened ${id}. Changes remain in memory until the save bundle is applied.`;
    return true;
  }

  mapAttachBtn.addEventListener('click', () => {
    try {
      if (hasUnsavedManagedEdits()) throw new Error('Apply the current scene save bundle and reopen before changing its map.');
      downloadBundle(selectSceneMapBundle(state.managedProject, state.managedSceneId, projectMapEl.value || null), `map-${state.managedSceneId}`);
    } catch (error) { showProjectError(error); }
  });

  uiAttachBtn.addEventListener('click', () => {
    try {
      if (!state.managedProject || !state.managedSceneId) throw new Error('Open a managed scene first.');
      const selected = projectUiEl.value;
      const data = SceneSerializer.serialize(state.scene);
      data.metadata = { ...(data.metadata ?? {}) };
      if (selected) data.metadata.visualUiLayoutId = selected;
      else delete data.metadata.visualUiLayoutId;
      applySceneData(data, selected ? `Attached UI layout ${selected}. Save the scene to use it in Play.` : 'Removed scene UI layout. Save the scene to apply it.');
    } catch (error) { showProjectError(error); }
  });

  document.getElementById('btn-open-project').addEventListener('click', async () => {
    try {
      if (play.isPlaying()) throw new Error('Stop Play Scene before opening another project.');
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
      play.setProjectBreakpoints(project);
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

  projectScenesEl.addEventListener('change', async () => {
    try {
      const changed = await selectManagedScene(projectScenesEl.value);
      if (!changed) projectScenesEl.value = state.managedSceneId;
    }
    catch (error) { showProjectError(error); projectScenesEl.value = state.managedSceneId; }
  });

  function downloadBundle(bundle, label) {
    const blob = new Blob([JSON.stringify(bundle, null, 2) + '\n'], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${state.managedProject.index.projectId}-${label}-operation.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    statusEl.textContent = `Operation bundle exported for ${label}. Apply it with the project's apply:project command, then reopen the folder.`;
  }

  saveBundleBtn.addEventListener('click', () => {
    try {
      if (!state.managedProject || !state.managedSceneId) throw new Error('Open an indexed scene first.');
      const bundle = createSceneOperation(state.managedProject, state.managedSceneId, SceneSerializer.serialize(state.scene));
      downloadBundle(bundle, state.managedSceneId);
    } catch (error) { showProjectError(error); }
  });

  saveLocalBtn.addEventListener('click', async () => {
    try {
      if (!state.managedProject || !state.managedSceneId) throw new Error('Open an indexed scene first.');
      const id = state.managedSceneId;
      const bundle = createSceneOperation(state.managedProject, id, SceneSerializer.serialize(state.scene));
      await applyIdeBundle(state.managedProject, bundle);
      const reopened = await openManagedProject(state.managedProject.directory);
      await selectManagedScene(id, reopened);
      statusEl.textContent = `Saved ${id} to ${reopened.index.projectId}, checked and reopened.`;
    } catch (error) { showProjectError(error); }
  });
  for (const control of document.querySelectorAll('[data-ide-check]')) control.addEventListener('click', async () => {
    const output = document.getElementById('ide-check-output');
    try {
      if (!state.managedProject) throw new Error('Open a managed project first.');
      output.textContent = `Running ${control.dataset.ideCheck}…`;
      const result = await runIdeCheck(state.managedProject, control.dataset.ideCheck);
      output.textContent = result.output || `${control.dataset.ideCheck} passed.`;
      statusEl.textContent = `${control.dataset.ideCheck} completed for ${state.managedProject.index.projectId}.`;
    } catch (error) { showIdeError(output, error); showProjectError(error); }
  });
  document.getElementById('btn-export-web').addEventListener('click', async () => {
    const output = document.getElementById('ide-check-output');
    try {
      if (!state.managedProject) throw new Error('Open a managed project first.');
      output.textContent = 'Checking, building and exporting web game…';
      await downloadIdeWebExport(state.managedProject);
      output.textContent = 'Checked web build exported as a ZIP.';
      statusEl.textContent = `Exported ${state.managedProject.index.projectId} for web hosting.`;
    } catch (error) { showIdeError(output, error); showProjectError(error); }
  });
  document.getElementById('btn-recover').addEventListener('click', async () => {
    const output = document.getElementById('ide-check-output');
    try {
      if (!state.managedProject) throw new Error('Open a managed project first.');
      const result = await runIdeRecover(state.managedProject);
      output.textContent = `${result.output}\nReopen the project folder to refresh the editor.`;
      statusEl.textContent = `Recovered ${state.managedProject.index.projectId}. Reopen the project folder.`;
    } catch (error) { showIdeError(output, error); showProjectError(error); }
  });

  document.getElementById('btn-new-scene').addEventListener('click', () => {
    try {
      if (!state.managedProject) throw new Error('Open a managed project first.');
      const id = window.prompt('New scene ID (lowercase letters, digits, hyphens):');
      if (id === null) return;
      downloadBundle(createManagedSceneOperation(state.managedProject, id), `new-scene-${id}`);
    } catch (error) { showProjectError(error); }
  });

  document.getElementById('btn-new-object').addEventListener('click', () => {
    try {
      if (!state.managedProject) throw new Error('Open a managed project first.');
      const id = window.prompt('New object ID (lowercase letters, digits, hyphens):');
      if (id === null) return;
      downloadBundle(createManagedObjectOperation(state.managedProject, id), `new-object-${id}`);
    } catch (error) { showProjectError(error); }
  });

  document.getElementById('btn-new-visual-object').addEventListener('click', async () => {
    try {
      requireSavedManagedView();
      const id = window.prompt('New visual object ID (lowercase letters, digits, hyphens):');
      if (id === null) return;
      const bundle = createVisualObjectOperation(state.managedProject, id);
      if (!await detectIdeService(state.managedProject)) return downloadBundle(bundle, `new-visual-object-${id}`);
      await applyIdeBundle(state.managedProject, bundle);
      const reopened = await openManagedProject(state.managedProject.directory);
      await selectManagedScene(state.managedSceneId, reopened);
      managedObjectEl.value = id;
      statusEl.textContent = `Created visual object ${id}. Select it and click + Object to place it.`;
    } catch (error) { showProjectError(error); }
  });

  document.getElementById('btn-startup-scene').addEventListener('click', () => {
    try {
      if (!state.managedProject || !state.managedSceneId) throw new Error('Open a managed scene first.');
      downloadBundle(selectStartupSceneOperation(state.managedProject, state.managedSceneId), `startup-${state.managedSceneId}`);
    } catch (error) { showProjectError(error); }
  });

  function requireSavedManagedView() {
    if (!state.managedProject || !state.managedSceneId) throw new Error('Open a managed scene first.');
    if (hasUnsavedManagedEdits()) throw new Error('Apply the current scene save bundle and reopen the project before changing resources.');
  }

  document.getElementById('btn-duplicate-scene').addEventListener('click', async () => {
    try {
      requireSavedManagedView();
      const id = window.prompt('ID for the duplicated data-only scene:');
      if (id === null) return;
      downloadBundle(await duplicateManagedSceneOperation(state.managedProject, state.managedSceneId, id), `duplicate-scene-${id}`);
    } catch (error) { showProjectError(error); }
  });

  document.getElementById('btn-move-scene').addEventListener('click', async () => {
    try {
      requireSavedManagedView();
      const current = state.managedProject.scenes.find(item => item.id === state.managedSceneId).path;
      const target = window.prompt('New scene JSON path inside src/content/scenes/:', current);
      if (target === null) return;
      downloadBundle(await moveManagedSceneDataOperation(state.managedProject, state.managedSceneId, target), `move-scene-${state.managedSceneId}`);
    } catch (error) { showProjectError(error); }
  });

  document.getElementById('btn-duplicate-object').addEventListener('click', async () => {
    try {
      requireSavedManagedView();
      const source = managedObjectEl.value;
      if (!source) throw new Error('Choose an indexed object first.');
      const id = window.prompt(`New stable ID for a copy of object '${source}':`);
      if (id === null) return;
      downloadBundle(await duplicateManagedObjectOperation(state.managedProject, source, id), `duplicate-object-${id}`);
    } catch (error) { showProjectError(error); }
  });

  document.getElementById('btn-move-object').addEventListener('click', async () => {
    try {
      requireSavedManagedView();
      const id = managedObjectEl.value;
      if (!id) throw new Error('Choose an indexed object first.');
      const current = state.managedProject.index.resources.find(item => item.kind === 'object' && item.id === id)?.script;
      const target = window.prompt(`New source filename for object '${id}' (stable ID stays the same):`, current);
      if (target === null) return;
      downloadBundle(await moveManagedObjectScriptOperation(state.managedProject, id, target), `rename-object-file-${id}`);
    } catch (error) { showProjectError(error); }
  });

  document.getElementById('btn-delete-scene').addEventListener('click', async () => {
    try {
      requireSavedManagedView();
      if (!window.confirm(`Delete data-only scene '${state.managedSceneId}'? Indexed references are checked; review any TypeScript or dynamic ID references first.`)) return;
      downloadBundle(await deleteManagedResourceOperation(state.managedProject, 'scene', state.managedSceneId), `delete-scene-${state.managedSceneId}`);
    } catch (error) { showProjectError(error); }
  });

  document.getElementById('btn-delete-object').addEventListener('click', async () => {
    try {
      requireSavedManagedView();
      const id = managedObjectEl.value;
      if (!id) throw new Error('Choose an indexed object first.');
      if (!window.confirm(`Delete unused object '${id}'? Indexed scene references are checked; review TypeScript or dynamic ID references first.`)) return;
      downloadBundle(await deleteManagedResourceOperation(state.managedProject, 'object', id), `delete-object-${id}`);
    } catch (error) { showProjectError(error); }
  });
}
