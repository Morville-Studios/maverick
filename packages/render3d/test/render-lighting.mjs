export async function check(){
  const {createViewport}=await import('/dist/index.js')
  const {FrameProfiler3D}=await import('/dist/production.js')
  const canvas=document.querySelector('canvas'),w=canvas.width=256,h=canvas.height=192
  const view=createViewport(canvas),meter=new FrameProfiler3D(view,2048),gl=canvas.getContext('webgl2')
  const assert=(ok,msg)=>{if(!ok)throw Error(msg)}
  const node={id:'receiver',shape:'box',position:[0,0,-.05],scale:[9,8,.1],color:0xffffff}
  const camera={kind:'orthographic',position:[0,0,5],target:[0,0,0],height:6}
  const frame={nodes:[node],ambient:0,camera,background:0}
  const wait=()=>new Promise(done=>setTimeout(done,1))
  const image=(lighting,opacity=1,revision)=>{
    node.materialProgram=lighting?{layers:[],lighting,opacity}:undefined
    if(revision!==undefined)meter.measure(revision,()=>view.render(frame))
    else view.render(frame)
    const pixels=new Uint8Array(w*h*4)
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
    if(gl.getError())throw Error('WebGL failure')
    return pixels
  }
  const compare=(a,b)=>{let error=0;for(let i=0;i<a.length;i++)error=Math.max(error,Math.abs(a[i]-b[i]));return error}
  const rgb=c=>Math.round(255*Math.min(1,c>.0031308?1.055*c**(1/2.4)-.055:12.92*c))
  const linear=c=>c<=10?c/3294.6:((c/255+.055)/1.055)**2.4
  const p95=revision=>{
    const times=meter.report().samples.filter(r=>r.revision===revision&&r.gpuMs!=null).map(r=>r.gpuMs).sort((a,b)=>a-b)
    assert(times.length>80,'Missing GPU timing '+revision+' '+times.length)
    return times[Math.ceil(times.length*.95)-1]
  }
  try{
    const blank=image()
    let error=0,leak=0,gridError=0
    for(let scene=0;scene<4;scene++){
      const exterior=scene>=2,side=scene%2?1:-1,opacity=side<0?.5:1
      const blockers=[{min:[side*4.1-.002,-10,-10],max:[side*4.1+.002,10,10]}]
      const light={position:[side*5,0,2],radius:15,color:[1,.5,.25]}
      frame.nodes=exterior?[node]:[node,{id:'ceiling',shape:'box',position:[0,3.2,0],scale:[8,.1,5]}]
      frame.background=exterior?0x0a0a0a:0
      const ref=image({lights:[light]},opacity)
      for(let t=0;t<120;t++){
        const shift=t>=40&&t<80?.2:0
        camera.position[0]=camera.target[0]=shift
        light.position[1]=Math.sin(t*.13)
        const closed=t%4===0
        const actual=image({lights:[light],blockers:closed?blockers:[]},opacity,1)
        for(let y=8;y<h;y+=16)for(let x=8;x<w;x+=16){
          const dx=(x+.5-w/2)/32+shift-light.position[0],dy=(y+.5-h/2)/32-light.position[1]
          const d=Math.hypot(dx,dy,2)
          for(let c=0;c<3;c++){
            const expected=rgb((closed?0:light.color[c])*(1-d/15)**2*2/d)*opacity+(exterior?10:0)*(1-opacity)
            const delta=Math.abs(actual[(y*w+x)*4+c]-expected)
            error=Math.max(error,delta)
            if(closed)leak=Math.max(leak,delta)
          }
        }
        if(t%3===0)await wait()
      }
      light.position[1]=0
      assert(compare(ref,image({lights:[light]},opacity))===0,'Cut did not reset')
    }
    frame.background=0;frame.nodes=[node]
    assert(compare(blank,image())===0,'Disabled indirect difference')
    const indirect=p95(1)
    assert(error<=5&&leak<1&&indirect<=5,'Indirect '+[error,leak,indirect])
    console.log('[actor-test] indirect '+[error,leak,indirect])
    const grid={min:[0,0,0],max:[3,3,3],dimensions:[4,4,4],values:new Float32Array(192),regions:new Uint16Array(64)}
    for(let i=0;i<64;i++){
      grid.regions[i]=Number(i%4>=2)
      grid.values.set([grid.regions[i],((i>>2)%4)/3,(i>>4)/3],i*3)
    }
    frame.nodes=Array.from({length:20},(_,i)=>({...node,id:'r'+i,
      position:[i%5-2,Math.floor(i/5)-1.5,0],scale:[.9,.9,.1]}))
    for(let t=0;t<240;t++){
      const x=t%10===0?t%3:t*3/239
      frame.nodes.forEach((n,i)=>n.materialProgram={layers:[],lighting:{probes:{grid,anchor:[x,i*3/19,3-x]}}})
      view.render(frame)
      const pixels=new Uint8Array(w*h*4)
      gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
      for(const [i,n] of frame.nodes.entries()){
        const [u,v]=n.position
        const k=((96+32*v)*w+128+32*u)*4
        gridError=Math.max(gridError,Math.abs(linear(pixels[k])-Number(x>=1.5)),
          Math.abs(linear(pixels[k+1])-i/19),Math.abs(linear(pixels[k+2])-(3-x)/3))
      }
    }
    assert(gridError<=.02,'Probe error '+gridError)
    frame.nodes=[node]
    const lights=Array.from({length:256},(_,i)=>({position:[i%16*4-32,Math.floor(i/16)*4-32,1],radius:3,color:[.9,.8,.7]}))
    let worst=0
    for(let t=0;t<124;t++){
      lights.forEach((l,i)=>{l.position[0]=i%16*4-32+Math.sin(.1*t+i)})
      const a=image({lights},1,2)
      const b=image({lights,bounds:{center:[0,0,0],radius:6.1}},1,3)
      worst=Math.max(worst,compare(a,b))
      assert(a.some((v,i)=>i%4!==3&&v>10),'Missing visible light')
      await wait()
    }
    const full=p95(2),culled=p95(3)
    assert(worst<=2&&culled<full*.7,'Light cost '+[worst,culled,full])
    frame.sun={position:[0,0,5],intensity:2}
    const clear=image(),sun=linear(clear[0])
    let centroid=0,transmission=0
    for(let i=0;i<240;i++){
      const px=48+160*i/239
      const a=image({cloud:{center:[(px-128)/32,0,0],normal:[0,0,1],radius:1,opacity:.8}})
      let sum=0,sx=0
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const k=(y*w+x)*4
        const v=linear(a[k])/linear(clear[k]),d=Math.min(1,Math.hypot(x+.5-px,y+.5-96)/32)
        const amount=1-v
        sum+=amount;sx+=(x+.5)*amount
        transmission=Math.max(transmission,Math.abs(v-(.2+.8*d*d*(3-2*d))))
      }
      centroid=Math.max(centroid,Math.abs(sx/sum-px))
    }
    assert(sun>0&&centroid<=2&&transmission<=.05&&!compare(image(),clear),'Cloud '+[centroid,transmission])
    return {error,leak,indirect,gridError,full,culled,worst,centroid,transmission}
  }finally{view.dispose()}
}
