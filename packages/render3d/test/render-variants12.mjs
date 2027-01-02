// Static lighting and shader reuse. Supply the original renderer as a control.
export async function check(baseline=false,trial=false){
  const {createViewport,prepareFrameAsync}=await import('@morvillestudios/maverick/render3d')
  const {FrameProfiler3D}=await import('@morvillestudios/maverick/production')
  const {surfaces}=await import('/dist/passes.js')
  const assert=(value,message)=>{if(!value)throw Error(message)}
  const size=192
  function open(cache){
    const canvas=document.createElement('canvas'),view=createViewport(canvas,{cacheMaterialVariants:cache})
    view.resize(size,size)
    const gl=canvas.getContext('webgl2'),renderer=surfaces.get(view)
    const counters={links:0,shadows:0,faces:0}
    const link=gl.linkProgram.bind(gl)
    gl.linkProgram=p=>{counters.links++;link(p)}
    const original=renderer.render.bind(renderer)
    renderer.render=(scene,camera)=>{
      if(renderer.getRenderTarget()?.isWebGLCubeRenderTarget)counters.faces++
      return original(scene,camera)
    }
    const shadow=renderer.shadowMap,draw=shadow.render.bind(shadow)
    shadow.render=(...args)=>{
      if(shadow.enabled&&(shadow.autoUpdate||shadow.needsUpdate))counters.shadows++
      return draw(...args)
    }
    const read=()=>{
      const data=new Uint8Array(size*size*4)
      gl.readPixels(0,0,size,size,gl.RGBA,gl.UNSIGNED_BYTE,data)
      assert(gl.getError()===gl.NO_ERROR,'Readback failed')
      return data
    }
    return {view,renderer,read,counters}
  }
  const camera={kind:'perspective',position:[0,.45,3.5],target:[0,0,0],fov:.75}
  const material=(layout,i)=>({camera,ambient:1.7,nodes:[{id:'subject',shape:'box',rotation:[.1,.3,0],
    materialProgram:{layers:[{op:'mix',pattern:layout,color:i%2?0x6099ce:0xc35054,frequency:6,amount:.95}]}}]})
  const same=(x,y)=>x.length===y.length&&x.every((v,i)=>v===y[i])
  async function switches(){
    const {view,read,counters,renderer}=open(true)
    const traces=[],reference=new Map()
    async function sample(layout,i){
      const start=counters.links
      let trace
      await prepareFrameAsync(view,material(layout,i),{measure:{report(t){trace=t}}})
      assert(trace,'No preparation report')
      const pixels=read(),key=layout+i%2
      if(reference.has(key))assert(same(reference.get(key),pixels),'Stale parameters '+key)
      else reference.set(key,pixels)
      traces.push({layout,links:counters.links-start,retained:renderer.info.programs.length,
        newPrograms:trace.newPrograms})
    }
    try{
      await sample('stripes',0)
      for(let i=1;i<=10;i++)await sample('stripes',i)
      const equivalent=counters.links-1
      await sample('checker',0)
      const before=counters.links
      for(let i=0;i<10;i++)await sample(i%2?'checker':'stripes',Math.floor(i/2))
      assert(!same(reference.get('stripes0'),reference.get('checker0')),'Indistinguishable variants')
      assert(!same(reference.get('stripes0'),reference.get('stripes1')),'Stale uniforms')
      const repeated=counters.links-before
      if(!baseline)assert(!equivalent&&!repeated&&before===2,'Unexpected links '+JSON.stringify(traces))
      return {equivalent,repeated,traces,total:counters.links}
    }finally{view.dispose()}
  }
  function lighting(cache,change=''){
    return {camera:change==='camera'?{...camera,position:[.35,.45,3.5]}:camera,cacheLighting:cache,
      sun:{position:change==='light'?[-3,4,2]:[3,4,2],intensity:2,shadows:true,shadowSize:512},ambient:.5,
      reflectionProbe:{position:[0,0,0],size:64,intensity:1,receivers:['mirror'],contributors:{nodes:['card']}},
      nodes:[
        {id:'floor',shape:'box',scale:[5,.1,4],position:[0,change==='receiver'?-.9:-.7,0],castShadow:false},
        {id:'mirror',shape:'sphere',scale:[1.15,1.15,1.15],color:0x374256,metalness:.8,roughness:.05},
        {id:'caster',shape:'box',position:[change==='caster'?-.9:.9,0,0],scale:[.28,.8,.28]},
        {id:'card',shape:'box',emissive:0xff3900,position:[change==='subject'?-2:2,.2,1.2],
          scale:[1,1,.25],castShadow:false}
      ]}
  }
  function staticLight(){
    const test=open(true),control=open(false)
    function draw(change){
      test.view.render(lighting(true,change))
      control.view.render(lighting(false,change))
      const actual=test.read()
      assert(same(actual,control.read()),'Lighting mismatch '+change)
      return actual
    }
    try{
      const first=draw()
      const before={...test.counters}
      assert(before.shadows&&before.faces===6,'No initial capture '+JSON.stringify(before))
      for(let i=0;i<120;i++)test.view.render(lighting(true))
      const fixed={shadows:test.counters.shadows-before.shadows,faces:test.counters.faces-before.faces}
      assert(same(first,test.read()),'Static frame changed')
      if(!baseline)assert(!fixed.shadows&&!fixed.faces,'Redundant updates '+JSON.stringify(fixed))
      if(!baseline){
        const meter=new FrameProfiler3D(test.view)
        try{
          meter.measure(1,()=>test.view.render(lighting(true)))
          assert(before.shadows===test.counters.shadows&&before.faces===test.counters.faces,
            'Profiler disabled static lighting reuse')
          assert(same(first,test.read()),'Profiler changed static lighting')
        }finally{meter.dispose()}
      }
      const effects={}
      for(const kind of ['caster','light','receiver','subject','camera']){
        const after=draw(kind)
        effects[kind]=after.reduce((count,v,i)=>count+(v!==first[i]),0)
        assert(effects[kind]>0,'No visible change '+kind)
        assert(same(first,draw()),'Return mismatch '+kind)
      }
      return {before,fixed,effects}
    }finally{test.view.dispose();control.view.dispose()}
  }
  async function replay(){
    const start=performance.now()
    const shader=open(true),lit=open(true)
    const wait=()=>new Promise(resolve=>requestAnimationFrame(resolve))
    const phases=['','caster','','light','','receiver','','subject','','camera']
    const delivery=[],submit=[],gpuMs=[[],[]],hashes=[]
    const clocks=[shader,lit].map(({renderer},slot)=>{
      const gl=renderer.getContext(),ext=gl.getExtension('EXT_disjoint_timer_query_webgl2')
      const pending=[]
      return (work,sample)=>{
        if(!ext||!sample)return work()
        if(gl.getParameter(ext.GPU_DISJOINT_EXT)){
          for(const q of pending)gl.deleteQuery(q)
          pending.length=0
        }
        while(pending.length&&gl.getQueryParameter(pending[0],gl.QUERY_RESULT_AVAILABLE)){
          const q=pending.shift()
          gpuMs[slot].push(gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6)
          gl.deleteQuery(q)
        }
        if(pending.length>=6)return work()
        const q=gl.createQuery()
        gl.beginQuery(ext.TIME_ELAPSED_EXT,q)
        work()
        gl.endQuery(ext.TIME_ELAPSED_EXT)
        pending.push(q)
      }
    })
    const render=(i,sample)=>{
      const pattern=i%2?'checker':'stripes'
      clocks[0](()=>shader.view.render(material(pattern,i>>1)),sample)
      clocks[1](()=>lit.view.render(lighting(true,phases[Math.floor(i/12)%10])),sample)
    }
    const programs=()=>[shader,lit].map(x=>x.renderer.info.programs.length)
    const memory=()=>[shader,lit].map(x=>({...x.renderer.info.memory}))
    try{
      render(0,false)
      const first=performance.now()-start
      for(let i=0;i<120;i++){
        await wait()
        render(i,false)
        if(!(i%12)||i<4)for(const x of [lit,shader]){
          const bytes=await crypto.subtle.digest('SHA-256',x.read())
          hashes.push(Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join(''))
        }
      }
      const warm={programs:programs(),memory:memory(),elapsed:performance.now()-start}
      let i=0,last=await wait()
      const began=last
      do{
        assert(!document.hidden,'Tab hidden')
        const t=performance.now()
        render(i,i%10===0)
        submit.push(performance.now()-t)
        const next=await wait()
        delivery.push(next-last)
        i++
        last=next
      }while(last-began<60000||i%120)
      return {hashes,first,warm,seconds:(last-began)/1e3,submit,delivery,gpuMs,
        programs:programs(),memory:memory(),shader:shader.counters,lighting:lit.counters}
    }finally{shader.view.dispose();lit.view.dispose()}
  }
  const variants=await switches()
  const light=staticLight()
  return {variants,light,...(trial?{trial:await replay()}:{})}
}
