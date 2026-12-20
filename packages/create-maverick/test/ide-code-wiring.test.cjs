'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const ts = require('typescript');
const { wireInputSignal } = require('../template/tools/editor/ide-code-wiring.cjs');

test('Code Studio stages one checked input-to-visual-signal hook in authored scene code', t => {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'maverick-code-wiring-'));
  t.after(() => { if (!path.resolve(parent).startsWith(path.resolve(os.tmpdir()) + path.sep)) throw new Error('Unsafe cleanup'); fs.rmSync(parent, { recursive: true, force: true }); });
  const root = path.join(parent, 'game');
  execFileSync(process.execPath, [path.join(__dirname, '../bin/create-maverick.js'), root], { cwd: path.join(__dirname, '../../..') });
  const index = JSON.parse(fs.readFileSync(path.join(root, 'maverick.project.json'), 'utf8'));
  index.schemaVersion = 6;
  index.resources.find(item => item.kind === 'scene').behaviorIds = ['input-rules'];
  index.resources.push({ kind: 'behavior', id: 'input-rules', format: 'maverick-behavior-v1', data: 'src/content/behaviors/input-rules.behavior.json' });
  fs.mkdirSync(path.join(root, 'src/content/behaviors'), { recursive: true });
  fs.writeFileSync(path.join(root, 'src/content/behaviors/input-rules.behavior.json'), JSON.stringify({ schemaVersion: 1, id: 'input-rules', variables: [], requiredExtensions: [], rules: [
    { id: 'start', event: { kind: 'signal', id: 'start-game' }, conditions: [], actions: [] },
  ] }));
  const relative = 'src/content/scenes/StarterScene.ts';
  const original = fs.readFileSync(path.join(root, relative), 'utf8');
  const request = { projectId: index.projectId, path: relative, source: original, behaviorId: 'input-rules', signalId: 'start-game', inputAction: 'confirm' };
  const staged = wireInputSignal(root, index, request, ts);
  assert.equal(staged.inserted, true);
  assert.match(staged.source, /onUpdate\(game: Game/);
  assert.match(staged.source, /isActionJustPressed\("confirm"\).*emit\("start-game"\)/);
  assert.equal(ts.createSourceFile(relative, staged.source, ts.ScriptTarget.Latest, true).parseDiagnostics.length, 0);
  assert.deepEqual(wireInputSignal(root, index, { ...request, source: staged.source }, ts), { source: staged.source, inserted: false });
  const singleQuoted = original.replace('super.onUpdate(game, dt);', "super.onUpdate(game, dt);\n    if (game.Input.isActionJustPressed('confirm')) this.getVisualBehavior('input-rules')?.emit('start-game');");
  assert.equal(wireInputSignal(root, index, { ...request, source: singleQuoted }, ts).inserted, false);
  const noUpdate = "import { Scene } from '@morvillestudios/maverick';\nexport class StarterScene extends Scene { constructor(logger: any) { super(logger, { id: 'starter' }); } }\n";
  const addedMethod = wireInputSignal(root, index, { ...request, source: noUpdate }, ts);
  assert.match(addedMethod.source, /onUpdate\(game: import\('@morvillestudios\/maverick'\)\.Game/);
  assert.equal(ts.createSourceFile(relative, addedMethod.source, ts.ScriptTarget.Latest, true).parseDiagnostics.length, 0);
  assert.equal(fs.readFileSync(path.join(root, relative), 'utf8'), original, 'staging must not write the project');
  assert.throws(() => wireInputSignal(root, index, { ...request, projectId: 'foreign' }, ts), /this schema v6/);
  assert.throws(() => wireInputSignal(root, index, { ...request, path: 'src/generated/registerProject.ts' }, ts), /authored scene script/);
  assert.throws(() => wireInputSignal(root, index, { ...request, signalId: 'unknown' }, ts), /matching signal/);
  assert.throws(() => wireInputSignal(root, index, { ...request, inputAction: 'unbound' }, ts), /not bound/);
});
