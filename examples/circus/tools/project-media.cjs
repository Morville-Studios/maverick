'use strict';

const { fail, parseManagedJson } = require('./project-data.cjs');
const { validateManagedSound, validateManagedFont, validateManagedUI, validateManagedSheet, validateManagedMap, validateManagedObject } = require('./project-resources.cjs');

function validateMedia(root, index, options) {
  const managedSheets = new Map();
  const managedSheetData = new Map();
  for (const item of index.resources) {
    if (item.kind === 'spritesheet' && item.format === 'maverick-frames-v1') {
      const data = validateManagedSheet(root, item, options);
      managedSheets.set(item.id, data ? new Set(data.frames.map(frame => frame.id)) : null);
      if (data) managedSheetData.set(item.id, data);
    }
  }
  const managedClips = new Map(index.resources.filter(item => item.kind === 'animation' && item.format === 'maverick-clip-v1')
    .map(item => [item.id, parseManagedJson(root, item, options)]));
  if (index.schemaVersion >= 6) validateSceneMedia(root, index, options, managedSheetData, managedClips);
  if (index.schemaVersion >= 3) {
    for (const item of index.resources) if (item.kind === 'map') validateManagedMap(root, item, options, managedSheetData);
    for (const item of index.resources) if (item.kind === 'sound' && item.format === 'maverick-sound-v1') validateManagedSound(root, item, options);
    for (const item of index.resources) if (item.kind === 'font' && item.format === 'maverick-font-v1') validateManagedFont(root, item, options);
    const mapIds = new Set(index.resources.filter(item => item.kind === 'map').map(item => item.id));
    for (const item of index.resources) if (item.kind === 'scene' && item.mapId !== undefined && !mapIds.has(item.mapId)) fail(`scene:${item.id}: unknown mapId ${item.mapId}`);
  }
  if (index.schemaVersion >= 5) for (const item of index.resources) if (item.kind === 'object' && item.format === 'maverick-object-v1') validateManagedObject(root, item, options);
  if (index.schemaVersion >= 4) {
    const fontIds = new Set(['default', ...index.resources.filter(item => item.kind === 'font' && item.format === 'maverick-font-v1').map(item => item.id)]);
    for (const item of index.resources) if (item.kind === 'ui' && item.format === 'maverick-ui-v1') validateManagedUI(root, item, options, fontIds, managedSheetData);
  }
  for (const item of index.resources) {
    if (item.kind === 'animation' && item.format === 'maverick-clip-v1') {
      if (!item.data) fail(`animation:${item.id}: managed clip requires JSON data`);
      const data = parseManagedJson(root, item, options);
      if (!data) continue;
      if (data.schemaVersion !== 1 || data.id !== item.id || typeof data.sheet !== 'string' || !managedSheets.has(data.sheet) || !Array.isArray(data.frames) || data.frames.length === 0 || !Number.isFinite(data.fps) || data.fps <= 0 || (data.loop !== undefined && typeof data.loop !== 'boolean')) fail(`animation:${item.id}: invalid clip metadata or sheet reference in ${item.data}`);
      for (const frameId of data.frames) if (managedSheets.get(data.sheet) && !managedSheets.get(data.sheet).has(frameId)) fail(`animation:${item.id}: missing frame ${String(frameId)} in sheet ${data.sheet}`);
      const directions = data.directions ?? {};
      if (!directions || typeof directions !== 'object' || Array.isArray(directions)) fail(`animation:${item.id}: invalid directional frame sets`);
      for (const [direction, frames] of Object.entries(directions)) {
        if (!/^[a-z][a-z0-9-]*$/.test(direction) || direction === 'default' || !Array.isArray(frames) || frames.length === 0) fail(`animation:${item.id}: invalid direction ${direction}`);
        for (const frameId of frames) if (managedSheets.get(data.sheet) && !managedSheets.get(data.sheet).has(frameId)) fail(`animation:${item.id}: missing frame ${String(frameId)} in direction ${direction}`);
      }
      if (data.events !== undefined && !Array.isArray(data.events)) fail(`animation:${item.id}: invalid event windows`);
      const eventIds = new Set();
      const lengths = [data.frames.length, ...Object.values(directions).map(frames => frames.length)];
      for (const event of data.events ?? []) {
        if (!event || typeof event.id !== 'string' || !/^[a-z][a-z0-9-]*$/.test(event.id) || eventIds.has(event.id) || !Number.isInteger(event.startFrame) || !Number.isInteger(event.endFrame) || event.startFrame < 0 || event.endFrame < event.startFrame || lengths.some(length => event.endFrame >= length)) fail(`animation:${item.id}: invalid event window ${String(event?.id)}`);
        eventIds.add(event.id);
      }
    }
    if (item.kind === 'scene' && item.data && index.schemaVersion >= 2) {
      const scene = parseManagedJson(root, item, options);
      if (!scene) continue;
      for (const element of scene.elements) {
        if (typeof element.sprite !== 'string') continue;
        const visualObject = index.resources.find(object => object.kind === 'object' && object.id === element.type && object.visualFactory);
        const separator = element.sprite.indexOf('/');
        if (visualObject && element.sprite && (separator <= 0 || !managedSheets.get(element.sprite.slice(0, separator)))) fail(`scene:${item.id}: visual object ${element.name} references unknown managed sprite frame ${element.sprite}`);
        if (separator < 0) continue;
        const sheetId = element.sprite.slice(0, separator);
        if (managedSheets.get(sheetId) && !managedSheets.get(sheetId).has(element.sprite.slice(separator + 1))) fail(`scene:${item.id}: element ${element.name} references missing sprite frame ${element.sprite}`);
      }
    }
  }
}

function validateSceneMedia(root, index, options, managedSheetData, managedClips) {
  const frame = (id, label) => {
    const [sheetId, frameId, extra] = typeof id === 'string' ? id.split('/') : [];
    const sheet = managedSheetData.get(sheetId);
    const found = !extra && sheet?.frames.find(candidate => candidate.id === frameId);
    if (!found) fail(`${label}: unknown managed frame ${String(id)}`);
    return { sheet, frame: found };
  };
  for (const sceneResource of index.resources.filter(item => item.kind === 'scene' && item.data)) {
    const scene = parseManagedJson(root, sceneResource, options);
    if (!scene) continue;
    const attachments = [
      ...(sceneResource.behaviorIds ?? []).map(id => ({ id, owner: null })),
      ...scene.elements.flatMap(item => (item.behaviorIds ?? []).map(id => ({ id, owner: item.name }))),
    ];
    const bindings = attachments.map(({ id, owner }) => ({
      program: parseManagedJson(root, index.resources.find(item => item.kind === 'behavior' && item.id === id), options), owner,
    })).filter(binding => binding.program);
    const element = name => scene.elements.find(item => item.name === name);
    for (const target of scene.elements.filter(item => item.visualPhysics)) {
      if ((target.rotation ?? 0) !== 0) fail(`scene:${sceneResource.id}: visual physics does not support rotation on ${target.name}`);
      const possible = [target.sprite, ...bindings.flatMap(({ program: source, owner }) => source.rules.flatMap(rule => rule.actions
        .filter(action => ['set-sprite', 'play-animation'].includes(action.kind) && (action.object === 'self' && owner ? owner : action.object) === target.name)
        .flatMap(action => action.kind === 'set-sprite' ? [action.frame] : (managedClips.get(action.clip)?.frames ?? [])
          .map(frameId => `${managedClips.get(action.clip).sheet}/${frameId}`))))];
      for (const id of possible) {
        const { frame: spriteFrame } = frame(id, `scene:${sceneResource.id} visual physics ${target.name}`);
        if (!spriteFrame.regions.some(region => region.role === 'body' && region.enabled !== false)) fail(`scene:${sceneResource.id}: visual physics ${target.name} needs a body region on ${id}`);
      }
    }
    for (const { program, owner } of bindings) for (const rule of program.rules) {
      for (const action of rule.actions) if (action.kind === 'set-sprite') {
        if (!element(action.object === 'self' && owner ? owner : action.object)) fail(`scene:${sceneResource.id}/behavior:${program.id}: unknown object instance ${action.object}`);
        frame(action.frame, `scene:${sceneResource.id}/behavior:${program.id}/${rule.id}`);
      }
      if (rule.event.kind !== 'contact') continue;
      for (const [name, role] of [[rule.event.left, rule.event.leftRole], [rule.event.right, rule.event.rightRole]]) {
        if (name === 'self' && !owner) fail(`scene:${sceneResource.id}/behavior:${program.id}: self contact requires an object attachment`);
        const resolved = name === 'self' && owner ? owner : name;
        const target = element(resolved);
        if (!target) fail(`scene:${sceneResource.id}/behavior:${program.id}: unknown contact object ${name}`);
        if ((target.rotation ?? 0) !== 0) fail(`scene:${sceneResource.id}/behavior:${program.id}: frame contact does not support rotation on ${name}`);
        const possible = [target.sprite, ...bindings.flatMap(({ program: source, owner: sourceOwner }) => source.rules.flatMap(candidate => candidate.actions
          .filter(action => ['set-sprite', 'play-animation'].includes(action.kind) && (action.object === 'self' && sourceOwner ? sourceOwner : action.object) === resolved)
          .flatMap(action => action.kind === 'set-sprite' ? [action.frame] : (managedClips.get(action.clip)?.frames ?? [])
            .map(frameId => `${managedClips.get(action.clip).sheet}/${frameId}`))))];
        const frames = possible.map(id => frame(id, `scene:${sceneResource.id}/behavior:${program.id}/${rule.id} object ${name}`));
        if (!frames.some(({ frame }) => frame.regions.some(region => region.role === role && region.enabled !== false))) fail(`scene:${sceneResource.id}/behavior:${program.id}/${rule.id}: object ${name} has no enabled ${role} frame region`);
      }
    }
  }
}

module.exports = { validateMedia };
