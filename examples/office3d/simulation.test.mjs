import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createOffice, updateOffice, isWalkable, DESKS } from './simulation.mjs';

test('player moves with normalized input and respects furniture and room bounds', () => {
  const world = createOffice(), start = { ...world.player };
  updateOffice(world, 0.1, { up: true, right: true });
  assert.ok(Math.abs(Math.hypot(world.player.x - start.x, world.player.z - start.z) - 0.215) < 1e-8);
  world.player.x = DESKS[0].x; world.player.z = DESKS[0].z + 0.74;
  updateOffice(world, 0.1, { up: true });
  assert.ok(world.player.z >= DESKS[0].z + 0.73);
  world.player.x = 6.1; world.player.z = 0;
  for (let i = 0; i < 60; i++) updateOffice(world, 1/60, { right: true });
  assert.ok(world.player.x <= 6.271);
  assert.equal(isWalkable(DESKS[0].x, DESKS[0].z), false);
});

test('colleagues move deterministically along walkable routes', () => {
  const first = createOffice(), second = createOffice();
  for (let step = 0; step < 1200; step++) {
    updateOffice(first, 1 / 60, {}); updateOffice(second, 1 / 60, {});
    for (const person of first.people) assert.equal(isWalkable(person.x, person.z), true);
  }
  assert.deepEqual(first, second);
  assert.ok(first.people.every(person => person.distance > 5));
  assert.equal(first.player.moving, false);
});

test('run moves faster, jumping is one-shot, and movement follows camera orientation', () => {
  const walking = createOffice(), running = createOffice();
  updateOffice(walking, .1, { up: true });
  updateOffice(running, .1, { up: true, run: true, jump: true });
  assert.ok(3.25 - running.player.z > 3.25 - walking.player.z);
  assert.equal(running.player.running, true); assert.ok(running.player.y > 0);
  for (let i = 0; i < 120; i++) updateOffice(running, 1/60, {});
  assert.equal(running.player.grounded, true); assert.ok(Math.abs(running.player.y) < 1e-6);
  const turned = createOffice(); updateOffice(turned, .1, { up: true, cameraYaw: Math.PI / 2 });
  assert.ok(turned.player.x < 0); assert.ok(Math.abs(turned.player.z - 3.25) < 1e-8);
});

test('player and a colleague do not move through each other', () => {
  const world = createOffice();
  const person=world.people[0]; world.people=[person];
  person.x=person.body.state.x=0; person.z=person.body.state.z=2.4; person.navigator.setGoal(undefined);
  for (let i=0; i<120; i++) updateOffice(world, 1/60, { up:true });
  assert.ok(world.player.z >= 2.9-1e-6, JSON.stringify(world.player));
  assert.ok(Math.hypot(world.player.x-world.people[0].x,world.player.z-world.people[0].z) >= .5-1e-6);
});

test('colleagues navigate around the office and keep reaching changing destinations', () => {
  const world=createOffice(), arrivals=world.people.map(()=>0), targets=world.people.map(person=>person.target);
  for(let step=0;step<7200;step++) {
    updateOffice(world,1/60,{});
    for(let i=0;i<world.people.length;i++) {
      const person=world.people[i];
      if(person.target!==targets[i]) { arrivals[i]++; targets[i]=person.target; }
      for(const other of [world.player,...world.people.slice(i+1)])
        assert.ok(Math.abs(person.x-other.x)>=.5-1e-6 || Math.abs(person.z-other.z)>=.5-1e-6);
    }
  }
  assert.ok(arrivals.every(count=>count>=3),JSON.stringify(arrivals));
});
