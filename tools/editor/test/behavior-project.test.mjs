import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { openBehaviorProject, readManagedBehavior, createBehaviorBundle } from '../behavior-project.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const require = createRequire(import.meta.url);
const { applyOperation, planUpgrade, validate, renderGenerated } = require('../../../packages/create-maverick/lib/project.cjs');
function folder(root) {
  return {
    async getDirectoryHandle(name) { return folder(path.join(root, name)); },
    async getFileHandle(name) { return { async getFile() {
      const bytes = fs.readFileSync(path.join(root, name));
      return { async arrayBuffer() { return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength); } };
    } }; },
  };
}
function fixture(t) {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'maverick-behavior-editor-'));
  const root = path.join(parent, 'game');
  t.after(() => { if (!path.resolve(parent).startsWith(path.resolve(os.tmpdir()) + path.sep)) throw new Error('Unsafe fixture cleanup'); fs.rmSync(parent, { recursive: true, force: true }); });
  execFileSync(process.execPath, [path.join(repo, 'packages/create-maverick/bin/create-maverick.js'), root, '--template', 'blank'], { cwd: repo });
  while (validate(root).index.schemaVersion < 6) applyOperation(root, planUpgrade(root), { upgrade: true });
  return root;
}
const sample = () => ({ schemaVersion: 1, id: 'score',
  variables: [{ id: 'points', type: 'number', initial: 0, scope: 'save' }], requiredExtensions: [],
  rules: [{ id: 'collect', event: { kind: 'signal', id: 'coin' }, conditions: [], actions: [{ kind: 'add', variable: 'points', value: 1 }] }],
});

test('Behavior Studio creates, attaches, reopens and edits checked v6 resources', async t => {
  const root = fixture(t);
  let project = await openBehaviorProject(folder(root));
  assert.equal(project.index.schemaVersion, 6);
  applyOperation(root, createBehaviorBundle(project, sample(), 'starter'));
  project = await openBehaviorProject(folder(root));
  const read = await readManagedBehavior(project, 'score');
  assert.equal(read.program.rules[0].id, 'collect');
  assert.deepEqual(project.index.resources.find(item => item.kind === 'scene' && item.id === 'starter').behaviorIds, ['score']);
  const edit = structuredClone(read.program); edit.rules[0].actions[0].value = 2;
  applyOperation(root, createBehaviorBundle(project, edit, 'starter'));
  assert.equal((await readManagedBehavior(await openBehaviorProject(folder(root)), 'score')).program.rules[0].actions[0].value, 2);
});

test('Behavior Studio rejects invalid graph data and stale writes without changing project files', async t => {
  const root = fixture(t);
  const project = await openBehaviorProject(folder(root));
  const invalid = sample(); invalid.rules[0].actions[0].value = 'many';
  assert.throws(() => createBehaviorBundle(project, invalid, 'starter'), /add requires/);
  assert.throws(() => createBehaviorBundle(project, sample(), 'missing'), /Unknown scene/);
  applyOperation(root, createBehaviorBundle(project, sample(), 'starter'));
  const reopened = await openBehaviorProject(folder(root));
  await readManagedBehavior(reopened, 'score');
  const bundle = createBehaviorBundle(reopened, sample(), 'starter');
  fs.writeFileSync(path.join(root, 'src/content/behaviors/score.behavior.json'), JSON.stringify({ ...sample(), rules: [] }));
  assert.throws(() => applyOperation(root, bundle), /Project file changed/);
});

test('Behavior Studio checks and reopens an object-instance attachment', async t => {
  const root = fixture(t);
  const indexPath = path.join(root, 'maverick.project.json');
  const scenePath = path.join(root, 'src/content/scenes/starter.scene.json');
  const objectPath = path.join(root, 'src/content/objects/actor.object.json');
  const index = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
  index.resources.push({ kind: 'object', id: 'actor', format: 'maverick-object-v1',
    data: 'src/content/objects/actor.object.json', visualFactory: true });
  fs.mkdirSync(path.dirname(objectPath), { recursive: true });
  fs.writeFileSync(objectPath, JSON.stringify({ schemaVersion: 1, id: 'actor', footprint: [
    { dx: 0, dy: 0, solid: true, interaction: false },
  ] }));
  const scene = JSON.parse(fs.readFileSync(scenePath, 'utf8'));
  scene.elements.push({ name: 'hero', type: 'actor', pos: { x: 0, y: 0 },
    size: { width: 16, height: 16, scale: 1 }, zIndex: 0 });
  fs.writeFileSync(scenePath, JSON.stringify(scene));
  fs.writeFileSync(indexPath, JSON.stringify(index));
  fs.writeFileSync(path.join(root, 'src/generated/registerProject.ts'), renderGenerated(index));
  const project = await openBehaviorProject(folder(root));
  assert.throws(() => createBehaviorBundle(project, sample(), 'starter', 'missing'), /Unknown scene object/);
  applyOperation(root, createBehaviorBundle(project, sample(), 'starter', 'hero'));
  const reopened = await openBehaviorProject(folder(root));
  assert.deepEqual(reopened.sceneData.get('starter').elements[0].behaviorIds, ['score']);
  assert.equal((await readManagedBehavior(reopened, 'score')).program.id, 'score');
  assert.equal(reopened.index.resources.find(item => item.kind === 'scene' && item.id === 'starter').behaviorIds, undefined);
});
