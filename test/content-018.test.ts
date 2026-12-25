import assert from 'node:assert/strict';
import {test} from 'node:test';
import {mkdirSync,mkdtempSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {BrowserAssetBuilder,BrowserAssetError,ContentCatalog,contentDigest,FixedReplay,
  type BrowserAssetSource,type CatalogAsset,type ContentPack} from '../src';

const encode=(text:string)=>new TextEncoder().encode(text);
async function entry(id:string,value=id,dependencies:string[]=[]):Promise<CatalogAsset>{
  return {id,url:value,sha256:await contentDigest(encode(value)),dependencies,labels:['all',id]};
}
const pack=(id:string,assets:CatalogAsset[]):ContentPack=>({id,compatibility:'1',assets});
test('G094 labels, interrupted upgrades and byte leases',async()=>{
  const downloads:string[]=[];
  const catalog=new ContentCatalog('1',async a=>{
    downloads.push(a.url);
    if(a.url==='offline')throw Error('Interrupted');
    return encode(a.url);
  });
  const assets=await Promise.all(Array.from({length:100},(_,i)=>entry('id'+i,'r'+i,i?['id0']:[])));
  await catalog.installBase(pack('base',assets));
  assert.equal(downloads.length,100);assert.equal(catalog.resolve('all').length,100);
  for(let i=0;i<100;i++){
    const lease=catalog.acquire(...catalog.resolve('id'+i));
    assert.deepEqual(lease.bytes('id0'),encode('r0'));
    lease.release();assert.throws(()=>lease.bytes('id0'));
  }
  const first=catalog.acquire('id1'),second=catalog.acquire('id2');
  for(let i=0;i<20;i++){
    assets[0]=await entry('id0','v'+i);
    await catalog.installBase(pack('base',assets));
    assert.equal(downloads.length,101+i);
    assert.equal(downloads.at(-1),'v'+i);
  }
  const before=catalog.residentBytes;
  first.release();assert.equal(catalog.residentBytes,before);
  assert.deepEqual(second.bytes('id0'),encode('r0'));second.release();
  assert.equal(catalog.residentBytes,before-2);
  assets[0]=await entry('id0','new');assets[1]=await entry('id1','offline');
  await assert.rejects(catalog.installBase(pack('base',assets)),/Interrupted/);
  const old=catalog.acquire('id1');
  assert.deepEqual(old.bytes('id0'),encode('v19'));old.release();
});

test('G096 optional packs leave the installed base and existing leases intact',async()=>{
  const catalog=new ContentCatalog('1',async a=>encode(a.url));
  const shared=await entry('shared');
  await catalog.installBase(pack('base',[shared]));
  const baseline=catalog.residentBytes,base=catalog.acquire('shared');
  for(let i=0;i<20;i++){
    for(const id of ['north','south','west']){
      await catalog.install(pack(id,[shared,await entry(id,id+'v1',['shared'])]));
      const prior=catalog.acquire(id);
      await catalog.install(pack(id,[shared,await entry(id,id+'v2',['shared'])]));
      assert.deepEqual(prior.bytes(id),encode(id+'v1'));
      prior.release();
      await assert.rejects(catalog.install({id,compatibility:'2',assets:[]}),/Incompatible/);
      await assert.rejects(catalog.install(pack(id,[{...await entry(id),url:'wrong'}])),/mismatch/);
      const current=catalog.acquire(id);
      assert.deepEqual(current.bytes(id),encode(id+'v2'));
      assert.deepEqual(current.bytes('shared'),base.bytes('shared'));
      current.release();
    }
    for(const id of ['south','north','west'])await catalog.unload(id);
    assert.equal(catalog.residentBytes,baseline);
    assert.deepEqual(base.bytes('shared'),encode('shared'));
  }
  await assert.rejects(catalog.unload('base'));
  base.release();
});

test('G095 P34 headless project, clean and incremental browser variants, diagnostics and replay',async t=>{
  const {validate,renderGenerated}=require(resolve('packages/create-maverick/lib/project.cjs'));
  mkdirSync('.artifacts',{recursive:true});
  const root=mkdtempSync(resolve('.artifacts','content-018-'));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  for(const dir of ['src/content/scenes','src/content/spritesheets','src/generated','high','mobile'])
    mkdirSync(join(root,dir),{recursive:true});
  const sheets=Array.from({length:1000},(_,i)=>({id:'image'+i,kind:'spritesheet',asset:'src/content/spritesheets/'+i+'.rgba'}));
  const scenes=Array.from({length:10},(_,i)=>({id:'room'+i,kind:'scene',data:'src/content/scenes/'+i+'.json'}));
  const index={projectId:'build-test',schemaVersion:6,startupSceneId:'room0',resources:[...sheets,...scenes]};
  for(const {id,data} of scenes)writeFileSync(join(root,data),JSON.stringify({id,version:1,elements:[]}));
  sheets.forEach(({asset},i)=>writeFileSync(join(root,asset),new Uint8Array(64).fill(i%255)));
  writeFileSync(join(root,'maverick.project.json'),JSON.stringify(index));
  writeFileSync(join(root,'src/generated/registerProject.ts'),renderGenerated(index));
  validate(root);
  function project():BrowserAssetSource[]{
    return [...sheets.map(({id,asset})=>({id,path:asset,data:readFileSync(join(root,asset)),texture:{width:4,height:4}})),
      ...scenes.map(({id,data},i)=>({id,path:data,data:readFileSync(join(root,data)),
        dependencies:sheets.slice(i*100,i*100+100).map(s=>s.id)}))];
  }
  const builder=new BrowserAssetBuilder(),variants=[{id:'high',format:'rgba8',scale:1},{id:'mobile',format:'rgb565',scale:.5}] as const;
  const write=({url}:{url:string},bytes:Uint8Array)=>writeFileSync(join(root,url),bytes);
  for(const variant of variants)await builder.build(project(),variant,write);
  const timings:number[]=[];
  for(let i=0;i<20;i++){
    const n=i*49;
    writeFileSync(join(root,sheets[n].asset),new Uint8Array(64).fill(255));
    const start=performance.now(),sources=project(),updates=[];
    for(const variant of variants){
      const written:string[]=[];
      const result=await builder.build(sources,variant,(output,bytes)=>{
        written.push(output.id);write(output,bytes);
        if(output.texture)assert.equal(bytes.length,variant.scale===1?64:8);
      });
      assert.deepEqual(written,['image'+n,'room'+Math.floor(n/100)]);
      updates.push(result.assets);
    }
    timings.push(performance.now()-start);
    for(let j=0;j<2;j++){
      const clean=await new BrowserAssetBuilder().build(sources,variants[j],()=>{});
      assert.deepEqual(clean.assets,updates[j]);
    }
  }
  timings.sort((a,b)=>a-b);
  console.log('P34 two-variant combined p95 ms',timings[18]);
  assert.ok(timings[18]<=5000);
  const sources=project();
  for(let i=0;i<10;i++){
    const source=sources[i*100],old=source.data;
    source.data=old.subarray(1);
    await assert.rejects(builder.build(sources,variants[0],()=>{}),(error:BrowserAssetError)=>{
      assert.ok(error instanceof BrowserAssetError);
      assert.equal(error.diagnostic.path,source.path);assert.equal(error.diagnostic.resourceId,source.id);
      assert.match(error.diagnostic.recovery,/width.*height.*4 bytes/);return true;
    });
    source.data=old;
  }
  const recording=new FixedReplay(1/60,{scene:0});
  for(let i=0;i<10;i++)recording.record({pressed:['advance'],held:[],released:[],axes:[],touches:[]});
  const file=join(root,'trace.json');
  writeFileSync(file,JSON.stringify(recording.snapshot()));
  const replay=FixedReplay.restore<{scene:number}>(JSON.parse(readFileSync(file,'utf8')));
  const simulate=(state:{scene:number},input:{pressed:readonly string[]})=>{
    if(input.pressed.includes('advance')&&!scenes[++state.scene])throw Error('Unknown scene '+state.scene);
  };
  assert.equal(replay.seek(9,simulate).scene,9);
  for(const trace of [recording,replay])assert.throws(()=>trace.seek(10,simulate),/Unknown scene 10/);
});
