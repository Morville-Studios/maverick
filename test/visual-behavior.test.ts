import test from 'node:test';
import assert from 'node:assert/strict';
import { VisualBehaviorProgram, VisualBehaviorRunner, VisualBehaviorSnapshot, VisualExtension } from '../src/VisualBehavior';
import { Game } from '../src/Game';
import { Scene } from '../src/Scene';
import { ManagedVisualElement } from '../src/ManagedVisualElement';
import { createVisualSceneHost } from '../src/VisualSceneHost';
import { ManagedVisualScene } from '../src/ManagedVisualScene';
import { UIButton, UILabel } from '../src/UI';
import { SaveManager } from '../src/PersistenceAndAssets';
import { PrefabRegistry } from '../src/Scene';
import { SceneSerializer } from '../src/SceneSerializer';
import { GameElement } from '../src/GameElement';
import type { FrameSheet } from '../src/FrameAnimation';

const program = (): VisualBehaviorProgram => ({
  schemaVersion: 1, id: 'stage-rules',
  variables: [
    { id: 'score', type: 'number', initial: 0, scope: 'save' },
    { id: 'phase', type: 'string', initial: 'idle', scope: 'scene' },
  ],
  rules: [
    { id: 'start', event: { kind: 'enter' }, conditions: [], actions: [{ kind: 'set', variable: 'phase', value: 'ready' }] },
    { id: 'hit', event: { kind: 'signal', id: 'target-hit' }, conditions: [{ variable: 'phase', operator: 'eq', value: 'ready' }],
      actions: [{ kind: 'add', variable: 'score', value: 10 }, { kind: 'extension', id: 'show-score', args: { label: 'Score' } }] },
    { id: 'advance', event: { kind: 'tick' }, conditions: [{ variable: 'score', operator: 'gte', value: 20 }],
      actions: [{ kind: 'set', variable: 'phase', value: 'clear' }] },
  ],
});

test('visual behavior queues signals, runs ordered rules on fixed ticks and restores save state', () => {
  const shown: Array<[string, number, number]> = [];
  const extensions: Record<string, VisualExtension> = {
    'show-score': { parameters: { label: 'string' }, run(context, args) {
      shown.push([args.label as string, context.get('score') as number, context.deltaSeconds]);
    } },
  };
  const runner = new VisualBehaviorRunner(program(), extensions);
  runner.enter();
  runner.tick(1 / 60);
  assert.equal(runner.get('phase'), 'ready');
  runner.emit('target-hit');
  assert.equal(runner.get('score'), 0, 'external signals do not reenter rules immediately');
  runner.tick(1 / 60);
  assert.equal(runner.get('score'), 10);
  runner.emit('target-hit');
  runner.tick(1 / 60);
  assert.equal(runner.get('score'), 20);
  assert.equal(runner.get('phase'), 'clear');
  assert.deepEqual(shown, [['Score', 10, 0], ['Score', 20, 0]]);
  const saved = runner.snapshot();
  runner.leave();
  runner.enter();
  runner.tick(1 / 60);
  assert.equal(runner.get('phase'), 'clear', 'saved score can drive an enter-time tick after scene reset');
  const other = new VisualBehaviorRunner(program(), extensions);
  other.restore(saved);
  assert.equal(other.get('score'), 20);
  assert.equal(other.get('phase'), 'idle');
  assert.deepEqual(saved, { schemaVersion: 1, programId: 'stage-rules', variables: { score: 20 } });
});

test('visual behavior rejects signal cycles and stops work on leave/dispose', () => {
  const cyclic: VisualBehaviorProgram = { schemaVersion: 1, id: 'loop', variables: [], rules: [
    { id: 'echo', event: { kind: 'signal', id: 'again' }, conditions: [], actions: [{ kind: 'emit', signal: 'again' }] },
  ] };
  assert.throws(() => new VisualBehaviorRunner(cyclic), /signal cycle involving again/);
  const runner = new VisualBehaviorRunner(program(), { 'show-score': { parameters: { label: 'string' }, run() {} } });
  runner.enter();
  runner.tick(1 / 60);
  runner.leave();
  runner.emit('target-hit');
  runner.tick(1 / 60);
  assert.equal(runner.get('score'), 0);
  runner.dispose();
  assert.throws(() => runner.enter(), /disposed/);
  assert.equal(runner.IsDisposed, true);
});

test('visual exit rules run once before scene state clears and cannot start another transition', () => {
  const saves: VisualBehaviorSnapshot[] = [];
  const data: VisualBehaviorProgram = { schemaVersion: 1, id: 'exit-state',
    variables: [{ id: 'visits', type: 'number', initial: 0, scope: 'save' }], rules: [
      { id: 'leave', event: { kind: 'exit' }, conditions: [], actions: [
        { kind: 'add', variable: 'visits', value: 1 }, { kind: 'save-state', slot: 'slot-1' },
      ] },
    ] };
  const runner = new VisualBehaviorRunner(data, {}, { saveState(_slot, snapshot) { saves.push(snapshot); } });
  runner.enter(); runner.tick(0); runner.leave(); runner.leave();
  assert.equal(runner.get('visits'), 1); assert.equal(saves.length, 1);
  assert.equal(saves[0].variables.visits, 1);
  runner.enter(); runner.leave(); assert.equal(runner.get('visits'), 2);
  runner.dispose(); assert.equal(saves.length, 2);
  assert.throws(() => new VisualBehaviorRunner({ ...data, rules: [
    { id: 'bad', event: { kind: 'exit' }, conditions: [], actions: [{ kind: 'switch-scene', scene: 'next' }] },
  ] }), /exit cannot switch scenes/);
});

test('signals emitted by a rule run on the next fixed tick', () => {
  const data: VisualBehaviorProgram = { schemaVersion: 1, id: 'deferred',
    variables: [{ id: 'count', type: 'number', initial: 0, scope: 'scene' }],
    rules: [
      { id: 'send', event: { kind: 'signal', id: 'first' }, conditions: [], actions: [{ kind: 'emit', signal: 'second' }] },
      { id: 'receive', event: { kind: 'signal', id: 'second' }, conditions: [], actions: [{ kind: 'add', variable: 'count', value: 1 }] },
    ] };
  const runner = new VisualBehaviorRunner(data);
  runner.enter();
  runner.emit('first');
  runner.tick(1 / 60);
  assert.equal(runner.get('count'), 0);
  runner.tick(1 / 60);
  assert.equal(runner.get('count'), 1);
});

test('visual grid actions step an actor and defer a successful interaction signal', () => {
  const calls: string[] = [];
  const data: VisualBehaviorProgram = { schemaVersion: 1, id: 'market',
    variables: [{ id: 'supplies', type: 'number', initial: 0, scope: 'save' }], rules: [
      { id: 'step', event: { kind: 'signal', id: 'go-east' }, conditions: [],
        actions: [{ kind: 'move-grid-object', object: 'hero', dc: 1, dr: 0 }] },
      { id: 'shop', event: { kind: 'signal', id: 'visit' }, conditions: [],
        actions: [{ kind: 'interact-grid', actor: 'hero', target: 'shop', signal: 'collected' }] },
      { id: 'award', event: { kind: 'signal', id: 'collected' }, conditions: [],
        actions: [{ kind: 'add', variable: 'supplies', value: 1 }] },
    ] };
  let near = false;
  const runner = new VisualBehaviorRunner(data, {}, {
    moveGridObject(name, dc, dr) { calls.push(`${name}:${dc},${dr}`); near = true; return true; },
    interactGrid(actor, target) { calls.push(`${actor}->${target}`); return near; },
  });
  runner.enter(); runner.tick(0);
  runner.emit('visit'); runner.tick(1 / 60); runner.tick(1 / 60);
  assert.equal(runner.get('supplies'), 0, 'distant interaction has no award');
  runner.emit('go-east'); runner.tick(1 / 60);
  runner.emit('visit'); runner.tick(1 / 60);
  assert.equal(runner.get('supplies'), 0, 'interaction signal waits for the next step');
  runner.tick(1 / 60); assert.equal(runner.get('supplies'), 1);
  assert.deepEqual(calls, ['hero->shop', 'hero:1,0', 'hero->shop']);
  assert.throws(() => new VisualBehaviorRunner({ ...data, rules: [
    { ...data.rules[0], actions: [{ kind: 'move-grid-object', object: 'hero', dc: 1, dr: 1 }] },
  ] }, {}, { moveGridObject() { return true; } }), /one cardinal cell/);
});

test('visual timeline samples fixed-step object tracks, defers cues and stops on exit', () => {
  const values: number[] = [];
  const data: VisualBehaviorProgram = { schemaVersion: 1, id: 'cutscene',
    variables: [{ id: 'phase', type: 'string', initial: 'idle', scope: 'scene' }],
    timelines: [{ id: 'walk-in', duration: 1, loop: false,
      tracks: [{ object: 'hero', property: 'x', keyframes: [{ time: 0, value: 0 }, { time: 1, value: 100 }] }],
      cues: [{ time: 0.5, signal: 'halfway' }] }],
    rules: [
      { id: 'start', event: { kind: 'enter' }, conditions: [], actions: [{ kind: 'play-timeline', timeline: 'walk-in' }] },
      { id: 'half', event: { kind: 'signal', id: 'halfway' }, conditions: [], actions: [{ kind: 'set', variable: 'phase', value: 'ready' }] },
      { id: 'halt', event: { kind: 'signal', id: 'halt' }, conditions: [], actions: [{ kind: 'stop-timeline', timeline: 'walk-in' }] },
    ] };
  const runner = new VisualBehaviorRunner(data, {}, { setTimelineProperty(name, property, value) {
    assert.equal(name, 'hero'); assert.equal(property, 'x'); values.push(value);
  } });
  runner.enter(); runner.tick(0);
  runner.tick(0.25); assert.equal(values.at(-1), 25);
  runner.tick(0.25); assert.equal(values.at(-1), 50);
  assert.equal(runner.get('phase'), 'idle', 'cue signal runs on the next tick');
  runner.tick(0); assert.equal(runner.get('phase'), 'ready');
  runner.emit('halt'); runner.tick(0);
  runner.tick(0.25); assert.equal(values.at(-1), 50);
  runner.leave(); runner.tick(1); assert.equal(values.at(-1), 50);
  runner.enter(); runner.tick(0); runner.tick(0.5); assert.equal(values.at(-1), 50);
  assert.equal(runner.get('phase'), 'idle');
  const invalid = structuredClone(data);
  invalid.timelines![0].tracks[0].keyframes[1].time = 0;
  assert.throws(() => new VisualBehaviorRunner(invalid, {}, { setTimelineProperty() {} }), /invalid keyframe/);
});

test('visual behavior rejects invalid values and unknown extensions before executing', () => {
  const data = program();
  assert.throws(() => new VisualBehaviorRunner(data), /missing extension show-score/);
  const extension: VisualExtension = { parameters: { label: 'string' }, run() {} };
  data.rules[1].actions[1] = { kind: 'extension', id: 'show-score', args: { label: 1 } };
  assert.throws(() => new VisualBehaviorRunner(data, { 'show-score': extension }), /wrong type/);
  data.rules[1].actions[1] = { kind: 'extension', id: 'show-score', args: { label: 'Score' } };
  const runner = new VisualBehaviorRunner(data, { 'show-score': extension });
  assert.throws(() => runner.restore({ schemaVersion: 1, programId: 'stage-rules', variables: { score: 'bad' } }), /must be number/);
  runner.enter();
  assert.throws(() => runner.tick(-1), /invalid fixed delta/);
});

test('declared extension contracts match runtime handlers before scene activation', () => {
  const data = program();
  data.requiredExtensions = [{ id: 'show-score', parameters: { label: 'string' } }];
  const good: VisualExtension = { parameters: { label: 'string' }, run() {} };
  assert.throws(() => new VisualBehaviorRunner(data), /missing or incompatible extension show-score/);
  assert.throws(() => new VisualBehaviorRunner(data, { 'show-score': { parameters: { label: 'number' }, run() {} } }), /missing or incompatible extension show-score/);
  assert.doesNotThrow(() => new VisualBehaviorRunner(data, { 'show-score': good }));
  data.requiredExtensions = [];
  assert.throws(() => new VisualBehaviorRunner(data, { 'show-score': good }), /undeclared extension show-score/);
});

test('a failing typed extension stops the active graph and names its rule', () => {
  const data: VisualBehaviorProgram = { schemaVersion: 1, id: 'broken', variables: [], rules: [
    { id: 'explode', event: { kind: 'tick' }, conditions: [], actions: [
      { kind: 'extension', id: 'custom', args: { note: 'test' } },
    ] },
  ] };
  const runner = new VisualBehaviorRunner(data, { custom: { parameters: { note: 'string' }, run() { throw new Error('failed'); } } });
  runner.enter();
  assert.throws(() => runner.tick(1 / 60), /broken\/explode: failed/);
  assert.equal(runner.IsActive, false);
});

const tickProgram = (name: string): VisualBehaviorProgram => ({
  schemaVersion: 1, id: name,
  variables: [{ id: 'ticks', type: 'number', initial: 0, scope: 'scene' }],
  rules: [{ id: 'count', event: { kind: 'tick' }, conditions: [], actions: [{ kind: 'add', variable: 'ticks', value: 1 }] }],
});

test('Game.step runs scene visual rules even when game and scene override onUpdate', () => {
  class CustomGame extends Game {
    codeTicks = 0;
    onReady(): void {}
    onDisengaged(): void {}
    onUpdate(): void { this.codeTicks++; }
    onDraw(): void {}
  }
  class CustomScene extends Scene { onUpdate(): void {} }
  const game = new CustomGame({ name: 'VisualHook', viewport: { fps: 60 } });
  const scene = new CustomScene(game.Logger, { id: 'level' });
  const runner = new VisualBehaviorRunner(tickProgram('level-rules'));
  scene.addVisualBehavior(runner);
  game.Scenes.add(scene);
  game.Scenes.switchTo('level', game);
  game.start();
  game.step(1 / 60);
  assert.equal(runner.get('ticks'), 1);
  assert.equal(game.codeTicks, 1);
  game.pause();
  game.step(1 / 60);
  assert.equal(runner.get('ticks'), 1, 'engine pause halts visual gameplay ticks');
  game.terminate();
  assert.equal(runner.IsActive, false);
  runner.emit('target-hit');
  game.pause();
  game.step(1 / 60);
  assert.equal(runner.get('ticks'), 1, 'terminate deactivates the retained scene runner');
});

test('scene transitions activate visual rules only at the actual midpoint and dispose on removal', () => {
  class TransitionGame extends Game {
    onReady(): void {}
    onDisengaged(): void {}
    onDraw(): void {}
  }
  const game = new TransitionGame({ name: 'VisualTransition', viewport: { fps: 60 } });
  const first = new Scene(game.Logger, { id: 'first' });
  const second = new Scene(game.Logger, { id: 'second' });
  const firstRunner = new VisualBehaviorRunner(tickProgram('first-rules'));
  const secondRunner = new VisualBehaviorRunner(tickProgram('second-rules'));
  first.addVisualBehavior(firstRunner);
  second.addVisualBehavior(secondRunner);
  game.Scenes.add(first);
  game.Scenes.add(second);
  game.Scenes.switchTo('first', game);
  game.start();
  game.Scenes.switchTo('second', game, { duration: 0.2 });
  for (let i = 0; i < 5; i++) game.step(1 / 60);
  assert.equal(game.Scenes.Current?.Id, 'first');
  assert.equal(firstRunner.get('ticks'), 5);
  assert.equal(secondRunner.get('ticks'), 0);
  for (let i = 0; i < 2; i++) game.step(1 / 60);
  assert.equal(game.Scenes.Current?.Id, 'second');
  assert.equal(firstRunner.IsActive, false);
  assert.equal(secondRunner.IsActive, true);
  game.step(1 / 60);
  assert.equal(secondRunner.get('ticks'), 1);
  game.Scenes.remove('second', game);
  assert.equal(secondRunner.IsDisposed, true);
  game.terminate();
});

test('bound input moves a visual object by fixed seconds and scene switch fires once per press', () => {
  class VisualGame extends Game { onReady(): void {} onDisengaged(): void {} onDraw(): void {} }
  const game = new VisualGame({ name: 'VisualInput', viewport: { fps: 60 } });
  game.Input.bindAction('right', ['ArrowRight']);
  game.Input.bindAction('confirm', ['Enter']);
  const first = new Scene(game.Logger, { id: 'first' }), second = new Scene(game.Logger, { id: 'second' });
  const hero = new ManagedVisualElement(game.Logger, { name: 'hero', type: 'visual-hero', pos: { x: 0, y: 0 } });
  first.Elements.add(hero);
  const rules: VisualBehaviorProgram = { schemaVersion: 1, id: 'movement', variables: [], rules: [
    { id: 'walk', event: { kind: 'input', action: 'right', phase: 'pressed' }, conditions: [], actions: [
      { kind: 'move-object', object: 'hero', vx: 120, vy: 0 },
    ] },
    { id: 'next', event: { kind: 'input', action: 'confirm', phase: 'just-pressed' }, conditions: [], actions: [
      { kind: 'switch-scene', scene: 'second' },
    ] },
  ] };
  const runner = new VisualBehaviorRunner(rules, {}, createVisualSceneHost(game, first));
  first.addVisualBehavior(runner); game.Scenes.add(first); game.Scenes.add(second);
  game.Scenes.switchTo('first', game); game.start();
  game.Input.setKeyState('ArrowRight', true);
  game.step(1 / 60); game.step(1 / 60);
  assert.equal(hero.Config.pos?.x, 4);
  game.pause(); game.step(1 / 60);
  assert.equal(hero.Config.pos?.x, 4, 'engine pause stops held-input movement');
  game.pause();
  game.Input.setKeyState('Enter', true);
  game.step(1 / 60);
  assert.equal(game.Scenes.Current?.Id, 'second');
  assert.equal(runner.IsActive, false);
  game.terminate();
});

test('visual gameplay bindings reject missing input actions and host operations', () => {
  const data: VisualBehaviorProgram = { schemaVersion: 1, id: 'bindings', variables: [], rules: [
    { id: 'walk', event: { kind: 'input', action: 'right', phase: 'pressed' }, conditions: [], actions: [
      { kind: 'move-object', object: 'hero', vx: 100, vy: 0 },
    ] },
  ] };
  assert.throws(() => new VisualBehaviorRunner(data), /input rules need an input host/);
  assert.throws(() => new VisualBehaviorRunner(data, {}, { input: { hasAction: () => false, isActionPressed: () => false,
    isActionJustPressed: () => false, isActionJustReleased: () => false } }), /input action right is not bound/);
  assert.throws(() => new VisualBehaviorRunner(data, {}, { input: { hasAction: () => true, isActionPressed: () => false,
    isActionJustPressed: () => false, isActionJustReleased: () => false } }), /move-object needs a scene host/);
});

test('data-only visual scene mounts menu, forwards command and disposes it on scene switch', () => {
  class MenuGame extends Game { onReady(): void {} onDisengaged(): void {} onDraw(): void {} }
  const game = new MenuGame({ name: 'VisualMenu', viewport: { fps: 60 } });
  const title = new ManagedVisualScene(game.Logger, 'title', game, { schemaVersion: 1, id: 'title-ui', nodes: [
    { id: 'start', type: 'button', text: 'Start', command: 'start', bounds: { x: 20, y: 20, width: 80, height: 30 } },
  ] }, ['title-rules']);
  title.addVisualBehavior(new VisualBehaviorRunner({ schemaVersion: 1, id: 'title-rules', variables: [], rules: [
    { id: 'start-game', event: { kind: 'signal', id: 'start' }, conditions: [], actions: [{ kind: 'switch-scene', scene: 'game' }] },
  ] }, {}, createVisualSceneHost(game, title)));
  const level = new Scene(game.Logger, { id: 'game' });
  game.Scenes.add(title); game.Scenes.add(level); game.Scenes.switchTo('title', game); game.start();
  assert.equal(game.UI.has('title-ui/start'), true);
  (game.UI.get('title-ui/start') as UIButton).onClick?.();
  assert.equal(game.Scenes.Current?.Id, 'title', 'UI commands wait for the next fixed step');
  game.step(1 / 60);
  assert.equal(game.Scenes.Current?.Id, 'game');
  assert.equal(game.UI.has('title-ui/start'), false);
  game.Scenes.switchTo('title', game);
  assert.equal(game.UI.has('title-ui/start'), true);
  game.terminate();
  assert.equal(game.UI.has('title-ui/start'), false);
});

test('managed frame contact queues enter, stay and exit after movement and sprite changes', () => {
  class ContactGame extends Game { onReady(): void {} onDisengaged(): void {} onDraw(): void {} }
  const game = new ContactGame({ name: 'VisualContact', viewport: { fps: 60 } });
  game.Input.bindAction('attack', ['x']);
  const scene = new Scene(game.Logger, { id: 'arena' });
  const hero = new ManagedVisualElement(game.Logger, { name: 'hero', type: 'visual-hero', sprite: 'hero/idle',
    pos: { x: 0, y: 0 }, size: { width: 10, height: 10, scale: 1 } });
  const target = new ManagedVisualElement(game.Logger, { name: 'target', type: 'visual-target', sprite: 'target/idle',
    pos: { x: 20, y: 0 }, size: { width: 10, height: 10, scale: 1 } });
  scene.Elements.add(hero); scene.Elements.add(target);
  const sheets: FrameSheet[] = [
    { schemaVersion: 1, id: 'hero', image: { width: 20, height: 10 }, renderScale: 1, frames: [
      { id: 'idle', rect: { x: 0, y: 0, width: 10, height: 10 }, pivot: { x: 0, y: 0 }, regions: [] },
      { id: 'attack', rect: { x: 10, y: 0, width: 10, height: 10 }, pivot: { x: 0, y: 0 },
        regions: [{ id: 'sword', role: 'hit', x: 0, y: 0, width: 10, height: 10 }] },
    ] },
    { schemaVersion: 1, id: 'target', image: { width: 10, height: 10 }, renderScale: 1, frames: [
      { id: 'idle', rect: { x: 0, y: 0, width: 10, height: 10 }, pivot: { x: 0, y: 0 },
        regions: [{ id: 'hurt', role: 'hurt', x: 0, y: 0, width: 10, height: 10 }] },
    ] },
  ];
  const contact = { kind: 'contact' as const, left: 'hero', right: 'target', leftRole: 'hit' as const, rightRole: 'hurt' as const };
  const runner = new VisualBehaviorRunner({ schemaVersion: 1, id: 'combat',
    variables: [{ id: 'score', type: 'number', initial: 0, scope: 'save' }], rules: [
      { id: 'attack', event: { kind: 'input', action: 'attack', phase: 'just-pressed' }, conditions: [],
        actions: [{ kind: 'set-sprite', object: 'hero', frame: 'hero/attack' }] },
      { id: 'idle', event: { kind: 'signal', id: 'end-attack' }, conditions: [],
        actions: [{ kind: 'set-sprite', object: 'hero', frame: 'hero/idle' }] },
      { id: 'hit', event: { ...contact, phase: 'enter' }, conditions: [], actions: [{ kind: 'add', variable: 'score', value: 10 }] },
      { id: 'remain', event: { ...contact, phase: 'stay' }, conditions: [], actions: [{ kind: 'add', variable: 'score', value: 1 }] },
      { id: 'leave', event: { ...contact, phase: 'exit' }, conditions: [], actions: [{ kind: 'add', variable: 'score', value: 100 }] },
    ] }, {}, createVisualSceneHost(game, scene, undefined, sheets));
  scene.addVisualBehavior(runner); game.Scenes.add(scene); game.Scenes.switchTo('arena', game); game.start();
  game.step(1 / 60);
  assert.equal(runner.get('score'), 0, 'idle frame has no hit region');
  hero.Config.pos!.x = 10; // The attack and hurt boxes now touch at one edge.
  game.Input.setKeyState('x', true);
  game.step(1 / 60);
  assert.equal(hero.Config.sprite, 'hero/attack');
  assert.equal(runner.get('score'), 0, 'contact sampled after the update is deferred');
  game.step(1 / 60);
  assert.equal(runner.get('score'), 10);
  game.step(1 / 60);
  assert.equal(runner.get('score'), 11, 'stay fires on a later sample');
  runner.emit('end-attack');
  game.step(1 / 60);
  game.step(1 / 60);
  assert.equal(runner.get('score'), 112, 'exit fires once after the hit frame is removed');
  game.step(1 / 60);
  assert.equal(runner.get('score'), 112);
  hero.Config.sprite = 'hero/attack';
  game.step(1 / 60); // Queue a new enter, then leave before it can run.
  const other = new Scene(game.Logger, { id: 'other' });
  game.Scenes.add(other); game.Scenes.switchTo('other', game);
  game.step(1 / 60);
  assert.equal(runner.get('score'), 112, 'scene exit clears queued contacts');
  game.Scenes.switchTo('arena', game);
  game.pause(); game.step(1 / 60);
  assert.equal(runner.get('score'), 112, 'pause blocks contact sampling');
  game.pause(); game.step(1 / 60); // Sample fresh enter after re-entry.
  game.step(1 / 60);
  assert.equal(runner.get('score'), 122, 're-entry starts with a fresh contact edge');
  game.terminate();
});

test('scene-owned score label follows visual rules and named save slot restores only save variables', () => {
  class ScoreGame extends Game { onReady(): void {} onDisengaged(): void {} onDraw(): void {} }
  const game = new ScoreGame({ name: 'VisualScore', viewport: { fps: 60 } });
  const layout = { schemaVersion: 1 as const, id: 'score-ui', nodes: [
    { id: 'score', type: 'label' as const, text: 'Score: ', variableBinding: 'score-rules.score',
      bounds: { x: 0, y: 0, width: 120, height: 30 } },
    { id: 'hit', type: 'button' as const, text: 'Hit', command: 'hit', bounds: { x: 0, y: 40, width: 80, height: 30 } },
    { id: 'save', type: 'button' as const, text: 'Save', command: 'save', bounds: { x: 80, y: 40, width: 80, height: 30 } },
    { id: 'load', type: 'button' as const, text: 'Load', command: 'load', bounds: { x: 160, y: 40, width: 80, height: 30 } },
  ] };
  const scene = new ManagedVisualScene(game.Logger, 'arena', game, layout, ['score-rules']);
  const saves = new SaveManager('visual-score-test');
  const runner = new VisualBehaviorRunner({ schemaVersion: 1, id: 'score-rules', variables: [
    { id: 'score', type: 'number', initial: 0, scope: 'save' },
    { id: 'phase', type: 'string', initial: 'ready', scope: 'scene' },
  ], rules: [
    { id: 'hit', event: { kind: 'signal', id: 'hit' }, conditions: [], actions: [{ kind: 'add', variable: 'score', value: 10 }] },
    { id: 'save', event: { kind: 'signal', id: 'save' }, conditions: [], actions: [{ kind: 'save-state', slot: 'slot-1' }] },
    { id: 'load', event: { kind: 'signal', id: 'load' }, conditions: [], actions: [{ kind: 'load-state', slot: 'slot-1' }] },
  ] }, {}, createVisualSceneHost(game, scene, undefined, [], saves));
  scene.addVisualBehavior(runner); game.Scenes.add(scene); game.Scenes.switchTo('arena', game); game.start();
  const label = game.UI.get('score-ui/score') as UILabel;
  scene.refreshVisualLabels();
  assert.equal(label.text, 'Score: 0');
  (game.UI.get('score-ui/hit') as UIButton).onClick?.(); game.step(1 / 60);
  scene.refreshVisualLabels();
  assert.equal(label.text, 'Score: 10');
  (game.UI.get('score-ui/save') as UIButton).onClick?.(); game.step(1 / 60);
  assert.deepEqual(saves.load('arena/score-rules/slot-1')?.data, {
    schemaVersion: 1, programId: 'score-rules', variables: { score: 10 },
  });
  runner.set('score', 42); runner.set('phase', 'changed');
  (game.UI.get('score-ui/load') as UIButton).onClick?.(); game.step(1 / 60);
  scene.refreshVisualLabels();
  assert.equal(label.text, 'Score: 10');
  assert.equal(runner.get('phase'), 'changed', 'scene variables are not persisted');
  saves.save('arena/score-rules/slot-1', { schemaVersion: 1, programId: 'score-rules', variables: { score: 'bad' } });
  assert.throws(() => runner.restore(saves.load('arena/score-rules/slot-1')!.data as never), /must be number/);
  assert.equal(runner.get('score'), 10, 'invalid snapshot does not partially change variables');
  game.terminate();
});

test('object-attached visual programs isolate self, variables and saves, then dispose on removal', () => {
  class ObjectGame extends Game { onReady(): void {} onDisengaged(): void {} onDraw(): void {} }
  const game = new ObjectGame({ name: 'ObjectRules', viewport: { fps: 60 } });
  const scene = new Scene(game.Logger, { id: 'field' });
  scene.Elements.add(new ManagedVisualElement(game.Logger, { name: 'first', type: 'actor', behaviorIds: ['actor-rules'] }));
  scene.Elements.add(new ManagedVisualElement(game.Logger, { name: 'second', type: 'actor', behaviorIds: ['actor-rules'] }));
  const program: VisualBehaviorProgram = { schemaVersion: 1, id: 'actor-rules',
    variables: [{ id: 'count', type: 'number', initial: 0, scope: 'save' }], rules: [
      { id: 'score', event: { kind: 'signal', id: 'score' }, conditions: [], actions: [
        { kind: 'add', variable: 'count', value: 1 }, { kind: 'set-sprite', object: 'self', frame: 'actor/active' },
      ] },
      { id: 'save', event: { kind: 'signal', id: 'save' }, conditions: [], actions: [{ kind: 'save-state', slot: 'one' }] },
    ] };
  const saves = new SaveManager('object-rules-test');
  const first = new VisualBehaviorRunner(program, {}, createVisualSceneHost(game, scene, undefined, [], saves, 'first'));
  const second = new VisualBehaviorRunner(program, {}, createVisualSceneHost(game, scene, undefined, [], saves, 'second'));
  scene.addObjectVisualBehavior('first', first); scene.addObjectVisualBehavior('second', second);
  game.Scenes.add(scene); game.Scenes.switchTo('field', game); game.start();
  first.emit('score'); first.emit('save'); game.step(1 / 60);
  assert.equal(first.get('count'), 1); assert.equal(second.get('count'), 0);
  assert.equal(scene.Elements.get('first').Config.sprite, 'actor/active');
  assert.equal(scene.Elements.get('second').Config.sprite, '');
  assert.equal(saves.load<VisualBehaviorSnapshot>('field/first/actor-rules/one')?.data.variables.count, 1);
  assert.equal(saves.load('field/second/actor-rules/one'), null);
  const registry = new PrefabRegistry();
  registry.register('actor', (logger, config, state) => new ManagedVisualElement(logger, config, state));
  const copy = new Scene(game.Logger, { id: 'field' });
  SceneSerializer.populate(copy, SceneSerializer.serialize(scene), registry);
  assert.deepEqual(copy.Elements.get('first').Config.behaviorIds, ['actor-rules']);
  scene.Elements.remove('first'); game.step(1 / 60);
  assert.equal(first.IsDisposed, true);
  assert.equal(scene.getObjectVisualBehavior('first', 'actor-rules'), undefined);
  scene.Elements.add(new ManagedVisualElement(game.Logger, { name: 'first', type: 'actor' }));
  assert.equal(scene.getObjectVisualBehavior('first', 'actor-rules'), undefined, 'same-name replacement does not inherit an old runner');
  assert.equal(second.IsActive, true);
  const other = new Scene(game.Logger, { id: 'other' });
  game.Scenes.add(other); game.Scenes.switchTo('other', game);
  assert.equal(second.IsActive, false);
  game.Scenes.switchTo('field', game);
  assert.equal(second.IsActive, true);
  game.terminate();
  assert.equal(second.IsActive, false);
});

test('play-animation advances managed frames and regions on fixed updates and set-sprite stops it', () => {
  class ClipGame extends Game { onReady(): void {} onDisengaged(): void {} onDraw(): void {} }
  const game = new ClipGame({ name: 'VisualClip', viewport: { fps: 60 } });
  game.Input.bindAction('attack', ['x']);
  const scene = new Scene(game.Logger, { id: 'arena' });
  const hero = new ManagedVisualElement(game.Logger, { name: 'hero', type: 'actor', sprite: 'hero/idle',
    pos: { x: 0, y: 0 }, size: { width: 10, height: 10, scale: 1 } });
  const target = new ManagedVisualElement(game.Logger, { name: 'target', type: 'actor', sprite: 'target/idle',
    pos: { x: 5, y: 0 }, size: { width: 10, height: 10, scale: 1 } });
  scene.Elements.add(hero); scene.Elements.add(target);
  const sheets: FrameSheet[] = [
    { schemaVersion: 1, id: 'hero', image: { width: 30, height: 10 }, renderScale: 1, frames: [
      { id: 'idle', rect: { x: 0, y: 0, width: 10, height: 10 }, pivot: { x: 0, y: 0 }, regions: [] },
      { id: 'windup', rect: { x: 10, y: 0, width: 10, height: 10 }, pivot: { x: 0, y: 0 },
        regions: [{ id: 'body', role: 'body', x: 0, y: 0, width: 10, height: 10 }] },
      { id: 'strike', rect: { x: 20, y: 0, width: 10, height: 10 }, pivot: { x: 0, y: 0 },
        regions: [{ id: 'body', role: 'body', x: 0, y: 0, width: 10, height: 10 },
          { id: 'sword', role: 'hit', x: 0, y: 0, width: 10, height: 10 }] },
    ] },
    { schemaVersion: 1, id: 'target', image: { width: 10, height: 10 }, renderScale: 1, frames: [
      { id: 'idle', rect: { x: 0, y: 0, width: 10, height: 10 }, pivot: { x: 0, y: 0 },
        regions: [{ id: 'hurt', role: 'hurt', x: 0, y: 0, width: 10, height: 10 }] },
    ] },
  ];
  const runner = new VisualBehaviorRunner({ schemaVersion: 1, id: 'clip-rules',
    variables: [{ id: 'hits', type: 'number', initial: 0, scope: 'scene' }], rules: [
      { id: 'attack', event: { kind: 'input', action: 'attack', phase: 'just-pressed' }, conditions: [],
        actions: [{ kind: 'play-animation', object: 'hero', clip: 'attack', restart: true }] },
      { id: 'hit', event: { kind: 'contact', left: 'hero', right: 'target', leftRole: 'hit', rightRole: 'hurt', phase: 'enter' },
        conditions: [], actions: [{ kind: 'add', variable: 'hits', value: 1 }] },
      { id: 'reset', event: { kind: 'signal', id: 'reset' }, conditions: [],
        actions: [{ kind: 'set-sprite', object: 'hero', frame: 'hero/idle' }] },
    ] }, {}, createVisualSceneHost(game, scene, undefined, sheets, undefined, undefined,
    [{ id: 'attack', frames: ['hero/windup', 'hero/strike'], fps: 10, loop: false }]));
  scene.addVisualBehavior(runner); game.Scenes.add(scene); game.Scenes.switchTo('arena', game); game.start();
  game.Input.setKeyState('x', true); game.step(1 / 60);
  assert.equal(hero.Config.sprite, 'hero/windup');
  assert.equal(hero.Config.collisions!.Boxes.length, 1);
  game.pause(); game.step(0.2);
  assert.equal(hero.Config.sprite, 'hero/windup', 'engine pause halts the managed clip');
  game.pause();
  for (let i = 0; i < 10 && String(hero.Config.sprite) !== 'hero/strike'; i++) game.step(1 / 60);
  assert.equal(hero.Config.sprite, 'hero/strike');
  assert.equal(runner.get('hits'), 0);
  game.step(1 / 60);
  assert.equal(runner.get('hits'), 1, 'contact from the newly selected frame runs next tick');
  runner.emit('reset'); game.step(1 / 60);
  assert.equal(hero.Config.sprite, 'hero/idle');
  assert.equal(hero.CurrentManagedClipId, null);
  assert.equal(hero.Config.collisions!.Boxes.length, 0);
  game.terminate();
});

test('visual 2D body lands on an authored frame solid and jumps through fixed-step rules', () => {
  class PhysicsGame extends Game { onReady(): void {} onDisengaged(): void {} onDraw(): void {} }
  const game = new PhysicsGame({ name: 'VisualPhysics', viewport: { fps: 60 } });
  game.Input.bindAction('jump', ['Space']); game.Input.bindAction('right', ['ArrowRight']);
  const scene = new Scene(game.Logger, { id: 'stage' });
  const actor = new ManagedVisualElement(game.Logger, { name: 'actor', type: 'actor', sprite: 'actor/idle',
    pos: { x: 0, y: 0 }, size: { width: 10, height: 10, scale: 1 } });
  const floor = new ManagedVisualElement(game.Logger, { name: 'floor', type: 'floor', sprite: 'floor/solid',
    pos: { x: -20, y: 30 }, size: { width: 100, height: 10, scale: 1 } });
  scene.Elements.add(actor); scene.Elements.add(floor);
  const sheets: FrameSheet[] = [
    { schemaVersion: 1, id: 'actor', image: { width: 10, height: 10 }, renderScale: 1, frames: [
      { id: 'idle', rect: { x: 0, y: 0, width: 10, height: 10 }, pivot: { x: 0, y: 0 },
        regions: [{ id: 'body', role: 'body', x: 0, y: 0, width: 10, height: 10 }] },
    ] },
    { schemaVersion: 1, id: 'floor', image: { width: 100, height: 10 }, renderScale: 1, frames: [
      { id: 'solid', rect: { x: 0, y: 0, width: 100, height: 10 }, pivot: { x: 0, y: 0 },
        regions: [{ id: 'body', role: 'body', x: 0, y: 0, width: 100, height: 10 }] },
    ] },
  ];
  actor.configureManagedFrames(sheets); floor.configureManagedFrames(sheets);
  scene.addVisualPhysics('actor', { gravityY: 500, maxSpeedX: 100 });
  const runner = new VisualBehaviorRunner({ schemaVersion: 1, id: 'platform-rules', variables: [], rules: [
    { id: 'walk', event: { kind: 'input', action: 'right', phase: 'pressed' }, conditions: [],
      actions: [{ kind: 'set-velocity', object: 'actor', axis: 'x', value: 60 }] },
    { id: 'jump', event: { kind: 'input', action: 'jump', phase: 'just-pressed' }, conditions: [],
      actions: [{ kind: 'jump-object', object: 'actor', speed: 180 }] },
  ] }, {}, createVisualSceneHost(game, scene, undefined, sheets));
  scene.addVisualBehavior(runner); game.Scenes.add(scene); game.Scenes.switchTo('stage', game); game.start();
  for (let i = 0; i < 30; i++) game.step(1 / 60);
  assert.equal(scene.getVisualPhysics('actor')?.onFloor, true);
  assert.ok(Math.abs(actor.Config.pos!.y - 20) < 0.1, `landed at ${actor.Config.pos!.y}`);
  game.Input.setKeyState('Space', true); game.Input.setKeyState('ArrowRight', true);
  game.step(1 / 60);
  assert.ok(actor.Config.pos!.y < 20, 'jump moves upward after floor contact');
  assert.ok(actor.Config.pos!.x > 0, 'horizontal velocity is applied in the same fixed step');
  const pausedY = actor.Config.pos!.y;
  game.pause(); game.step(0.2);
  assert.equal(actor.Config.pos!.y, pausedY);
  game.pause(); game.Input.setKeyState('Space', false); game.Input.setKeyState('ArrowRight', false);
  scene.setVisualVelocity('actor', 0);
  for (let i = 0; i < 60; i++) game.step(1 / 60);
  assert.equal(scene.getVisualPhysics('actor')?.onFloor, true, 'body lands again after the jump');
  const other = new Scene(game.Logger, { id: 'other' }); game.Scenes.add(other);
  game.Scenes.switchTo('other', game);
  const lastY = actor.Config.pos!.y; game.step(1 / 60);
  assert.equal(actor.Config.pos!.y, lastY, 'inactive scene does not advance physics');
  game.Scenes.switchTo('stage', game);
  scene.Elements.remove('actor'); game.step(1 / 60);
  assert.equal(scene.getVisualPhysics('actor'), undefined);
  game.terminate();
});

test('visual timers support isolated cooldowns, repeat coalescing and lifecycle reset', () => {
  const cooldown: VisualBehaviorProgram = { schemaVersion: 1, id: 'cooldown',
    variables: [{ id: 'ready', type: 'boolean', initial: true, scope: 'scene' }], rules: [
      { id: 'strike', event: { kind: 'signal', id: 'strike' }, conditions: [{ variable: 'ready', operator: 'eq', value: true }],
        actions: [{ kind: 'set', variable: 'ready', value: false }, { kind: 'start-timer', timer: 'recover', restart: true }] },
      { id: 'recover', event: { kind: 'timer', id: 'recover', seconds: 0.05, repeat: false, autostart: false },
        conditions: [], actions: [{ kind: 'set', variable: 'ready', value: true }] },
    ] };
  const first = new VisualBehaviorRunner(cooldown), second = new VisualBehaviorRunner(cooldown);
  first.enter(); second.enter(); first.emit('strike'); first.tick(0.01); second.tick(0.01);
  assert.equal(first.get('ready'), false); assert.equal(second.get('ready'), true);
  first.tick(0.02); assert.equal(first.get('ready'), false);
  first.tick(0.04); assert.equal(first.get('ready'), true);
  first.emit('strike'); first.tick(0.01); first.leave(); first.enter(); first.tick(0.1);
  assert.equal(first.get('ready'), true, 'scene entry resets an inactive cooldown and its variable');
  const repeat: VisualBehaviorProgram = { schemaVersion: 1, id: 'periodic',
    variables: [{ id: 'count', type: 'number', initial: 0, scope: 'scene' }], rules: [
      { id: 'pulse', event: { kind: 'timer', id: 'pulse', seconds: 0.01, repeat: true },
        conditions: [], actions: [{ kind: 'add', variable: 'count', value: 1 }] },
      { id: 'stop', event: { kind: 'signal', id: 'stop' }, conditions: [], actions: [{ kind: 'stop-timer', timer: 'pulse' }] },
    ] };
  const recurring = new VisualBehaviorRunner(repeat); recurring.enter();
  recurring.tick(0.05); recurring.tick(0.05);
  assert.equal(recurring.get('count'), 2, 'short intervals coalesce to one firing per fixed tick');
  recurring.emit('stop'); recurring.tick(0.05); recurring.tick(0.05);
  assert.equal(recurring.get('count'), 3, 'already due timer fires before stop signal takes effect');
  assert.throws(() => new VisualBehaviorRunner({ ...cooldown, rules: [
    { ...cooldown.rules[0], actions: [{ kind: 'start-timer', timer: 'missing' }] }, cooldown.rules[1],
  ] }), /unknown or invalid timer/);
  assert.throws(() => new VisualBehaviorRunner({ ...cooldown, rules: [cooldown.rules[0],
    { ...cooldown.rules[1], event: { kind: 'timer', id: 'recover', seconds: 0, repeat: false } },
  ] }), /invalid or duplicate timer/);
});

test('code-owned scene logic and a typed visual action share one ordered fixed update', () => {
  class CodedActor extends GameElement {
    updates = 0;
    onUpdate(): void { this.updates++; }
    onDraw(): void {}
  }
  class MixedGame extends Game {
    sendNext = true;
    onReady(): void {}
    onDisengaged(): void {}
    onDraw(): void {}
    override onUpdate(deltaSeconds: number): void {
      super.onUpdate(deltaSeconds);
      if (this.sendNext && this.Scenes.Current?.Id === 'mixed') {
        this.Scenes.Current.getVisualBehavior('mixed-rules')!.emit('code-award');
        this.sendNext = false;
      }
    }
  }
  const game = new MixedGame({ name: 'MixedRules', viewport: { fps: 60 } });
  const scene = new Scene(game.Logger, { id: 'mixed' });
  const actor = new CodedActor(game.Logger, { name: 'coded', type: 'coded' });
  scene.Elements.add(actor);
  const program: VisualBehaviorProgram = { schemaVersion: 1, id: 'mixed-rules',
    variables: [{ id: 'score', type: 'number', initial: 0, scope: 'scene' }],
    requiredExtensions: [{ id: 'award', parameters: { amount: 'number' } }], rules: [
      { id: 'on-code', event: { kind: 'signal', id: 'code-award' }, conditions: [],
        actions: [{ kind: 'extension', id: 'award', args: { amount: 5 } }] },
    ] };
  assert.throws(() => new VisualBehaviorRunner(program), /missing or incompatible extension award/);
  const runner = new VisualBehaviorRunner(program, { award: { parameters: { amount: 'number' }, run(context, args) {
    context.set('score', (context.get('score') as number) + (args.amount as number));
  } } });
  scene.addVisualBehavior(runner);
  const other = new Scene(game.Logger, { id: 'other' });
  game.Scenes.add(scene); game.Scenes.add(other); game.Scenes.switchTo('mixed', game); game.start();
  game.step(1 / 60);
  assert.equal(actor.updates, 1); assert.equal(runner.get('score'), 0, 'code signal waits for the next fixed step');
  game.step(1 / 60);
  assert.equal(actor.updates, 2); assert.equal(runner.get('score'), 5);
  runner.emit('code-award'); game.Scenes.switchTo('other', game); game.step(1 / 60);
  assert.equal(runner.get('score'), 5, 'scene exit clears the queued code signal');
  game.sendNext = true; game.Scenes.switchTo('mixed', game); game.step(1 / 60); game.step(1 / 60);
  assert.equal(runner.get('score'), 5, 'scene variables reset and the new code signal runs once');
  game.terminate(); assert.equal(runner.IsActive, false);
});
