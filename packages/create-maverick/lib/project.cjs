'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');

const ROOTS = Object.freeze({
  scene: 'scenes', object: 'objects', spritesheet: 'spritesheets',
  animation: 'animations', sound: 'audio', font: 'fonts', ui: 'ui', map: 'maps', behavior: 'behaviors',
});
const LEGACY_ROOTS = Object.freeze([
  'assets', 'public/assets', 'content',
  'src/scene', 'src/scenes', 'src/objects', 'src/spritesheets',
  'src/animations', 'src/audio', 'src/fonts', 'src/ui', 'src/systems', 'src/maps', 'src/behaviors',
]);
const TS_RESERVED = new Set([
  'break', 'case', 'catch', 'class', 'const', 'continue', 'debugger', 'delete',
  'do', 'else', 'enum', 'export', 'extends', 'false', 'finally', 'for',
  'function', 'if', 'import', 'in', 'instanceof', 'new', 'null', 'return',
  'super', 'switch', 'this', 'throw', 'true', 'try', 'typeof', 'var',
  'void', 'while', 'with', 'implements', 'interface', 'let', 'package',
  'private', 'protected', 'public', 'static', 'yield', 'await', 'default',
]);
const INDEX = 'maverick.project.json';
const GENERATED = 'src/generated/registerProject.ts';

function fail(message) { throw new Error(message); }
function isValidTsIdentifier(name) {
  return typeof name === 'string' && /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(name) && !TS_RESERVED.has(name);
}
function lstatIfExists(target) {
  try { return fs.lstatSync(target); }
  catch (error) { if (error.code === 'ENOENT') return null; throw error; }
}
function assertNoSymlinkSegments(root, relative, label) {
  let current = path.resolve(root);
  for (const part of relative.split('/')) {
    if (!part) continue;
    current = path.join(current, part);
    const stat = lstatIfExists(current);
    if (stat && stat.isSymbolicLink()) fail(`${label}: symlink not allowed: ${relative}`);
  }
}
function canonical(root, relative, kind, staged = new Set(), removed = new Set()) {
  if (typeof relative !== 'string' || !relative || relative.includes('\\') || path.posix.isAbsolute(relative)) fail(`${kind}: invalid path ${String(relative)}`);
  const normalized = path.posix.normalize(relative);
  if (normalized !== relative || normalized.startsWith('../') || normalized.includes('/../')) fail(`${kind}: non-canonical path ${relative}`);
  const prefix = `src/content/${ROOTS[kind]}/`;
  if (!relative.startsWith(prefix)) fail(`${kind}: ${relative} must be inside ${prefix}`);
  const absolute = path.resolve(root, relative);
  if (!absolute.startsWith(path.resolve(root) + path.sep)) fail(`${kind}: path escapes project: ${relative}`);
  assertNoSymlinkSegments(root, relative, kind);
  if (removed.has(relative) || (!staged.has(relative) && !fs.existsSync(absolute))) fail(`${kind}: missing file ${relative}`);
  const realRoot = fs.realpathSync(root);
  if (fs.existsSync(absolute)) {
    const real = fs.realpathSync(absolute);
    if (!real.startsWith(realRoot + path.sep)) fail(`${kind}: symlink escapes project: ${relative}`);
  }
  return absolute;
}

function candidateBytes(root, relative, options) {
  if (!relative) return null;
  const staged = options.contents?.get(relative);
  if (staged !== undefined) return staged;
  if (options.staged?.has(relative) || options.removed?.has(relative)) return null;
  return fs.readFileSync(path.join(root, relative));
}

function parseManagedJson(root, item, options) {
  const bytes = candidateBytes(root, item.data, options);
  if (bytes === null) return null;
  try { return JSON.parse(bytes.toString('utf8')); }
  catch (error) { fail(`${item.kind}:${item.id}: invalid JSON in ${item.data}: ${error.message}`); }
}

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
  validatePcmWav(bytes, `${label}:${item.asset}`);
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

function renderGenerated(index) {
  if (index.schemaVersion >= 2) return renderGeneratedV2(index);
  const scenes = index.resources.filter(item => item.kind === 'scene' && item.script);
  for (const item of scenes) {
    if (!isValidTsIdentifier(item.export)) fail(`scene:${item.id}: invalid export identifier ${String(item.export)}`);
  }
  const imports = scenes.map((item, i) => `import { ${item.export} as Scene${i} } from ${JSON.stringify('../' + item.script.slice(4).replace(/\.[cm]?tsx?$/, ''))};`);
  const lines = [
    '// Generated from maverick.project.json. Do not edit.',
    scenes.length > 0 ? "import type { Game, Scene } from '@morvillestudios/maverick';" : "import type { Game } from '@morvillestudios/maverick';",
    ...imports,
    '',
  ];
  if (scenes.length > 0) {
    lines.push('const ownedScenes = new WeakMap<object, Function>();', '');
  }
  lines.push('export function registerProject(game: Game): void {');
  if (scenes.length > 0) {
    lines.push('  const toAdd: Array<{ scene: Scene; ctor: Function }> = [];');
    scenes.forEach((item, i) => {
      const idLiteral = JSON.stringify(item.id);
      lines.push(`  if (game.Scenes.has(${idLiteral})) {`);
      lines.push(`    if (ownedScenes.get(game.Scenes.get(${idLiteral})) !== Scene${i}) {`);
      lines.push(`      throw new Error(${JSON.stringify(`Conflicting scene registration: ${item.id}`)});`);
      lines.push('    }');
      lines.push('  } else {');
      lines.push(`    const scene = new Scene${i}(game.Logger);`);
      lines.push(`    if (scene.Id !== ${idLiteral}) {`);
      lines.push(`      throw new Error(${JSON.stringify(`Scene ID mismatch for ${item.id}: `)} + scene.Id);`);
      lines.push('    }');
      lines.push(`    toAdd.push({ scene, ctor: Scene${i} });`);
      lines.push('  }');
    });
    lines.push('  for (const entry of toAdd) {');
    lines.push('    ownedScenes.set(entry.scene, entry.ctor);');
    lines.push('    game.Scenes.add(entry.scene);');
    lines.push('  }');
  }
  lines.push('}', '');
  return lines.join('\n');
}

function projectLoading(index) {
  const assets = new Map(index.resources.filter(r => r.asset && ['spritesheet','font','sound'].includes(r.kind)).map(r => [r.kind + ':' + r.id, r]));
  const loading = index.loading ?? {};
  if (!loading || typeof loading !== 'object' || Array.isArray(loading)) fail('Invalid loading settings');
  const bundles = loading.scenes ?? {};
  if (typeof bundles !== 'object' || Array.isArray(bundles)) fail('Invalid scene loading settings');
  const assigned = new Set();
  function check(keys) {
    if (!Array.isArray(keys) || new Set(keys).size !== keys.length) fail('Invalid or duplicate loading references');
    for (const key of keys) {
      if (!assets.has(key)) fail('Missing loading resource: ' + key);
      assigned.add(key);
    }
  }
  check(loading.shared ?? []);
  for (const [id, value] of Object.entries(bundles)) {
    if (!index.resources.some(r => r.kind === 'scene' && r.id === id)) fail('Missing loading scene: ' + id);
    if (!value || typeof value !== 'object' || Array.isArray(value)) fail('Invalid loading bundle: ' + id);
    check(value.required ?? []);
    check(value.optional ?? []);
    if ((value.optional ?? []).some(key => value.required?.includes(key) || loading.shared?.includes(key))) fail('Ambiguous loading reference in ' + id);
  }
  if (loading.logo && !assets.has('spritesheet:' + loading.logo)) fail('Missing loading logo: ' + loading.logo);
  for (const key of ['background','accent']) if (loading[key] != null && !/^#[a-f0-9]{6}$/i.test(loading[key])) fail('Invalid loading color: ' + key);
  if (loading.logoAlt != null && typeof loading.logoAlt !== 'string') fail('Invalid loading logo text');
  if (loading.label != null && (typeof loading.label !== 'string' || !loading.label.trim())) fail('Invalid loading label');
  const shared = [...(loading.shared ?? []), ...[...assets.keys()].filter(key => !assigned.has(key))];
  return {assets, shared, bundles, loading};
}

function renderLoading(index, lines, fonts, sounds) {
  const { assets, shared, bundles, loading } = projectLoading(index);
  const url = r => fonts.includes(r) ? 'fontUrl' + fonts.indexOf(r) : sounds.includes(r) ? 'soundUrl' + sounds.indexOf(r) : 'new URL(' + JSON.stringify('../' + r.asset.slice(4)) + ', import.meta.url).href';
  lines.push('export function getLoadingPlan(game: Game) {', '  return {',
    '    settings: ' + JSON.stringify({logoAlt:loading.logoAlt,background:loading.background,accent:loading.accent,label:loading.label}) + ',',
    '    logo: ' + (loading.logo ? url(assets.get('spritesheet:' + loading.logo)) : 'undefined') + ',',
    '    shared: ' + JSON.stringify(shared) + ' as string[],',
    '    scenes: ' + JSON.stringify(bundles) + ' as Record<string, {required?:string[];optional?:string[]}>,',
    '    media: new Map<string, {url:string; font?:()=>Promise<void>; frames?:()=>void}>([');
  for (const [key,item] of assets) {
    let fields = '';
    if (item.kind === 'font') {
      const i = fonts.indexOf(item), id = JSON.stringify(item.id);
      fields = ', font: () => loadFont(' + id + ', getManagedFont(' + id + ').family, fontUrl' + i + ', fontData' + i + '.weight, fontData' + i + '.style)';
    }
    if (item.kind === 'spritesheet' && item.format === 'maverick-frames-v1') {
      const id = JSON.stringify(item.id);
      fields = ', frames: () => { const sheet = getManagedSheet(' + id + '); for (const frame of sheet.frames) { const name = ' + id + ' + "/" + frame.id; if (!game.Sprites.hasSprite(name)) game.Sprites.addSprite(name, ' + id + ', { source:' + id + ', spriteCoordinates:frame.rect, renderOffset:{x:-frame.pivot.x*sheet.renderScale,y:-frame.pivot.y*sheet.renderScale}, scale:sheet.renderScale }); } }';
    }
    lines.push('      [' + JSON.stringify(key) + ', { url:' + url(item) + fields + ' }],');
  }
  lines.push('    ])', '  };', '}', '');
}

function renderGeneratedV2(index) {
  const scenes = index.resources.filter(item => item.kind === 'scene');
  const objects = index.resources.filter(item => item.kind === 'object');
  const sheets = index.resources.filter(item => item.kind === 'spritesheet' && item.format === 'maverick-frames-v1');
  const clips = index.resources.filter(item => item.kind === 'animation' && item.format === 'maverick-clip-v1');
  const maps = index.schemaVersion >= 3 ? index.resources.filter(item => item.kind === 'map' && ['maverick-map-v1', 'maverick-map-v2'].includes(item.format)) : [];
  const sounds = index.schemaVersion >= 3 ? index.resources.filter(item => item.kind === 'sound' && item.format === 'maverick-sound-v1') : [];
  const fonts = index.schemaVersion >= 3 ? index.resources.filter(item => item.kind === 'font' && item.format === 'maverick-font-v1') : [];
  const layouts = index.schemaVersion >= 4 ? index.resources.filter(item => item.kind === 'ui' && item.format === 'maverick-ui-v1') : [];
  const behaviors = index.schemaVersion >= 6 ? index.resources.filter(item => item.kind === 'behavior' && item.format === 'maverick-behavior-v1') : [];
  const hasMedia = sheets.length > 0 || clips.length > 0;
  const lines = [
    '// Generated from maverick.project.json. Do not edit.',
    "import { Scene, SceneSerializer, PrefabRegistry } from '@morvillestudios/maverick';",
    "import type { Game, ElementFactory } from '@morvillestudios/maverick';",
  ];
  if (hasMedia) lines.push("import type { FrameSheet, AnimationClip } from '@morvillestudios/maverick';");
  if (maps.length) lines.push("import { ManagedTileMap } from '@morvillestudios/maverick';", "import type { ManagedMapData } from '@morvillestudios/maverick';");
  if (layouts.length) lines.push("import type { ManagedUILayoutData } from '@morvillestudios/maverick';");
  if (layouts.length && index.schemaVersion >= 6) lines.push("import { ManagedVisualScene } from '@morvillestudios/maverick';");
  if (behaviors.length) lines.push("import { VisualBehaviorRunner, createVisualSceneHost, SaveManager } from '@morvillestudios/maverick';", "import type { VisualBehaviorProgram, VisualExtension } from '@morvillestudios/maverick';");
  if (objects.some(item => item.visualFactory === true)) lines.push("import { ManagedVisualElement } from '@morvillestudios/maverick';");
  scenes.forEach((item, i) => {
    if (item.script) lines.push(`import { ${item.export} as Scene${i} } from ${JSON.stringify('../' + item.script.slice(4).replace(/\.[cm]?tsx?$/, ''))};`);
    if (item.data) lines.push(`import sceneData${i} from ${JSON.stringify('../' + item.data.slice(4))};`);
  });
  objects.forEach((item, i) => {
    if (item.factory !== false && !item.visualFactory) lines.push(`import { ${item.export} as Object${i} } from ${JSON.stringify('../' + item.script.slice(4).replace(/\.[cm]?tsx?$/, ''))};`);
    if (item.format === 'maverick-object-v1') lines.push(`import objectData${i} from ${JSON.stringify('../' + item.data.slice(4))};`);
  });
  sheets.forEach((item, i) => lines.push(`import sheetData${i} from ${JSON.stringify('../' + item.data.slice(4))};`));
  clips.forEach((item, i) => lines.push(`import clipData${i} from ${JSON.stringify('../' + item.data.slice(4))};`));
  maps.forEach((item, i) => lines.push(`import mapData${i} from ${JSON.stringify('../' + item.data.slice(4))};`));
  sounds.forEach((item, i) => { lines.push(`import soundData${i} from ${JSON.stringify('../' + item.data.slice(4))};`); lines.push(`import soundUrl${i} from ${JSON.stringify('../' + item.asset.slice(4) + '?url')};`); });
  fonts.forEach((item, i) => { lines.push(`import fontData${i} from ${JSON.stringify('../' + item.data.slice(4))};`); lines.push(`import fontUrl${i} from ${JSON.stringify('../' + item.asset.slice(4) + '?url')};`); });
  layouts.forEach((item, i) => lines.push(`import uiData${i} from ${JSON.stringify('../' + item.data.slice(4))};`));
  behaviors.forEach((item, i) => lines.push(`import behaviorData${i} from ${JSON.stringify('../' + item.data.slice(4))};`));
  lines.push('', 'const ownedScenes = new WeakSet<Scene>();', '',
    `export function getStartupSceneId(): string { return ${JSON.stringify(index.startupSceneId)}; }`, '');
  if (hasMedia) {
    lines.push('const ownedMedia = new WeakMap<Game, { sources: Map<string, object>; sprites: Map<string, object> }>();', '');
    lines.push('export function getManagedSheet(id: string): FrameSheet {', '  switch (id) {');
    sheets.forEach((item, i) => lines.push(`    case ${JSON.stringify(item.id)}: return sheetData${i} as unknown as FrameSheet;`));
    lines.push('    default: throw new Error(`Unknown managed sheet: ${id}`);', '  }', '}', '');
    lines.push('export function getManagedClip(id: string): AnimationClip {', '  switch (id) {');
    clips.forEach((item, i) => lines.push(`    case ${JSON.stringify(item.id)}: { const data = clipData${i} as unknown as { sheet: string; frames: string[]; fps: number; loop?: boolean; directions?: Record<string, string[]>; events?: { id: string; startFrame: number; endFrame: number }[] }; return { id: ${JSON.stringify(item.id)}, frames: data.frames.map(frame => data.sheet + '/' + frame), fps: data.fps, loop: data.loop ?? true, directions: data.directions ? Object.fromEntries(Object.entries(data.directions).map(([direction, frames]) => [direction, frames.map(frame => data.sheet + '/' + frame)])) : undefined, events: data.events }; }`));
    lines.push('    default: throw new Error(`Unknown managed clip: ${id}`);', '  }', '}', '');
  }
  if (maps.length) {
    lines.push('export function getManagedMapData(id: string): ManagedMapData {', '  switch (id) {');
    maps.forEach((item, i) => lines.push(`    case ${JSON.stringify(item.id)}: return mapData${i} as unknown as ManagedMapData;`));
    lines.push('    default: throw new Error(`Unknown managed map: ${id}`);', '  }', '}', '');
  }
  if (layouts.length) {
    lines.push('export function getManagedUILayout(id: string): ManagedUILayoutData {', '  switch (id) {');
    layouts.forEach((item, i) => lines.push(`    case ${JSON.stringify(item.id)}: return uiData${i} as unknown as ManagedUILayoutData;`));
    lines.push('    default: throw new Error(`Unknown managed UI layout: ${id}`);', '  }', '}', '');
  }
  if (behaviors.length) lines.push('let visualSaves: SaveManager | null = null;', '');
  if (behaviors.length) {
    lines.push('function getManagedBehavior(id: string): VisualBehaviorProgram {', '  switch (id) {');
    behaviors.forEach((item, i) => lines.push(`    case ${JSON.stringify(item.id)}: return behaviorData${i} as unknown as VisualBehaviorProgram;`));
    lines.push('    default: throw new Error(`Unknown managed behavior: ${id}`);', '  }', '}', '');
  }
  if (sounds.length) {
    lines.push('const ownedSounds = new WeakMap<Game, Map<string, object>>();', '');
    lines.push("export type ManagedSoundCue = { id: string; role: 'sfx' | 'music'; volume: number; loop: boolean; bus?: string; crossfadeSeconds?: number; spatial?: { source: { x: number; y: number }; maxDistance: number; panRange?: number } };", '');
    lines.push('export function getManagedSound(id: string): ManagedSoundCue {', '  switch (id) {');
    sounds.forEach((item, i) => lines.push(`    case ${JSON.stringify(item.id)}: return soundData${i} as ManagedSoundCue;`));
    lines.push('    default: throw new Error(`Unknown managed sound: ${id}`);', '  }', '}', '');
  }
  if (fonts.length) {
    lines.push('const ownedFonts = new WeakMap<Game, Map<string, object>>();', 'const fontLoads = new Map<string, Promise<void>>();', '');
    lines.push("export function getManagedFont(id: string): { family: string; size: string; color: string; weight: 'normal' | 'bold'; style: 'normal' | 'italic' } {", '  switch (id) {');
    fonts.forEach((item, i) => lines.push(`    case ${JSON.stringify(item.id)}: return { family: ${JSON.stringify(`maverick-${index.projectId}-${item.id}`)}, size: fontData${i}.size, color: fontData${i}.color, weight: fontData${i}.weight as 'normal' | 'bold', style: fontData${i}.style as 'normal' | 'italic' };`));
    lines.push('    default: throw new Error(`Unknown managed font: ${id}`);', '  }', '}', '');
    lines.push('async function loadFont(id: string, family: string, url: string, weight: string, style: string): Promise<void> {',
      '  if (fontLoads.has(id)) return fontLoads.get(id)!;',
      '  const pending = (async () => {',
      '    const response = await fetch(url);',
      '    if (!response.ok) throw new Error(`Failed to fetch managed font ${id}: HTTP ${response.status}`);',
      '    const face = await new FontFace(family, await response.arrayBuffer(), { weight, style }).load();',
      '    document.fonts.add(face);',
      '  })();',
      '  fontLoads.set(id, pending);',
      '  void pending.catch(() => { if (fontLoads.get(id) === pending) fontLoads.delete(id); });',
      '  return pending;', '}', '');
    lines.push('export async function preloadManagedFonts(): Promise<void> {',
      "  if (typeof document === 'undefined' || typeof FontFace === 'undefined') return;", '  await Promise.all([');
    fonts.forEach((item, i) => lines.push(`    loadFont(${JSON.stringify(item.id)}, ${JSON.stringify(`maverick-${index.projectId}-${item.id}`)}, fontUrl${i}, fontData${i}.weight, fontData${i}.style),`));
    lines.push('  ]);', '}', '');
  }
  renderLoading(index, lines, fonts, sounds);
  lines.push(
    behaviors.length ? 'export function registerProject(game: Game, visualExtensions: Record<string, VisualExtension> = {}): void {' : 'export function registerProject(game: Game): void {',
    '  const prefabs = new PrefabRegistry();');
  if (behaviors.length) lines.push(`  visualSaves ??= new SaveManager(${JSON.stringify(index.projectId)});`);
  objects.forEach((item, i) => {
    if (item.visualFactory) {
      lines.push(`  prefabs.register(${JSON.stringify(item.id)}, (logger, config, state) => new ManagedVisualElement(logger, config, state));`);
    } else if (item.factory !== false) {
      lines.push(`  const factory${i}: ElementFactory = Object${i};`);
      lines.push(`  prefabs.register(${JSON.stringify(item.id)}, factory${i});`);
    }
  });
  lines.push('  const toAdd: Scene[] = [];');
  scenes.forEach((item, i) => {
    const id = JSON.stringify(item.id);
    lines.push(`  if (game.Scenes.has(${id})) {`,
      `    if (!ownedScenes.has(game.Scenes.get(${id}))) throw new Error(${JSON.stringify(`Conflicting scene registration: ${item.id}`)});`,
      '  } else {',
      item.script ? `    const scene = new Scene${i}(game.Logger);` : layouts.length && index.schemaVersion >= 6
        ? `    const visualUiId${i} = (sceneData${i} as unknown as { metadata?: { visualUiLayoutId?: string } }).metadata?.visualUiLayoutId;\n    const scene = visualUiId${i} ? new ManagedVisualScene(game.Logger, ${id}, game, getManagedUILayout(visualUiId${i}), ${JSON.stringify(item.behaviorIds ?? [])}) : new Scene(game.Logger, { id: ${id} });`
        : `    const scene = new Scene(game.Logger, { id: ${id} });`,
      `    if (scene.Id !== ${id}) throw new Error(${JSON.stringify(`Scene ID mismatch for ${item.id}: `)} + scene.Id);`);
    if (item.mapId) lines.push(`    if (scene.Map) throw new Error(${JSON.stringify(`Scene ${item.id} already owns a map; remove its scripted map before attaching the managed map.`)});`, `    scene.setMap(new ManagedTileMap(getManagedMapData(${JSON.stringify(item.mapId)})));`);
    const soundHost = sounds.length ? `id => { const cue = getManagedSound(id); const pending = game.Sounds.preload(id).then(() => cue.role === 'music'
      ? cue.crossfadeSeconds ? game.Sounds.crossfadeMusic(id, cue.crossfadeSeconds, { volume: cue.volume, loop: cue.loop }) : game.Sounds.playMusic(id, { volume: cue.volume, loop: cue.loop })
      : cue.spatial ? game.Sounds.playSpatial(id, cue.spatial.source, scene.Camera ? { x: scene.Camera.x, y: scene.Camera.y } : { x: (game.Viewport.Config.width ?? 360) / 2, y: (game.Viewport.Config.height ?? 270) / 2 },
          { volume: cue.volume, loop: cue.loop, bus: cue.bus ?? 'sfx', maxDistance: cue.spatial.maxDistance, panRange: cue.spatial.panRange })
        : game.Sounds.play(id, { volume: cue.volume, loop: cue.loop, bus: cue.bus ?? 'sfx' }));
      void pending.catch(error => game.Logger.warn(\`Visual sound \${id}: \${String(error)}\`)); }` : 'undefined';
    const frameHost = `[${sheets.map(sheet => `getManagedSheet(${JSON.stringify(sheet.id)})`).join(', ')}]`;
    const clipHost = `[${clips.map(clip => `getManagedClip(${JSON.stringify(clip.id)})`).join(', ')}]`;
    for (const behaviorId of item.behaviorIds ?? []) {
      const behaviorIndex = behaviors.findIndex(behavior => behavior.id === behaviorId);
      if (behaviorIndex < 0) fail(`scene:${item.id}: missing behavior ${behaviorId}`);
      lines.push(`    scene.addVisualBehavior(new VisualBehaviorRunner(behaviorData${behaviorIndex} as unknown as VisualBehaviorProgram, visualExtensions, createVisualSceneHost(game, scene, ${soundHost}, ${frameHost}, visualSaves, undefined, ${clipHost})));`);
    }
    objects.forEach((object, j) => {
      if (object.format === 'maverick-object-v1') lines.push(`    scene.registerObjectDefinition(objectData${j} as unknown as import('@morvillestudios/maverick').ManagedObjectDefinition);`);
    });
    if (item.data) {
      lines.push(`    SceneSerializer.populate(scene, sceneData${i}, prefabs);`);
      if (objects.some(object => object.visualFactory === true)) lines.push(
        `    for (const object of (sceneData${i} as unknown as { elements: { name: string; visualPhysics?: import('@morvillestudios/maverick').KinematicConfig }[] }).elements) {`,
        '      const element = scene.Elements.get(object.name);',
        `      if (element instanceof ManagedVisualElement) element.configureManagedFrames(${frameHost});`,
        '      if (object.visualPhysics) scene.addVisualPhysics(object.name, object.visualPhysics);',
        '    }');
      if (behaviors.length) lines.push(`    for (const object of (sceneData${i} as unknown as { elements: { name: string; behaviorIds?: string[] }[] }).elements) {`,
        '      for (const behaviorId of object.behaviorIds ?? []) {',
        `        scene.addObjectVisualBehavior(object.name, new VisualBehaviorRunner(getManagedBehavior(behaviorId), visualExtensions, createVisualSceneHost(game, scene, ${soundHost}, ${frameHost}, visualSaves, object.name, ${clipHost})));`,
        '      }', '    }');
    }
    lines.push('    toAdd.push(scene);', '  }');
  });
  if (hasMedia) {
    lines.push('  const priorMedia = ownedMedia.get(game) ?? { sources: new Map<string, object>(), sprites: new Map<string, object>() };');
    sheets.forEach((item, i) => {
      lines.push(`  if (game.Sprites.hasSource(${JSON.stringify(item.id)}) && priorMedia.sources.get(${JSON.stringify(item.id)}) !== game.Sprites.sources[${JSON.stringify(item.id)}]) throw new Error(${JSON.stringify(`Conflicting sprite source: ${item.id}`)});`);
      lines.push(`  for (const frame of sheetData${i}.frames) {`);
      lines.push(`    const id = ${JSON.stringify(item.id + '/')} + frame.id;`);
      lines.push('    if (game.Sprites.hasSprite(id) && priorMedia.sprites.get(id) !== game.Sprites.sprites[id]) throw new Error(`Conflicting sprite frame: ${id}`);');
      lines.push('  }');
    });
    lines.push('  const addedSources: string[] = [];', '  const addedSprites: string[] = [];');
  }
  if (sounds.length) {
    lines.push('  const priorSounds = ownedSounds.get(game) ?? new Map<string, object>();');
    sounds.forEach(item => lines.push(`  if (game.Sounds.getSourceRegistration(${JSON.stringify(item.id)}) && priorSounds.get(${JSON.stringify(item.id)}) !== game.Sounds.getSourceRegistration(${JSON.stringify(item.id)})) throw new Error(${JSON.stringify(`Conflicting sound source: ${item.id}`)});`));
    lines.push('  const addedSounds: string[] = [];');
  }
  if (fonts.length) {
    lines.push('  const priorFonts = ownedFonts.get(game) ?? new Map<string, object>();');
    fonts.forEach(item => lines.push(`  if (game.Fonts.has(${JSON.stringify(item.id)}) && priorFonts.get(${JSON.stringify(item.id)}) !== game.Fonts.get(${JSON.stringify(item.id)})) throw new Error(${JSON.stringify(`Conflicting font registration: ${item.id}`)});`));
    lines.push('  const addedFonts: string[] = [];');
  }
  lines.push('  const added: Scene[] = [];', '  try {');
  if (sounds.length) lines.push('    if (!(game as {managedLaunch?: boolean}).managedLaunch) {');
  sounds.forEach((item, i) => lines.push(`    if (!game.Sounds.getSourceRegistration(${JSON.stringify(item.id)})) {`, `      game.Sounds.addSource(${JSON.stringify(item.id)}, soundUrl${i});`, `      addedSounds.push(${JSON.stringify(item.id)});`, '    }'));
  if (sounds.length) lines.push('    }');
  fonts.forEach(item => lines.push(`    if (!game.Fonts.has(${JSON.stringify(item.id)})) {`, `      game.Fonts.add(${JSON.stringify(item.id)}, getManagedFont(${JSON.stringify(item.id)}));`, `      addedFonts.push(${JSON.stringify(item.id)});`, '    }'));
  if (sheets.length) lines.push('    if (!(game as {managedLaunch?: boolean}).managedLaunch) {');
  sheets.forEach((item, i) => {
    lines.push(`    if (!game.Sprites.hasSource(${JSON.stringify(item.id)})) {`);
    lines.push(`      game.Sprites.addSource(${JSON.stringify(item.id)}, new URL(${JSON.stringify('../' + item.asset.slice(4))}, import.meta.url).href);`);
    lines.push(`      addedSources.push(${JSON.stringify(item.id)});`, '    }');
    lines.push(`    for (const frame of sheetData${i}.frames) {`);
    lines.push(`      const id = ${JSON.stringify(item.id + '/')} + frame.id;`);
    lines.push('      if (!game.Sprites.hasSprite(id)) {');
    lines.push(`        game.Sprites.addSprite(id, ${JSON.stringify(item.id)}, { source: ${JSON.stringify(item.id)}, spriteCoordinates: frame.rect, renderOffset: { x: -frame.pivot.x * sheetData${i}.renderScale, y: -frame.pivot.y * sheetData${i}.renderScale }, scale: sheetData${i}.renderScale });`);
    lines.push('        addedSprites.push(id);', '      }', '    }');
  });
  if (sheets.length) lines.push('    }');
  lines.push('    for (const scene of toAdd) {',
    '      game.Scenes.add(scene);', '      added.push(scene);', '    }',
    '  } catch (error) {', '    for (const scene of added.reverse()) game.Scenes.remove(scene.Id);',
    ...(hasMedia ? ['    for (const id of addedSprites.reverse()) game.Sprites.removeSprite(id);', '    for (const id of addedSources.reverse()) game.Sprites.unload(id);'] : []),
    ...(sounds.length ? ['    for (const id of addedSounds.reverse()) game.Sounds.unload(id);'] : []),
    ...(fonts.length ? ['    for (const id of addedFonts.reverse()) game.Fonts.remove(id);'] : []),
    '    throw error;', '  }',
    '  for (const scene of added) ownedScenes.add(scene);');
  if (hasMedia) {
    sheets.forEach((item, i) => {
      lines.push(`  priorMedia.sources.set(${JSON.stringify(item.id)}, game.Sprites.sources[${JSON.stringify(item.id)}]);`);
      lines.push(`  for (const frame of sheetData${i}.frames) {`);
      lines.push(`    const id = ${JSON.stringify(item.id + '/')} + frame.id;`);
      lines.push('    priorMedia.sprites.set(id, game.Sprites.sprites[id]);', '  }');
    });
    lines.push('  ownedMedia.set(game, priorMedia);');
  }
  if (sounds.length) {
    sounds.forEach(item => lines.push(`  priorSounds.set(${JSON.stringify(item.id)}, game.Sounds.getSourceRegistration(${JSON.stringify(item.id)})!);`));
    lines.push('  ownedSounds.set(game, priorSounds);');
  }
  if (fonts.length) {
    fonts.forEach(item => lines.push(`  priorFonts.set(${JSON.stringify(item.id)}, game.Fonts.get(${JSON.stringify(item.id)}));`));
    lines.push('  ownedFonts.set(game, priorFonts);');
  }
  lines.push('}', '');
  return lines.join('\n');
}

function validateIndex(root, index, options = {}) {
  if (!index || typeof index !== 'object') fail('Invalid project index');
  if (![1, 2, 3, 4, 5, 6].includes(index.schemaVersion)) fail(`Unsupported project schema ${String(index.schemaVersion)}; use an explicit migration.`);
  if (typeof index.projectId !== 'string' || !/^[a-z][a-z0-9-]*$/.test(index.projectId)) fail('Invalid projectId');
  if (!Array.isArray(index.resources)) fail('resources must be an array');
  if (index.schemaVersion >= 2 && (typeof index.startupSceneId !== 'string' || !index.resources.some(item => item.kind === 'scene' && item.id === index.startupSceneId))) fail('startupSceneId must reference an indexed scene');
  if (index.loading !== undefined) projectLoading(index);
  const ids = new Set();
  const files = new Set();
  for (const item of index.resources) {
    if (!item || !ROOTS[item.kind]) fail(`Unknown resource kind ${String(item && item.kind)}`);
    if (item.kind === 'behavior' && index.schemaVersion < 6) fail('Managed behaviors require project schema v6; run upgrade:project first');
    if (item.kind === 'map' && index.schemaVersion < 3) fail('Managed maps require project schema v3; run upgrade:project first');
    if (typeof item.id !== 'string' || !/^[a-z][a-z0-9-]*$/.test(item.id)) fail(`${item.kind}: invalid id ${String(item.id)}`);
    const key = `${item.kind}:${item.id.toLowerCase()}`;
    if (ids.has(key)) fail(`Duplicate resource ID ${key}`);
    ids.add(key);
    if (item.provenance !== undefined) {
      const note = item.provenance;
      if (!['spritesheet', 'sound', 'font'].includes(item.kind) || !item.format ||
          !note || typeof note !== 'object' || Array.isArray(note) ||
          typeof note.originalName !== 'string' || !/^[^/\\\x00-\x1f]{1,200}$/.test(note.originalName) ||
          typeof note.licenseNote !== 'string' || note.licenseNote.length > 500 || /[\x00-\x08\x0e-\x1f]/.test(note.licenseNote)) {
        fail(`${key}: invalid asset provenance`);
      }
    }
    if (item.export !== undefined) {
      if (!item.script) fail(`${key}: export requires script`);
      if (!isValidTsIdentifier(item.export)) fail(`${key}: invalid export identifier ${String(item.export)}`);
    }
    if (item.script && item.kind === 'scene' && !item.export) fail(`${key}: scene script requires export`);
    if (item.factory !== undefined && (index.schemaVersion < 2 || item.kind !== 'object' || typeof item.factory !== 'boolean')) fail(`${key}: factory must be a boolean on a v2 object`);
    if (item.visualFactory !== undefined && (index.schemaVersion < 6 || item.kind !== 'object' || item.visualFactory !== true || item.factory !== undefined || item.script !== undefined || item.export !== undefined || item.format !== 'maverick-object-v1' || !item.data)) fail(`${key}: visual objects require v6 managed data without a script or factory flag`);
    if (index.schemaVersion >= 2) {
      if (item.kind === 'scene' && !item.data && !item.script) fail(`${key}: scene requires data or script`);
      if (item.kind === 'object' && !item.visualFactory && (!item.script || !item.export)) fail(`${key}: object requires script and export`);
    }
    if (item.mapId !== undefined && (index.schemaVersion < 3 || item.kind !== 'scene' || typeof item.mapId !== 'string')) fail(`${key}: mapId requires a v3 scene`);
    if (item.kind === 'map' && !['maverick-map-v1', ...(index.schemaVersion >= 5 ? ['maverick-map-v2'] : [])].includes(item.format)) fail(`${key}: managed map requires a format supported by project schema v${index.schemaVersion}`);
    if (item.kind === 'behavior' && (!item.data || item.script || item.asset || item.format !== 'maverick-behavior-v1')) fail(`${key}: behavior requires a v1 data file without a script or asset`);
    if (item.behaviorIds !== undefined && (index.schemaVersion < 6 || item.kind !== 'scene' || !Array.isArray(item.behaviorIds) || new Set(item.behaviorIds).size !== item.behaviorIds.length || item.behaviorIds.some(id => typeof id !== 'string' || !/^[a-z][a-z0-9-]*$/.test(id)))) fail(`${key}: invalid scene behaviorIds`);
    if (item.format !== undefined && !((item.kind === 'spritesheet' && item.format === 'maverick-frames-v1') || (item.kind === 'animation' && item.format === 'maverick-clip-v1') || (item.kind === 'map' && (item.format === 'maverick-map-v1' || (index.schemaVersion >= 5 && item.format === 'maverick-map-v2'))) || (index.schemaVersion >= 5 && item.kind === 'object' && item.format === 'maverick-object-v1') || (index.schemaVersion >= 3 && item.kind === 'sound' && item.format === 'maverick-sound-v1') || (index.schemaVersion >= 3 && item.kind === 'font' && item.format === 'maverick-font-v1') || (index.schemaVersion >= 4 && item.kind === 'ui' && item.format === 'maverick-ui-v1') || (index.schemaVersion >= 6 && item.kind === 'behavior' && item.format === 'maverick-behavior-v1'))) fail(`${key}: unsupported media format ${String(item.format)}`);
    for (const field of ['data', 'script', 'asset']) {
      if (!item[field]) continue;
      canonical(root, item[field], item.kind, options.staged, options.removed);
      const lower = item[field].toLowerCase();
      if (files.has(lower)) fail(`File owned by multiple resources: ${item[field]}`);
      files.add(lower);
    }
    if (item.kind === 'scene' && item.data) {
      const stagedContent = options.contents?.get(item.data);
      const scenePath = path.join(root, item.data);
      const sceneBytes = stagedContent !== undefined ? stagedContent :
        (!options.staged?.has(item.data) && fs.existsSync(scenePath) ? fs.readFileSync(scenePath) : null);
      if (sceneBytes !== null) {
        let scene;
        try { scene = JSON.parse(sceneBytes.toString('utf8')); }
        catch (error) { fail(`scene:${item.id}: invalid JSON in ${item.data}: ${error.message}`); }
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
              if (index.schemaVersion < 6 || !visualType || !physics || typeof physics !== 'object' || Array.isArray(physics) ||
                Object.entries(physics).some(([key, value]) => !['vx', 'vy', 'gravityX', 'gravityY', 'frictionX', 'frictionY', 'bounce', 'maxSpeedX', 'maxSpeedY', 'solidMask'].includes(key) || typeof value !== 'number' || !Number.isFinite(value)) ||
                ['frictionX', 'frictionY', 'maxSpeedX', 'maxSpeedY'].some(key => physics[key] !== undefined && physics[key] < 0) ||
                (physics.bounce !== undefined && (physics.bounce < 0 || physics.bounce > 1)) ||
                (physics.solidMask !== undefined && (!Number.isSafeInteger(physics.solidMask) || physics.solidMask < 0 || physics.solidMask > 0xffffffff))) fail(`scene:${item.id}: invalid visual physics for ${element.name}`);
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
    }
    if (!item.data && !item.script && !item.asset) fail(`${key}: no files`);
  }
  if (index.schemaVersion >= 6) {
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
  if (index.schemaVersion >= 6) {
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
  const contentRoot = path.join(root, 'src/content');
  function scan(directory) {
    if (!fs.existsSync(directory)) return;
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const absolute = path.join(directory, entry.name);
      const relative = path.relative(root, absolute).replace(/\\/g, '/');
      if (entry.isSymbolicLink() || lstatIfExists(absolute)?.isSymbolicLink()) fail(`Symlink not allowed in src/content: ${relative}`);
      if (entry.isDirectory()) scan(absolute);
      else {
        if (!options.removed?.has(relative) && !files.has(relative.toLowerCase()) && !relative.startsWith('src/content/systems/')) fail(`Unindexed or misplaced resource file: ${relative}`);
      }
    }
  }
  if (!options.skipScan) {
    assertNoSymlinkSegments(root, 'src/content', 'content');
    scan(contentRoot);
  }
  if (!options.skipScan) {
    function hasFile(directory) {
      if (!fs.existsSync(directory)) return false;
      return fs.readdirSync(directory, { withFileTypes: true }).some(entry => entry.isDirectory() ? hasFile(path.join(directory, entry.name)) : true);
    }
    for (const oldRoot of LEGACY_ROOTS) {
      const directory = path.join(root, oldRoot);
      if (hasFile(directory)) fail(`Legacy authoring root remains: ${oldRoot}`);
    }
  }
  const generated = renderGenerated(index);
  if (!options.skipGenerated) {
    assertNoSymlinkSegments(root, GENERATED, 'generated');
    const generatedPath = path.join(root, GENERATED);
    if (!fs.existsSync(generatedPath) || fs.readFileSync(generatedPath, 'utf8') !== generated) fail(`${GENERATED} is stale; run npm run generate:project`);
  }
  return { index, generated };
}

function validate(root, options = {}) {
  assertNoSymlinkSegments(root, INDEX, 'index');
  const index = JSON.parse(fs.readFileSync(path.join(root, INDEX), 'utf8'));
  return validateIndex(root, index, { ...options, staged: new Set(), removed: new Set() });
}

function revision(root) {
  assertNoSymlinkSegments(root, INDEX, 'index');
  return crypto.createHash('sha256').update(fs.readFileSync(path.join(root, INDEX))).digest('hex');
}

function resolveWrite(root, relative) {
  if (typeof relative !== 'string' || relative.includes('\\') || path.posix.normalize(relative) !== relative || !relative.startsWith('src/content/')) fail(`Invalid operation path: ${String(relative)}`);
  const absolute = path.resolve(root, relative);
  if (!absolute.startsWith(path.resolve(root) + path.sep)) fail(`Operation escapes project: ${relative}`);
  assertNoSymlinkSegments(root, relative, 'operation');
  return absolute;
}

function isAuthoredCodePath(relative) {
  return /^src\/main\.[cm]?[jt]s$/.test(relative) ||
    /^src\/(?:game|content\/systems)\/[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*\.[cm]?[jt]s$/.test(relative);
}

function isUpgradeAuxiliaryPath(relative) {
  return relative === 'src/game/MyGame.ts' || relative === 'src/maverick-assets.d.ts';
}

function resolveOperationPath(root, relative, migration, codePaths = false) {
  if (codePaths && isAuthoredCodePath(relative)) {
    const absolute = path.resolve(root, relative);
    if (!absolute.startsWith(path.resolve(root) + path.sep)) fail(`Code path escapes project: ${relative}`);
    assertNoSymlinkSegments(root, relative, 'code');
    return absolute;
  }
  if (!migration || (typeof relative === 'string' && relative.startsWith('src/content/'))) return resolveWrite(root, relative);
  if (typeof relative !== 'string' || relative.includes('\\') || path.posix.normalize(relative) !== relative || relative.startsWith('../') || relative.startsWith('/')) fail(`Invalid migration path: ${String(relative)}`);
  if (!/^(assets\/|public\/assets\/|content\/|src\/(?:scene|scenes|objects|spritesheets|animations|audio|fonts|ui|systems)\/|src\/main\.(?:js|ts)$|src\/maverick-assets\.d\.ts$|src\/game\/|index\.html$)/.test(relative)) fail(`Migration path is outside allowed legacy roots: ${relative}`);
  const absolute = path.resolve(root, relative);
  if (!absolute.startsWith(path.resolve(root) + path.sep)) fail(`Migration escapes project: ${relative}`);
  assertNoSymlinkSegments(root, relative, 'migration');
  return absolute;
}

function recover(root) {
  const journal = path.join(root, '.maverick-transaction');
  const manifestPath = path.join(journal, 'manifest.json');
  const journalStat = lstatIfExists(journal);
  if (!journalStat) return false;
  if (journalStat.isSymbolicLink()) fail('Invalid recovery journal: .maverick-transaction is a symlink');
  const manifestStat = lstatIfExists(manifestPath);
  if (!manifestStat) { fs.rmSync(journal, { recursive: true }); return true; }
  if (manifestStat.isSymbolicLink()) fail('Invalid recovery journal: manifest.json is a symlink');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  if (!Array.isArray(manifest.paths) || !Array.isArray(manifest.existed) || manifest.existed.length !== manifest.paths.length || manifest.paths.at(-1) !== INDEX) fail('Invalid recovery journal; inspect .maverick-transaction manually');
  for (let i = 0; i < manifest.paths.length; i++) {
    const relative = manifest.paths[i];
    if (typeof relative !== 'string') fail('Invalid recovery journal; path must be a string');
    assertNoSymlinkSegments(root, relative, 'recover');
    const target = relative === INDEX || relative === GENERATED ? path.join(root, relative) : resolveOperationPath(root, relative, Boolean(manifest.migration), Boolean(manifest.codePaths));
    const backup = path.join(journal, `backup-${i}`);
    if (manifest.existed[i]) {
      const backupStat = lstatIfExists(backup);
      if (!backupStat || backupStat.isSymbolicLink()) fail(`Recovery backup missing or symlink for ${relative}`);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.copyFileSync(backup, target);
    } else if (fs.existsSync(target)) fs.unlinkSync(target);
  }
  if (fs.existsSync(path.join(root, INDEX))) validate(root);
  fs.rmSync(journal, { recursive: true });
  return true;
}

function withLock(root, callback) {
  const lock = path.join(root, '.maverick-lock');
  try { fs.mkdirSync(lock); }
  catch (error) {
    if (error.code !== 'EEXIST') throw error;
    const ownerPath = path.join(lock, 'pid');
    let pid = Number.NaN;
    try { pid = Number(fs.readFileSync(ownerPath, 'utf8')); } catch {}
    if (!Number.isInteger(pid) || pid <= 0) fail('Project lock has no owner PID; retry after the writer exits');
    try { process.kill(pid, 0); fail(`Project locked by process ${pid}`); }
    catch (checkError) { if (checkError.code !== 'ESRCH') throw checkError; }
    fs.rmSync(lock, { recursive: true });
    fs.mkdirSync(lock);
  }
  fs.writeFileSync(path.join(lock, 'pid'), String(process.pid));
  try { return callback(); }
  finally { fs.rmSync(lock, { recursive: true }); }
}

function applyOperation(root, bundle, options = {}) {
  return withLock(root, () => {
    recover(root);
    const migration = options.migration === true;
    const upgrade = options.upgrade === true;
    if (!migration) validate(root);
    else if (fs.existsSync(path.join(root, INDEX))) fail('Migration requires a legacy project without maverick.project.json');
    if (!bundle || ![1, 2].includes(bundle.schemaVersion) || !bundle.index || !Array.isArray(bundle.writes) || !Array.isArray(bundle.deletes)) fail('Invalid operation bundle');
    const codePaths = bundle.codePaths === true;
    if (bundle.codePaths !== undefined && (!codePaths || bundle.schemaVersion !== 2 || migration || upgrade)) fail('Code operations require a version 2 checked bundle');
    if (!migration && (typeof bundle.expectedRevision !== 'string' || bundle.expectedRevision !== revision(root))) fail('Project index changed; rebase operation bundle');
    if (!migration) {
      const currentVersion = JSON.parse(fs.readFileSync(path.join(root, INDEX), 'utf8')).schemaVersion;
      if (upgrade) {
        if (bundle.index.schemaVersion !== currentVersion + 1 || currentVersion < 1 || currentVersion > 5) fail('Upgrade requires one indexed project schema step from v1 through v6');
      } else if (bundle.index.schemaVersion !== currentVersion) fail('Project schema change requires upgrade:project preview and apply');
    }
    if (migration && bundle.expectedRevision !== null) fail('Legacy migration expectedRevision must be null');
    const writes = new Map();
    const removed = new Set();
    if (migration) {
      if (!Array.isArray(bundle.moves)) fail('Migration moves must be an array');
      for (const move of bundle.moves) {
        const from = resolveOperationPath(root, move.from, true);
        const target = resolveWrite(root, move.to);
        if (!fs.existsSync(from) || fs.existsSync(target) || writes.has(move.to) || removed.has(move.from)) fail(`Invalid migration move ${move.from} -> ${move.to}`);
        writes.set(move.to, fs.readFileSync(from));
        removed.add(move.from);
      }
    }
    for (const write of bundle.writes) {
      resolveOperationPath(root, write.path, migration || (upgrade && isUpgradeAuxiliaryPath(write.path)), codePaths);
      if ((!migration && writes.has(write.path)) || typeof write.contentBase64 !== 'string') fail(`Duplicate or invalid write: ${write.path}`);
      writes.set(write.path, Buffer.from(write.contentBase64, 'base64'));
    }
    for (const relative of bundle.deletes) {
      if (codePaths && isAuthoredCodePath(relative)) fail(`Code operation cannot delete ${relative}`);
      resolveOperationPath(root, relative, migration);
      if (removed.has(relative) || writes.has(relative)) fail(`Duplicate or conflicting delete: ${relative}`);
      removed.add(relative);
    }
    if (bundle.schemaVersion === 2) {
      if (!bundle.expectedFiles || typeof bundle.expectedFiles !== 'object' || Array.isArray(bundle.expectedFiles)) fail('Version 2 operation bundle requires expectedFiles');
      for (const relative of new Set([...writes.keys(), ...removed, ...Object.keys(bundle.expectedFiles)])) {
        const target = resolveOperationPath(root, relative, migration || (upgrade && isUpgradeAuxiliaryPath(relative)), codePaths);
        if (!Object.hasOwn(bundle.expectedFiles, relative)) fail(`Missing file precondition: ${relative}`);
        const expected = bundle.expectedFiles[relative];
        if (expected !== null && (typeof expected !== 'string' || !/^[a-f0-9]{64}$/.test(expected))) fail(`Invalid file precondition: ${relative}`);
        const current = fs.existsSync(target) ? crypto.createHash('sha256').update(fs.readFileSync(target)).digest('hex') : null;
        if (current !== expected) fail(`Project file changed; rebase operation bundle: ${relative}`);
      }
    }
    const candidate = validateIndex(root, bundle.index, { skipGenerated: true, staged: new Set(writes.keys()), contents: writes, removed, skipScan: true });
    for (const relative of writes.keys()) {
      if (relative.startsWith('src/content/') && !(codePaths && isAuthoredCodePath(relative)) && !bundle.index.resources.some(item => ['script', 'data', 'asset'].some(field => item[field] === relative))) fail(`Unindexed operation write: ${relative}`);
    }
    const generated = Buffer.from(candidate.generated);
    const indexBytes = Buffer.from(JSON.stringify(bundle.index, null, 2) + '\n');
    const paths = [...new Set([...writes.keys(), ...removed, GENERATED]), INDEX];
    const journal = path.join(root, '.maverick-transaction');
    if (fs.existsSync(journal)) fail('Unrecovered project journal exists');
    fs.mkdirSync(journal);
    const existed = paths.map((relative, i) => {
      const target = relative === INDEX ? path.join(root, INDEX) : relative === GENERATED ? path.join(root, GENERATED) : resolveOperationPath(root, relative, migration || (upgrade && isUpgradeAuxiliaryPath(relative)), codePaths);
      const found = fs.existsSync(target);
      if (found) fs.copyFileSync(target, path.join(journal, `backup-${i}`));
      return found;
    });
    const contents = paths.map(relative => relative === INDEX ? indexBytes : relative === GENERATED ? generated : writes.get(relative));
    contents.forEach((data, i) => { if (data) fs.writeFileSync(path.join(journal, `stage-${i}`), data); });
    const hashes = contents.map(data => data ? crypto.createHash('sha256').update(data).digest('hex') : null);
    fs.writeFileSync(path.join(journal, 'manifest.json'), JSON.stringify({ paths, existed, migration: migration || upgrade, codePaths, hashes }));
    try {
      for (let i = 0; i < paths.length; i++) {
        const relative = paths[i];
        const target = relative === INDEX ? path.join(root, INDEX) : path.join(root, relative);
        fs.mkdirSync(path.dirname(target), { recursive: true });
        if (contents[i]) {
          const staged = path.join(journal, `stage-${i}`);
          try { fs.renameSync(staged, target); }
          catch (error) {
            if (!['UNKNOWN', 'EPERM', 'EACCES', 'EXDEV'].includes(error.code)) throw error;
            fs.copyFileSync(staged, target);
            fs.unlinkSync(staged);
          }
        }
        else if (fs.existsSync(target)) fs.unlinkSync(target);
      }
      validate(root);
      fs.rmSync(journal, { recursive: true });
    } catch (error) { recover(root); throw error; }
    return revision(root);
  });
}

function planUpgrade(root, startupSceneId) {
  const { index } = validate(root);
  if (index.schemaVersion === 5) {
    if (startupSceneId !== undefined && startupSceneId !== index.startupSceneId) fail('Existing startup scene is preserved during v5 to v6 upgrade');
    return { schemaVersion: 2, expectedRevision: revision(root), expectedFiles: {},
      index: { ...index, schemaVersion: 6 }, writes: [], deletes: [] };
  }
  if (index.schemaVersion === 4) {
    if (startupSceneId !== undefined && startupSceneId !== index.startupSceneId) fail('v4 to v5 upgrade preserves the current startup scene');
    return { schemaVersion: 2, expectedRevision: revision(root), expectedFiles: {},
      index: { ...index, schemaVersion: 5 }, writes: [], deletes: [] };
  }
  if (index.schemaVersion === 3) {
    if (startupSceneId !== undefined && startupSceneId !== index.startupSceneId) fail('v3 to v4 upgrade preserves the current startup scene');
    return { schemaVersion: 2, expectedRevision: revision(root), expectedFiles: {},
      index: { ...index, schemaVersion: 4 }, writes: [], deletes: [] };
  }
  if (index.schemaVersion === 2) {
    if (startupSceneId !== undefined && startupSceneId !== index.startupSceneId) fail('v2 to v3 upgrade preserves the current startup scene');
    const declaration = 'src/maverick-assets.d.ts';
    const needsUrlTypes = !fs.existsSync(path.join(root, 'src/vite-env.d.ts')) && !fs.existsSync(path.join(root, declaration));
    return { schemaVersion: 2, expectedRevision: revision(root), expectedFiles: needsUrlTypes ? { [declaration]: null } : {},
      index: { ...index, schemaVersion: 3 }, writes: needsUrlTypes ? [{ path: declaration,
        contentBase64: Buffer.from("declare module '*?url' {\n  const url: string;\n  export default url;\n}\n").toString('base64') }] : [], deletes: [] };
  }
  if (index.schemaVersion !== 1) fail('Upgrade requires indexed project schema v1 through v5');
  const scenes = index.resources.filter(item => item.kind === 'scene');
  const startup = startupSceneId ?? scenes[0]?.id;
  if (!scenes.some(item => item.id === startup)) fail(`Unknown startup scene: ${String(startup)}`);
  const gamePath = 'src/game/MyGame.ts';
  const source = fs.existsSync(path.join(root, gamePath)) ? fs.readFileSync(path.join(root, gamePath), 'utf8') : null;
  const oldImport = "import { registerProject } from '../generated/registerProject';";
  const oldCall = `this.Scenes.switchTo('${startup}', this);`;
  const knownStarter = `import { Game } from '@morvillestudios/maverick';\n${oldImport}\n\nexport class MyGame extends Game {\n  constructor() {\n    super({ name: 'MyGame', viewport: { width: 640, height: 360, bgColor: '#0f172a' } });\n  }\n\n  onReady(): void {\n    registerProject(this);\n    ${oldCall}\n  }\n\n  onDisengaged(): void {}\n}\n`;
  const knownStarterWithInput = knownStarter.replace(`${oldImport}\n`, `${oldImport}\nimport { configureInput } from './InputPreset';\n`)
    .replace('    registerProject(this);', '    configureInput(this);\n    registerProject(this);');
  const next = { ...index, schemaVersion: 2, startupSceneId: startup,
    resources: index.resources.map(item => item.kind === 'object' ? { ...item, factory: false } : item) };
  const accessibleStarter = knownStarterWithInput.replace("bgColor: '#0f172a' } });", "bgColor: '#0f172a' }, accessibilityHost: typeof document === 'undefined' ? undefined : document.getElementById('maverick-accessibility') ?? undefined });");
  const rewriteStarter = [knownStarter, knownStarterWithInput, accessibleStarter].includes(source?.replace(/\r\n/g, '\n').replace("from 'maverick'", "from '@morvillestudios/maverick'"));
  const expectedFiles = rewriteStarter ? { [gamePath]: crypto.createHash('sha256').update(source).digest('hex') } : {};
  const writes = rewriteStarter ? [{ path: gamePath, contentBase64: Buffer.from(source.replace(oldImport, "import { getStartupSceneId, registerProject } from '../generated/registerProject';")
    .replace(oldCall, 'this.Scenes.switchTo(getStartupSceneId(), this);')).toString('base64') }] : [];
  return { schemaVersion: 2, expectedRevision: revision(root), expectedFiles, index: next,
    writes, deletes: [] };
}

function diagnosticEntry(index, stage, output) {
  const message = String(output ?? '').trim();
  const typeError = message.match(/(?:^|\n)([^\r\n()]+\.tsx?)\((\d+),(\d+)\): error (TS\d+): ([^\r\n]+)/);
  const resourceTag = message.match(/\b(scene|object|spritesheet|animation|sound|font|ui|map|behavior):([a-z][a-z0-9-]*)\b/);
  const sourcePath = typeError?.[1]?.trim().replace(/\\/g, '/') ??
    message.replace(/\\/g, '/').match(/\bsrc\/(?:content|game|generated)\/[A-Za-z0-9_./-]+|\bsrc\/main\.[cm]?[jt]sx?/)?.[0];
  const resource = index?.resources?.find(item => resourceTag ? item.kind === resourceTag[1] && item.id === resourceTag[2]
    : sourcePath !== undefined && [item.data, item.script, item.asset].includes(sourcePath));
  const pathHint = sourcePath ?? (resource ? resource.data ?? resource.script ?? resource.asset : stage === 'validation' ? 'maverick.project.json' : 'package.json');
  const lines = message.split(/\r?\n/).map(line => line.replace(/\x1b\[[0-9;]*m/g, '').trim()).filter(Boolean);
  const buildMessage = lines.find(line => /Could not resolve|Failed to resolve|Cannot find module/i.test(line)) ??
    lines.find(line => /\berror\b/i.test(line) && !line.startsWith('at ')) ??
    lines.findLast(line => !line.startsWith('at ')) ?? 'Unknown project error';
  return { stage, resourceId: resource ? `${resource.kind}:${resource.id}` : `project:${index?.projectId ?? 'unknown'}`,
    path: pathHint, ...(typeError ? { line: Number(typeError[2]), column: Number(typeError[3]), code: typeError[4] } : {}),
    message: typeError ? typeError[5] : buildMessage };
}

/** Runs the generated project's actual check/type/build path and persists path-tagged failures for Code Studio. */
function diagnoseProject(root) {
  let index = null;
  try { index = JSON.parse(fs.readFileSync(path.join(root, INDEX), 'utf8')); } catch {}
  const report = { schemaVersion: 1, projectId: index?.projectId ?? null, checkedAt: new Date().toISOString(), entries: [] };
  try { validate(root); }
  catch (error) { report.entries.push(diagnosticEntry(index, 'validation', error.message)); }
  if (!report.entries.length) {
    const cli = process.env.npm_execpath;
    if (!cli?.endsWith('.js')) report.entries.push(diagnosticEntry(index, 'build', 'Run diagnose:project through npm so the project build toolchain is available.'));
    else {
      try { execFileSync(process.execPath, [cli, 'run', 'build'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); }
      catch (error) {
        const output = `${error.stdout ?? ''}\n${error.stderr ?? ''}`;
        const lines = output.split(/\r?\n/).filter(line => /\.tsx?\(\d+,\d+\): error TS\d+:/.test(line));
        if (lines.length) report.entries.push(...lines.map(line => diagnosticEntry(index, 'typecheck', line)));
        else report.entries.push(diagnosticEntry(index, 'build', output || error.message));
      }
    }
  }
  const reportPath = path.join(root, '.artifacts', 'diagnostics.json');
  fs.mkdirSync(path.dirname(reportPath), { recursive: true });
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2) + '\n');
  return { path: reportPath, report };
}

function run(argv = process.argv.slice(2), root = process.cwd()) {
  const command = argv[0];
  if (command === 'check') {
    if (fs.existsSync(path.join(root, '.maverick-transaction'))) fail('Incomplete project transaction; run npm run recover:project');
    validate(root);
    process.stdout.write('Managed project check passed.\n');
  } else if (command === 'diagnose') {
    const result = diagnoseProject(root);
    for (const entry of result.report.entries) console.error(`${entry.stage}: ${entry.resourceId} ${entry.path}${entry.line ? `:${entry.line}:${entry.column}` : ''}: ${entry.message}`);
    process.stdout.write(`Wrote ${path.relative(root, result.path).replace(/\\/g, '/')} (${result.report.entries.length} diagnostic entries).\n`);
    if (result.report.entries.length) process.exitCode = 1;
  } else if (command === 'generate') {
    const { generated } = validate(root, { skipGenerated: true });
    const target = path.join(root, GENERATED);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, generated);
    process.stdout.write(`Generated ${GENERATED}.\n`);
  } else if (command === 'revision') {
    process.stdout.write(revision(root) + '\n');
  } else if (command === 'recover') {
    withLock(root, () => recover(root));
    process.stdout.write('Project recovery complete.\n');
  } else if (command === 'apply') {
    const bundlePath = argv[1];
    if (!bundlePath) fail('Usage: node tools/project.cjs apply <operation-bundle.json>');
    const bundle = JSON.parse(fs.readFileSync(path.resolve(bundlePath), 'utf8'));
    process.stdout.write(applyOperation(root, bundle) + '\n');
  } else if (command === 'upgrade') {
    const mode = argv[1];
    if (!['preview', 'apply'].includes(mode)) fail('Usage: node tools/project.cjs upgrade preview|apply [expected-revision] [startup-scene-id]');
    const expectedRevision = mode === 'apply' ? argv[2] : undefined;
    const startupSceneId = mode === 'apply' ? argv[3] : argv[2];
    const bundle = planUpgrade(root, startupSceneId);
    if (mode === 'preview') process.stdout.write(bundle.index.schemaVersion === 6
      ? `Upgrade preview: index v5 -> v6; preserves startup scene ${bundle.index.startupSceneId}; enables managed visual behaviors. Revision: ${bundle.expectedRevision}. No files changed.\n`
      : bundle.index.schemaVersion === 5
      ? `Upgrade preview: index v4 -> v5; preserves startup scene ${bundle.index.startupSceneId}; enables elevated maps and object footprints. Revision: ${bundle.expectedRevision}. No files changed.\n`
      : bundle.index.schemaVersion === 4
      ? `Upgrade preview: index v3 -> v4; preserves startup scene ${bundle.index.startupSceneId}; enables managed UI layouts. Revision: ${bundle.expectedRevision}. No files changed.\n`
      : bundle.index.schemaVersion === 3
      ? `Upgrade preview: index v2 -> v3; preserves startup scene ${bundle.index.startupSceneId}; regenerates project registration. Revision: ${bundle.expectedRevision}. No files changed.\n`
      : `Upgrade preview: startup scene ${bundle.index.startupSceneId}; ${bundle.writes.length ? 'rewrites the known starter src/game/MyGame.ts' : 'preserves customized or code-owned game startup; verify its scene switch matches this ID'}; index v1 -> v2. Revision: ${bundle.expectedRevision}. No files changed.\n`);
    else {
      if (!expectedRevision || expectedRevision !== bundle.expectedRevision) fail('Project index changed since upgrade preview; preview again');
      process.stdout.write(applyOperation(root, bundle, { upgrade: true }) + '\n');
    }
  } else if (command === 'migrate') {
    const mode = argv[1];
    const planPath = argv[2];
    if (!['preview', 'apply'].includes(mode) || !planPath) fail('Usage: node tools/project.cjs migrate preview|apply <plan.json>');
    const bundle = JSON.parse(fs.readFileSync(path.resolve(planPath), 'utf8'));
    if (mode === 'preview') {
      if (fs.existsSync(path.join(root, INDEX))) fail('Project already has an index');
      if (!Array.isArray(bundle.moves) || !Array.isArray(bundle.writes) || !Array.isArray(bundle.deletes)) fail('Invalid migration plan');
      for (const move of bundle.moves) {
        const source = resolveOperationPath(root, move.from, true);
        const target = resolveWrite(root, move.to);
        if (!fs.existsSync(source)) fail(`Missing migration source: ${move.from}`);
        if (fs.existsSync(target)) fail(`Migration target already exists: ${move.to}`);
      }
      const staged = new Set([...bundle.moves.map(move => move.to), ...bundle.writes.map(write => write.path)]);
      validateIndex(root, bundle.index, { skipGenerated: true, skipScan: true, staged, removed: new Set(bundle.deletes) });
      process.stdout.write(`Migration preview: ${bundle.moves.length} moves, ${bundle.writes.length} writes, ${bundle.deletes.length} deletes. No files changed.\n`);
    } else process.stdout.write(applyOperation(root, bundle, { migration: true }) + '\n');
  } else {
    fail('Usage: node tools/project.cjs check|generate|revision|recover|apply|migrate|upgrade');
  }
}

if (require.main === module) {
  try { run(); } catch (error) { console.error(error.message); process.exitCode = 1; }
}

module.exports = { validate, validateIndex, renderGenerated, revision, recover, applyOperation, planUpgrade, diagnoseProject, diagnosticEntry, run, ROOTS };
