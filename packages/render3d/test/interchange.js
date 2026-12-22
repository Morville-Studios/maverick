import {createCameraBank} from '@morvillestudios/maverick/cinematic'
import {testGLB} from './glb-fixture.js'
import {createViewport} from '@morvillestudios/maverick/render3d'
import {CastLibrary3D, inspectGLB, facialTrack3D} from '@morvillestudios/maverick/production'

function check(ok,message){ if(!ok)throw Error(message) }
const sameSet=(a,b)=>JSON.stringify([...a].sort())===JSON.stringify([...b].sort())
const camera={kind:'perspective',position:[0,1,4],target:[0,1,0],fov:.65}
const markers=[0,1,7,12] // Blender default scene, 24 frames/s

// Compare weighted influences by joint name and position, independent of palette
// order, vertex order and splits introduced at UV or normal discontinuities.
function influences({document:d,binary,skins},bytes){
  const rows=new Map()
  const view=new DataView(bytes)
  function values(id,lanes){
    const a=d.accessors[id],v=d.bufferViews[a.bufferView]
    const start=binary.offset+(v.byteOffset??0)+(a.byteOffset??0)
    const size=({5121:1,5123:2,5126:4})[a.componentType]
    check(size,'Unexpected fixture component type')
    return i=>Array.from({length:lanes},(_,k)=>{
      const at=start+i*(v.byteStride??lanes*size)+size*k
      return size===4?view.getFloat32(at,true):size===2?view.getUint16(at,true):view.getUint8(at)
    })
  }
  for(const mesh of d.meshes)for(const {attributes:a,material} of mesh.primitives){
    const pos=values(a.POSITION,3),bones=values(a.JOINTS_0,4),weight=values(a.WEIGHTS_0,4)
    for(let i=0;i<d.accessors[a.POSITION].count;i++){
      const key=d.materials[material].name+'/'+pos(i).map(n=>Math.round(n*1e4)).join('/')
      const ids=bones(i),links=weight(i).map((w,k)=>[skins[0].joints[ids[k]],w]).filter(([,w])=>w>1e-6)
      const values=rows.get(key)??[]
      values.push(Object.fromEntries(links))
      rows.set(key,values)
    }
  }
  return rows
}

function compareWeights(a,b){
  let unmatched=0,maxDelta=0
  for(const [key,rows] of a){
    const alternatives=b.get(key)
    if(!alternatives){unmatched++;continue}
    for(const from of rows){
      const delta=to=>Math.max(...[...Object.keys(from),...Object.keys(to)].map(k=>Math.abs((from[k]??0)-(to[k]??0))))
      maxDelta=Math.max(maxDelta,Math.min(...alternatives.map(delta)))
    }
  }
  return {unmatched,maxDelta}
}

function appearance(bank,actor){
  const frame={camera,nodes:[],actors:[actor],ambient:1.1}
  const images={}
  for(const look of ['realistic','cel']){
    const panel={...camera,id:'main',rect:[0,0,1,1],look}
    const image=bank.capture(frame,[panel],'beauty').rgba.slice()
    check(new Set(new Uint32Array(image.buffer)).size>20,'Empty '+look+' capture')
    images[look]=image
  }
  check(images.cel.some((v,i)=>v!==images.realistic[i]),'Cel capture unchanged')
  return images
}

function compareAppearance(a,b){
  const differences={}
  for(const look of ['realistic','cel']){
    let total=0,changed=0
    check(a[look].length===b[look].length,'Image dimensions')
    for(let i=0;i<a[look].length;i+=4){
      const rgb=[0,1,2].map(k=>Math.abs(a[look][i+k]-b[look][i+k]))
      total+=rgb[0]+rgb[1]+rgb[2]
      if(Math.max(...rgb)>1)changed++
    }
    const pixels=a[look].length/4
    differences[look]={pixels,changed,meanAbsolute:total/(3*pixels)}
  }
  return differences
}

async function load(view,library,bank,id){
  const bytes=await (await fetch('/'+id+'.glb')).arrayBuffer()
  const {metadata,clips}=inspectGLB(bytes,{metadata:true})
  const {document:d,skins,morphs}=metadata
  check(clips.includes('walk')&&skins.length===1&&skins[0].joints.length===55,id+' rig')
  const parents=new Map()
  d.nodes.forEach((node,i)=>{for(const child of node.children??[])parents.set(child,i)})
  const hierarchy=d.skins[0].joints.map(i=>{
    const p=parents.get(i)
    return d.nodes[i].name+'/'+(d.skins[0].joints.includes(p)?d.nodes[p].name:'')
  })
  const textures=[]
  for(const material of d.materials){
    for(const group of [material,material.pbrMetallicRoughness??{}]){
      for(const [key,slot] of Object.entries(group))if(key.endsWith('Texture')){
        const img=d.images[d.textures[slot.index].source]
        textures.push([material.name,key,img.name].join('/'))
      }
    }
  }
  const lease=await library.acquireGLB(bytes)
  try{
    const {asset}=lease
    check(sameSet(morphs,asset.morphs),id+' morph names')
    check(sameSet(d.materials.map(m=>m.name),asset.materials),id+' material names')
    check(asset.textures>0,id+' images')
    const mesh=asset.meshes.findIndex(m=>m.morphs.includes('smile'))
    const actor={id:'hero',asset:asset.id}
    const render=hero=>view.render({nodes:[],camera,actors:[hero]})
    const snapshot=(frame,into)=>{
      const sample={...actor,motion:{clip:'walk',seconds:frame/24,loop:false}}
      render(sample)
      const pose=view.readPose(actor.id,mesh,into)
      check(pose.palette.every(Number.isFinite),id+' skin matrices')
      return pose
    }
    render(actor)
    const rest=view.readPose(actor.id,mesh)
    check(sameSet(rest.joints,skins[0].joints),id+' palette identity')
    const frames=markers.map(t=>snapshot(t))
    const reuse=snapshot(0)
    for(const i of [3,2,1,1,0]){
      const copy=frames[i].worldMatrices.slice()
      check(snapshot(markers[i],reuse)===reuse,id+' buffers were replaced')
      check(copy.every((n,k)=>Math.abs(n-reuse.worldMatrices[k])<1e-6),id+' seek at '+markers[i])
    }
    const base={...actor,motion:{clip:'walk',seconds:.125}}
    const face=facialTrack3D(asset,[{name:'smile',keys:[{seconds:.125,weight:.5}],morphs:{smile:1,jawOpen:1}}],
      {relative:true,morphMask:{smile:1}})
    render(base)
    const body=view.readGeometry(actor.id,mesh)
    const jaw=body.weights[body.morphs.jawOpen],smile=body.weights[body.morphs.smile]
    render(face(base,.125))
    check(view.readGeometry(actor.id,mesh,body)===body,id+' geometry buffers replaced')
    check(body.positions.every(Number.isFinite)&&body.normals.every(Number.isFinite),id+' geometry')
    check(body.weights[body.morphs.jawOpen]===jaw&&Math.abs(body.weights[body.morphs.smile]-Math.min(1,smile+.5))<1e-6,id+' face layers')
    const geometry=body.positions.slice()
    render(base)
    render(face(base,.125))
    view.readGeometry(actor.id,mesh,body)
    check(geometry.every((x,i)=>Math.abs(body.positions[i]-x)<1e-6),id+' geometry replay')
    // Rigid prop placement follows the current animated head, regardless of
    // declaration order or imported stature. Remove the prop during the walk.
    const prop=await library.acquireGLB(testGLB())
    try{
      const helmet={id:'helmet',asset:prop.asset.id,position:[0,.12,0],attachedTo:{actor:'hero',joint:'head'}}
      for(const seconds of [0,.5,.125]){
        view.render({nodes:[],camera,actors:[helmet,{...actor,motion:{clip:'walk',seconds}}]})
        const pose=view.readPose('hero',mesh,reuse), at=pose.joints.indexOf('head')*16
        check(at>=0,id+' head')
        const pivot=view.readGeometry('helmet',0).positions
        for(let axis=0;axis<3;axis++){
          const expected=pose.worldMatrices[at+12+axis]+.12*pose.worldMatrices[at+4+axis]
          check(Math.abs(pivot[axis]-expected)<1e-6,id+' animated attachment')
        }
      }
      render(base)
      check(view.readPose('hero',mesh,reuse).joints.length===55,id+' removed attachment')
    }finally{prop.release()}
    const duplicate=await library.acquireGLB(bytes)
    check(duplicate.asset===asset,id+' duplicate parse')
    duplicate.release()
    return {images:appearance(bank,base),hierarchy,materials:asset.materials,textures,morphs,rest,frames,weights:influences(metadata,bytes)}
  }finally{lease.release()}
}

function compare(id,a,b){
  for(const key of ['hierarchy','materials','morphs'])check(sameSet(a[key],b[key]),id+' '+key)
  const maxima={jointDriftMm:0,localTranslationMm:0,worldAngleDegrees:0,localAngleDegrees:0,scale:0,restMm:0,inverseBind:0}
  for(const [i,source] of [a.rest,...a.frames].entries()){
    const target=[b.rest,...b.frames][i]
    source.joints.forEach((name,j)=>{
      const k=target.joints.indexOf(name)
      check(k!==-1,id+' missing '+name)
      const deltas=(key,size,start,count)=>Array.from({length:count},(_,l)=>source[key][j*size+start+l]-target[key][k*size+start+l])
      const max=(key,value)=>{check(Number.isFinite(value),id+' '+key);maxima[key]=Math.max(maxima[key],value)}
      max(i?'jointDriftMm':'restMm',1000*Math.hypot(...deltas('worldMatrices',16,12,3)))
      max('localTranslationMm',1000*Math.hypot(...deltas('translations',3,0,3)))
      max('scale',Math.hypot(...deltas('scales',3,0,3)))
      max('inverseBind',Math.max(...deltas('inverseBindMatrices',16,0,16).map(Math.abs)))
      for(const key of ['worldRotations','rotations']){
        const x=source[key].subarray(j*4,j*4+4),y=target[key].subarray(k*4,k*4+4)
        const cos=x.reduce((sum,n,l)=>sum+n*y[l],0)/(Math.hypot(...x)*Math.hypot(...y))
        max(key==='rotations'?'localAngleDegrees':'worldAngleDegrees',360/Math.PI*Math.acos(Math.min(1,Math.abs(cos))))
      }
    })
  }
  const weightDifferences=compareWeights(a.weights,b.weights)
  check(!weightDifferences.unmatched&&Number.isFinite(weightDifferences.maxDelta),id+' weights')
  check(sameSet(a.textures,b.textures),id+' texture assignments')
  return {id,...maxima,weightDifferences,appearance:compareAppearance(a.images,b.images),
    materials:a.materials.length,morphs:a.morphs.length,textureRolesMatched:sameSet(a.textures,b.textures)}
}

export async function verify(){
  const view=createViewport(document.querySelector('canvas'))
  const library=new CastLibrary3D(view)
  const bank=createCameraBank(view)
  try{
    const results=[]
    for(const id of ['rowan','amara','ellis']){
      const a=await load(view,library,bank,id+'-dressed')
      const b=await load(view,library,bank,id+'-roundtrip')
      results.push(compare(id,a,b))
    }
    return results
  }finally{bank.dispose();library.dispose();view.dispose()}
}
