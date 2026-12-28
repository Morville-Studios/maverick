import assert from 'node:assert/strict'

async function revisionChecks(){
  const {GameAssetDelivery,SaveManager,contentDigest}=await import('/engine.js')
  const gameId='revisions',compatibility='saves-v1'
  const bytes=text=>new TextEncoder().encode(text)
  const text=data=>new TextDecoder().decode(data)
  const saved=new SaveManager(gameId,1)
  saved.save('main',{stage:5})
  const calls={}
  let fault='',manifest
  const create=()=>new GameAssetDelivery({gameId,currentVersion:'1',requireManifest:true,
    fetcher:async input=>{
      if(fault==='offline')throw Error('offline')
      if(String(input).includes('version.json'))return Response.json(manifest)
      const path=new URL(input).pathname.split('/').pop()
      const value=path==='shared.js'?'shared':manifest.version+path
      calls[value]=(calls[value]??0)+1
      if(path==='game.js'){
        if(fault==='before')throw Error('unavailable')
        if(fault==='during')return new Response(new ReadableStream({
          start(c){c.enqueue(bytes('partial'))},pull(c){c.error(Error('stream lost'))}
        }))
        if(fault==='corrupt')return new Response('stale')
        if(fault==='nostore')return new Response(value,{headers:{'cache-control':'no-store'}})
      }
      return new Response(value)
    }})
  const pointer=async version=>({
    gameId,version,compatibility,
    startup:await Promise.all(['shared.js','index.html','game.js'].map(async url=>({
      url,sha256:await contentDigest(bytes(url==='shared.js'?'shared':version+url))
    })))
  })
  const change={compatibility,checkpoint:()=>true}
  const check=(value,reason)=>{if(!value)throw Error(reason)}
  const fails=async(operation,pattern)=>{
    try{await operation()}catch(error){
      if(pattern.test(error.message))return
      throw Error('Expected '+pattern+', got '+error.name+' '+error.message)
    }
    throw Error('Failure not detected '+pattern)
  }
  let delivery=create()
  const restart=async version=>{
    delivery.dispose()
    delivery=create()
    fault='offline'
    const current=await delivery.currentRevision(compatibility)
    check(current?.version===version,'Wrong startup '+current?.version)
    for(const file of ['index.html','game.js','shared.js']){
      const actual=text(current.files.get(file))
      check(actual===(file==='shared.js'?'shared':version+file),'Mixed startup '+file)
    }
    check(saved.load('main').data.stage===5,'Saved progress lost')
    fault=''
  }
  const install=()=>delivery.installRevision(change)
  manifest=await pointer('1')
  await install()
  await restart('1')
  manifest=await pointer('2')
  for(const [mode,pattern] of [['offline',/offline/],['before',/unavailable/],['during',/stream lost|Failed to fetch|operation was aborted/i],
    ['corrupt',/digest/],['nostore',/persistent storage/]]){
    fault=mode
    await fails(install,pattern)
    await restart('1')
  }
  check(calls['2index.html']===1 && calls['2game.js']===4 && calls.shared===1,'Unbounded or repeated requests')
  const controller=new AbortController()
  await fails(()=>delivery.installRevision({...change,signal:controller.signal,
    checkpoint(){controller.abort(Error('after transfer'));return true}}),/after transfer|abort/i)
  await restart('1')
  const valid=manifest
  for(manifest of [{...valid,gameId:'other'},{...valid,compatibility:'saves-v2'},
    {...valid,startup:[...valid.startup,valid.startup[0]]}]){
    await fails(install,/another game|Incompatible|Duplicate/)
    await restart('1')
  }
  manifest=valid
  const original=IDBObjectStore.prototype.put
  try{
    for(const mode of ['quota','activation']){
      IDBObjectStore.prototype.put=function(value,key){
        if(this.name!=='games'||key!==gameId)return original.call(this,value,key)
        if(mode==='quota')throw new DOMException('quota','QuotaExceededError')
        const result=original.call(this,value,key)
        this.transaction.abort()
        return result
      }
      await fails(install,/quota|abort/i)
      await restart('1')
    }
  }finally{IDBObjectStore.prototype.put=original}
  check(await delivery.installRevision({...change,checkpoint:()=>false})===undefined,'Denied checkpoint')
  await restart('1')
  const first=await install()
  check(calls['2game.js']===5 && calls['2index.html']===1 && calls.shared===1,'Repeated valid download')
  first.files.get('index.html').fill(0)
  await restart('2') // first launch interrupted before game initialization completed
  fault='offline'
  await delivery.rollbackRevision(change)
  await restart('1')
  const concurrent=create()
  try{
    await fails(()=>delivery.installRevision({...change,checkpoint:async()=>{
      await concurrent.installRevision(change)
      return true
    }}),/changed during update/)
  }finally{concurrent.dispose()}
  await restart('2')
  manifest=await pointer('1')
  manifest.version='2'
  await fails(install,/Different manifest/)
  await restart('2')
  delivery.dispose()
  return calls
}

export async function checkGameRevisions(evaluate){
  const counts=await evaluate('('+revisionChecks+')()')
  assert.equal(counts.shared,1)
  assert.equal(counts['2game.js'],5)
  console.log('Verified delivery, interruption recovery and rollback',counts)
}
