import test from 'node:test';
import assert from 'node:assert/strict';
import { SaveManager } from '@morvillestudios/maverick';
import { World } from '../.artifacts/rules/World.js';

function fixture() {
  const saves = new SaveManager('market-test');
  const blocked = new Set();
  const world = new World(id => {
    const columns = id === 'starter' ? 9 : 4;
    return {
      Map: { Columns: columns, Rows: 5 },
      isCellTraversable: (x, y) => x >= 0 && y >= 0 && x < columns && y < 5 &&
        !blocked.has(x + ',' + y) && !(x === 3 && y === 3),
      occupantsAt: (x, y) => x === 3 && y === 3 ? [{name:'store', interaction:true}] : []
    };
  }, saves);
  return {world, saves, blocked};
}

test('edited bounds, live blockers and manual input constrain each route step', () => {
  const {world, blocked} = fixture();
  assert.equal(world.navigate({x:8,y:2}),true);
  assert.equal(world.navigate({x:9,y:2}),false);
  assert.equal(world.navigate({x:3,y:3}),false);
  assert.equal(world.route.length,6);
  blocked.add('3,2');
  assert.equal(world.step(),false);
  assert.equal(world.route.length,0);
  assert.equal(world.navigate({x:8,y:2}),true);
  assert.ok(world.route.length > 6);
  assert.equal(world.step(-1,0),true);
  assert.equal(world.state.col,1);
  assert.equal(world.route.length,0);
  blocked.add('2,2');
  world.travel('market');
  assert.equal(world.state.col,0);
  assert.equal(world.navigate({x:4,y:2}),false);
});

test('pickup and delivery require four-way adjacency, transport stock and persist totals', () => {
  const {world} = fixture();
  world.interact();
  assert.equal(world.state.supplies,0);
  world.step(1,0);
  world.interact();
  world.navigate({x:8,y:2});
  world.travel('market');
  assert.equal(world.step(),false);
  world.step(1,0);
  world.interact();
  world.interact();
  assert.equal(world.state.supplies,0);
  assert.equal(world.state.deliveries,1);
  world.state.night=true;
  const expected={...world.state};
  world.save(5);
  world.start();
  assert.equal(world.state.deliveries,0);
  assert.equal(world.load(5),true);
  assert.deepEqual(world.state,expected);
});

test('all five slots are independent, older saves default to zero deliveries', () => {
  const {world,saves} = fixture();
  for(let slot=1;slot<=5;slot++){
    assert.equal(world.occupied(slot),false);
    world.state.supplies=slot;
    world.save(slot);
  }
  for(let slot=1;slot<=5;slot++){
    assert.ok(world.occupied(slot));
    assert.ok(world.load(slot));
    assert.equal(world.state.supplies,slot);
  }
  saves.save('1',{map:'starter',col:1,row:1,supplies:2,night:true});
  world.load(1);
  assert.equal(world.state.deliveries,0);
  for(const slot of [0,6,1.5]) assert.throws(()=>world.save(slot));
});

test('failed loads leave location, queued route and progress unchanged', () => {
  const {world,saves} = fixture();
  world.navigate({x:5,y:2});
  const state={...world.state}, route=[...world.route];
  assert.equal(world.load(1),false);
  for(const patch of [{map:'outside'},{map:'market',col:4},{col:3,row:3},{deliveries:-1},{night:'false'}]){
    saves.save('1',{...state,...patch});
    assert.throws(()=>world.load(1));
    assert.deepEqual(world.state,state);
    assert.deepEqual(world.route,route);
  }
});

test('Walk to store follows the shortest accessible route with edited entrances', () => {
  const {world, blocked} = fixture();
  blocked.add('3,2');
  assert.equal(world.walkToStore(), true);
  assert.deepEqual(world.route, [{x:2,y:3}]);
  assert.ok(world.step());
  assert.ok(world.nearStore);
  assert.ok(world.walkToStore());
  assert.equal(world.route.length, 0);
  world.travel('market');
  assert.ok(world.navigate({x:0,y:0}));
  blocked.add('2,3');
  blocked.add('3,4');
  assert.equal(world.walkToStore(), false);
  assert.equal(world.route.length, 0);
});
