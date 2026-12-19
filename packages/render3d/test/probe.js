import {createViewport} from '/dist/index.js'
import {sceneAt} from '/stage.js'
const assert=(pass,message)=>{if(!pass)throw Error(message)}
export async function verify(){
  const c=document.createElement('canvas')
  const view=createViewport(c)
  const gl=c.getContext('webgl2')
  const debug=gl.getExtension('WEBGL_debug_renderer_info')
  const gpu=debug&&gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)
  const busy=document.createElement('canvas')
  busy.getContext('2d')
  for(const [canvas,code] of [[busy,'webgl2-unavailable'],[c,'surface-busy']]){
    let error
    try{createViewport(canvas)}catch(e){error=e.code}
    assert(error===code,code)
  }
  view.resize(0,120)
  assert(view.sample(1,()=>{throw Error('sampled hidden frame')}).status==='suspended','zero')
  view.resize(128,128,2)
  assert(c.width===256&&c.height===256,'DPR')
  const pixels=new Uint8Array(256*256*4)
  function capture(frame){
    const stats=view.render(frame)
    gl.readPixels(0,0,256,256,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
    assert(gl.getError()===0&&stats.triangles>0,'draw')
    return pixels.slice()
  }
  const camera={kind:'perspective',position:[0,0,4],target:[0,0,0],fov:1}
  const red={id:'near',parent:'pivot',shape:'box',position:[-1,0,1],color:0xff0000}
  const green={id:'far',shape:'box',color:0x00ff00}
  const pivot={id:'pivot',shape:'group',position:[1,0,0]}
  const frame={camera,nodes:[red,pivot,green],ambient:3}
  const i=4*(128*256+128)
  const front=capture(frame)
  assert(front[i]>200&&front[i+1]<10,'depth')
  const moved=capture({...frame,nodes:[{...pivot,position:[0,0,0]},red,green]})
  assert(moved[i+1]>200&&moved[i]<10,'parent motion')
  const identical=(a,b)=>a.every((n,i)=>b[i]===n)
  // A single triangle with final skin matrices. Moving it should leave the
  // center uncovered. Verify in-place edits and a topology change as well.
  const palette = new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1])
  const part = { positions:new Float32Array([-1,-1,0,1,-1,0,0,1,0]),
    normals:new Float32Array([0,0,1,0,0,1,0,0,1]), uvs:new Float32Array(6),
    weights:new Float32Array([1,0,0,0,1,0,0,0,1,0,0,0]),joints:new Uint16Array(12),
    indices:new Uint32Array([0,1,2]),color:[1,0,0] }
  const live={parts:[part],palette}
  const skin=()=>capture({camera,nodes:[],live,ambient:3})
  assert(skin()[i]>200,'live skin')
  palette[12]=1.25
  assert(skin()[i]<100,'live palette')
  palette[12]=0
  part.positions[7]=-.5
  assert(skin()[i]<100,'live vertex')
  part.positions[7]=1
  live.parts=[{...part,indices:new Uint16Array([0,1,2]),color:[0,1,0]}]
  assert(skin()[i+1]>200,'live replacement')
  const reference=capture(sceneAt(.5))
  const changes=f=>reference.reduce((n,v,i)=>n+(Math.abs(v-f[i])>4?1:0),0)
  const shadows=changes(capture(sceneAt(.5,false,false)))
  const projection=changes(capture(sceneAt(.5,true)))
  const light=changes(capture({...sceneAt(.5),sun:undefined}))
  assert(shadows>100&&projection>100&&light>100,'shadow, projection and light')
  view.sample(9,sceneAt)
  assert(identical(reference,capture(sceneAt(.5))),'seek')
  const original=view.sample(.5,sceneAt)
  assert(original.geometries===2,'shared geometry')
  const ext=gl.getExtension('WEBGL_lose_context')
  assert(ext,'context loss extension')
  const event=name=>new Promise(resolve=>c.addEventListener(name,resolve,{once:true}))
  const lost=event('webglcontextlost')
  ext.loseContext()
  await lost
  assert(view.render(frame).status==='lost','lost')
  view.resize(64,64,2)
  const restored=event('webglcontextrestored')
  await new Promise(r=>setTimeout(r,100))
  ext.restoreContext()
  await restored
  assert(c.width===128&&c.height===128,'pending resize')
  view.resize(128,128,2)
  assert(view.status==='ready'&&identical(reference,capture(sceneAt(.5))),'recovery')
  view.dispose()
  view.dispose()
  assert(view.status==='disposed','disposed')
  assert(!gl.getError(),'dispose after restore')
  const counts=new Set()
  for(let n=0;n<50;n++){
    const temp=createViewport(c)
    assert(!gl.getError(),'create '+n)
    const s=temp.sample(n/24,sceneAt)
    counts.add([s.geometries,s.textures,s.draws].join('/'))
    const code=gl.getError()
    assert(!code,'GL '+code+' at '+n+' '+[...counts])
    temp.dispose()
  }
  assert(counts.size===1&&gl.getError()===0,'resource counts '+[...counts])
  return {gpu,shadows,projection,light,cycles:50,counts:[...counts]}
}
