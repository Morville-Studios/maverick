// Keep the same game, timing source and input sequence for both package versions.
// The browser runner injects this function in a fresh, uncached document.
export async function check(characters=false,smoke=false,table=false){
  const start=performance.now(),raf=window.requestAnimationFrame.bind(window)
  const next=()=>new Promise(resolve=>raf(()=>resolve(performance.now())))
  const canvas=document.createElement('canvas')
  document.body.append(canvas)
  let dispose=()=>{}, draw, tick=0, update=0, meter
  const rows=[]
  const heap=()=>performance.memory?.usedJSHeapSize??null
  try{
    if(table){
      const {createViewport}=await import('/dist/index.js')
      const {FrameProfiler3D}=await import('/dist/production.js')
      const {createCameraBank}=await import('/dist/cinematic/index.js')
      const {tableFixture}=await import('/table-fixture12.mjs')
      canvas.width=1920
      canvas.height=1080
      const view=createViewport(canvas),bank=createCameraBank(view)
      const {frame,panel,configuration}=tableFixture()
      meter=new FrameProfiler3D(view)
      dispose=()=>{meter.dispose();bank.dispose();view.dispose()}
      draw=()=>{
        const before=performance.now()
        panel.position=[Math.sin(tick*.03)*.05,1.48,4.22]
        update=performance.now()-before
        meter.measure(++tick,()=>bank.render(frame,configuration(48,4)))
        canvas.getContext('webgl2').flush()
        const sample=meter.latest()
        if(!sample?.draws)throw Error('Empty tabletop')
        return sample
      }
    }else if(characters){
      const {createViewport}=await import('/dist/index.js')
      const {FrameProfiler3D}=await import('/dist/production.js')
      const {createCameraBank}=await import('/dist/cinematic/index.js')
      canvas.width=1920
      canvas.height=1080
      const view=createViewport(canvas,{authoredCel:true,cacheActorPoses:true,batchActorSkins:true})
      const bank=createCameraBank(view)
      dispose=()=>{meter?.dispose();bank.dispose();view.dispose()}
      const response=await fetch('/celia-leung.crowd.glb')
      if(!response.ok)throw Error('Missing Town crowd tier')
      await view.loadGLB('Celia',await response.arrayBuffer())
      meter=new FrameProfiler3D(view)
      const camera={kind:'perspective',target:[0,.9,0],position:[0,.9,4.5],fov:.8}
      const panels=[{...camera,id:'main',rect:[0,0,1,1]}]
      const actors=Array.from({length:6},(_,i)=>({id:'person'+i,asset:'Celia',
        position:[(i-2.5)*.9,0,0],rotation:[0,(i%3-1)*.17,0],motion:{clip:'walk',seconds:0}}))
      const frame={camera,actors,nodes:[],ambient:1.6,sun:{position:[3,4,5],intensity:2,shadows:true}}
      draw=()=>{
        const before=performance.now()
        actors.forEach((actor,i)=>actor.motion.seconds=(tick%600)/60+i*.13)
        update=performance.now()-before
        meter.measure(++tick,()=>bank.render({...frame},panels))
        const sample=meter.latest()
        if(!sample?.draws)throw Error('Empty character frame')
        return sample
      }
    }else{
      const {Game}=await import('/esm/index.js')
      class Starter extends Game{
        x=320
        onReady(){this.Input.bindAction('right',['ArrowRight'])}
        onDisengaged(){}
        onUpdate(dt){
          const before=performance.now()
          this.x+=dt*120*(this.Input.isActionPressed('right')?1:-1)
          tick++
          update=performance.now()-before
        }
        onDraw(){
          this.Viewport.clear()
          this.Viewport.drawCircle(this.x,180,18,'#00d4ff')
          this.Viewport.drawText('Maverick starter',{x:20,y:30},{family:'sans-serif',size:'20px',color:'#ffffff'})
        }
      }
      const game=new Starter({name:'Replay baseline',viewport:{width:640,height:360,fps:60}})
      game.mount(canvas,{shell:false})
      dispose=()=>game.unmount()
      game.pause()
      draw=()=>{
        game.Input.setKeyState('ArrowRight',tick%120<60)
        if(game.stepOnce(1/60)!==1)throw Error('Unexpected fixed update count')
        if(tick%120===0&&Math.abs(game.x-320)>1e-6)throw Error('Input replay drift')
      }
    }
    const gl=canvas.getContext('webgl2')
    if(!gl)throw Error('Expected WebGL2')
    const ext=gl.getExtension('WEBGL_debug_renderer_info')
    const renderer=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):null
    const heapBefore=heap()
    draw()
    const firstSubmitMs=performance.now()-start
    const firstCallbackMs=await next()-start
    // Freeze the same number of simulation steps on faster and slower devices.
    const probes=[]
    while(tick<(smoke?12:600)){
      draw()
      if([6,120,300,480].includes(tick)){
        const bytes=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4)
        gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
        if(gl.getError()!==gl.NO_ERROR||!bytes.some((v,i)=>i%4!==3&&v>0))throw Error('No rendered image')
        const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))
        probes.push(Array.from(digest,v=>v.toString(16).padStart(2,'0')).join(''))
      }
      await next()
    }
    const warmTicks=tick
    let previous=await next()
    const begin=previous
    do{
      if(document.hidden||gl.isContextLost())throw Error('Interrupted run')
      const t=performance.now(),sample=draw()
      const workMs=performance.now()-t
      const time=await next()
      rows.push({ms:time-previous,workMs,updateMs:update,sample})
      previous=time
    }while(previous-begin<(smoke?350:60000))
    for(let i=0;i<12&&meter;i++){await next();meter.latest()}
    const samples=rows.map(({ms,workMs,updateMs,sample})=>[ms,workMs,updateMs,sample?.gpuMs??null,sample?.draws??null,sample?.triangles??null])
    return {smoke,probes,case:table?'table':characters?'six-walkers':'starter',backend:'webgl2',renderer,
      browser:navigator.userAgent,width:canvas.width,height:canvas.height,warmTicks,
      firstSubmitMs,firstCallbackMs,durationMs:previous-begin,heapBefore,heapAfter:heap(),
      columns:['frameMs','workMs','updateMs','gpuMs','draws','triangles'],samples}
  }finally{dispose();canvas.remove()}
}
