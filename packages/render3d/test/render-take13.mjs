// Independent long control alongside take12. The fixture owns the full-restart policy.
export async function check(base64){
  const {GameVideo,ParticleEmitter3D,createGraphicsSession3D}=await import('@morvillestudios/maverick/production')
  const {createCameraBank,parseCube,passes}=await import('@morvillestudios/maverick/cinematic')
  const assert=(ok,why)=>{if(!ok)throw Error(why)}
  const width=320,height=180,fps=24,total=240,interrupt=total-2
  const offsets=[.125,.375],shutter={rate:fps,count:3,angle:180,seed:12}
  const video=new Blob([Uint8Array.from(atob(base64),c=>c.charCodeAt(0))],{type:'video/webm'})
  // Decode the existing numbered source once. Decoder and encoding times are separate.
  const player=await GameVideo.load(video,{loop:true}),clips=[]
  try{
    for(let i=0;i<fps;i++){
      const clip=await player.snapshotAt(i/fps,{fps})
      const data=clip.image.getContext('2d').getImageData(0,72,160,1).data
      const number=[0,1,2,3,4].reduce((n,k)=>n+(data[4*(k*32+16)]>128?2**k:0),0)
      assert(clip.frameNumber===i&&number===i,'Wrong source frame '+i)
      clips.push(clip)
    }
  }finally{player.dispose()}
  const camera={kind:'perspective',position:[0,0,3],target:[0,0,0],fov:2*Math.atan(1/3)}
  const nodes=[-2,2].map((x,i)=>({id:'monitor'+i,shape:'box',position:[x,0,-.05],scale:[16/9,2,.1]}))
  const host=document.createElement('div')
  document.body.append(host)
  const session=await createGraphicsSession3D(host,{requires:['cinematic']})
  const clock=()=>performance.now()
  const digest=async value=>{
    const bytes=ArrayBuffer.isView(value)?value:new TextEncoder().encode(JSON.stringify(value))
    const hash=await crypto.subtle.digest('SHA-256',bytes)
    return [...new Uint8Array(hash)].map(b=>b.toString(16).padStart(2,'0')).join('')
  }
  const expected=[],times=[],reference={}
  const report={frames:total,lossFrame:interrupt+1,lossSample:2,attempts:[],recoveries:0}

  async function take(mode){
    const started=clock(),controller=new AbortController()
    const {signal}=controller,bank=createCameraBank(session.view)
    const emitter=new ParticleEmitter3D({preset:'smoke',count:12,seed:14,size:.18,radius:.07,
      lifetime:2,loop:true,speed:.06,color:0xf08888}).attach(session.view)
    const lut=parseCube('LUT_3D_SIZE 2\n'+Array.from({length:8},(_,i)=>[i&1,(i>>1)&1,(i>>2)*.85].join(' ')).join('\n'))
    const views=nodes.map(({id,position:[x]},i)=>({...camera,id,position:[x,0,3],target:[x,0,0],
      rect:[i*.5,0,.5,1],lut,settings:{lutMix:.75}}))
    const target={width,height,rgba:new Uint8ClampedArray(width*height*4)}
    const attempt={mode,submitted:0,completed:0}
    report.attempts.push(attempt)
    function frame(t){
      const screens=nodes.map((node,i)=>{
        const clip=clips[Math.floor((t+offsets[i])*fps+1e-10)%fps]
        return {node:node.id,width:160,height:96,items:[clip,
          {x:8,y:2,width:135,height:20,color:0xffffff,font:'12px sans-serif',text:'Panel '+i+' · '+clip.frameNumber}]}
      })
      emitter.update(t,[-1.8,.45,.5])
      assert(emitter.activeCount>0,'Particles missing')
      return {camera,screens,ambient:1,nodes:[...nodes,
        {id:'cube',shape:'box',scale:[.3,.3,.3],position:[2+.35*Math.sin(t*4),.45,.4],color:0x00ff00}],
        sun:{shadows:true,position:[2,4,3],intensity:1.8,shadowSize:512}}
    }
    async function bundle(index,samples,exposure){
      const previous=bank.reference(frame((index-1)/fps),views),input=frame(index/fps)
      const hashes={exposure,'frame.json':await digest({index,offsets,shutter,samples,width,height})}
      try{
        for(const pass of passes){
          const image=bank.capture(input,views,pass,{previous})
          assert(image.rgba.length===width*height*4,'Incomplete '+pass)
          hashes[pass+'.rgba']=await digest(image.rgba)
          if(pass==='id'){
            assert(Object.values(image.objects).some(o=>o.id==='cube'),'Missing cube')
            hashes['objects.json']=await digest(image.objects)
            hashes['ids.json']=await digest(image.labels)
          }
        }
      }finally{bank.resetHistory(previous)}
      assert(Object.keys(hashes).length===11,'Missing channels')
      if(mode==='control')Object.assign(reference,hashes)
      for(const key of Object.keys(hashes))assert(hashes[key]===reference[key],'Output mismatch '+key)
    }
    try{
      for(let index=0;index<total;index++){
        const samples=[],inject=index===interrupt&&(mode==='loss'||mode==='cancel')
        if(inject)target.rgba.fill(109)
        attempt.submitted++
        let result
        try{
          result=await bank.expose({...shutter,frame:index,signal,target},async seconds=>{
            samples.push(seconds)
            const input=frame(seconds)
            if(inject&&samples.length===2){
              const canvas=session.canvas
              const lost=new Promise(resolve=>canvas.addEventListener('webglcontextlost',resolve,{once:true}))
              canvas.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()
              if(mode==='cancel')controller.abort()
              await lost
            }
            return {frame:input,views}
          })
        }catch(error){
          if(!inject)throw error
          assert(session.view.status==='lost'&&samples.length===2&&!result&&target.rgba.every(n=>n===109),
            'Partial exposure published')
          assert(samples.every((t,i)=>t===times[index][i]),'Interrupted clock drift')
          assert(mode==='cancel'?error.name==='AbortError':error.message.includes('interrupted'),'Wrong interruption '+error)
          attempt.error=error.name
          return
        }
        assert(!inject&&result===target&&samples.length===3,'Failed interruption or incomplete shutter')
        const hash=await digest(result.rgba)
        if(mode==='control'){expected.push(hash);times.push(samples)}
        assert(hash===expected[index]&&samples.every((t,i)=>t===times[index][i]),'Replay drift at '+index)
        attempt.completed++
        if(index===interrupt){
          attempt.throughRetryMs=clock()-started
          await bundle(index,samples,hash)
        }
      }
    }finally{
      bank.dispose();emitter.dispose();lut.dispose()
      attempt.elapsedMs=clock()-started
    }
  }
  try{
    session.resize(width,height)
    await take('control')
    assert(new Set(expected).size>total*.95,'Stationary exposure')
    await take('loss')
    const old=session.canvas,start=clock()
    await session.recover()
    report.recoveries++
    report.recoverMs=clock()-start
    assert(!old.isConnected&&host.children.length===1,'Stale view')
    await take('retry')
    report.replayMs=report.attempts[2].throughRetryMs
    report.repeatedFrames=report.attempts[1].completed
    await take('cancel')
    assert(report.attempts.map(a=>a.completed).join()===[total,interrupt,total,interrupt].join()&&
      report.attempts.at(-1).error==='AbortError'&&session.view.status==='lost','Invalid replay or cancellation')
    return {...report,reference}
  }finally{session.dispose();host.remove()}
}
