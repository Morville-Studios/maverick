import test from 'node:test';
import assert from 'node:assert/strict';
import { AnimationPlayer, CollisionBox, FrameAnimationController, frameRegionToWorld, frameRegionToWorldAt, frameRegionsOverlap, GameElement, GameLog, GameLogLevels, Game, GameElementManager, type FrameSheet } from '../src';

class Actor extends GameElement {
  onUpdate(_game: Game, _dt: number): void {}
  onDraw(_game: Game, _dt: number): void {}
}

const sheet: FrameSheet = { schemaVersion: 1, id: 'fighter', image: { width: 96, height: 64 }, renderScale: 2,
  frames: [
    { id: 'idle', rect: { x: 0, y: 0, width: 32, height: 64 }, pivot: { x: 12, y: 50 }, regions: [
      { id: 'body', role: 'body', x: 8, y: 10, width: 12, height: 40 },
      { id: 'hurt', role: 'hurt', x: 4, y: 6, width: 20, height: 44 },
    ] },
    { id: 'attack', rect: { x: 32, y: 0, width: 48, height: 64 }, pivot: { x: 12, y: 50 }, regions: [
      { id: 'body', role: 'body', x: 8, y: 10, width: 12, height: 40 },
      { id: 'hit', role: 'hit', x: 28, y: 12, width: 26, height: 12 },
    ] },
  ] };

test('frame controller changes sprite and only its body boxes on a fixed step', () => {
  const log = new GameLog('frame', GameLogLevels.warn);
  const actor = new Actor(log, { name: 'actor', pos: { x: 100, y: 200 }, spriteScale: 1.5 });
  const scriptBox = new CollisionBox(actor, { xOffset: 0, yOffset: 0, width: 4, height: 4, color: '#fff' });
  actor.Config.collisions!.addBox(scriptBox);
  actor.Config.collisions!.Active = true;
  const callback = () => {};
  actor.Config.collisions!.onCollisionEnter = callback;
  const reference = actor.Config.collisions!.Boxes;
  const controller = new FrameAnimationController(actor, sheet, [{ id: 'combo', frames: ['fighter/idle', 'fighter/attack'], fps: 10, loop: false }]);
  controller.play('combo');
  assert.equal(actor.Config.sprite, 'fighter/idle');
  assert.equal(actor.Config.collisions!.Boxes.length, 2);
  assert.equal(actor.Config.collisions!.Boxes[0], scriptBox);
  controller.update(0.1);
  assert.equal(controller.FrameIndex, 1);
  assert.equal(actor.Config.sprite, 'fighter/attack');
  assert.equal(actor.Config.collisions!.Boxes, reference);
  assert.equal(actor.Config.collisions!.Boxes[0], scriptBox);
  assert.equal(actor.Config.collisions!.Boxes.length, 2);
  assert.equal(actor.Config.collisions!.onCollisionEnter, callback);
  assert.equal(controller.WorldRegions.find(region => region.role === 'hit')!.x, 148);
  assert.equal(controller.WorldRegions.find(region => region.role === 'hit')!.width, 78);
  controller.dispose();
  assert.deepEqual(actor.Config.collisions!.Boxes, [scriptBox]);
  assert.equal(actor.Config.collisions!.Active, true);
  assert.equal(actor.Config.sprite, '');
  assert.throws(() => controller.update(0.1), /disposed/);
});

test('frame regions flip around pivot, use parent world position, and reject rotation', () => {
  const log = new GameLog('frame', GameLogLevels.warn);
  const parent = new Actor(log, { name: 'parent', pos: { x: -20, y: 30 } });
  const child = new Actor(log, { name: 'child', parent: 'parent', pos: { x: 100, y: 200 }, flipX: true, flipY: true, spriteScale: 1.5 });
  const manager = new GameElementManager(log);
  manager.add(parent);
  manager.add(child);
  const region = sheet.frames[1].regions[1];
  const world = frameRegionToWorld(child, sheet, sheet.frames[1], region);
  assert.deepEqual(world, frameRegionToWorldAt(child.getWorldPosition(), sheet, sheet.frames[1], region,
    { flipX: true, flipY: true, spriteScale: 1.5 }));
  assert.deepEqual({ x: world.x, y: world.y, width: world.width, height: world.height }, { x: -46, y: 308, width: 78, height: 36 });
  const target = [{ ...world, role: 'hurt' as const, x: world.x + world.width, width: 1 }];
  assert.equal(frameRegionsOverlap([world], target, 'hit', 'hurt'), true);
  assert.equal(frameRegionsOverlap([world], target, 'hit', 'hurt', 1, 1, 2, 2), false);
  child.Config.rotation = 0.1;
  assert.throws(() => frameRegionToWorld(child, sheet, sheet.frames[1], region), /rotation/);
});

test('directional clips fire start-frame cues across restarts and large fixed steps', () => {
  const player = new AnimationPlayer();
  const cues: string[] = [];
  player.onEvent = (_clip, event, direction) => cues.push(`${direction}:${event.id}`);
  player.addClip({ id: 'walk', frames: ['fighter/idle', 'fighter/attack'], fps: 10, loop: true,
    directions: { west: ['fighter/attack', 'fighter/idle'] },
    events: [{ id: 'step', startFrame: 0, endFrame: 1 }, { id: 'strike', startFrame: 1, endFrame: 1 }] });
  player.play('walk');
  assert.equal(player.CurrentFrame, 'fighter/idle');
  assert.deepEqual(player.ActiveEvents.map(event => event.id), ['step']);
  player.update(0.31);
  assert.equal(player.CurrentFrame, 'fighter/attack');
  assert.deepEqual(cues, ['default:step', 'default:strike', 'default:step', 'default:strike']);
  player.setDirection('west');
  assert.equal(player.CurrentFrame, 'fighter/attack');
  assert.equal(player.CurrentDirection, 'west');
  player.update(0.1);
  assert.equal(player.CurrentFrame, 'fighter/idle');
  assert.deepEqual(cues.slice(-2), ['west:step', 'west:strike']);
  assert.throws(() => player.setDirection('north'), /no direction/);
  assert.throws(() => player.addClip({ id: 'bad', frames: ['frame'], fps: 10, directions: { west: ['frame'] }, events: [{ id: 'late', startFrame: 0, endFrame: 2 }] }), /invalid event window/);
});

test('frame region layer and mask override element policy only for managed contacts', () => {
  const region = frameRegionToWorldAt({ x: 0, y: 0 }, sheet, sheet.frames[1], { ...sheet.frames[1].regions[1], layer: 4, mask: 2 });
  const target = [{ ...region, role: 'hurt' as const, layer: 2, mask: 4 }];
  assert.equal(frameRegionsOverlap([region], target, 'hit', 'hurt', 1, 0, 1, 0), true);
  assert.equal(frameRegionsOverlap([region], [{ ...target[0], mask: 1 }], 'hit', 'hurt'), false);
  assert.equal(frameRegionsOverlap([region], [{ ...target[0], layer: 8 }], 'hit', 'hurt'), false);
});
