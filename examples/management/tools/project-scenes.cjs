'use strict';

const { fail, parseManagedJson } = require('./project-data.cjs');
const { isVisualPhysicsConfig } = require('./project-physics.cjs');
const { validateManagedBehavior } = require('./project-resources.cjs');

function validateScene(root, index, item, options) {
  // Upgrade plans can list a new file before its contents are available.
  if (options.staged?.has(item.data) && options.contents?.get(item.data) === undefined) return;
  const scene = parseManagedJson(root, item, options);
  if (!scene || ![1, ...(index.schemaVersion >= 5 ? [2] : [])].includes(scene.version) || scene.id !== item.id || !Array.isArray(scene.elements)) {
    fail(`scene:${item.id}: ${item.data} must be SceneSerializer v1${index.schemaVersion >= 5 ? ' or v2' : ''} JSON with matching id and elements`);
  }
  const lighting = scene.metadata?.maverickLighting;
  if (lighting?.format === 'maverick-lighting-v1') {
    const ids = new Set();
    if (!lighting || typeof lighting !== 'object' || !/^#[0-9a-f]{6}$/i.test(lighting.ambientColor) || !Number.isFinite(lighting.ambientAlpha) || lighting.ambientAlpha < 0 || lighting.ambientAlpha > 1 || !Array.isArray(lighting.lights) || lighting.lights.length > 64) fail(`scene:${item.id}: invalid managed lighting`);
    for (const light of lighting.lights) {
      if (!light || !/^[a-z][a-z0-9-]*$/.test(light.id) || ids.has(light.id) || !Number.isFinite(light.x) || !Number.isFinite(light.y) || !Number.isFinite(light.radius) || light.radius <= 0 || (light.color !== undefined && !/^#[0-9a-f]{6}$/i.test(light.color)) || (light.intensity !== undefined && (!Number.isFinite(light.intensity) || light.intensity < 0 || light.intensity > 1)) || (light.enabled !== undefined && typeof light.enabled !== 'boolean')) fail(`scene:${item.id}: invalid managed light ${String(light?.id)}`);
      ids.add(light.id);
    }
  }
  const visualUiId = scene.metadata?.visualUiLayoutId;
  if (visualUiId !== undefined && (index.schemaVersion < 6 || item.script || typeof visualUiId !== 'string' || !/^[a-z][a-z0-9-]*$/.test(visualUiId) || !index.resources.some(resource => resource.kind === 'ui' && resource.id === visualUiId && resource.format === 'maverick-ui-v1'))) fail(`scene:${item.id}: unknown or unsupported visual UI layout ${String(visualUiId)}`);
  if (index.schemaVersion >= 2) {
    const objectIds = new Set(index.resources.filter(resource => resource.kind === 'object').map(resource => resource.id));
    const names = new Set();
    const parents = new Map();
    for (const element of scene.elements) {
      if (!element || typeof element.name !== 'string' || !element.name || !objectIds.has(element.type)) fail(`scene:${item.id}: unknown object type for ${String(element?.name)}`);
      if (element.behaviorIds !== undefined && (index.schemaVersion < 6 || !Array.isArray(element.behaviorIds) ||
        new Set(element.behaviorIds).size !== element.behaviorIds.length || element.behaviorIds.some(id => typeof id !== 'string' || !/^[a-z][a-z0-9-]*$/.test(id)))) fail(`scene:${item.id}: invalid object behaviorIds for ${element.name}`);
      if (element.visualPhysics !== undefined) {
        const physics = element.visualPhysics;
        const visualType = index.resources.some(resource => resource.kind === 'object' && resource.id === element.type && resource.visualFactory);
        if (index.schemaVersion < 6 || !visualType || !isVisualPhysicsConfig(physics)) fail(`scene:${item.id}: invalid visual physics for ${element.name}`);
      }
      if (index.resources.find(resource => resource.kind === 'object' && resource.id === element.type)?.factory === false) fail(`scene:${item.id}: ${element.type} is code-owned and has no SceneSerializer factory`);
      if (names.has(element.name)) fail(`scene:${item.id}: duplicate element ${element.name}`);
      if (!element.pos || !Number.isFinite(element.pos.x) || !Number.isFinite(element.pos.y) || !element.size || !Number.isFinite(element.size.width) || !Number.isFinite(element.size.height) || !Number.isFinite(element.size.scale)) fail(`scene:${item.id}: invalid transform for ${element.name}`);
      if (element.spriteScale !== undefined && (!Number.isFinite(element.spriteScale) || element.spriteScale <= 0)) fail(`scene:${item.id}: invalid sprite scale for ${element.name}`);
      if (element.gridPlacement !== undefined) {
        if (scene.version !== 2 || !item.mapId || !element.gridPlacement || !Number.isSafeInteger(element.gridPlacement.col) ||
            !Number.isSafeInteger(element.gridPlacement.row) || ![0, 1, 2, 3].includes(element.gridPlacement.quarterTurns) ||
            (element.rotation ?? 0) !== 0) fail(`scene:${item.id}: invalid grid placement for ${element.name}`);
        const object = index.resources.find(resource => resource.kind === 'object' && resource.id === element.type);
        if (object?.format !== 'maverick-object-v1') fail(`scene:${item.id}: grid placement needs a managed footprint for ${element.name}`);
        const map = index.resources.find(resource => resource.kind === 'map' && resource.id === item.mapId);
        if (!map) fail(`scene:${item.id}: grid placement needs indexed map ${item.mapId}`);
        const mapData = parseManagedJson(root, map, options);
        const objectData = parseManagedJson(root, object, options);
        if (mapData && objectData) {
          if (!Array.isArray(objectData.footprint)) fail(`scene:${item.id}: invalid footprint for ${element.name}`);
          const { col, row, quarterTurns } = element.gridPlacement;
          for (const cell of objectData.footprint) {
            let dx = cell.dx, dy = cell.dy;
            for (let turn = 0; turn < quarterTurns; turn++) [dx, dy] = [-dy, dx];
            if (col + dx < 0 || row + dy < 0 || col + dx >= mapData.columns || row + dy >= mapData.rows) fail(`scene:${item.id}: footprint for ${element.name} extends outside map ${item.mapId}`);
          }
        }
      }
      names.add(element.name);
      parents.set(element.name, element.parent);
    }
    for (const name of names) {
      const seen = new Set();
      let current = name;
      while (current) {
        if (!names.has(current)) fail(`scene:${item.id}: missing parent ${current} for ${name}`);
        if (seen.has(current)) fail(`scene:${item.id}: cyclic parent chain at ${current}`);
        seen.add(current);
        current = parents.get(current);
      }
    }
  }
}

function validateBehaviors(root, index, options) {
  const behaviorIds = new Set(index.resources.filter(item => item.kind === 'behavior').map(item => item.id));
  const programs = new Map();
  const sceneIds = new Set(index.resources.filter(item => item.kind === 'scene').map(item => item.id));
  const soundIds = new Set(index.resources.filter(item => item.kind === 'sound' && item.format === 'maverick-sound-v1').map(item => item.id));
  for (const item of index.resources) {
    if (item.kind === 'behavior') programs.set(item.id, validateManagedBehavior(root, item, options));
  }
  for (const item of index.resources.filter(item => item.kind === 'scene')) {
    const sceneData = item.data ? parseManagedJson(root, item, options) : null;
    const visualUiId = sceneData?.metadata?.visualUiLayoutId;
    if (visualUiId) {
      const layoutResource = index.resources.find(resource => resource.kind === 'ui' && resource.id === visualUiId);
      const layout = parseManagedJson(root, layoutResource, options);
      for (const node of layout?.nodes ?? []) {
        if (node.textKey) fail(`scene:${item.id}: visual UI ${visualUiId} needs a text resolver for ${node.textKey}`);
        if (node.variableBinding) {
          const [programId, variableId] = node.variableBinding.split('.');
          if (!(item.behaviorIds ?? []).includes(programId) || !programs.get(programId)?.variables.some(variable => variable.id === variableId)) fail(`scene:${item.id}: UI label ${node.id} references missing visual variable ${node.variableBinding}`);
        }
      }
      const signals = new Set((item.behaviorIds ?? []).flatMap(id => (programs.get(id)?.rules ?? [])
        .filter(rule => rule.event.kind === 'signal').map(rule => rule.event.id)));
      for (const node of layout?.nodes ?? []) for (const command of [node.command, ...(node.choices ?? []).map(choice => choice.command)]) if (command && !signals.has(command)) fail(`scene:${item.id}: UI command ${command} has no visual signal rule`);
    }
    const attachments = [
      ...(item.behaviorIds ?? []).map(id => ({ id, owner: null })),
      ...(sceneData?.elements ?? []).flatMap(element => (element.behaviorIds ?? []).map(id => ({ id, owner: element.name }))),
    ];
    for (const { id, owner } of attachments) {
      if (!behaviorIds.has(id)) fail(`scene:${item.id}${owner ? `/object:${owner}` : ''}: unknown behavior ${id}`);
      for (const timeline of programs.get(id)?.timelines ?? []) for (const track of timeline.tracks) {
        const target = track.object === 'self' && owner ? owner : track.object;
        if (track.object === 'self' && !owner || !sceneData?.elements?.some(element => element.name === target)) fail(`scene:${item.id}/behavior:${id}/timeline:${timeline.id}: unknown object instance ${track.object}`);
      }
      for (const rule of programs.get(id)?.rules ?? []) for (const action of rule.actions) {
        if (!owner && (action.kind === 'move-object' || action.kind === 'move-grid-object' || action.kind === 'set-sprite' || action.kind === 'play-animation' || action.kind === 'set-velocity' || action.kind === 'jump-object') && action.object === 'self') fail(`scene:${item.id}/behavior:${id}: self requires an object attachment`);
        if (action.kind === 'move-object' && !sceneData?.elements?.some(element => element.name === (action.object === 'self' && owner ? owner : action.object))) fail(`scene:${item.id}/behavior:${id}: unknown object instance ${action.object}`);
        if (action.kind === 'move-grid-object' || action.kind === 'interact-grid') {
          if (!item.mapId) fail(`scene:${item.id}/behavior:${id}: grid action needs an indexed map`);
          const names = action.kind === 'move-grid-object' ? [action.object] : [action.actor, action.target];
          for (const name of names) {
            if (name === 'self' && !owner) fail(`scene:${item.id}/behavior:${id}: self requires an object attachment`);
            const resolved = name === 'self' && owner ? owner : name;
            const element = sceneData?.elements?.find(element => element.name === resolved);
            if (!element?.gridPlacement) fail(`scene:${item.id}/behavior:${id}: grid target ${name} needs a grid placement`);
          }
          if (action.kind === 'interact-grid') {
            const targetName = action.target === 'self' && owner ? owner : action.target;
            const target = sceneData.elements.find(element => element.name === targetName);
            const definition = index.resources.find(resource => resource.kind === 'object' && resource.id === target.type);
            const data = definition?.format === 'maverick-object-v1' && parseManagedJson(root, definition, options);
            if (data && !data.footprint?.some(cell => cell.interaction)) fail(`scene:${item.id}/behavior:${id}: grid target ${action.target} has no interaction footprint`);
          }
        }
        if (action.kind === 'play-animation') {
          const element = sceneData?.elements?.find(element => element.name === (action.object === 'self' && owner ? owner : action.object));
          if (!element || !index.resources.some(resource => resource.kind === 'object' && resource.id === element.type && resource.visualFactory)) fail(`scene:${item.id}/behavior:${id}: animation target ${action.object} needs a visual object`);
          if (!index.resources.some(resource => resource.kind === 'animation' && resource.id === action.clip && resource.format === 'maverick-clip-v1')) fail(`scene:${item.id}/behavior:${id}: unknown managed clip ${action.clip}`);
        }
        if (action.kind === 'set-velocity' || action.kind === 'jump-object') {
          const element = sceneData?.elements?.find(element => element.name === (action.object === 'self' && owner ? owner : action.object));
          if (!element?.visualPhysics) fail(`scene:${item.id}/behavior:${id}: kinematic target ${action.object} needs visual physics`);
        }
        if (action.kind === 'switch-scene' && !sceneIds.has(action.scene)) fail(`scene:${item.id}/behavior:${id}: unknown destination scene ${action.scene}`);
        if (action.kind === 'play-sound' && !soundIds.has(action.sound)) fail(`scene:${item.id}/behavior:${id}: unknown managed sound ${action.sound}`);
      }
    }
  }
}

module.exports = { validateScene, validateBehaviors };
