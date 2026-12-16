import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { hierarchyRows, editorView, setEditorFlag, reparentElements, translateElements, resizeElement, setInstanceState, alignElements, removeElements } from '../scene-hierarchy.mjs';
import { SceneSerializer, PrefabRegistry, GameElement, GameLog, GameLogLevels } from '../maverick.esm.js';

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

test('corner resize preserves parent-local transform and rejects grid placement', () => {
  const parented = reparentElements(scene(), ['child'], 'root');
  const resized = resizeElement(parented, 'child', 'nw', 10, 5);
  assert.deepEqual(resized.elements[1].pos, { x: 90, y: 35 });
  assert.deepEqual(resized.elements[1].size, { width: 10, height: 15, scale: 1 });
  assert.deepEqual(parented.elements[1].pos, { x: 80, y: 30 }, 'source scene stays unchanged');
  const scaled = structuredClone(parented); scaled.elements[1].size.scale = 2;
  const scaledResize = resizeElement(scaled, 'child', 'se', 20, 10);
  assert.equal(scaledResize.elements[1].size.width, 30);
  assert.equal(scaledResize.elements[1].size.height, 25);
  assert.throws(() => resizeElement(parented, 'child', 'se', Number.NaN, 0), /Invalid resize/);
  const placed = structuredClone(parented); placed.elements[1].gridPlacement = { col: 0, row: 0, quarterTurns: 0 };
  assert.throws(() => resizeElement(placed, 'child', 'se', 10, 10), /Map-placed/);
});

test('prefab instances retain independent checked state overrides and reject unsafe values', t => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'maverick-instance-'));
  t.after(() => { if (!path.resolve(tmp).startsWith(path.resolve(os.tmpdir()) + path.sep)) throw new Error('Unsafe cleanup path'); fs.rmSync(tmp, { recursive: true, force: true }); });
  const root = path.join(tmp, 'instance-game');
  execFileSync(process.execPath, [path.join(repo, 'packages/create-maverick/bin/create-maverick.js'), root], { cwd: repo });
  const relative = 'src/content/scenes/starter.scene.json', file = path.join(root, relative);
  const before = fs.readFileSync(file);
  let data = JSON.parse(before.toString('utf8'));
  data.elements.push({ ...structuredClone(data.elements[0]), name: 'marker-two', pos: { x: 100, y: 100 } });
  const original = structuredClone(data);
  data = setInstanceState(data, 'marker-two', { color: '#ff0000', health: 8, active: true });
  assert.deepEqual(data.elements[0], original.elements[0]);
  assert.deepEqual(data.elements[1].state, { color: '#ff0000', health: 8, active: true });
  assert.throws(() => setInstanceState(data, 'marker-two', JSON.parse('{"__proto__":true}')), /Invalid/);
  assert.throws(() => setInstanceState(data, 'marker-two', { health: Infinity }), /finite/);
  const bundle = { schemaVersion: 2, expectedRevision: revision(root), expectedFiles: { [relative]: crypto.createHash('sha256').update(before).digest('hex') },
    index: JSON.parse(fs.readFileSync(path.join(root, 'maverick.project.json'), 'utf8')),
    writes: [{ path: relative, contentBase64: Buffer.from(JSON.stringify(data, null, 2) + '\n').toString('base64') }], deletes: [] };
  applyOperation(root, bundle);
  assert.equal(validate(root).index.startupSceneId, 'starter');
  const reopened = JSON.parse(fs.readFileSync(file, 'utf8'));
  assert.deepEqual(reopened.elements[1].state, data.elements[1].state);
  assert.notDeepEqual(reopened.elements[0].state, reopened.elements[1].state);
  class InstanceActor extends GameElement { onUpdate() {} onDraw() {} }
  const prefabs = new PrefabRegistry();
  prefabs.register('marker', (logger, config, state) => new InstanceActor(logger, config, state));
  const runtime = SceneSerializer.deserialize(reopened, new GameLog('instance-qa', GameLogLevels.info), prefabs);
  assert.equal(runtime.Elements.get('marker-two').State.health, 8);
  assert.equal(runtime.Elements.get('marker-two').State.color, '#ff0000');
  assert.notEqual(runtime.Elements.get('marker').State.health, 8);
  const reset = setInstanceState(reopened, 'marker-two', {});
  assert.deepEqual(reset.elements[1].state, {});
});
