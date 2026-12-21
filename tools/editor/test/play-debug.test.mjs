import assert from 'node:assert/strict';
import {test} from 'node:test';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import ts from 'typescript';
import {prepareProbe} from '../../../packages/create-maverick/template/tools/editor/play-debug.cjs';
import {attachSceneBreakpoints, snapshotLocals} from '../play-breakpoints.mjs';

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'maverick-probe-'));
  t.after(() => fs.rmSync(root, {recursive: true, force: true}));
  const source = [
    'function update(score: number) {',
    '  const player = { health: 2, get hidden() { throw new Error() } };',
    '  const { health } = player;',
    '  if (score > 0)',
    '    player.health -= score;',
    '  return player.health;',
    '}',
  ].join('\n');
  fs.mkdirSync(path.join(root, 'src/game'), {recursive: true});
  const input = {projectId: 'sample', path: 'src/game/MyGame.ts', source, line: 5};
  fs.writeFileSync(path.join(root, input.path), source);
  const probe = changes => prepareProbe(root, {projectId: 'sample'}, {...input,...changes}, ts);
  return {probe,root,input};
}

test('source probes capture destructured locals and parameters before a statement, pause once after the frame', t => {
  const {probe, root, input} = fixture(t);
  const instrumented = probe({});
  assert.doesNotMatch(instrumented.code, /debugger;/);
  assert.match(probe({devtools: true}).code, /debugger;/);
  const code = ts.transpile(instrumented.code, {target: ts.ScriptTarget.ES2022});
  const update = Function(code + '\nreturn update;')();
  const events = [];
  const game = { step(n) { const result = update(n); update(n); events.push('frame'); return result; } };
  const dispose = attachSceneBreakpoints(game, [], () => false, () => assert.fail(), hit => events.push(hit));
  assert.equal(game.step(0), 2);
  assert.equal(game.step(1), 1);
  assert.equal(events.length, 3);
  assert.deepEqual(events.slice(0,2), ['frame','frame']);
  assert.equal(events[2].line, 5);
  assert.ok(events[2].locals.includes('score = 1'));
  assert.ok(events[2].locals.includes('health = 2'));
  assert.ok(events[2].locals.includes('player = {health: 2, hidden: [accessor]}'));
  assert.equal(globalThis.__maverickPlayLine, undefined);
  dispose();
  assert.equal(game.step(2), 0);
  assert.equal(events.length, 4);
  assert.equal(fs.readFileSync(path.join(root, input.path),'utf8'), input.source);
});

test('rejects stale, foreign, non-executable and non-authored breakpoint requests', t => {
  const {probe} = fixture(t);
  assert.equal(probe({clear:true}), null);
  assert.throws(() => probe({projectId:'other'}), /another project/);
  assert.throws(() => probe({source:'edited'}), /Source changed/);
  assert.throws(() => probe({path:'../game.ts'}), /authored/);
  assert.throws(() => probe({line:7}), /executable/);
  assert.throws(() => probe({line:0}), /Invalid/);
});

test('snapshots avoid accessors and cycles and restore the active hook on failure', () => {
  let reads = 0;
  const obj = {get secret() { reads++; return 42; }};
  obj.self = obj;
  assert.deepEqual(snapshotLocals([['obj',()=>obj]]), ['obj = {secret: [accessor], self: [object]}']);
  assert.equal(reads, 0);
  const game = {step() {throw new Error('application error');}};
  const restore = attachSceneBreakpoints(game,[],()=>false,()=>{},()=>{});
  assert.throws(() => game.step(),/application error/);
  assert.equal(globalThis.__maverickPlayLine, undefined);
  restore();
});
