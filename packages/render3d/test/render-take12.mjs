// Two screen offsets, one shutter sequence. Host-owned time survives a lost view.
export async function check(base64){
  const {GameVideo,ParticleEmitter3D,createGraphicsSession3D}=await import('@morvillestudios/maverick/production')
  const {createCameraBank,parseCube,passes}=await import('@morvillestudios/maverick/cinematic')
  const assert=(ok,label)=>{if(!ok)throw Error(label)}
  const video=new Blob([Uint8Array.from(atob(base64),c=>c.charCodeAt(0))],{type:'video/webm'})
  const camera={kind:'perspective',position:[0,0,3],target:[0,0,0],fov:2*Math.atan(1/3)}
  const shutter={frame:12,rate:24,count:2,angle:180,seed:19}
  const nodes=[-4,4].map((x,i)=>({id:'monitor'+i,position:[x,0,-.05],shape:'box',color:0xffffff,scale:[10/3,2,.1]}))
  const host=document.createElement('div')
  document.body.appendChild(host)
  const session=await createGraphicsSession3D(host,{requires:['cinematic']})
  const report={opened:0,closed:0,losses:0,retries:[]}
  async function take(interrupt){
    const player=await GameVideo.load(video,{loop:true})
    const bank=createCameraBank(session.view)
    const emitter=new ParticleEmitter3D({preset:'smoke',count:12,seed:17,size:.18,radius:.07,
      lifetime:2,loop:true,speed:.06,color:0xf08888}).attach(session.view)
    const lut=parseCube('LUT_3D_SIZE 2\n'+Array.from({length:8},(_,i)=>[i&1,(i>>1)&1,(i>>2)*.85].join(' ')).join('\n'))
    report.opened++
    const panels=nodes.map(({id,position:[x]},i)=>({...camera,id,position:[x,0,3],target:[x,0,0],
      rect:[i*.5,0,.5,1],lut,settings:{lutMix:.75}}))
    const times=[]
    async function frame(t){
      const screens=[]
      for(const [i,node] of nodes.entries()){
        const seconds=t+i*.5,clip=await player.snapshotAt(seconds,{fps:24})
        const expected=Math.floor(seconds*24)%24
        assert(clip.frameNumber===expected,'Stale offset '+clip.frameNumber+' vs '+expected)
        const pixels=clip.image.getContext('2d').getImageData(0,72,160,1).data
        const actual=[0,1,2,3,4].reduce((n,k)=>n+(pixels[4*(k*32+16)]>128?2**k:0),0)
        assert(actual===expected,'Decoded source '+actual+' vs '+expected+' at '+seconds)
        screens.push({node:node.id,width:160,height:96,items:[clip,
          {x:8,y:2,width:135,height:20,color:0xffffff,font:'12px sans-serif',text:'Shot '+i+' · '+expected}]})
      }
      emitter.update(t,[-3,.45,.5])
      assert(emitter.activeCount>0,'Particles missing')
      return {camera,screens,ambient:1,nodes:[...nodes,
        {id:'cube',shape:'box',scale:[.3,.3,.3],position:[3+t,.45,.4],color:0x00ff00}],
        sun:{shadows:true,position:[2,4,3],intensity:1.8,shadowSize:512}}
    }
    let previous
    try{
      previous=bank.reference(await frame(.35),panels)
      const input=await frame(.5),images={}
      for(const pass of passes)images[pass]=bank.capture(input,panels,pass,{previous})
      const numbers=[0,160].map(x=>[0,1,2,3,4].reduce((n,k)=>
        n+(images.beauty.rgba[4*(72*320+x+k*32+16)]>128?2**k:0),0))
      assert(numbers.join()==='12,0','Wrong screen frames '+numbers)
      assert(Object.values(images.id.objects).some(o=>o.id==='cube'),'Missing motion target')
      assert(images.shadow.rgba.some((v,i)=>i%4===0&&v>0),'Missing shadow')
      assert(images.motion.rgba.some((v,i)=>i%4===0&&v>0&&Math.abs(128-v)>1),'Missing motion')
      let interrupted
      try{
        images.exposure=await bank.expose(shutter,async seconds=>{
          times.push(seconds)
          const input=await frame(seconds)
          if(interrupt&&times.length===2){
            const canvas=session.canvas
            const lost=new Promise(resolve=>canvas.addEventListener('webglcontextlost',resolve,{once:true}))
            canvas.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()
            await lost
          }
          return {frame:input,views:panels,options:{previous}}
        })
      }catch(e){interrupted=e}
      if(interrupt){
        assert(!images.exposure&&interrupted?.message.includes('interrupted')&&session.view.status==='lost',
          'Partial exposure accepted '+interrupted)
        report.losses++
        return {times}
      }
      if(interrupted)throw interrupted
      return {times,images}
    }finally{
      if(previous)bank.resetHistory(previous)
      bank.dispose()
      emitter.dispose()
      lut.dispose()
      player.dispose()
      assert(!previous?.size,'Previous-frame data retained')
      report.closed++
    }
  }
  try{
    assert(session.info.actual==='webgl2','Unexpected cinematic backend')
    session.resize(320,96)
    const control=await take(false)
    for(let cycle=0;cycle<2;cycle++){
      const old=session.view,canvas=session.canvas
      const partial=await take(true)
      await session.recover()
      assert(old.status==='disposed'&&!canvas.isConnected&&host.children.length===1,'Stale canvas')
      const retry=await take(false)
      for(const sample of [partial,retry])
        assert(sample.times.length===2&&sample.times.join()===control.times.join(),'Shutter time drift')
      const matches={}
      for(const pass of [...passes,'exposure']){
        const a=control.images[pass],b=retry.images[pass]
        assert(a.width===320&&b.width===320&&a.height===96&&b.height===96&&
          a.rgba.length===b.rgba.length&&a.rgba.every((v,i)=>v===b.rgba[i]),'Capture mismatch '+pass)
        matches[pass]=a.rgba.length
      }
      for(const key of ['objects','labels'])assert(JSON.stringify(control.images.id[key])===
        JSON.stringify(retry.images.id[key]),'Changed '+key)
      report.retries.push({matches,times:retry.times})
    }
    assert(report.opened===report.closed,'Leaked host lease')
    return report
  }finally{session.dispose();host.remove()}
}
