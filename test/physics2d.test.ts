import assert from 'node:assert/strict';
import test from 'node:test';
import path from 'node:path';
import { readFileSync } from 'node:fs';
import { CollisionSystem, GameElement, GameLog, GameLogLevels, PhysicsContacts2D,
  sampleFramePhysics2D, samplePhysics2D, type PhysicsAction2D, type PhysicsInstance2D,
  type PhysicsShape2D, type FrameSheet } from '../src';

// Exercise the actual private validator without importing it into the engine runtime.
const contract = path.resolve('packages/physics-contract');
const { validatePhysics }: typeof import('../packages/physics-contract/index.mjs') =
  require(path.join(contract, 'index.mjs'));
const fixture = (name: string) => JSON.parse(readFileSync(path.join(contract, 'fixtures', name + '.json'), 'utf8'));
const host = fixture('sprite.binding');
const data = fixture('sprite.physics');
const combat = validatePhysics(data, host, 'combat');
const gameplay = validatePhysics(data, host, 'gameplay');

class Actor extends GameElement {
  onUpdate() {}
  onDraw() {}
}
function actor(id: string, x = 0, y = 0): PhysicsInstance2D {
  return {
    id, element: new Actor(new GameLog(id,GameLogLevels.warn), { name: id, pos: { x,y } }),
    snapshot: combat, anchors: new Map([['hand',{x:10,y:-21}]]),
  };
}
function strike(frame: number, previousFrame = frame): PhysicsAction2D {
  return { id:'attack-1', clipId:'strike', frame, previousFrame, frames:12, loop:true };
}

test('P1 rectangles reflect around the pivot once, circles retain centre and crouch keys hold', () => {
  const a = actor('a',-3,100);
  a.action = strike(8);
  a.renderScale = 2;
  a.element.Config.spriteScale = 1.5;
  a.element.Config.flipX = true;
  const [, chest, fist] = samplePhysics2D(a);
  assert.deepEqual([fist.box.XPos, fist.box.Width, fist.box.YPos], [-75,30,25]);
  assert.deepEqual([chest.box.XPos + chest.box.Width / 2, chest.box.YPos + chest.box.Height / 2, chest.box.Radius],[-3,37,27]);
  assert.equal(samplePhysics2D(actor('b')).length,2);
  const crouch = fixture('sprite.physics');
  crouch.tracks.push({shapeId:'chest',clipId:'strike',timebase:host.clips[0].timebase,
    enabled:[{start:0,end:12}],markers:[],keys:[{frame:5,offset:[0,-10],rotation:0,geometry:{kind:'circle',radius:5}}]});
  a.snapshot = validatePhysics(crouch,host,'combat');
  assert.equal(samplePhysics2D(a)[1].box.YPos,55);
  assert.equal(chest.box.Radius,27);
  assert.equal(samplePhysics2D({ ...a,action:strike(9) }).length,2);
  assert.equal(samplePhysics2D({ ...a,action:strike(5) }).length,2);
});

test('unwrapped attack windows survive skipped frames and wrap with ordered events at 30/60/120 Hz', () => {
  function replay(hz: number) {
    const world = new PhysicsContacts2D();
    const a = actor('source'), b = actor('b',20), c = actor('c',19);
    const events = [];
    let tick = 0;
    for (let presentation = 1; presentation <= hz; presentation++) {
      // Read-only previews can seek freely between ticks.
      samplePhysics2D({ ...a,action:strike(12 - presentation % 12) });
      while (tick < Math.floor(presentation * 60 / hz)) {
        const action = strike((tick + 1) * 5,tick * 5);
        events.push(...world.step(tick, t => {
          const first = samplePhysics2D({ ...a,action },t);
          const others = [...samplePhysics2D(c),...samplePhysics2D(b)];
          return tick % 2 ? [...others,...first] : [...first,...others];
        },[action]));
        tick++;
      }
    }
    return events;
  }
  const expected = replay(60);
  assert.deepEqual(replay(30),expected);
  assert.deepEqual(replay(120),expected);
  assert.equal(expected.filter(e => e.phase === 'enter').length,50);
  assert.equal(expected.filter(e => e.phase === 'exit').length,50);
  assert.deepEqual(expected.slice(0,4).map(e=>[e.tick,e.target,e.phase]),
    [[1,'b','enter'],[1,'c','enter'],[1,'b','exit'],[1,'c','exit']]);
  assert.ok(expected.every(e => e.action === 'attack-1' && e.sourceShape === 'fist' && e.region === 'torso'));
});

test('new action, removal and profile switch end contacts once and failed steps leave the old state intact', () => {
  const world = new PhysicsContacts2D(), a = actor('z'), b = actor('a',29);
  a.action = strike(6);
  const pair = () => [...samplePhysics2D(a), ...samplePhysics2D(b)];
  // Circle exactly touches the rectangle.
  assert.equal(world.step(1,pair)[0].source,'z');
  assert.throws(() => world.step(1,pair));
  assert.throws(() => world.step(2,()=>[...pair(),...pair()]),/duplicate/);
  assert.throws(() => world.step(2,()=>samplePhysics2D({...a,anchors:undefined})),/binding/);
  assert.throws(() => world.step(2,pair,[strike(0,1)]),/span/);
  assert.throws(() => world.step(2,pair,[strike(500,0)]),/span/);
  assert.deepEqual(world.step(2,pair,[],8).map(e=>e.phase),['stay']);
  a.action = { ...strike(7),id:'attack-2' };
  assert.deepEqual(world.step(3,pair).map(e=>[e.phase,e.action]),[['exit','attack-1'],['enter','attack-2']]);
  a.snapshot = gameplay;
  assert.deepEqual(world.step(4,pair).map(e=>e.phase),['exit']);
  a.snapshot = combat;
  assert.equal(world.step(5,pair)[0].phase,'enter');
  assert.equal(world.step(6,()=>[])[0].phase,'exit');
  assert.deepEqual(world.step(7,()=>[]),[]);
});

test('legacy frame masks filter both ways and mirrored managed regions interoperate with a portable circle', () => {
  const a = actor('a',40), b = actor('b',18);
  a.element.Config.flipX = true;
  const sheet: FrameSheet = {schemaVersion:1,id:'old',image:{width:64,height:32},renderScale:2,frames:[
    {id:'swing',rect:{x:32,y:0,width:32,height:32},pivot:{x:8,y:16},regions:[
      {id:'blade',role:'hit',x:16,y:4,width:4,height:4,layer:4,mask:8},
    ]},
  ]};
  const world = new PhysicsContacts2D();
  const frame = sheet.frames[0];
  const sample = () => [...sampleFramePhysics2D('a',a.element,sheet,frame,'swing'), ...samplePhysics2D(b)];
  assert.equal(sample()[0].box.XPos,16);
  assert.equal(world.step(0,sample)[0].phase,'enter');
  frame.regions[0].mask = 0;
  assert.equal(world.step(1,sample)[0].phase,'exit');
  frame.regions[0].mask = 8;
  frame.regions[0].layer = 1;
  assert.deepEqual(world.step(2,sample),[]);
  assert.equal(a.element.Config.collisions!.Boxes.length,0);
});

test('portable movement boxes retain one-way solver behavior and do not install query regions', () => {
  const player = actor('hero',0,10), ground = actor('platform',0,32);
  ground.surfaces = new Map([['body',{oneWay:true}]]);
  const owner = Symbol();
  for(const subject of [player,ground]) {
    const set = subject.element.Config.collisions!;
    set.replaceOwnedBoxes(owner,samplePhysics2D(subject).filter(s=>s.role==='movement').map(s=>s.box));
    set.Active = true;
    assert.equal(set.Boxes.length,1);
  }
  const solver = new CollisionSystem();
  const move = (dy: number) => solver.moveAndSlide(player.element,[ground.element],0,dy);
  assert.equal(move(-20).y,-10);
  assert.equal(move(20).onFloor,true);
  assert.ok(Math.abs(player.element.Config.pos!.y) < 1e-10);
});

test('fractional frame crossings preserve a one-frame attack and do not double-report an exit', () => {
  const world = new PhysicsContacts2D(), a = actor('a'), b = actor('b',20);
  const short = fixture('sprite.physics');
  short.tracks[0].enabled = [{start:6,end:7}];
  a.snapshot = validatePhysics(short,host,'combat');
  function step(tick: number, action: PhysicsAction2D) {
    return world.step(tick,t=>[...samplePhysics2D({...a, action},t), ...samplePhysics2D(b)], [action])
      .map(e=>e.phase);
  }
  assert.deepEqual(step(0,strike(9.07,.01)),['enter','exit']);
  assert.deepEqual(step(1,strike(18,9.07)),['enter']);
  assert.deepEqual(step(2,strike(18.5,18)),['stay']);
  assert.deepEqual(step(3,strike(19,18.5)),['exit']);
});

test('trigger substeps catch fast traversal, filter same owner and preserve high mask bits', () => {
  const a = actor('a'), b = actor('b');
  const world = new PhysicsContacts2D();
  const trigger: PhysicsShape2D = { ...samplePhysics2D(a)[1],role:'trigger',layer:2 ** 31,mask:1 };
  const other = { ...samplePhysics2D(b)[1],layer:1,mask:2 ** 31 };
  assert.deepEqual(world.step(0,()=>[trigger,{...other,instance:'a',shape:'other'}]),[]);
  const events = world.step(1,progress=>{
    b.element.Config.pos!.x = 200 * progress - 100;
    return [trigger,other];
  },[],10);
  assert.deepEqual(events.map(e=>e.phase),['enter','exit']);
});
