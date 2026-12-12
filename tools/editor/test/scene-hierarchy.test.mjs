import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { hierarchyRows, editorView, setEditorFlag, reparentElements, translateElements, alignElements, removeElements } from '../scene-hierarchy.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const require = createRequire(import.meta.url);
const { validate, revision, applyOperation } = require('../../../packages/create-maverick/lib/project.cjs');
const element = (name, x, y, parent) => ({ name, type: 'marker', ...(parent ? { parent } : {}), pos: { x, y }, size: { width: 20, height: 20, scale: 1 }, zIndex: 0, state: {} });
const scene = () => ({ version: 2, id: 'starter', elements: [element('root', 100, 50), element('child', 180, 80), element('third', 220, 110)] });

test('hierarchy parenting preserves world positions, alignment and group movement', () => {
  const parented = reparentElements(scene(), ['child'], 'root');
  assert.deepEqual(parented.elements[1].pos, { x: 80, y: 30 });
  assert.equal(parented.elements[1].parent, 'root');
  assert.deepEqual(hierarchyRows(parented).map(row => [row.name, row.depth]), [['root', 0], ['child', 1], ['third', 0]]);
  const moved = translateElements(parented, ['root', 'child'], 15, 7);
  assert.deepEqual(moved.elements[0].pos, { x: 115, y: 57 });
  assert.deepEqual(moved.elements[1].pos, { x: 80, y: 30 }, 'selected child must not move twice');
  const aligned = alignElements(parented, ['root', 'child', 'third'], 'x', 'start');
  assert.equal(aligned.elements[0].pos.x, 100);
  assert.equal(aligned.elements[1].pos.x, 0);
  assert.equal(aligned.elements[2].pos.x, 100);
  const unparented = reparentElements(parented, ['child'], null);
  assert.deepEqual(unparented.elements[1].pos, { x: 180, y: 80 });
  assert.equal(unparented.elements[1].parent, undefined);
  assert.throws(() => reparentElements(parented, ['root'], 'child'), /cycle/);
  assert.throws(() => reparentElements(parented, ['third'], 'missing'), /Unknown parent/);
  assert.throws(() => translateElements({ ...scene(), elements: [{ ...element('placed', 0, 0), gridPlacement: { col: 0, row: 0, quarterTurns: 0 } }] }, ['placed'], 1, 0), /Map-placed/);
});

test('editor-only lock/hide metadata survives checked save and deleting a parent clears descendants', t => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'maverick-hierarchy-'));
  t.after(() => { if (!path.resolve(tmp).startsWith(path.resolve(os.tmpdir()) + path.sep)) throw new Error('Unsafe cleanup path'); fs.rmSync(tmp, { recursive: true, force: true }); });
  const root = path.join(tmp, 'hierarchy-game');
  execFileSync(process.execPath, [path.join(repo, 'packages/create-maverick/bin/create-maverick.js'), root], { cwd: repo });
  const relative = 'src/content/scenes/starter.scene.json';
  const file = path.join(root, relative);
  const before = fs.readFileSync(file);
  let data = JSON.parse(before.toString('utf8'));
  data.elements = [element('root', 100, 50), element('child', 180, 80)];
  data = reparentElements(data, ['child'], 'root');
  data = setEditorFlag(data, ['child'], 'locked', true);
  data = setEditorFlag(data, ['root'], 'hidden', true);
  const bundle = { schemaVersion: 2, expectedRevision: revision(root), expectedFiles: { [relative]: crypto.createHash('sha256').update(before).digest('hex') },
    index: JSON.parse(fs.readFileSync(path.join(root, 'maverick.project.json'), 'utf8')),
    writes: [{ path: relative, contentBase64: Buffer.from(JSON.stringify(data, null, 2) + '\n').toString('base64') }], deletes: [] };
  applyOperation(root, bundle);
  assert.equal(validate(root).index.startupSceneId, 'starter');
  const reopened = JSON.parse(fs.readFileSync(file, 'utf8'));
  assert.deepEqual([...editorView(reopened).locked], ['child']);
  assert.deepEqual([...editorView(reopened).hidden], ['root']);
  assert.equal(reopened.elements[1].parent, 'root');
  const removed = removeElements(reopened, ['root']);
  assert.deepEqual(removed.elements, []);
  assert.deepEqual([...editorView(removed).locked], []);
  assert.deepEqual([...editorView(removed).hidden], []);
});
