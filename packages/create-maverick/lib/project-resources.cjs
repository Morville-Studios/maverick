'use strict';

const { fail, candidateBytes, parseManagedJson } = require('./project-data.cjs');

function pngSize(bytes, label) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (!bytes || bytes.length < 24 || !bytes.subarray(0, 8).equals(signature) || bytes.toString('ascii', 12, 16) !== 'IHDR') fail(`${label}: invalid PNG header`);
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  if (!width || !height) fail(`${label}: invalid PNG dimensions`);
  return { width, height };
}

function validatePcmWav(bytes, label) {
  if (!bytes || bytes.length < 44 || bytes.toString('ascii', 0, 4) !== 'RIFF' || bytes.toString('ascii', 8, 12) !== 'WAVE' || bytes.readUInt32LE(4) + 8 !== bytes.length) fail(`${label}: expected a complete RIFF/WAVE file`);
  let format = null, dataSize = 0;
  for (let offset = 12; offset < bytes.length;) {
    if (offset + 8 > bytes.length) fail(`${label}: truncated WAV chunk`);
    const type = bytes.toString('ascii', offset, offset + 4), length = bytes.readUInt32LE(offset + 4);
    const start = offset + 8, end = start + length;
    if (end > bytes.length) fail(`${label}: truncated WAV ${type} chunk`);
    if (type === 'fmt ') {
      if (format || length < 16) fail(`${label}: invalid WAV fmt chunk`);
      format = { codec: bytes.readUInt16LE(start), channels: bytes.readUInt16LE(start + 2), rate: bytes.readUInt32LE(start + 4), byteRate: bytes.readUInt32LE(start + 8), align: bytes.readUInt16LE(start + 12), bits: bytes.readUInt16LE(start + 14) };
    }
    if (type === 'data') dataSize += length;
    offset = end + (length & 1);
    if (offset > bytes.length) fail(`${label}: truncated WAV padding`);
  }
  if (!format || format.codec !== 1 || ![1, 2].includes(format.channels) || ![8, 16].includes(format.bits) || format.rate < 8000 || format.rate > 192000 || format.align !== format.channels * format.bits / 8 || format.byteRate !== format.rate * format.align || dataSize < format.align || dataSize % format.align !== 0) fail(`${label}: only mono/stereo 8/16-bit PCM WAV with audio data is supported`);
  return { sampleRate: format.rate, frames: dataSize / format.align };
}

function validateManagedSound(root, item, options) {
  const label = `sound:${item.id}`;
  if (!item.data || !item.asset || item.script || !item.asset.toLowerCase().endsWith('.wav')) fail(`${label}: managed sound requires JSON data and a WAV asset`);
  const data = parseManagedJson(root, item, options), bytes = candidateBytes(root, item.asset, options);
  if (!data || !bytes) return null;
  if (data.schemaVersion !== 1 || data.id !== item.id || !['sfx', 'music'].includes(data.role) || !Number.isFinite(data.volume) || data.volume < 0 || data.volume > 1 || typeof data.loop !== 'boolean') fail(`${label}: invalid cue metadata in ${item.data}`);
  if (data.bus !== undefined && (data.role !== 'sfx' || typeof data.bus !== 'string' || !/^[a-z][a-z0-9-]*$/.test(data.bus) || data.bus === 'master')) fail(`${label}: invalid SFX bus`);
  if (data.crossfadeSeconds !== undefined && (data.role !== 'music' || !Number.isFinite(data.crossfadeSeconds) || data.crossfadeSeconds < 0 || data.crossfadeSeconds > 30)) fail(`${label}: invalid music crossfade`);
  const spatial = data.spatial;
  if (spatial !== undefined && (data.role !== 'sfx' || !spatial || !spatial.source || !Number.isFinite(spatial.source.x) || !Number.isFinite(spatial.source.y) || !Number.isFinite(spatial.maxDistance) || spatial.maxDistance <= 0 || spatial.panRange !== undefined && (!Number.isFinite(spatial.panRange) || spatial.panRange <= 0))) fail(`${label}: invalid spatial source`);
  const wav = validatePcmWav(bytes, `${label}:${item.asset}`);
  if (data.region !== undefined) {
    const { version, sampleRate, startFrame, endFrame, crossfadeFrames = 0 } = data.region ?? {};
    if (data.role !== 'music' || !data.loop || version !== 1 || sampleRate !== wav.sampleRate ||
        ![startFrame,endFrame,crossfadeFrames].every(Number.isSafeInteger) || crossfadeFrames < 0 ||
        crossfadeFrames === 1 || startFrame < crossfadeFrames || startFrame + crossfadeFrames >= endFrame ||
        endFrame > wav.frames) fail(`${label}: invalid music region or lead-in`);
  }
  return data;
}

function validateTrueType(bytes, label) {
  if (!bytes || bytes.length < 12 || bytes.readUInt32BE(0) !== 0x00010000) fail(`${label}: expected a TrueType font`);
  const count = bytes.readUInt16BE(4);
  if (!count || count > 128 || 12 + count * 16 > bytes.length) fail(`${label}: invalid TrueType table directory`);
  const tags = new Set();
  for (let i = 0; i < count; i++) {
    const at = 12 + i * 16, tag = bytes.toString('ascii', at, at + 4), offset = bytes.readUInt32BE(at + 8), length = bytes.readUInt32BE(at + 12);
    if (tags.has(tag) || !length || offset < 12 + count * 16 || offset + length > bytes.length) fail(`${label}: invalid or duplicate TrueType table ${tag}`);
    tags.add(tag);
  }
  for (const tag of ['head', 'maxp', 'cmap', 'glyf', 'loca']) if (!tags.has(tag)) fail(`${label}: missing TrueType table ${tag}`);
}

function validateManagedFont(root, item, options) {
  const label = `font:${item.id}`;
  if (!item.data || !item.asset || item.script || !item.asset.toLowerCase().endsWith('.ttf') || item.id === 'default') fail(`${label}: managed font requires JSON data, a TTF asset, and a non-default ID`);
  const data = parseManagedJson(root, item, options), bytes = candidateBytes(root, item.asset, options);
  if (!data || !bytes) return null;
  if (data.schemaVersion !== 1 || data.id !== item.id || typeof data.size !== 'string' || !/^(?:[1-9]\d?|1\d\d|2[0-4]\d|25[0-6])px$/.test(data.size) ||
      typeof data.color !== 'string' || !/^#[a-fA-F0-9]{6}$/.test(data.color) || !['normal', 'bold'].includes(data.weight) || !['normal', 'italic'].includes(data.style)) fail(`${label}: invalid font style metadata in ${item.data}`);
  validateTrueType(bytes, `${label}:${item.asset}`);
  return data;
}

function validateManagedUI(root, item, options, fontIds, sheetData) {
  const label = `ui:${item.id}`;
  if (!item.data || item.script || item.asset || !item.data.endsWith('.ui.json')) fail(`${label}: managed UI requires a .ui.json data file only`);
  const data = parseManagedJson(root, item, options);
  if (!data) return null;
  if (data.schemaVersion !== 1 || data.id !== item.id || !Array.isArray(data.nodes) || !data.nodes.length) fail(`${label}: invalid layout identity or nodes in ${item.data}`);
  if (data.referenceSize !== undefined && (!data.referenceSize || ![data.referenceSize.width, data.referenceSize.height].every(Number.isFinite) || data.referenceSize.width <= 0 || data.referenceSize.height <= 0)) fail(`${label}: invalid referenceSize`);
  if (data.modal !== undefined && typeof data.modal !== 'boolean') fail(`${label}: invalid modal flag`);
  const ids = new Set();
  const kinds = new Set(['panel', 'label', 'button', 'progress', 'slider', 'checkbox', 'text-input', 'scroll', 'dialog']);
  const interactive = new Set(['button', 'slider', 'checkbox', 'text-input', 'scroll', 'dialog']);
  for (const node of data.nodes) {
    const at = `${label}:${String(node?.id)}`;
    if (!node || typeof node.id !== 'string' || !/^[a-z][a-z0-9-]*$/.test(node.id) || ids.has(node.id) || !kinds.has(node.type)) fail(`${at}: invalid or duplicate widget ID/type in ${item.data}`);
    ids.add(node.id);
    const rect = node.bounds;
    if (!rect || ![rect.x, rect.y, rect.width, rect.height].every(Number.isFinite) || rect.width <= 0 || rect.height <= 0) fail(`${at}: invalid bounds in ${item.data}`);
    if (node.anchors !== undefined) {
      const anchors = node.anchors;
      if (!data.referenceSize || !anchors || typeof anchors !== 'object' || Array.isArray(anchors) || Object.keys(anchors).some(key => !['horizontal', 'vertical'].includes(key)) ||
          (anchors.horizontal !== undefined && !['left', 'center', 'right', 'stretch'].includes(anchors.horizontal)) ||
          (anchors.vertical !== undefined && !['top', 'center', 'bottom', 'stretch'].includes(anchors.vertical))) fail(`${at}: invalid anchors or missing referenceSize`);
    }
    if (node.zIndex !== undefined && !Number.isFinite(node.zIndex)) fail(`${at}: invalid zIndex`);
    if (node.focusOrder !== undefined && (!interactive.has(node.type) || !Number.isSafeInteger(node.focusOrder) || node.focusOrder < 0)) fail(`${at}: focusOrder requires an interactive widget and a nonnegative integer`);
    if (node.visible !== undefined && typeof node.visible !== 'boolean') fail(`${at}: invalid visible flag`);
    if (node.enabled !== undefined && typeof node.enabled !== 'boolean') fail(`${at}: invalid enabled flag`);
    if (node.ariaLabel !== undefined && typeof node.ariaLabel !== 'string') fail(`${at}: invalid accessibility label`);
    if (node.text !== undefined && typeof node.text !== 'string') fail(`${at}: invalid text`);
    if (node.variableBinding !== undefined && (node.type !== 'label' || typeof node.variableBinding !== 'string' || !/^[a-z][a-z0-9-]*\.[a-z][a-z0-9-]*$/.test(node.variableBinding) || node.text === undefined)) fail(`${at}: invalid visual variable binding`);
    if (node.textKey !== undefined && (typeof node.textKey !== 'string' || !/^[a-z][a-z0-9.-]*$/.test(node.textKey))) fail(`${at}: invalid localization key`);
    if (node.text !== undefined && node.textKey !== undefined) fail(`${at}: use text or textKey, not both`);
    if (node.fontId !== undefined && (typeof node.fontId !== 'string' || !fontIds.has(node.fontId) || !['label', 'button', 'dialog'].includes(node.type))) fail(`${at}: unknown font ${String(node.fontId)}`);
    if (node.color !== undefined && (typeof node.color !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(node.color) || !['panel', 'progress'].includes(node.type))) fail(`${at}: invalid color`);
    if (['button', 'slider', 'checkbox', 'text-input'].includes(node.type) && (typeof node.command !== 'string' || !/^[a-z][a-z0-9-]*$/.test(node.command))) fail(`${at}: interactive widget requires a command ID`);
    if (!['button', 'slider', 'checkbox', 'text-input', 'dialog'].includes(node.type) && node.command !== undefined) fail(`${at}: command is not supported`);
    if (node.type === 'dialog' && node.command !== undefined && (typeof node.command !== 'string' || !/^[a-z][a-z0-9-]*$/.test(node.command))) fail(`${at}: invalid dialog command`);
    if (['label', 'button', 'dialog'].includes(node.type) && node.text === undefined && node.textKey === undefined) fail(`${at}: text or textKey is required`);
    if (node.type === 'slider' && ((node.min !== undefined && !Number.isFinite(node.min)) || (node.max !== undefined && !Number.isFinite(node.max)) || (node.step !== undefined && (!Number.isFinite(node.step) || node.step < 0)) || (node.value !== undefined && (typeof node.value !== 'number' || !Number.isFinite(node.value))) || (node.min ?? 0) >= (node.max ?? 1))) fail(`${at}: invalid slider range`);
    if (node.type === 'progress' && node.value !== undefined && (typeof node.value !== 'number' || !Number.isFinite(node.value) || node.value < 0 || node.value > 1)) fail(`${at}: progress value must be 0..1`);
    if (node.type === 'checkbox' && node.checked !== undefined && typeof node.checked !== 'boolean') fail(`${at}: invalid checked flag`);
    if (node.type === 'text-input' && ((node.value !== undefined && typeof node.value !== 'string') || (node.placeholder !== undefined && typeof node.placeholder !== 'string') || (node.maxLength !== undefined && (!Number.isInteger(node.maxLength) || node.maxLength < 1 || node.maxLength > 1024)))) fail(`${at}: invalid text input`);
    if (node.type === 'scroll' && (!Array.isArray(node.children) || !node.children.length || node.children.some(id => typeof id !== 'string' || !/^[a-z][a-z0-9-]*$/.test(id)) || !Number.isFinite(node.contentHeight) || node.contentHeight < rect.height)) fail(`${at}: invalid scroll children or contentHeight`);
    if (node.type !== 'scroll' && (node.children !== undefined || node.contentHeight !== undefined)) fail(`${at}: scroll fields require a scroll widget`);
    if (node.type === 'dialog' && ((node.speaker !== undefined && typeof node.speaker !== 'string') || (node.charsPerSecond !== undefined && (!Number.isFinite(node.charsPerSecond) || node.charsPerSecond <= 0)) || !Array.isArray(node.choices) || node.choices.length > 6 || node.choices.some(choice => !choice || typeof choice.label !== 'string' || !choice.label.trim() || typeof choice.command !== 'string' || !/^[a-z][a-z0-9-]*$/.test(choice.command)) || (!node.choices.length && !node.command))) fail(`${at}: invalid dialog choices or reveal speed`);
    if (node.type !== 'dialog' && (node.speaker !== undefined || node.charsPerSecond !== undefined || node.choices !== undefined)) fail(`${at}: dialog fields require a dialog widget`);
    if (node.nineSlice !== undefined) {
      if (node.type !== 'panel' || !node.nineSlice || typeof node.nineSlice.frame !== 'string' || !/^[a-z][a-z0-9-]*\/[a-z][a-z0-9-]*$/.test(node.nineSlice.frame) || !Number.isSafeInteger(node.nineSlice.border) || node.nineSlice.border < 1) fail(`${at}: invalid nine-slice metadata`);
      const [sheet, frame] = node.nineSlice.frame.split('/');
      const found = sheetData.get(sheet)?.frames?.find(value => value.id === frame);
      if (sheetData.has(sheet) && (!found || node.nineSlice.border * 2 >= Math.min(found.rect.width, found.rect.height))) fail(`${at}: unknown nine-slice frame or border exceeds center`);
      if (!sheetData.has(sheet)) fail(`${at}: unknown nine-slice sheet ${sheet}`);
    }
  }
  const owners = new Set();
  for (const node of data.nodes) if (node.type === 'scroll') for (const childId of node.children) {
    const child = data.nodes.find(candidate => candidate.id === childId);
    if (!child || child.type === 'scroll' || childId === node.id || owners.has(childId)) fail(`${label}:${node.id}: invalid or multiply owned scroll child ${childId}`);
    owners.add(childId);
  }
  return data;
}

function validateManagedSheet(root, item, options) {
  if (!item.data || !item.asset || !item.asset.toLowerCase().endsWith('.png')) fail(`spritesheet:${item.id}: managed frames require JSON data and a PNG asset`);
  const data = parseManagedJson(root, item, options);
  const asset = candidateBytes(root, item.asset, options);
  if (!data || !asset) return null; // Migration preview may not have staged bytes yet; apply rechecks.
  const label = `spritesheet:${item.id}`;
  const size = pngSize(asset, `${label}:${item.asset}`);
  if (data.schemaVersion !== 1 || data.id !== item.id || !data.image || data.image.width !== size.width || data.image.height !== size.height || !Number.isFinite(data.renderScale) || data.renderScale <= 0 || !Array.isArray(data.frames) || data.frames.length === 0) fail(`${label}: invalid frame metadata or image dimensions in ${item.data}`);
  const frameIds = new Set();
  for (const frame of data.frames) {
    if (!frame || typeof frame.id !== 'string' || !/^[a-z][a-z0-9-]*$/.test(frame.id) || frameIds.has(frame.id)) fail(`${label}: invalid or duplicate frame ID ${String(frame?.id)}`);
    frameIds.add(frame.id);
    const rect = frame.rect;
    if (!rect || !Number.isInteger(rect.x) || !Number.isInteger(rect.y) || !Number.isInteger(rect.width) || !Number.isInteger(rect.height) || rect.x < 0 || rect.y < 0 || rect.width <= 0 || rect.height <= 0 || rect.x + rect.width > size.width || rect.y + rect.height > size.height) fail(`${label}:${frame.id}: crop rectangle exceeds PNG bounds`);
    if (!frame.pivot || !Number.isFinite(frame.pivot.x) || !Number.isFinite(frame.pivot.y) || !Array.isArray(frame.regions)) fail(`${label}:${frame.id}: invalid pivot or regions`);
    const regionIds = new Set();
    for (const region of frame.regions) {
      if (!region || typeof region.id !== 'string' || !/^[a-z][a-z0-9-]*$/.test(region.id) || regionIds.has(region.id) || !['body', 'hurt', 'hit', 'trigger', 'interaction'].includes(region.role) || !Number.isFinite(region.x) || !Number.isFinite(region.y) || !Number.isFinite(region.width) || !Number.isFinite(region.height) || region.width <= 0 || region.height <= 0 || (region.enabled !== undefined && typeof region.enabled !== 'boolean') || (region.layer !== undefined && (!Number.isInteger(region.layer) || region.layer < 0 || region.layer > 0xffffffff)) || (region.mask !== undefined && (!Number.isInteger(region.mask) || region.mask < 0 || region.mask > 0xffffffff))) fail(`${label}:${frame.id}: invalid or duplicate region ${String(region?.id)}`);
      regionIds.add(region.id);
    }
  }
  return data;
}

function validateManagedMap(root, item, options, sheetData) {
  const label = `map:${item.id}`;
  if (!item.data || item.script || item.asset) fail(`${label}: managed map requires one JSON data file`);
  const data = parseManagedJson(root, item, options);
  if (!data) return null;
  const validId = value => typeof value === 'string' && /^[a-z][a-z0-9-]*$/.test(value);
  const positive = value => Number.isInteger(value) && value > 0;
  const elevated = item.format === 'maverick-map-v2';
  if (data.schemaVersion !== (elevated ? 2 : 1) || data.id !== item.id || !['orthogonal', 'isometric'].includes(data.orientation) ||
      !positive(data.columns) || !positive(data.rows) || !positive(data.tileWidth) || !positive(data.tileHeight) ||
      !Number.isSafeInteger(data.columns * data.rows) || !Number.isFinite(data.origin?.x) || !Number.isFinite(data.origin?.y) ||
      !Array.isArray(data.palette) || data.palette.length === 0 || !Array.isArray(data.layers) || data.layers.length === 0) {
    fail(`${label}: invalid map geometry or metadata in ${item.data}`);
  }
  if (data.orientation === 'isometric' && data.tileWidth !== 2 * data.tileHeight) fail(`${label}: isometric tiles require a 2:1 width-to-height ratio`);
  if (elevated && (!positive(data.elevationStepPixels) || !Array.isArray(data.elevationSteps) || data.elevationSteps.length !== data.columns * data.rows ||
      data.elevationSteps.some(step => !Number.isSafeInteger(step) || step < 0))) fail(`${label}: invalid elevation steps in ${item.data}`);
  if (!elevated && (data.elevationStepPixels !== undefined || data.elevationSteps !== undefined || data.cliffFaceFrames !== undefined)) fail(`${label}: elevation requires maverick-map-v2`);
  if (elevated && data.cliffFaceFrames !== undefined) {
    const faces = data.cliffFaceFrames;
    if (!faces || typeof faces !== 'object' || Array.isArray(faces) || Object.keys(faces).some(side => !['west', 'east'].includes(side)) ||
      Object.values(faces).some(sprite => typeof sprite !== 'string' || !sprite)) fail(`${label}: invalid cliff face frames in ${item.data}`);
  }
  const palette = new Set();
  for (const tile of data.palette) {
    if (!tile || !validId(tile.id) || palette.has(tile.id) || typeof tile.sprite !== 'string' || !tile.sprite || typeof tile.solid !== 'boolean') fail(`${label}: invalid or duplicate palette tile ${String(tile?.id)}`);
    palette.add(tile.id);
    const separator = tile.sprite.indexOf('/');
    if (separator > 0) {
      const managed = sheetData.get(tile.sprite.slice(0, separator));
      if (managed) {
        const frame = managed.frames.find(frame => frame.id === tile.sprite.slice(separator + 1));
        if (!frame) fail(`${label}: palette tile ${tile.id} references missing frame ${tile.sprite}`);
        if (frame.pivot.x !== 0 || frame.pivot.y !== 0 || frame.rect.width * managed.renderScale !== data.tileWidth || frame.rect.height * managed.renderScale !== data.tileHeight) fail(`${label}: palette tile ${tile.id} must use a top-left pivot and match tile image size`);
      }
    }
  }
  if (data.terrainRules !== undefined) {
    if (!Array.isArray(data.terrainRules)) fail(`${label}: terrainRules must be a list`);
    const names = new Set(), owners = new Map();
    for (const rule of data.terrainRules) {
      if (!validId(rule?.id) || names.has(rule.id)) fail(`${label}: invalid or duplicate terrain rule ${String(rule?.id)}`);
      names.add(rule.id);
      if (!rule.variants || typeof rule.variants !== 'object' || Array.isArray(rule.variants) || Object.keys(rule.variants).length !== 16) fail(`${label}: terrain ${rule.id} requires all 16 neighbor masks`);
      for (let mask = 0; mask < 16; mask++) {
        const tile = rule.variants[String(mask)];
        if (!palette.has(tile)) fail(`${label}: terrain ${rule.id} mask ${mask} references an unknown palette tile`);
        const previous = owners.get(tile);
        if (previous && previous !== rule.id) fail(`${label}: terrain palette tile ${tile} belongs to both ${previous} and ${rule.id}`);
        owners.set(tile, rule.id);
      }
    }
  }
  if (elevated && data.cliffFaceFrames) for (const [side, sprite] of Object.entries(data.cliffFaceFrames)) {
    const separator = sprite.indexOf('/');
    if (separator > 0) {
      const managed = sheetData.get(sprite.slice(0, separator));
      if (managed && !managed.frames.some(frame => frame.id === sprite.slice(separator + 1))) fail(`${label}: ${side} cliff face references missing frame ${sprite}`);
    }
  }
  const layers = new Set();
  for (const layer of data.layers) {
    if (!layer || !validId(layer.id) || layers.has(layer.id) || typeof layer.visible !== 'boolean' ||
        !Number.isFinite(layer.alpha) || layer.alpha < 0 || layer.alpha > 1 || typeof layer.collisionEnabled !== 'boolean' ||
        !Array.isArray(layer.data) || layer.data.length !== data.columns * data.rows ||
        (layer.pass !== undefined && (!elevated || !['ground', 'foreground'].includes(layer.pass)))) fail(`${label}: invalid or duplicate layer ${String(layer?.id)}`);
    layers.add(layer.id);
    for (let cell = 0; cell < layer.data.length; cell++) {
      const id = layer.data[cell];
      if (id !== null && !palette.has(id)) fail(`${label}: ${item.data} layer ${layer.id} cell ${cell} references unknown tile ${String(id)}`);
    }
  }
  return data;
}

function validateManagedObject(root, item, options) {
  const label = `object:${item.id}`;
  if (!item.data || (!item.visualFactory && (!item.script || !item.export))) fail(`${label}: managed object needs data and a scripted or visual factory`);
  const data = parseManagedJson(root, item, options);
  if (!data) return null;
  if (data.schemaVersion !== 1 || data.id !== item.id || !Array.isArray(data.footprint) || !data.footprint.length ||
      (data.visualHeight !== undefined && (!Number.isFinite(data.visualHeight) || data.visualHeight < 0))) fail(`${label}: invalid footprint metadata in ${item.data}`);
  const cells = new Set();
  for (const cell of data.footprint) {
    if (!cell || !Number.isSafeInteger(cell.dx) || !Number.isSafeInteger(cell.dy) || typeof cell.solid !== 'boolean' || typeof cell.interaction !== 'boolean' || cells.has(`${cell.dx},${cell.dy}`)) fail(`${label}: invalid or duplicate footprint cell in ${item.data}`);
    cells.add(`${cell.dx},${cell.dy}`);
  }
  if (!cells.has('0,0')) fail(`${label}: footprint must include anchor cell (0,0)`);
  return data;
}

function validateManagedBehavior(root, item, options) {
  const label = `behavior:${item.id}`;
  const data = parseManagedJson(root, item, options);
  if (!data) return null;
  const stable = value => typeof value === 'string' && /^[a-z][a-z0-9-]*$/.test(value);
  const valueType = value => typeof value === 'number' && Number.isFinite(value) ? 'number' :
    typeof value === 'string' ? 'string' : typeof value === 'boolean' ? 'boolean' : null;
  if (data.schemaVersion !== 1 || data.id !== item.id || !Array.isArray(data.variables) || !Array.isArray(data.rules) || !Array.isArray(data.requiredExtensions)) fail(`${label}: invalid behavior program in ${item.data}`);
  const variables = new Map(), extensions = new Map(), rules = new Set(), edges = new Map(), timers = new Set(), timelines = new Set();
  for (const variable of data.variables) {
    if (!stable(variable?.id) || variables.has(variable.id) || !['string', 'number', 'boolean'].includes(variable.type) ||
        !['scene', 'save'].includes(variable.scope) || valueType(variable.initial) !== variable.type) fail(`${label}: invalid or duplicate variable ${String(variable?.id)}`);
    variables.set(variable.id, variable.type);
  }
  for (const extension of data.requiredExtensions) {
    if (!stable(extension?.id) || extensions.has(extension.id) || !extension.parameters || typeof extension.parameters !== 'object' || Array.isArray(extension.parameters)) fail(`${label}: invalid or duplicate extension ${String(extension?.id)}`);
    for (const [name, type] of Object.entries(extension.parameters)) if (!stable(name) || !['string', 'number', 'boolean'].includes(type)) fail(`${label}: invalid extension parameter ${extension.id}.${name}`);
    extensions.set(extension.id, extension.parameters);
  }
  if (data.timelines !== undefined && !Array.isArray(data.timelines)) fail(`${label}: timelines must be an array`);
  for (const timeline of data.timelines ?? []) {
    if (!stable(timeline?.id) || timelines.has(timeline.id) || !Number.isFinite(timeline.duration) || timeline.duration <= 0 || timeline.duration > 3600 ||
        typeof timeline.loop !== 'boolean' || !Array.isArray(timeline.tracks) || !Array.isArray(timeline.cues) ||
        !timeline.tracks.length && !timeline.cues.length || timeline.tracks.length > 64 || timeline.cues.length > 128) fail(`${label}: invalid timeline ${String(timeline?.id)}`);
    timelines.add(timeline.id);
    const targets = new Set();
    for (const track of timeline.tracks) {
      const key = `${track?.object}/${track?.property}`;
      if (!stable(track?.object) || !['x', 'y', 'alpha', 'rotation', 'scale'].includes(track.property) || targets.has(key) ||
          !Array.isArray(track.keyframes) || !track.keyframes.length || track.keyframes.length > 128) fail(`${label}/${timeline.id}: invalid or duplicate track ${key}`);
      targets.add(key);
      let previous = -1;
      for (const frame of track.keyframes) {
        if (!Number.isFinite(frame?.time) || !Number.isFinite(frame?.value) || frame.time < 0 || frame.time > timeline.duration || frame.time <= previous ||
            previous < 0 && frame.time !== 0 || track.property === 'alpha' && (frame.value < 0 || frame.value > 1) || track.property === 'scale' && frame.value <= 0) fail(`${label}/${timeline.id}: invalid keyframe for ${key}`);
        previous = frame.time;
      }
    }
    for (const cue of timeline.cues) if (!Number.isFinite(cue?.time) || cue.time < 0 || cue.time > timeline.duration || !stable(cue.signal)) fail(`${label}/${timeline.id}: invalid cue`);
  }
  for (const rule of data.rules) if (rule?.event?.kind === 'timer') {
    const event = rule.event;
    if (!stable(event.id) || timers.has(event.id) || !Number.isFinite(event.seconds) || event.seconds <= 0 ||
      typeof event.repeat !== 'boolean' || (event.autostart !== undefined && typeof event.autostart !== 'boolean')) fail(`${label}: invalid or duplicate timer ${String(event.id)}`);
    timers.add(event.id);
  }
  for (const rule of data.rules) {
    if (!stable(rule?.id) || rules.has(rule.id) || !rule.event || !['enter', 'exit', 'tick', 'signal', 'input', 'contact', 'timer'].includes(rule.event.kind) ||
        (rule.event.kind === 'signal' && !stable(rule.event.id)) ||
        (rule.event.kind === 'input' && (!stable(rule.event.action) || !['pressed', 'just-pressed', 'just-released'].includes(rule.event.phase))) ||
        (rule.event.kind === 'contact' && (!stable(rule.event.left) || !stable(rule.event.right) || rule.event.left === rule.event.right ||
          !['body', 'hurt', 'hit', 'trigger', 'interaction'].includes(rule.event.leftRole) ||
          !['body', 'hurt', 'hit', 'trigger', 'interaction'].includes(rule.event.rightRole) || !['enter', 'stay', 'exit'].includes(rule.event.phase))) ||
        !Array.isArray(rule.conditions) || !Array.isArray(rule.actions)) fail(`${label}: invalid or duplicate rule ${String(rule?.id)}`);
    rules.add(rule.id);
    for (const condition of rule.conditions) {
      const type = variables.get(condition?.variable);
      if (!type || !['eq', 'ne', 'lt', 'lte', 'gt', 'gte'].includes(condition.operator) || valueType(condition.value) !== type ||
          (!['eq', 'ne'].includes(condition.operator) && type !== 'number')) fail(`${label}/${rule.id}: invalid condition on ${String(condition?.variable)}`);
    }
    for (const action of rule.actions) {
      if (action?.kind === 'set' || action?.kind === 'add') {
        const type = variables.get(action.variable);
        if (!type || (action.kind === 'set' ? valueType(action.value) !== type : type !== 'number' || valueType(action.value) !== 'number')) fail(`${label}/${rule.id}: invalid ${action.kind} action`);
      } else if (action?.kind === 'emit') {
        if (!stable(action.signal)) fail(`${label}/${rule.id}: invalid emitted signal`);
        if (rule.event.kind === 'signal') {
          const targets = edges.get(rule.event.id) ?? new Set();
          targets.add(action.signal);
          edges.set(rule.event.id, targets);
        }
      } else if (action?.kind === 'move-object') {
        if (!stable(action.object) || !Number.isFinite(action.vx) || !Number.isFinite(action.vy)) fail(`${label}/${rule.id}: invalid move-object action`);
      } else if (action?.kind === 'move-grid-object') {
        if (!stable(action.object) || !Number.isSafeInteger(action.dc) || !Number.isSafeInteger(action.dr) ||
            Math.abs(action.dc) + Math.abs(action.dr) !== 1) fail(`${label}/${rule.id}: invalid move-grid-object action`);
      } else if (action?.kind === 'interact-grid') {
        if (!stable(action.actor) || !stable(action.target) || !stable(action.signal)) fail(`${label}/${rule.id}: invalid interact-grid action`);
        if (rule.event.kind === 'signal') {
          const targets = edges.get(rule.event.id) ?? new Set();
          targets.add(action.signal); edges.set(rule.event.id, targets);
        }
      } else if (action?.kind === 'switch-scene') {
        if (rule.event.kind === 'exit') fail(`${label}/${rule.id}: exit cannot switch scenes`);
        if (!stable(action.scene)) fail(`${label}/${rule.id}: invalid switch-scene action`);
      } else if (action?.kind === 'play-sound') {
        if (!stable(action.sound)) fail(`${label}/${rule.id}: invalid play-sound action`);
      } else if (action?.kind === 'set-sprite') {
        if (!stable(action.object) || typeof action.frame !== 'string' || !/^[a-z][a-z0-9-]*\/[a-z][a-z0-9-]*$/.test(action.frame)) fail(`${label}/${rule.id}: invalid set-sprite action`);
      } else if (action?.kind === 'play-animation') {
        if (!stable(action.object) || !stable(action.clip) || (action.restart !== undefined && typeof action.restart !== 'boolean')) fail(`${label}/${rule.id}: invalid play-animation action`);
      } else if (action?.kind === 'set-velocity') {
        if (!stable(action.object) || !['x', 'y'].includes(action.axis) || !Number.isFinite(action.value)) fail(`${label}/${rule.id}: invalid set-velocity action`);
      } else if (action?.kind === 'jump-object') {
        if (!stable(action.object) || !Number.isFinite(action.speed) || action.speed <= 0) fail(`${label}/${rule.id}: invalid jump-object action`);
      } else if (action?.kind === 'start-timer') {
        if (!stable(action.timer) || !timers.has(action.timer) || (action.restart !== undefined && typeof action.restart !== 'boolean')) fail(`${label}/${rule.id}: invalid start-timer action`);
      } else if (action?.kind === 'stop-timer') {
        if (!stable(action.timer) || !timers.has(action.timer)) fail(`${label}/${rule.id}: invalid stop-timer action`);
      } else if (action?.kind === 'save-state' || action?.kind === 'load-state') {
        if (!stable(action.slot)) fail(`${label}/${rule.id}: invalid save slot`);
      } else if (action?.kind === 'play-timeline' || action?.kind === 'stop-timeline') {
        if (!stable(action.timeline) || !timelines.has(action.timeline) || action.kind === 'play-timeline' && action.restart !== undefined && typeof action.restart !== 'boolean') fail(`${label}/${rule.id}: unknown or invalid timeline ${String(action.timeline)}`);
      } else if (action?.kind === 'extension') {
        const parameters = extensions.get(action.id);
        if (!parameters || !action.args || typeof action.args !== 'object' || Array.isArray(action.args) ||
            Object.keys(parameters).sort().join('|') !== Object.keys(action.args).sort().join('|')) fail(`${label}/${rule.id}: missing or invalid extension ${String(action?.id)}`);
        for (const [name, type] of Object.entries(parameters)) if (valueType(action.args[name]) !== type) fail(`${label}/${rule.id}: invalid extension argument ${action.id}.${name}`);
      } else fail(`${label}/${rule.id}: unknown action ${String(action?.kind)}`);
    }
  }
  const visited = new Set(), visiting = new Set();
  const visit = signal => {
    if (visiting.has(signal)) fail(`${label}: signal cycle involving ${signal}`);
    if (visited.has(signal)) return;
    visiting.add(signal);
    for (const target of edges.get(signal) ?? []) visit(target);
    visiting.delete(signal); visited.add(signal);
  };
  for (const signal of edges.keys()) visit(signal);
  return data;
}

module.exports = { validateManagedSound, validateManagedFont, validateManagedUI, validateManagedSheet, validateManagedMap, validateManagedObject, validateManagedBehavior };
