import test from 'node:test';
import assert from 'node:assert/strict';
import { SaveManager, SaveStorageAdapter } from '../src/PersistenceAndAssets';

type State = {stage:number};
const validate = (state: unknown): state is State => Number.isSafeInteger((state as State)?.stage);
const auto = {kind:'autosave'} as const, checkpoint = {kind:'checkpoint'} as const;
function fixture() {
  const items = new Map<string,string>();
  const storage: SaveStorageAdapter = {
    getItem:key => items.get(key) ?? null,
    setItem:(key,data) => items.set(key,data),
    removeItem:key => items.delete(key)
  };
  return {storage,items,manager:new SaveManager('test',2,storage)};
}

test('hidden serialization hooks and getters cannot replace a valid save', () => {
  const {manager,items} = fixture();
  const slots = manager.slots({validate,manual:1});
  assert.ok(slots.save('1',{stage:12}).ok);
  const before = [...items];
  let calls = 0;
  const hook = () => { calls++; return {stage:1}; };
  for (const state of [
    Object.defineProperty({stage:2},'toJSON',{value:hook}),
    {stage:3, nested:Object.defineProperty([], 'toJSON',{value:hook})},
    {get stage() { calls++; return 4; }}
  ]) {
    assert.deepEqual(slots.save('1',state),{ok:false,reason:'invalid'});
    assert.deepEqual([...items],before);
  }
  assert.equal(calls,0);
});

test('fixed, named, checkpoint and automatic slots stay isolated across games and modes', () => {
  const {items,manager,storage} = fixture();
  const normal = manager.slots({validate,manual:3});
  assert.deepEqual(normal.slots,['1','2','3']);
  assert.deepEqual(normal.load('1'),{ok:false,reason:'missing'});
  for (const slot of normal.slots) {
    assert.ok(normal.save(slot,{stage:Number(slot)}).ok);
    const loaded = normal.load(slot);
    assert.ok(loaded.ok && loaded.value.data.stage === Number(slot));
  }
  assert.deepEqual(normal.save('4',{stage:4}),{ok:false,reason:'forbidden'});
  assert.equal(items.size,3);
  const another = new SaveManager('another',2,storage).slots({validate,manual:3});
  assert.deepEqual(another.load('1'),{ok:false,reason:'missing'});
  const names = manager.slots({validate,manual:['autosave']});
  const automatic = manager.slots({validate,autosave:true});
  const checkpoints = manager.slots({validate,checkpoint:true});
  assert.ok(names.save('autosave',{stage:10}).ok && automatic.save(auto,{stage:20}).ok);
  assert.ok(checkpoints.save(checkpoint,{stage:30}).ok);
  assert.equal(automatic.save(checkpoint,{stage:0}).ok,false);
  assert.equal(checkpoints.save('autosave',{stage:0}).ok,false);
  assert.equal(manager.load<State>('autosave')?.data.stage,10);
  const before = [...items];
  const hardcore = manager.slots({validate});
  assert.deepEqual(hardcore.list(),[]);
  for (const slot of ['1','autosave',auto,checkpoint]) {
    assert.equal(hardcore.save(slot,{stage:0}).ok,false);
    assert.equal(hardcore.load(slot).ok,false);
    assert.equal(hardcore.delete(slot).ok,false);
  }
  const readOnly = manager.slots({validate,manual:3,write:false});
  assert.ok(readOnly.load('1').ok && !readOnly.delete('1').ok);
  const writeOnly = manager.slots({validate,manual:3,load:false});
  assert.ok(!writeOnly.load('1').ok && !writeOnly.list()[0].result.ok);
  assert.deepEqual([...items],before);
});

test('original envelope survives failed migrations, invalid data, quota and stale confirmations', () => {
  const {items,manager,storage} = fixture();
  const old = new SaveManager('test',1,storage);
  old.save('A',{level:3});
  const before = [...items];
  const broken = manager.slots({validate,manual:['A'],migrations:{1:() => ({stage:'oops'})}});
  for (const action of [broken.load('A'), broken.save('A',{stage:99}), broken.delete('A')]) {
    assert.deepEqual(action,{ok:false,reason:'migration'});
  }
  const slots = manager.slots({validate,manual:['A'],migrations:{1:data => ({stage:data.level})},
    confirmOverwrite:true,confirmDelete:true});
  const result = slots.load('A');
  assert.ok(result.ok && result.value.data.stage === 3);
  const meta = slots.list()[0].result;
  assert.ok(meta.ok && meta.value.version === 1 && meta.value.savedAt === result.value.savedAt);
  for (const state of [{stage:NaN},{stage:2.5},{stage:1,object:new Map()},{stage:1,value:undefined}]) {
    assert.deepEqual(slots.save('A',state,()=>true),{ok:false,reason:'invalid'});
  }
  assert.deepEqual(slots.delete('A',()=>false),{ok:false,reason:'confirmation'});
  assert.deepEqual(slots.save('A',{stage:4}),{ok:false,reason:'confirmation'});
  const quota = new SaveManager('test',2,{...storage,setItem(){ throw {name:'QuotaExceededError'}; }})
    .slots({validate,manual:['A'],migrations:{1:()=>({stage:1})}});
  assert.deepEqual(quota.save('A',{stage:1}),{ok:false,reason:'quota'});
  assert.deepEqual([...items],before);
  assert.deepEqual(slots.delete('A',()=>{old.save('A',{level:6}); return true;}),{ok:false,reason:'changed'});
  assert.ok(slots.save('A',{stage:7},action=>action==='overwrite').ok);
  assert.equal(manager.load<State>('A')?.data.stage,7);
  assert.ok(slots.delete('A',action=>action==='delete').ok);
  assert.equal(items.size,0);
});

test('corruption, unavailable storage and invalid slot declarations are distinguishable', () => {
  const {items,manager,storage} = fixture();
  assert.throws(()=>manager.slots({validate,manual:['x','x']}));
  assert.throws(()=>manager.slots({validate,manual:['x:save:y']}));
  const slots = manager.slots({validate,manual:1});
  for (const raw of ['','no JSON','{}','null']) {
    items.set('test:save:1',raw);
    assert.deepEqual(slots.load('1'),{ok:false,reason:'corrupt'});
    assert.deepEqual(slots.save('1',{stage:1}),{ok:false,reason:'corrupt'});
    assert.equal(items.get('test:save:1'),raw);
  }
  storage.getItem = ()=>{ throw Error('Unavailable'); };
  assert.deepEqual(slots.load('1'),{ok:false,reason:'storage'});
});
