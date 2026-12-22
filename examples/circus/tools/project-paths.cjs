'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { fail } = require('./project-data.cjs');

const ROOTS = Object.freeze({
  scene: 'scenes', object: 'objects', spritesheet: 'spritesheets',
  animation: 'animations', sound: 'audio', font: 'fonts', ui: 'ui', map: 'maps', behavior: 'behaviors',
});
const LEGACY_ROOTS = Object.freeze([
  'assets', 'public/assets', 'content',
  'src/scene', 'src/scenes', 'src/objects', 'src/spritesheets',
  'src/animations', 'src/audio', 'src/fonts', 'src/ui', 'src/systems', 'src/maps', 'src/behaviors',
]);
const INDEX = 'maverick.project.json';
const GENERATED = 'src/generated/registerProject.ts';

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

module.exports = { ROOTS, LEGACY_ROOTS, INDEX, GENERATED, lstatIfExists, assertNoSymlinkSegments, canonical };
