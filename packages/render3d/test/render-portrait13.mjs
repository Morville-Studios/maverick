// Track fixed surface points under an orbit. Isolate binary cutouts from
// varying normals and strand directions. The same synthetic plane is reused.
export async function check(bytes,baseline=false){
  const T=await import('three')
  const {createViewport}=await import('@morvillestudios/maverick/render3d')
  const {createCameraBank}=await import('@morvillestudios/maverick/cinematic')
  const canvas=document.createElement('canvas')
  const view=createViewport(canvas,{studio:true,authoredCel:true})
  const gl=canvas.getContext('webgl2'),debug=gl.getExtension('WEBGL_debug_renderer_info')
  const maps=[]
  function map(fn,size=512){
    const data=new Uint8Array(size*size*4)
    for(let y=0;y<size;y++)for(let x=0;x<size;x++)data.set(fn(x,y),4*(y*size+x))
    const texture=new T.DataTexture(data,size,size)
    texture.needsUpdate=true
    maps.push(texture)
    return texture
  }
  let mounted=false
  const bank=createCameraBank(view,scene=>{
    if(!mounted)scene.traverse(o=>{
      if(o.isMesh&&o.material.name==='face'){
        o.geometry.computeVertexNormals()
        o.geometry.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,0,1],2))
        mounted=true
      }
    })
  })
  const camera={kind:'perspective',position:[0,0,3],target:[0,0,0],fov:.54}
  const actor={id:'a',asset:'card',position:[-.4,-.37,0]}
  const frame={camera,ambient:.55,sun:{position:[1,.7,4],intensity:2.5},nodes:[],actors:[actor],background:0x201727}
  const panel={...camera,id:'test',rect:[0,0,1,1],settings:{exposure:0}}
  const assert=(ok,msg)=>{if(!ok)throw Error(msg)}
  const landing=document.createElement('canvas')
  landing.width=960
  landing.height=540
  const ctx=landing.getContext('2d',{willReadFrequently:true})
  const source=document.createElement('canvas')
  // Keep browser scaling on the same readback path across short and long runs.
  const raw=source.getContext('2d',{willReadFrequently:true})
  const rows=[]
  function render(surface,angle){
    panel.position=[Math.sin(angle)*3,0,Math.cos(angle)*3]
    actor.portrait=surface?{version:1,quality:'quality',materials:{face:surface}}:undefined
    const pixels=bank.capture({...frame},[panel])
    if(pixels.width===960)return pixels.rgba.slice()
    raw.putImageData(new ImageData(new Uint8ClampedArray(pixels.rgba),source.width,source.height),0,0)
    ctx.drawImage(source,0,0,960,540)
    return ctx.getImageData(0,0,960,540).data
  }
  function crop(pixels,angle){
    const values=[],focal=270/Math.tan(camera.fov*.5)
    for(let j=-32;j<32;j++)for(let i=-64;i<64;i++){
      const x=(i+.5)/focal*3-.12,y=(j+.5)/focal*3
      const scale=focal/(3-Math.sin(angle)*x)
      const u=479.5+Math.cos(angle)*x*scale,v=269.5-y*scale
      const k=Math.floor(u)+960*Math.floor(v)
      const dx=u%1,dy=v%1
      const row=p=>pixels[p*4]*(1-dx)+pixels[(p+1)*4]*dx
      values.push((1-dy)*row(k)+dy*row(k+960))
    }
    return values
  }
  function orbit(surface){
    let previous,total=0,outliers=0,clipped=0,peak=0
    for(let n=4198;n<=4202;n++){
      const angle=.22+(n-4200)*.02
      const values=crop(render(surface,angle),angle)
      for(const [i,v] of values.entries()){
        peak=Math.max(peak,v)
        if(v>=254.5)clipped++
        if(previous){
          const d=Math.abs(v-previous[i])
          total+=d
          if(d>32)outliers++
        }
      }
      previous=values
    }
    return {outliers,clipped,peak,mean:total/(4*8192)}
  }
  function castCoverage(hair){
    frame.sun={position:[4,1,3],intensity:3,shadows:true,shadowSize:2048,
      shadowFocus:{center:[0,0,.5],size:1.4}}
    frame.nodes=[{id:'scalp',shape:'sphere',color:0xbb9877,castShadow:false}]
    actor.position=[.11,-.15,.7]
    const slots=map(x=>[255,x%16<8?0:255,0,255],128)
    actor.castShadow=false
    const off=render(hair,0)
    actor.castShadow=true
    function count(surface){
      const pixels=render(surface,0)
      let dark=0
      for(let y=256;y<284;y++)for(let x=451;x<509;x++){
        const i=4*(y*960+x)
        if(off[i]-pixels[i]>15)dark++
      }
      return dark
    }
    const solid=count(hair),partial=count({...hair,coverage:slots})
    actor.castShadow=false
    const restored=count(hair)
    const result={solid,partial,restored}
    assert(solid>partial&&partial>25&&!restored,JSON.stringify(result))
    return result
  }
  function skinResponse(){
    frame.nodes=[]
    frame.sun={position:[1,.7,4],intensity:2.5}
    actor.position=[-.4,-.37,0]
    const before=render(null,0)
    const pores=map(x=>[x%2?162:94,127,255,255],32)
    const surface={role:'skin',gloss:.2,scattering:.5}
    const measures={}
    for(const [name,changes] of Object.entries({
      base:{},gloss:{gloss:.75},pores:{poreNormal:pores},scatter:{scattering:0},
      rough:{detail:map(()=>[255,0,255,0],1)},thickness:{thickness:.15},fill:{}
    })){
      const stats=[]
      for(const position of [[1,.7,4],[3,.8,.1],[1,0,-2]]){
        frame.sun.position=position
        frame.ambient=name==='fill'?.2:.55
        const values=crop(render({...surface,...changes},0),0).sort((a,b)=>a-b)
        stats.push([values[4096],values[7782],values.filter(v=>v>=254.5).length,values[7782]-values[409]])
      }
      measures[name]=stats
      if(name!=='base')assert(JSON.stringify(stats)!==JSON.stringify(measures.base),'Missing '+name+' response')
    }
    frame.sun.position=[1,.7,4]
    frame.ambient=.55
    assert(render(null,0).every((v,i)=>v===before[i]),'Portrait changed source after removal')
    return measures
  }
  try{
    await view.loadGLB('card',Uint8Array.from(atob(bytes),c=>c.charCodeAt(0)).buffer)
    view.resize(960,540,1)
    render(null,0)
    assert(mounted,'Missing UV fixture')
    const flow=map(x=>[x%2?255:126,255,0,0])
    const cutouts=map((x,y)=>[255,(x+Math.floor(y/11))%3===0?0:255,0,255])
    const solid=map(()=>[255,255,0,255],1)
    const hair={role:'hair',gloss:1,flow,coverage:solid,layers:[{color:0x23182a}]}
    for(const width of [960,1280]){
      source.width=width
      source.height=width*9/16
      view.resize(source.width,source.height,1)
      for(const look of ['cel','realistic']){
        panel.look=look
        for(const variant of ['coverage','specular']){
          if(look==='cel'&&variant==='specular')continue
          frame.background=variant==='coverage'?0xe0e0e0:0x201727
          const s=variant==='coverage'?{...hair,gloss:0,coverage:cutouts}:hair
          const control=orbit(s)
          const filtered=baseline?s:{...s,[variant+'Filter']:1}
          const result=baseline?control:orbit(filtered)
          const record={width,look,variant,control,result}
          rows.push(record)
          if(!baseline)assert(result.mean<=control.mean&&result.outliers<=control.outliers&&
            result.clipped<=control.clipped&&result.peak>40,JSON.stringify(record))
        }
      }
    }
    view.resize(960,540,1)
    source.width=960
    source.height=540
    const skin=skinResponse()
    view.resize(1920,1080,1)
    source.width=1920
    source.height=1080
    panel.look='cel'
    const repeats=[]
    let first
    for(const coverage of [cutouts,solid]){
      const seen=new Map()
      const surface={...hair,coverage,...(!baseline&&{coverageFilter:1,specularFilter:1})}
      let count=0
      for(const t of [0,1/24,1.3,7.4,1.3,7.4,1.3,1.3,0,1/24]){
        bank.resetHistory()
        actor.portrait={version:1,quality:'quality',materials:{face:surface}}
        panel.position=[Math.sin(t*.1)*3,0,Math.cos(t*.1)*3]
        const pixels=bank.capture({...frame},[panel]).rgba
        if(t===0&&!first)first=pixels.slice()
        if(t===0&&coverage===solid)assert(pixels.some((v,i)=>v!==first[i]),'Missing cutouts')
        if(seen.has(t)){
          const saved=seen.get(t)
          assert(pixels.every((v,i)=>v===saved[i]),'Coverage history at '+t)
          count++
        }else seen.set(t,pixels.slice())
      }
      repeats.push(count)
    }
    assert(gl.getError()===gl.NO_ERROR,'Portrait GL error')
    view.resize(960,540,1)
    const shadows=castCoverage({...hair,...(!baseline&&{coverageFilter:1})})
    return {gpu:debug&&gl.getParameter(debug.UNMASKED_RENDERER_WEBGL),rows,repeats,skin,shadows}
  }finally{
    bank.dispose()
    view.dispose()
    for(const m of maps)m.dispose()
  }
}
