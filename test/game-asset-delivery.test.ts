import test from 'node:test'
import assert from 'node:assert/strict'
import { GameAssetDelivery } from '../src/GameAssetDelivery'
import { contentDigest } from '../src/ContentCatalog'

test('one uncached pointer at a time, scoped repair only after confirmation', async t=>{
  const deleted:string[]=[]
  const previous=Object.getOwnPropertyDescriptor(globalThis,'caches')
  Object.defineProperty(globalThis,'caches',{configurable:true,value:{
    delete:async(name:string)=>deleted.push(name)
  }})
  t.after(()=>{if(previous) Object.defineProperty(globalThis,'caches',previous)
    else Reflect.deleteProperty(globalThis,'caches')})
  let calls=0,reloads=0,version='1'
  const delivery=new GameAssetDelivery({gameId:'example',currentVersion:'1',reload(){reloads++},
    fetcher:async(url,init)=>{
      assert.match(String(url),/version\.json\?_t=\d+/)
      assert.equal(init?.cache,'no-store')
      calls++
      return Response.json({version})
    }})
  const pending=delivery.check()
  assert.equal(pending,delivery.check())
  await pending
  assert.equal(calls,1)
  assert.ok(delivery.lastCheck)
  assert.equal(await delivery.apply({checkpoint:()=>true}),'current')
  assert.equal(await delivery.apply({checkpoint:()=>false,repair:true}),'deferred')
  await assert.rejects(delivery.apply({checkpoint:()=>{throw Error('quota')},repair:true}),/quota/)
  assert.deepEqual(deleted,[])
  assert.equal(reloads,0)
  assert.equal(await delivery.apply({checkpoint:async()=>true,repair:true}),'refreshing')
  assert.deepEqual(deleted,['maverick:assets:example'])
  version='2'
  assert.equal(await delivery.apply({checkpoint:result=>result.latestVersion==='2'}),'refreshing')
  assert.equal(reloads,2)
  assert.equal(deleted.length,1)
  delivery.dispose()
  await assert.rejects(delivery.check(),/disposed/)
})

test('failure, offline, malformed or stale manifests cannot initiate a restart',async()=>{
  const options={gameId:'game',currentVersion:'1',versionUrl:'https://fixture.test/game/version.json'}
  assert.throws(()=>new GameAssetDelivery({...options,pollIntervalMs:1}),/polling/)
  const startup=[{url:'index.html',sha256:await contentDigest(new TextEncoder().encode('ok'))}]
  const valid={gameId:'game',version:'2',startup}
  let payload:unknown=null,body='stale',saves=0,reloads=0
  const delivery=new GameAssetDelivery({...options,requireManifest:true,reload(){reloads++},
    fetcher:async(url,init)=>{
      if (!payload) throw Error('offline')
      if (String(url).includes('version.json')) return Response.json(payload)
      assert.equal(String(url),'https://fixture.test/game/index.html')
      assert.equal(init?.cache,'reload')
      return new Response(body)
    }})
  const apply=()=>delivery.apply({checkpoint:()=>!!++saves,repair:true})
  for(payload of [null,{}, {...valid,gameId:'other'}, {...valid,startup:[]},
    {...valid,startup:[...startup,{...startup[0],url:'../other.js'}]},valid])
    await assert.rejects(apply())
  assert.equal(saves,0)
  assert.equal(reloads,0)
  body='ok'
  await apply()
  assert.equal(reloads,1)
  delivery.dispose()
})

test('concurrent reads cancel independently and the last client aborts a stale transfer',async()=>{
  const data=new TextEncoder().encode('hello')
  const file={url:'asset.bin',sha256:await contentDigest(data)}
  let calls=0,aborts=0
  let release!:()=>void
  const started=new Promise<void>(resolve=>release=resolve)
  const delivery=new GameAssetDelivery({gameId:'example',currentVersion:'1',
    fetcher:async(_,init)=>{
      if(++calls===1) return new Response(data)
      if(calls===2) return new Response('corrupt')
      return new Promise<Response>((_,reject)=>{
        init?.signal?.addEventListener('abort',()=>{aborts++;reject(Error('stopped'))})
        release()
      })
    }})
  const stop=new AbortController()
  const stale=delivery.readAsset(file,stop.signal)
  const a=delivery.readAsset(file),b=delivery.readAsset(file)
  stop.abort()
  await assert.rejects(stale,/abort/i)
  const first=await a,second=await b
  first.fill(0)
  assert.deepEqual(second,data)
  assert.equal(calls,1)
  await assert.rejects(delivery.readAsset(file),/digest mismatch/)
  const all=new AbortController()
  const pending=delivery.readAsset(file,all.signal)
  await started
  all.abort()
  await assert.rejects(pending,/abort/i)
  assert.equal(aborts,1)
  delivery.dispose()
})
