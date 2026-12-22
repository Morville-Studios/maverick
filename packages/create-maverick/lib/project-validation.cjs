'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { fail, isValidTsIdentifier } = require('./project-data.cjs');
const { projectLoading, renderGenerated } = require('./project-generation.cjs');
const { ROOTS, LEGACY_ROOTS, GENERATED, lstatIfExists, assertNoSymlinkSegments, canonical } = require('./project-paths.cjs');
const { validateScene, validateBehaviors } = require('./project-scenes.cjs');
const { validateMedia } = require('./project-media.cjs');

function validateResources(root, index, options) {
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
    if (item.kind === 'scene' && item.data) validateScene(root, index, item, options);
    if (!item.data && !item.script && !item.asset) fail(`${key}: no files`);
  }
  return files;
}

function scanContent(root, files, options) {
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
  assertNoSymlinkSegments(root, 'src/content', 'content');
  scan(contentRoot);
  function hasFile(directory) {
    if (!fs.existsSync(directory)) return false;
    return fs.readdirSync(directory, { withFileTypes: true }).some(entry => entry.isDirectory() ? hasFile(path.join(directory, entry.name)) : true);
  }
  for (const oldRoot of LEGACY_ROOTS) {
    const directory = path.join(root, oldRoot);
    if (hasFile(directory)) fail(`Legacy authoring root remains: ${oldRoot}`);
  }
}

function validateIndex(root, index, options = {}) {
  if (!index || typeof index !== 'object') fail('Invalid project index');
  if (![1, 2, 3, 4, 5, 6].includes(index.schemaVersion)) fail(`Unsupported project schema ${String(index.schemaVersion)}; use an explicit migration.`);
  if (typeof index.projectId !== 'string' || !/^[a-z][a-z0-9-]*$/.test(index.projectId)) fail('Invalid projectId');
  if (!Array.isArray(index.resources)) fail('resources must be an array');
  if (index.schemaVersion >= 2 && (typeof index.startupSceneId !== 'string' || !index.resources.some(item => item.kind === 'scene' && item.id === index.startupSceneId))) fail('startupSceneId must reference an indexed scene');
  if (index.loading !== undefined) projectLoading(index);
  const files = validateResources(root, index, options);
  if (index.schemaVersion >= 6) validateBehaviors(root, index, options);
  validateMedia(root, index, options);
  if (!options.skipScan) scanContent(root, files, options);
  const generated = renderGenerated(index);
  if (!options.skipGenerated) {
    assertNoSymlinkSegments(root, GENERATED, 'generated');
    const generatedPath = path.join(root, GENERATED);
    if (!fs.existsSync(generatedPath) || fs.readFileSync(generatedPath, 'utf8') !== generated) fail(`${GENERATED} is stale; run npm run generate:project`);
  }
  return { index, generated };
}

module.exports = { validateIndex };
