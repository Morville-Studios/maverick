import assert from 'node:assert/strict'

// Runs inside a disposable browser profile against the supplied browser bundle.
async function raceSlots(disableLocks){
  const {openSaveSession}=await import('/engine.js')
  const namespace='save-races-'+disableLocks
  const previous=Object.getOwnPropertyDescriptor(navigator,'locks')
  if(disableLocks)Object.defineProperty(navigator,'locks',{value:undefined,configurable:true})
  const sessions=[]
  const read=result=>{
    if(!result.ok)throw Error('Unexpected save error '+result.reason)
    return result.value
  }
  const expect=(result,reason)=>{
    if(result.ok||result.reason!==reason)throw Error('Expected '+reason+' got '+JSON.stringify(result))
  }
  const policy={manual:2,validate:value=>Number.isSafeInteger(value?.stage)}
  const open=async(version,options=policy)=>{
    const session=read(await openSaveSession(namespace,version,options))
    sessions.push(session)
    return session
  }
  try{
    const old=await open(1)
    const migrate={...policy,migrations:{1:data=>({stage:data.stage+100})}}
    const a=await open(2,migrate), b=await open(2,migrate)
    const broken=await open(2,{...policy,migrations:{1:()=>null}})
    read(await old.save('2',0,{stage:900}))
    let revision=read(await old.load('1')).revision
    let conflicts=0
    for(let i=0;i<20;i++){
      const seed=read(await old.save('1',revision,{stage:i}))
      expect(await broken.save('1',seed.revision,{stage:-1}),'migration')
      const [left,right]=await Promise.all([a.load('1'),b.load('1')])
      const l=read(left), r=read(right)
      if(l.envelope.data.stage!==i+100||r.revision!==seed.revision)throw Error('Migration lost')
      const update=()=>a.save('1',l.revision,l.envelope.data)
      const other=()=>i%2===0?b.delete('1',r.revision):b.save('1',r.revision,{stage:i+500})
      const results=await Promise.all(i%4<2?[update(),other()]:[other(),update()])
      const winner=read(results.find(v=>v.ok)??{ok:false,reason:'no winner'})
      expect(results.find(v=>!v.ok)??{ok:true},'changed')
      conflicts++
      const actual=read(await b.load('1'))
      if(actual.revision!==seed.revision+1||JSON.stringify(actual)!==JSON.stringify(winner))
        throw Error('Stale overwrite')
      if(actual.envelope)revision=read(await b.delete('1',actual.revision)).revision
      else revision=actual.revision
      expect(await old.save('1',0,{stage:-1}),'changed')
      expect(await a.delete('1',seed.revision),'changed')
      if(read(await old.load('2')).envelope.data.stage!==900)throw Error('Other slot changed')
    }
    const last=read(await a.save('1',revision,{stage:42}))
    // Stop a real worker during its transaction, before overwrite confirmation returns.
    async function writer(url,name,disable,revision){
      if(disable)Object.defineProperty(navigator,'locks',{value:undefined})
      const {openSaveSession}=await import(url)
      const opened=await openSaveSession(name,2,{manual:2,validate:()=>true,confirmOverwrite:true})
      if(!opened.ok)throw Error(opened.reason)
      await opened.value.save('1',revision,{stage:-1},()=>{
        postMessage('confirming')
        const deadline=performance.now()+3000
        while(performance.now()<deadline){ /* bounded pause for worker termination */ }
        return false
      })
      postMessage('not terminated')
    }
    const args=[new URL('/engine.js',location.href).href,namespace,disableLocks,last.revision]
    const script='('+writer+')(...'+JSON.stringify(args)+').catch(e=>postMessage(String(e)))'
    const url=URL.createObjectURL(new Blob([script],{type:'text/javascript'}))
    const worker=new Worker(url,{type:'module'})
    try{
      await new Promise((resolve,reject)=>{
        worker.onmessage=e=>e.data==='confirming'?resolve():reject(Error(e.data))
        worker.onerror=e=>reject(Error(e.message))
      })
    }finally{
      worker.terminate()
      URL.revokeObjectURL(url)
    }
    if(JSON.stringify(read(await b.load('1')))!==JSON.stringify(last))throw Error('Lost commit after termination')
    read(await b.save('1',last.revision,{stage:43}))
    if(read(await a.load('1')).envelope.data.stage!==43)throw Error('Writer did not recover')
    if(read(await old.load('2')).envelope.data.stage!==900)throw Error('Other slot changed')
    b.close()
    expect(await b.load('1'),'storage')
    return {conflicts,locks:!!navigator.locks}
  }finally{
    sessions.forEach(session=>session.close())
    if(disableLocks){
      if(previous)Object.defineProperty(navigator,'locks',previous)
      else delete navigator.locks
    }
  }
}

export async function checkSaveSessions(evaluate){
  for(const disabled of [false,true]){
    const report=await evaluate('('+raceSlots+')('+disabled+')')
    assert.equal(report.conflicts,20)
    if(disabled)assert.equal(report.locks,false)
    console.log('Concurrent saves, worker termination and recovery',report)
  }
}
