import {readFileSync} from 'node:fs'
import {dirname,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {build} from 'vite'

// Browser import maps do not cover worker realms. Bundle only public exports.
export async function fixture(isolated){
  const root=resolve(process.env.MAVERICK_RENDERER_DIST??'dist/render3d','../..')
  const {name,exports,version}=JSON.parse(readFileSync(resolve(root,'package.json')))
  const alias=['./production','./color','.'].map(key=>{
    const entry=exports[key].import
    return {find:name+key.slice(1),replacement:resolve(root,entry.default??entry)}
  })
  const entry=fileURLToPath(new URL('./worker-kernels12.mjs',import.meta.url))
  const result=await build({configFile:false,root:dirname(entry),publicDir:false,logLevel:'error',
    resolve:{alias},build:{write:false,minify:false,target:'es2022',
      lib:{entry,formats:['es']},rolldownOptions:{output:{codeSplitting:false}}}})
  const chunks=[result].flat().flatMap(r=>r.output).filter(x=>x.type==='chunk')
  if(chunks.length!==1||chunks[0].imports.length)throw Error('Expected one standalone worker module')
  return {source:chunks[0].code,version,isolated}
}

export async function check({source,version,isolated}){
  const assert=(condition,reason)=>{if(!condition)throw Error(reason)}
  assert(crossOriginIsolated===isolated,'Unexpected page isolation')
  if(isolated)assert(typeof SharedArrayBuffer==='function','Missing shared memory')
  const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}))
  const kinds=['physics','pathfinding','animation','crowd','visibility','asset']
  const size=4096
  const lut=new TextEncoder().encode('LUT_3D_SIZE 2\n'+Array.from({length:8},(_,i)=>[i&1,i>>1&1,i>>2].join(' ')).join('\n'))
  function make(mode){
    const shared=mode==='shared'
    return Array.from({length:24},(_,i)=>{
      const words=new Int32Array(shared?new SharedArrayBuffer(size):new ArrayBuffer(size))
      const kind=kinds[i%kinds.length]
      words[1]=i+1
      if(kind==='asset'){
        new Uint8Array(words.buffer,8,lut.length).set(lut)
        words[words.length-1]=lut.length
      }
      if(shared)Atomics.store(words,0,1)
      return {id:String(i),input:{kind,words,shared}}
    })
  }
  const real=()=>new Worker(url,{type:'module'})
  try{
    const {execute,BrowserJobPool,runBrowserJobs}=await import(url)
    const mainTasks=make('copy')
    const outputs=await runBrowserJobs(mainTasks,execute)
    const serialBytes=mainTasks.reduce((n,job)=>n+job.input.words.byteLength,0)
    const reference=JSON.stringify([...outputs])
    for(const [id,result] of outputs)
      assert(result.kind===kinds[Number(id)%6]&&result.seed===Number(id)+1&&result.output!=null,'Missing serial result')
    const replay=map=>assert(JSON.stringify([...map])===reference,'Divergent or unordered replay')
    const fallback=await runBrowserJobs(make('copy'),execute,{worker(){throw Error('Unavailable')}})
    replay(fallback)
    const lanes=[]
    for(const count of [1,2,4]){
      for(const mode of ['copy','transfer',...(isolated?['shared']:[])]){
        const pool=new BrowserJobPool(real,count)
        try{
          let jobs=0,bytes=0
          for(let round=0;round<2;round++){
            const tasks=make(mode)
            bytes+=tasks.reduce((n,job)=>n+job.input.words.byteLength,0)
            const results=await pool.run(tasks,execute,undefined,mode==='transfer'?v=>[v.words.buffer]:undefined)
            assert(pool.size===count,'Unexpected serial fallback')
            replay(results)
            for(const {input:{words}} of tasks){
              assert(words.byteLength===(mode==='transfer'?0:size),'Incorrect buffer ownership')
              if(mode==='shared')assert(Atomics.load(words,0)===2,'Missing completion fence')
            }
            jobs+=tasks.length
          }
          lanes.push({count,mode,jobs,bytes})
        }finally{pool.dispose()}
      }
    }

    // Hold the first lane until its peer has returned. No timeout or blocking wait
    // controls the order of completion.
    let started=0,held,peer
    const order=[]
    const reordered=new BrowserJobPool(()=>{
      const worker=real()
      const proxy={postMessage:message=>worker.postMessage(message),terminate:()=>worker.terminate()}
      worker.onmessage=event=>{
        const deliver=()=>{order.push(event.data.seed);proxy.onmessage(event)}
        if(event.data.seed>2){deliver();return}
        if(event.data.seed===1)held=deliver
        else peer=deliver
        if(held&&peer){peer();held()}
      }
      worker.onerror=e=>proxy.onerror(e)
      started++
      return proxy
    },2)
    try{
      replay(await reordered.run(make('copy'),execute))
      assert(started===2&&order[0]===2&&order[1]===1,'Completion order was not inverted')
    }finally{reordered.dispose()}

    const pool=new BrowserJobPool(real,1)
    try{
      const bad=make('copy')
      bad[0].input.kind='fail'
      let failed=false,cancelled=false
      try{await pool.run(bad,execute)}catch(error){failed=String(error).includes('Controlled worker error')}
      assert(failed&&pool.size===0,'Worker failure did not clear the pool')
      const stop=new AbortController()
      const task=pool.run(make('copy'),execute,stop.signal)
      stop.abort()
      try{await task}catch(error){cancelled=error.name==='AbortError'}
      assert(cancelled&&pool.size===0,'Cancellation did not clear the pool')
      replay(await pool.run(make('copy'),execute))
      assert(pool.size===1,'Pool failed to recover')
    }finally{pool.dispose()}
    const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(reference))
    return {version,isolated,kinds,serialBytes,lanes,reordered:order.slice(0,2),
      digest:Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')}
  }finally{URL.revokeObjectURL(url)}
}
