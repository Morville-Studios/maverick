import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createOffice, GUIDE, conversationHeading, nearbyWorker, nextJoke, officeRoster, practiceRoom, updateOffice, DESKS } from './simulation.mjs';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

test('R13-18 Room restores two independent actors using the same delivered Rowan',()=>{
  const sim=practiceRoom();
  const asset=readFileSync(new URL('../../docs/tutorial/office/rowan.glb',import.meta.url));
  const hash=createHash('sha256').update(asset).digest('hex');
  for(let i=0;i<20;i++)sim.step({z:-1});
  const before=sim.frame(),checkpoint=sim.snapshot();
  assert.ok(JSON.stringify(checkpoint).includes(hash));
  assert.deepEqual(before.actors.map(a=>a.asset),['rowan','rowan']);
  for(let i=0;i<45;i++)sim.step({x:-1});
  const after=sim.frame();
  for(const [i,actor] of before.actors.entries())assert.notDeepEqual(after.actors[i].position,actor.position);
  sim.restore(checkpoint);
  assert.deepEqual(sim.frame(),before);
  for(let i=0;i<45;i++)sim.step({x:-1});
  assert.deepEqual(sim.frame(),after);
});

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
  assert.equal(world.grid.isWalkable(DESKS[0]), false);
});

test('colleagues move deterministically along walkable routes', () => {
  const first = createOffice(), second = createOffice();
  for (let step = 0; step < 1200; step++) {
    updateOffice(first, 1 / 60, {}); updateOffice(second, 1 / 60, {});
    for (const person of first.people) assert.equal(first.grid.isWalkable(person), true);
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

test('stick crosses walking speed smoothly and digital movement takes priority', () => {
  const travel = (magnitude, extra={}) => {
    const world = createOffice(), x = world.player.x, z = world.player.z;
    updateOffice(world, .05, { stick:{x:magnitude,y:0,magnitude}, ...extra });
    return [world.player.x-x,world.player.z-z];
  };
  for (const strength of [0,.25,.53,.54,.75,1])
    assert.ok(Math.abs(travel(strength)[0] - .2*strength)<1e-8);
  assert.ok(Math.abs(travel(1,{cameraYaw:Math.PI/2})[1] + .2)<1e-8);
  assert.ok(Math.abs(travel(1,{left:true})[0] + .1075)<1e-8);
});

test('quest giver stays put and only nearby workers can be addressed',()=>{
  const world=createOffice();
  world.people=[];
  assert.equal(nearbyWorker(world),undefined);
  Object.assign(world.player,{x:GUIDE.x,z:GUIDE.z+1});
  for(let i=0;i<60;i++)updateOffice(world,1/60,{up:true});
  assert.equal(nearbyWorker(world),GUIDE);
  assert.ok(world.player.z>=GUIDE.z+.49);
  assert.equal(world.grid.isWalkable(GUIDE),false);
});

test('different shifts have distinct clothing, names and nonrepeating punchlines',()=>{
  const early=officeRoster(()=>0), late=officeRoster(()=>.99);
  assert.notDeepEqual(early,late);
  for(const shift of [early,late]){
    const staff=Object.values(shift);
    assert.equal(new Set(staff.map(p=>p.name)).size,5);
    assert.equal(new Set(staff.map(p=>p.colors.top)).size,5);
    assert.equal(new Set(staff.map(p=>p.colors.swimwear)).size,5);
  }
  const first=nextJoke('',()=>0);
  assert.notEqual(nextJoke(first,()=>0),first);
});

test('Talk requires a close, forward, unobstructed worker for all input methods',()=>{
  const world=createOffice();
  const target={x:0,z:1,heading:0};
  Object.assign(world.player,{x:0,z:0,heading:0});
  world.people=[target];
  assert.equal(nearbyWorker(world),target);
  for(const heading of [Math.PI,Math.PI/2,-Math.PI/2]){
    world.player.heading=heading;
    assert.equal(nearbyWorker(world),undefined);
    assert.equal(nearbyWorker(world,p=>p===target),undefined);
  }
  world.player.heading=0;
  target.z=1.51;
  assert.equal(nearbyWorker(world),undefined);
  target.z=1.5;
  const closer={x:0,z:.65};
  world.people.push(closer);
  assert.equal(nearbyWorker(world),closer);
  assert.equal(nearbyWorker(world,p=>p===target),undefined);
  world.people=[target];
  Object.assign(world.player,{x:2.6,z:-2.34});
  Object.assign(target,{x:2.6,z:-.86});
  assert.equal(nearbyWorker(world),undefined,'cannot talk through a desk');
});

test('coworkers pause face to face during a chat, then resume their routes',()=>{
  const world=createOffice();
  const [a,b]=world.people;
  world.people=[a,b];
  for(const [p,x] of [[a,-.5],[b,.5]]){
    p.x=p.body.state.x=x;
    p.z=p.body.state.z=0;
  }
  world.nextChat=0;
  updateOffice(world,1/60,{});
  assert.equal(conversationHeading(world,a),Math.PI/2);
  assert.equal(conversationHeading(world,b),-Math.PI/2);
  assert.equal(a.x,-.5);
  assert.equal(b.x,.5);
  for(let i=0;i<150;i++) updateOffice(world,1/60,{});
  assert.equal(world.conversation,null);
  assert.equal(conversationHeading(world,a),a.heading);
  assert.ok(a.distance>0 && b.distance>0);
});
