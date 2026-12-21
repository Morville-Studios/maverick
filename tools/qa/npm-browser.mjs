import {createHeadset} from '@morvillestudios/maverick-render3d/xr'
import {Group} from 'three'
import {Game, GameLog, GameLogLevels, LoadingSession, Easing} from '@morvillestudios/maverick'
import {mountViewport, prepareGLB, prepareFrame} from '@morvillestudios/maverick-render3d'
import {createCameraBank, frameSeconds, passes, scopes} from '@morvillestudios/maverick-render3d/cinematic'

function check(ok, message) {
  if (!ok) throw Error(message)
}

// Generate an embedded animated skin. No network, external model or host assets.
function actorURL() {
  const bin = new Uint8Array(128)
  new Float32Array(bin.buffer,0,9).set([-1,-1,0, 1,-1,0, 0,1,0])
  new Float32Array(bin.buffer,48,12).set([1,0,0,0, 1,0,0,0, 1,0,0,0])
  new Float32Array(bin.buffer,96,8).set([0,1, 0,0,0, 1,0,0])
  const doc = {
    asset:{version:'2.0'}, scenes:[{nodes:[0,1]}],
    nodes:[{name:'head'}, {mesh:0,skin:0}], skins:[{joints:[0]}],
    meshes:[{primitives:[{attributes:{POSITION:0,JOINTS_0:1,WEIGHTS_0:2}}]}],
    animations:[{name:'move',samplers:[{input:3,output:4}],
      channels:[{sampler:0,target:{node:0,path:'translation'}}]}],
    buffers:[{byteLength:bin.length}],
    bufferViews:[0,36,48,96,104].map((byteOffset,i)=>({
      buffer:0,byteOffset,byteLength:[36,12,48,8,24][i]
    })),
    accessors:['VEC3','VEC4','VEC4','SCALAR','VEC3'].map((type,i)=>({
      type,bufferView:i,componentType:i===1?5121:5126,count:i<3?3:2,
      ...(i===0?{min:[-1,-1,0],max:[1,1,0]}:i===3?{min:[0],max:[1]}:{})
    }))
  }
  const json=new TextEncoder().encode(JSON.stringify(doc))
  const padded=Math.ceil(json.length/4)*4
  const bytes=new Uint8Array(28+padded+bin.length)
  const view=new DataView(bytes.buffer)
  for(const [offset,value] of [[0,0x46546c67],[4,2],[8,bytes.length],[12,padded],
    [16,0x4e4f534a],[20+padded,bin.length],[24+padded,0x004e4942]])view.setUint32(offset,value,true)
  bytes.fill(32,20,20+padded)
  bytes.set(json,20)
  bytes.set(bin,28+padded)
  return 'data:model/gltf-binary;base64,'+btoa(String.fromCharCode(...bytes))
}

async function probe() {
  check(Game.prototype.launch && Easing,'Missing base engine exports')
  new GameLog('Avatarium',GameLogLevels.warn)
  const view=mountViewport(document.querySelector('main'),{studio:true})
  view.resize(128,128,1)
  const camera={kind:'perspective',position:[0,0,4],target:[0,0,0],fov:0.7}
  const frame={camera,sun:{position:[3,6,3],intensity:3},nodes:[]}
  const loading=new LoadingSession()
  let transferred=false
  const pose=seconds=>({...frame,actors:[{id:'hero',asset:'rig',motion:{clip:'move',seconds}}]})
  await loading.run('studio',batch=>batch.task('rig',signal=>prepareGLB(view,'rig',actorURL(),{
    signal,clips:['move'],progress:()=>{transferred=true}
  }),false,lease=>lease.release()),()=>prepareFrame(view,pose(0))).ready
  check(transferred && loading.snapshot.phase==='active','Actor loading')
  const bank=createCameraBank(view)
  const panels=['a','b'].map((id,i)=>({...camera,id,rect:[i/2,0,.5,1],
    look:i?'cel':'realistic',focusOn:{actor:'hero',joint:'head'}}))
  const previous=bank.reference(pose(0),panels)
  const sample=pose(frameSeconds(12,{numerator:24,denominator:1}))
  for(const pass of passes) {
    const image=bank.capture(sample,panels,pass,{previous})
    check(image.pass===pass && image.rgba.length===128*128*4,'Invalid '+pass)
  }
  check(bank.evaluations===2 && Math.abs(view.joints('hero').head[0]-.5)<.001,'Pose sampling')
  loading.dispose()
  const box={...frame,nodes:[{id:'subject',shape:'box',color:0xff0000}]}
  const shots=panels.map(({focusOn,...panel})=>panel)
  const image=bank.capture(box,shots)
  check(scopes(image).histogram.reduce((a,b)=>a+b)===128*128,'Histogram')
  for(const x of [32,96]){
    const i=(64*128+x)*4
    check(image.rgba[i]>image.rgba[i+1] && image.rgba[i]>image.rgba[i+2],'Blank panel '+x)
  }
  view.resize(0,0)
  let rejected=false
  try { bank.capture(box,shots) } catch(error) { rejected=/suspended/.test(error.message) }
  check(rejected,'Suspended capture returned stale pixels')
  bank.dispose()
  const rig=new Group()
  const headset=createHeadset(view,rig)
  check(headset.getController(0) && headset.getHand(1),'XR input')
  headset.dispose()
  check(!rig.children.length,'XR teardown')
  view.dispose()
  document.body.textContent='render-ok'
}
probe().catch(error=>{document.body.textContent=error.stack+' '+(error.reason?.stack ?? '')})
