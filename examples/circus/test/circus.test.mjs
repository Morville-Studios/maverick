import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { after, before, test } from 'node:test';
import { GameElement } from '../maverick.esm.js';
import { CircusGame } from '../src/main.js';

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
    const png = readFileSync(new URL(`../assets/sprites/${name}.png`, import.meta.url));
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
  const stage = game.Scenes.get('stage1');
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
  const stage = game.Scenes.get('stage1');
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
