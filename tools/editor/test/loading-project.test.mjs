import assert from 'node:assert/strict';
import test from 'node:test';
import {assetFile, defaults, dependencies, loadingAssets, resolveBundles, loadingOperation} from '../loading-project.mjs';

const project = {
  revision:'a'.repeat(64),
  index:{schemaVersion:6,startupSceneId:'menu',resources:[
    {kind:'scene',id:'menu'}, {kind:'scene',id:'game'},
    {kind:'spritesheet',id:'brand',asset:'src/content/spritesheets/brand.png'},
    {kind:'font',id:'mono',asset:'src/content/fonts/mono.ttf'},
    {kind:'sound',id:'bell',asset:'src/content/audio/bell.wav'},
  ]},
};
const data = {...defaults,logo:'brand', shared:['font:mono'],
  scenes:{game:{required:['spritesheet:brand'],optional:['sound:bell']}}};

test('loading editor creates a revision-checked, independent project operation',()=>{
  const bundle = loadingOperation(project,'game',data);
  assert.equal(bundle.expectedRevision,project.revision);
  assert.equal(bundle.index.startupSceneId,'game');
  assert.deepEqual(bundle.index.loading,data);
  assert.deepEqual(bundle.writes,[]);
  assert.deepEqual(loadingAssets(project.index),['spritesheet:brand','font:mono','sound:bell']);
  bundle.index.loading.scenes.game.optional.pop();
  assert.equal(data.scenes.game.optional.length,1);
  assert.equal(project.index.loading,undefined);
});

test('loading settings reject missing and ambiguous assets and unsafe paths',async()=>{
  for (const patch of [{logo:'missing'},{label:' '},{accent:'orange'},{shared:['font:missing']},
    {scenes:{missing:{required:[],optional:[]}}},{shared:['sound:bell']}]) {
    assert.throws(()=>loadingOperation(project,'menu',{...data,...patch}));
  }
  await assert.rejects(assetFile({index:{resources:[
    {kind:'spritesheet',id:'brand',asset:'src/content/spritesheets/../logo.png'},
  ]}},'spritesheet:brand'),/Invalid asset path/);
});

test('bundle dependencies follow deep managed references, skip unrelated data and terminate cycles',()=>{
  const refs = dependencies([
    {kind:'spritesheet',id:'hero',usedBy:['animation:walk']},
    {kind:'font',id:'title',usedBy:['ui:main/label']},
    {kind:'ui',id:'main',usedBy:['scene:menu']},
    {kind:'behavior',id:'player',usedBy:['scene:game/avatar','animation:walk']},
    {kind:'animation',id:'walk',usedBy:['behavior:player/move']},
  ],'game');
  assert.ok(refs.has('spritesheet:hero'));
  assert.ok(!refs.has('font:title'));
});

test('derived requirements override optional entries and preserve explicit script assets',()=>{
  const draft = {...defaults,shared:[],scenes:{game:{required:['font:mono'],optional:['sound:bell']}}};
  const {plan,fallback}=resolveBundles(project.index,[{kind:'sound',id:'bell',usedBy:['scene:game']}],draft);
  assert.deepEqual(plan.scenes.game,{required:['font:mono','sound:bell'],optional:[]});
  assert.deepEqual(plan.scenes.menu,{required:[],optional:[]});
  assert.deepEqual(fallback,['spritesheet:brand']);
  assert.deepEqual(draft.scenes.game.optional,['sound:bell']);
});
