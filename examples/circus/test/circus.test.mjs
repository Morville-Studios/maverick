import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { after, before, test } from 'node:test';
import { GameElement, KinematicBody } from '../maverick.esm.js';
import { CircusGame } from '../src/game/CircusGame.js';

const originalImage = globalThis.Image;

class LoadedImage {
  complete = true;
  naturalWidth = 512;
  set src(value) { this.path = value; }
}

before(() => { globalThis.Image = LoadedImage; });
after(() => { globalThis.Image = originalImage; });

test('All Circus sprite sheets retain their 4x raster crop dimensions', () => {
  const dimensions = {
    bag: [64, 64], ball: [384, 96], crowd: [1024, 192], hoop: [256, 320],
    hoop_small: [256, 256], horse: [768, 192], horse_only: [576, 144],
    lion_only: [256, 64], logo: [896, 252], monkey: [288, 96],
    monkey_pink: [288, 96], obstacles: [192, 192], pedestal: [128, 96],
    performer: [512, 160], spring: [128, 64], trapeze: [480, 96],
    walker: [384, 96], wave: [192, 96],
  };
  for (const [name, expected] of Object.entries(dimensions)) {
    const png = readFileSync(new URL(`../src/content/spritesheets/${name}.png`, import.meta.url));
    assert.equal(png.subarray(1, 4).toString(), 'PNG', name);
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], expected, name);
  }
});

test('Circus preloads before synchronous scene startup and can restart cleanly', async () => {
  const game = new CircusGame();
  assert.throws(() => game.onReady(), /initialize/);
  await game.initialize();
  await game.initialize();
  game.onReady();
  assert.equal(game.Scenes.Current.Id, 'title');
  assert.equal(game.UI.get('circus-start').label, 'START / RESTART');
  game.onDisengaged();
  game.onReady();
  assert.equal(game.Scenes.Current.Id, 'title');
  assert.equal(game.UI.get('circus-start').label, 'START / RESTART');
});

test('Maverick UI handles click to start and high score name submission', async () => {
  const game = new CircusGame();
  await game.initialize();
  game.onReady();
  let starts = 0;
  game.restartRun = () => { starts += 1; };
  assert.equal(game.UI.handlePointerDown(100, 210), true);
  assert.equal(game.UI.handlePointerUp(100, 210), true);
  assert.equal(starts, 1);

  game.store.set('score', 123);
  game.Scenes.switchTo('gameover', game);
  assert.equal(game.UI.handleKeyDown('m'), true);
  game.onKeyDown({ key: 'm' });
  assert.equal(game.store.get('muted'), false);
  assert.equal(game.UI.get('circus-name').value, 'M');
  assert.equal(game.UI.handlePointerDown(100, 176), true);
  assert.equal(game.UI.handlePointerUp(100, 176), true);
  assert.deepEqual(game.getTop10()[0], { name: 'M', score: 123 });
});

test('Game over continue button returns to the title without a qualifying score', async () => {
  const game = new CircusGame();
  await game.initialize();
  game.onReady();
  game.Scenes.switchTo('gameover', game);
  assert.equal(game.Scenes.Current.enteringName, false);
  assert.equal(game.UI.handlePointerDown(100, 176), true);
  assert.equal(game.UI.handlePointerUp(100, 176), true);
  assert.equal(game.Scenes.IsTransitioning, true);
});

test('Performer is a scene element drawn through registered quarter-scale sprite frames', async () => {
  const game = new CircusGame();
  await game.initialize();
  game.onReady();
  game.Scenes.switchTo('stage1', game);
  const stage = game.Scenes.Current;
  assert.ok(stage.Elements.has('charlie'));
  assert.ok(stage.player instanceof GameElement);
  assert.equal(game.Sprites.getSprite('perf_0').scale, 0.25);
  assert.equal(game.Sprites.getSprite('perf_0').renderOffset.y, -8);
  let drawn = null;
  game.Viewport.drawElement = (element) => { drawn = element; };
  stage.onDrawPlayer(null, stage.player);
  assert.equal(drawn, stage.player);
  assert.equal(stage.player.Config.sprite, 'perf_0');
});

test('Crowd animation loops across two registered 128 by 48 tiles', async () => {
  const game = new CircusGame();
  await game.initialize();
  game.onReady();
  game.Scenes.switchTo('stage1', game);
  const stage = game.Scenes.Current;
  const draws = [];
  const ctx = { drawImage: (...args) => draws.push(args) };
  const drawTile = () => stage.crowdLayer.onDrawTile(ctx, 8, 3, 128, 48);

  drawTile();
  stage.crowdAnim.update(0.5);
  drawTile();
  stage.crowdAnim.update(0.5);
  drawTile();

  assert.deepEqual(draws.map(([, sx, sy, sw, sh, dx, dy, dw, dh]) =>
    [sx, sy, sw, sh, dx, dy, dw, dh]), [
    [0, 0, 512, 192, 8, 3, 128, 48],
    [512, 0, 512, 192, 8, 3, 128, 48],
    [0, 0, 512, 192, 8, 3, 128, 48],
  ]);
});

test('Stage 1 lion stays on an idle frame until horizontal movement resumes', async () => {
  const game = new CircusGame();
  await game.initialize();
  game.onReady();
  game.Scenes.switchTo('stage1', game);
  const stage = game.Scenes.Current;
  let pressed = null;
  game.Input.isActionPressed = (action) => action === pressed;
  game.Input.isActionJustPressed = () => false;

  stage.handleRunUpdate(0.125, stage.player);
  stage.anim.update(1);
  assert.equal(stage.anim.CurrentClipId, 'idle');
  assert.equal(stage.anim.CurrentFrame, 'perf_0');

  pressed = 'right';
  stage.handleRunUpdate(0.125, stage.player);
  stage.anim.update(0.125);
  assert.equal(stage.anim.CurrentFrame, 'perf_1');

  pressed = null;
  stage.handleRunUpdate(0.125, stage.player);
  stage.anim.update(1);
  assert.equal(stage.anim.CurrentFrame, 'perf_0');

  pressed = 'left';
  stage.handleRunUpdate(0.125, stage.player);
  assert.equal(stage.anim.CurrentClipId, 'run');

  stage.player.x = 16;
  stage.handleRunUpdate(0.125, stage.player);
  assert.equal(stage.anim.CurrentClipId, 'idle');
});


test('MAV-036: stage select allows choosing Stage 5 first, out-of-order clears, and disables completed stages', async () => {
  const game = new CircusGame();
  await game.initialize();
  game.onReady();
  game.Sounds.unlock = async () => {};

  // Title Start opens stage-select (does not launch Stage 1 automatically)
  game.restartRun();
  game.Scenes.update(game, 0.4);
  assert.equal(game.Scenes.Current.Id, 'stage-select');
  for (let n = 1; n <= 5; n++) {
    assert.equal(game.UI.get(`circus-stage-${n}`).enabled, true);
  }

  // Choose Stage 5 first
  assert.equal(await game.Scenes.Current.chooseStage(5), true);
  game.Scenes.update(game, 0.4);
  assert.equal(game.Scenes.Current.Id, 'stage5');
  assert.equal(game.store.get('stage'), 5);

  // Clear Stage 5 -> awards bonus once, marks Stage 5 complete, returns to stage-select
  const stage5 = game.Scenes.Current;
  stage5.fsm.setState('clear');
  stage5.fsm.update(2.1);
  const scoreAfter5 = game.store.get('score');
  assert.ok(scoreAfter5 > 4900 && scoreAfter5 <= 5000);
  // Repeated clear update cannot mark or score twice
  stage5.fsm.update(0.5);
  assert.equal(game.store.get('score'), scoreAfter5);
  assert.equal(game.isStageCompleted(5), true);
  assert.equal(game.isStageCompleted(1), false);
  game.Scenes.update(game, 0.4);
  assert.equal(game.Scenes.Current.Id, 'stage-select');

  // Completed Stage 5 is disabled for pointer, keyboard, and direct startStage
  const btn5 = game.UI.get('circus-stage-5');
  assert.equal(btn5.enabled, false);
  assert.match(btn5.label, /\[DONE\]/);
  assert.equal(game.UI.handlePointerDown(btn5.bounds.x + 10, btn5.bounds.y + 5), false);
  assert.equal(await game.startStage(5), false);
  assert.equal(await game.Scenes.Current.chooseStage(5), false);

  // Keyboard navigation skips completed Stage 5
  const selectScene = game.Scenes.Current;
  selectScene.selectedIndex = 3; // Stage 4
  selectScene.handleKeyDown('ArrowDown');
  assert.equal(selectScene.selectedIndex, 0); // Wrapped to Stage 1, skipping Stage 5

  // Out-of-order clear of Stage 2 preserves score and lives
  game.store.set('lives', 2);
  assert.equal(await selectScene.chooseStage(2), true);
  game.Scenes.update(game, 0.4);
  assert.equal(game.Scenes.Current.Id, 'stage2');
  const stage2 = game.Scenes.Current;
  stage2.fsm.setState('clear');
  stage2.fsm.update(2.1);
  assert.ok(game.store.get('score') > scoreAfter5 + 4900);
  assert.equal(game.store.get('lives'), 2);
  assert.equal(game.isStageCompleted(2), true);
});

test('MAV-036: zero-lives loss stays a loss even after partial clears; 5 distinct clears trigger win; new run resets completion but keeps high score', async () => {
  const game = new CircusGame();
  await game.initialize();
  game.onReady();
  game.Sounds.unlock = async () => {};

  // Partial completion + zero-lives loss -> Game Over as loss (runWon = false)
  game.restartRun();
  game.Scenes.update(game, 0.4);
  game.completeStage(1);
  game.completeStage(3);
  game.store.set('lives', 0);
  game.store.set('score', 2500);
  game.Scenes.switchTo('gameover', game);
  assert.equal(game.Scenes.Current.Id, 'gameover');
  assert.equal(game.store.get('runWon'), false);
  assert.equal(game.areAllStagesCompleted(), false);

  // Fresh run resets completion, score, lives, bonus, and preserves saved Top 10 / hiScore
  game.saveTop10Entry('ACE', 12000);
  game.restartRun();
  game.Scenes.update(game, 0.4);
  assert.equal(game.Scenes.Current.Id, 'stage-select');
  assert.equal(game.store.get('score'), 0);
  assert.equal(game.store.get('lives'), 3);
  assert.equal(game.store.get('bonus'), 5000);
  assert.equal(game.store.get('runWon'), false);
  assert.equal(game.store.get('hiScore'), 12000);
  for (let n = 1; n <= 5; n++) assert.equal(game.isStageCompleted(n), false);

  // Clearing all 5 distinct stages in arbitrary order -> Game Over as win
  for (const n of [5, 3, 1, 4]) {
    assert.equal(game.completeStage(n), true);
    assert.equal(game.areAllStagesCompleted(), false);
  }
  await game.startStage(2, false);
  game.Scenes.update(game, 0.4);
  const stage2 = game.Scenes.Current;
  stage2.fsm.setState('clear');
  stage2.fsm.update(2.1);
  assert.equal(game.areAllStagesCompleted(), true);
  assert.equal(game.store.get('runWon'), true);
  game.Scenes.update(game, 0.6);
  assert.equal(game.Scenes.Current.Id, 'gameover');
});


test('MAV-036: failed or rejected startStage leaves StageSelectScene usable without unhandled rejection', async () => {
  const game = new CircusGame();
  await game.initialize();
  game.onReady();

  game.restartRun();
  game.Scenes.update(game, 0.4);
  const selectScene = game.Scenes.Current;
  assert.equal(selectScene.Id, 'stage-select');

  const origStart = game.startStage.bind(game);
  game.startStage = async () => { throw new Error('Stage unavailable'); };
  assert.equal(await selectScene.chooseStage(3), false);
  assert.equal(selectScene.entering, false);
  assert.equal(game.Scenes.Current.Id, 'stage-select');

  // Simulate startStage resolving false
  game.startStage = async () => false;
  assert.equal(await selectScene.chooseStage(3), false);
  assert.equal(selectScene.entering, false);

  // Selector remains usable when startStage succeeds
  game.startStage = origStart;
  game.Sounds.unlock = async () => {};
  assert.equal(await selectScene.chooseStage(3), true);
  game.Scenes.update(game, 0.4);
  assert.equal(game.Scenes.Current.Id, 'stage3');
});

test('Controller navigates stages once per tilt, plays, pauses and starts a fresh run', async () => {
  const game = new CircusGame();
  await game.initialize();
  game.onReady();
  let stick = 0;
  game.Input.getGamepadAxis = axis => axis === 0 ? stick : 0;
  const tick = (...buttons) => {
    for (const button of [0, 8, 9, 12, 13, 14, 15]) game.Input.setGamepadButtonState(button, buttons.includes(button));
    game.Input.update();
    game.onUpdate(1 / 60);
  };
  tick(0);
  for (let i = 0; i < 30; i++) tick(0);
  const select = game.Scenes.Current;
  assert.equal(select.Id, 'stage-select');
  assert.equal(select.entering, false);
  tick(13);
  tick(13);
  assert.equal(select.selectedIndex, 1);
  stick = -1;
  tick();
  tick();
  assert.equal(select.selectedIndex, 0);
  stick = 0;
  game.Sounds.unlock = () => new Promise(() => {});
  tick(0);
  for (let i = 0; i < 30; i++) tick(0);
  const stage = game.Scenes.Current;
  assert.equal(stage.Id, 'stage1');
  assert.equal(stage.fsm.Current, 'run');
  tick(15);
  assert.ok(stage.player.vx > 0);
  stick = -0.8;
  tick();
  assert.ok(stage.player.vx < 0);
  stick = 0;
  tick(0);
  assert.equal(stage.fsm.Current, 'jump');
  const y = stage.player.y;
  tick(9);
  tick(9);
  tick();
  assert.equal(stage.player.y, y);
  tick(9);
  assert.ok(stage.player.y < y);
  game.store.set('score', 12);
  tick(8);
  for (let i = 0; i < 30; i++) tick(8);
  assert.equal(game.Scenes.Current.Id, 'stage-select');
  assert.equal(game.store.get('score'), 0);
});

test('Maverick advances jumps in every stage and lands performers and pooled monkeys', async () => {
  const game = new CircusGame();
  await game.initialize();
  game.onReady();
  for (let i=1; i<=5; i++) {
    game.Scenes.switchTo('stage'+i, game);
    const stage=game.Scenes.Current, p=stage.player;
    assert.ok(p.body instanceof KinematicBody);
    p.y=stage.groundY-60;
    p.vy=-100;
    const before=p.y;
    stage.handleJumpUpdate(1/60,p);
    assert.ok(p.vy>-100 && p.vy<0 && p.y<before);
    if(i<=2){
      p.y=stage.groundY-stage.playerH-1;
      p.vy=150;
      stage.handleJumpUpdate(1/60,p);
      assert.ok(Math.abs(p.y-(stage.groundY-stage.playerH)) < 1e-8);
      assert.equal(p.vy,0);
      assert.equal(p.onFloor,true);
    }
    if(i===2){
      const monkey={kind:'monkey',variant:'pink',x:100,y:stage.groundY-23,vy:100,jumpCd:1};
      stage.onObstacleUpdate(monkey,1/60,0,0,0,0);
      assert.ok(Math.abs(monkey.y-(stage.groundY-22)) < 1e-8);
      assert.equal(monkey.vy,0);
    }
  }
});
