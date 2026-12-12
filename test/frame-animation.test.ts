import test from 'node:test';
import assert from 'node:assert/strict';
import { CollisionBox, FrameAnimationController, frameRegionToWorld, frameRegionToWorldAt, frameRegionsOverlap, GameElement, GameLog, GameLogLevels, Game, GameElementManager, type FrameSheet } from '../src';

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
