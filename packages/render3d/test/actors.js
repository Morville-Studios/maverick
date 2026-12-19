const assert=(value,reason)=>{if(!value)throw Error(reason)}
async function reject(work,pattern){
  try{await work()}catch(e){assert(pattern.test(e.name+' '+e.message),String(e));return}
  throw Error('Expected '+pattern)
}
function difference(a,b){
  return Math.max(...Object.keys(b).map(k=>Math.hypot(...a[k].map((x,i)=>x-b[k][i]))))
}
const actor=(asset,clip,seconds)=>({id:'hero',asset,motion:clip?{clip,seconds}:undefined})
const shot=actors=>({
  nodes:[],actors,background:0x202733,ambient:.38*Math.PI,
  sun:{position:[.4,.8,1],intensity:.82*Math.PI},
  camera:{kind:'perspective',position:[0,.95,4.05],target:[0,.95,0],fov:32*Math.PI/180,far:50}
})
export async function check(view,canvas,nextDraw){
  const studio=new URLSearchParams(location.search).has('studio')
  const gl=canvas.getContext('webgl2')
  const ref=await (await fetch('/poses.json')).json()
  const result={}
  const bytes={}
  for(const id of ['rowan','amara']){
    const response=await fetch('/'+id+'.glb')
    assert(response.ok,'Generate clothed Avatarium fixtures per README')
    bytes[id]=await response.arrayBuffer()
    const info=await view.loadGLB(id,bytes[id])
    assert(info.joints.length===55&&info.materials.length===24&&info.textures>=10,'texture or rig count')
    const expected=ref[id]
    const bitmap=await createImageBitmap(await (await fetch('/'+id+'.png')).blob())
    const ctx=new OffscreenCanvas(640,640).getContext('2d',{willReadFrequently:true})
    ctx.drawImage(bitmap,0,0)
    bitmap.close()
    const original=ctx.getImageData(0,0,640,640).data
    result[id]=await nextDraw(()=>{
      const render=(clip,t)=>{
        const stats=view.render(shot([actor(id,clip,t)]))
        const base=id==='rowan'?53240:48788
        assert(studio ? stats.triangles>base && stats.triangles<2*base : stats.triangles===base,'triangle count')
        return view.joints('hero')
      }
      const rest=render()
      const errors=expected.poses.map((pose,i)=>difference(render(expected.clip,[0,.137,.31,.51][i]),pose))
      errors.push(difference(render(),expected.rest),difference(rest,expected.rest))
      const maxMM=Math.max(...errors)*1000
      assert(maxMM<1,id+' pose error mm '+maxMM)
      render(expected.clip,.137)
      ctx.drawImage(canvas,0,0)
      const current=ctx.getImageData(0,0,640,640).data
      let total=0,n=0
      for(let i=0;i<current.length;i+=4){
        if(original[i]===32&&original[i+1]===39&&original[i+2]===51)continue
        for(let c=0;c<3;c++)total+=Math.abs(current[i+c]-original[i+c])
        n+=3
      }
      const error=total/n
      assert(error<(studio?18:12),id+' foreground RGB MAE '+error)
      return {maxMM,error,textures:info.textures,clips:info.clips,png:canvas.toDataURL().split(',')[1]}
    })
  }
  if(!location.search.includes('game')){
    // Keep scene evaluation fixed. A one-pixel fence at each batch boundary
    // includes GPU completion without serializing every individual draw.
    result.ms=await nextDraw(()=>{
      const pixel=new Uint8Array(4)
      const samples=[]
      for(let batch=0;batch<6;batch++){
        const start=performance.now()
        for(let i=0;i<12;i++){
          const f=shot([actor('rowan','walk',i/24)])
          f.sun.shadows=true
          view.render(f)
        }
        gl.readPixels(320,320,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
        if(batch)samples.push((performance.now()-start)/12)
      }
      assert(gl.getError()===0,'studio batch')
      return samples.sort((a,b)=>a-b)[2]
    })
  }
  const rowan=actor('rowan','walk',.137)
  const blend=weight=>({...rowan,blend:{clip:'run',seconds:.262,weight}})
  result.blending=await nextDraw(()=>{
    const sample=hero=>{view.render(shot([hero]));return view.joints('hero')}
    const a=sample(rowan),b=sample(actor('rowan','run',.262))
    assert(difference(sample(blend(0)),a)<1e-5&&difference(sample(blend(1)),b)<1e-5,'endpoints')
    const middle=sample(blend(.5))
    assert(difference(a,middle)>.02&&difference(b,middle)>.02,'static blend')
    let prev=a,maxStep=0
    for(let i=1;i<=20;i++){
      const current=sample(blend(i/20))
      maxStep=Math.max(maxStep,difference(prev,current))
      prev=current
    }
    assert(maxStep<difference(a,b)*.15,'discontinuous blend')
    assert(difference(sample(blend(.5)),middle)<1e-5,'seek')
    const twin={...actor('rowan','run',.262),id:'twin',colors:{top:0xff0022}}
    view.render(shot([rowan,twin]))
    assert(difference(view.joints('hero'),a)<1e-5&&difference(view.joints('twin'),b)<1e-5,'shared pose')
    const ref=sample(rowan)
    const stats=view.render(shot([rowan,{...twin,position:[1,0,0]}]))
    assert(Math.abs(view.joints('twin').head[0]-b.head[0]-1)<1e-5,'instance offset')
    assert(difference(view.joints('hero'),ref)<1e-5,'sibling moved')
    return {maxStep,draws:stats.draws}
  })
  const aborted=new AbortController()
  const pending=view.loadGLB('cancel',bytes.amara,aborted.signal)
  aborted.abort()
  await reject(()=>pending,/AbortError/)
  const corrupt=bytes.amara.slice(0)
  const data=new DataView(corrupt),length=data.getUint32(12,true)
  const json=JSON.parse(new TextDecoder().decode(new Uint8Array(corrupt,20,length)))
  const image=json.bufferViews[json.images[0].bufferView]
  new Uint8Array(corrupt,28+length+(image.byteOffset||0),image.byteLength).fill(0)
  await reject(()=>view.loadGLB('badImage',corrupt),/badImage.*texture/)
  const joint=json.accessors[json.meshes[0].primitives[0].attributes.JOINTS_0]
  data.setUint8(28+length+(joint.byteOffset||0)+(json.bufferViews[joint.bufferView].byteOffset||0),255)
  await reject(()=>view.loadGLB('badSkin',corrupt),/badSkin.*JOINTS/)
  assert(difference(view.joints('hero'),ref.rowan.poses[1])<.001,'failed load replaced actor')
  const ext=gl.getExtension('WEBGL_lose_context')
  const event=name=>new Promise(resolve=>canvas.addEventListener(name,resolve,{once:true}))
  const lost=event('webglcontextlost')
  const loading=view.loadGLB('interrupted',bytes.rowan)
  const rejected=reject(()=>loading,/AbortError/)
  ext.loseContext()
  await lost
  await rejected
  await new Promise(r=>setTimeout(r,100))
  const restored=event('webglcontextrestored')
  ext.restoreContext()
  await restored
  await nextDraw(()=>{
    view.render(shot([rowan]))
    assert(difference(view.joints('hero'),ref.rowan.poses[1])<.001,'restored pose')
    view.unloadGLB('rowan')
    view.unloadGLB('amara')
    const stats=view.render(shot([]))
    assert(!stats.geometries&&!stats.textures&&gl.getError()===0,'resource cleanup '+JSON.stringify(stats))
  })
  if(!studio&&!location.search.includes('game')){
    for(let i=0;i<50;i++){
      const id=i%2?'rowan':'amara'
      const abort=new AbortController()
      const cancelled=view.loadGLB('aborted',bytes[id],abort.signal)
      abort.abort()
      await reject(()=>cancelled,/AbortError/)
      await view.loadGLB('reload',bytes[id])
      await nextDraw(()=>{
        const stats=view.render(shot([actor('reload',ref[id].clip,.137)]))
        assert(stats.geometries===24,'loaded geometry count '+stats.geometries)
        view.unloadGLB('reload')
        const cleared=view.render(shot([]))
        assert(!cleared.geometries&&!cleared.textures&&gl.getError()===0,'unload cycle '+i)
      })
    }
    result.blending.reloadCycles=50
  }
  return result
}
