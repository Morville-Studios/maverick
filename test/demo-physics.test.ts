import test from 'node:test';
import assert from 'node:assert/strict';
import { boundsOverlap2D, withinRadius2D, BoxCollider2D, KinematicBody, GameLog, GameLogLevels } from '../src';

test('combat includes touching points while platform hazards require interior contact', () => {
  assert.ok(boundsOverlap2D(-3,-5,0,0,0,0,0,0));
  assert.ok(!boundsOverlap2D(-3,-5,0,0,0,0,2,2,'strict'));
  assert.ok(boundsOverlap2D(-1,-2,2,2,-3,-5,0,0,'strict'));
  assert.ok(!boundsOverlap2D(1,1,1,2,0,0,3,3,'strict'));
  assert.ok(withinRadius2D(-3,4,0,0,5));
  assert.ok(!withinRadius2D(0,0,-3,4,5,'strict'));
});

test('starter walls stop fast top-down motion and support a gravity landing', () => {
  const log = new GameLog('starter', GameLogLevels.warn);
  const actor = new BoxCollider2D(log, 'player', {x:10,y:10,width:24,height:26});
  const walls = BoxCollider2D.walls(log, {x:-2,y:-10,width:102,height:100});
  const body = new KinematicBody({gravityY:900});
  body.stepTopDown(actor,walls,.5,360,-180);
  assert.deepEqual(actor.Config.pos,{x:76,y:-10});
  assert.ok(body.step(actor,walls,.5).onFloor);
  assert.equal(actor.Config.pos!.y,64);
});
