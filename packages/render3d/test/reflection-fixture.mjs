import {SphereGeometry} from 'three'
import {encodeGLB} from './glb-fixture.js'

// Identical neutral, glossy test surfaces for the live and decoded paths.
export function reflectionFixture(){
  const radius=.064, geometry=new SphereGeometry(radius,32,24)
  const {position,normal,uv}=geometry.attributes
  const inputs=[position.array,normal.array,uv.array,geometry.index.array]
  const bufferViews=[],accessors=[]
  let offset=0
  for(const [i,input] of inputs.entries()){
    bufferViews.push({buffer:0,byteOffset:offset,byteLength:input.byteLength})
    offset+=input.byteLength
    accessors.push({bufferView:i,type:['VEC3','VEC3','VEC2','SCALAR'][i],
      componentType:i===3?5123:5126,count:i===3?input.length:position.count})
  }
  Object.assign(accessors[0],{min:[-radius,-radius,-radius],max:[radius,radius,radius]})
  const bin=new Uint8Array(offset)
  inputs.forEach((input,i)=>bin.set(new Uint8Array(input.buffer),bufferViews[i].byteOffset))
  const bytes=encodeGLB({
    asset:{version:'2.0'},scenes:[{nodes:[0]}],nodes:[{mesh:0}],
    materials:[{name:'eyeBallMat',extras:{surface:'eye'},pbrMetallicRoughness:{
      baseColorFactor:[.12,.12,.12,1],metallicFactor:0,roughnessFactor:.1}}],
    meshes:[{primitives:[{attributes:{POSITION:0,NORMAL:1,TEXCOORD_0:2},indices:3,material:0}]}],
    buffers:[{byteLength:offset}],bufferViews,accessors
  },bin)
  geometry.dispose()
  return Buffer.from(bytes).toString('base64')
}

export async function checkReflections(encoded,sharing=false){
  const {createViewport}=await import('/dist/index.js')
  const {FrameProfiler3D}=await import('/dist/diagnostics.js')
  const {createCameraBank}=await import('/dist/cinematic/index.js')
  const bytes=Uint8Array.from(atob(encoded),s=>s.charCodeAt(0)).buffer
  const {doc,bin}=(await import('/dist/preflight.js')).readGLBContainer(bytes)
  const [positions,normals,uvs,indices]=doc.bufferViews.map(({byteOffset,byteLength},i)=>
    i===3?new Uint16Array(bytes,bin+byteOffset,byteLength/2):new Float32Array(bytes,bin+byteOffset,byteLength/4))
  const count=positions.length/3, weights=new Float32Array(count*4)
  for(let i=0;i<count;i++)weights[i*4]=1
  const parts=[{positions,normals,uvs,indices,joints:new Uint16Array(count*4),weights,
    surface:'eye',color:[.12,.12,.12],roughness:.1}]
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=384
  const view=createViewport(canvas,{studio:true,shareActorMaterials:sharing}),gl=canvas.getContext('webgl2')
  const profile=new FrameProfiler3D(view),bank=createCameraBank(view)
  const palette=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])
  const camera={kind:'orthographic',position:[0,0,1],target:[0,0,0],height:.2}
  const sun={position:[0,1,1],intensity:1.68}
  const probe={position:[0,0,0],surfaces:['eye']}
  const card=x=>({id:'card',shape:'box',scale:[.1,.15,.01],position:[x,0,.32],color:0xff0000})
  const assert=(ok,msg)=>{if(!ok)throw Error(msg)}
  const image=(frame,cel=false)=>{
    if(cel)bank.render(frame,[{id:'toon',rect:[0,0,1,1],look:'cel',position:camera.position,target:camera.target,fov:.2}])
    else view.render(frame)
    const data=new Uint8Array(384*384*4)
    gl.readPixels(0,0,384,384,gl.RGBA,gl.UNSIGNED_BYTE,data)
    return data
  }
  function delta(a,b){
    let changed=0,x=0
    for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]){
      changed++
      x+=i/4%384
    }
    return {changed,x:x/changed}
  }
  const results=[]
  try{
    await view.loadGLB('sphere',bytes)
    for(const mode of ['live','GLB']){
      const receiver=mode==='live'?{live:{parts,palette}}:{actors:[{id:'head',asset:'sphere'}]}
      const base={...receiver,camera,sun,nodes:[]}
      const off=image(base)
      assert(!delta(off,image({...base,nodes:[card(.18)]})).changed,'Offscreen card visible')
      const control=delta(off,image({...base,sun:{...sun,intensity:.2}}))
      assert(control.changed>0,'Lighting control failed')
      const active={...base,reflectionProbe:probe}
      const empty=image(active)
      assert(!delta(empty,off).changed,'Self reflection')
      const right={...active,nodes:[card(.18)]}
      const first=image({...right,reflectionProbe:{...probe,refresh:false,size:128}})
      assert(delta(empty,first).changed>0,'Initial capture missing')
      assert(!delta(first,image({...active,reflectionProbe:{...probe,refresh:false,size:128}})).changed,'Cached probe refreshed')
      assert(!delta(empty,image({...active,reflectionProbe:{...probe,position:[0,.1,0],refresh:false,size:128}})).changed,'Moved probe retained stale capture')
      assert(!delta(empty,image({...right,reflectionProbe:{...probe,surfaces:['skin']}})).changed,'Reflection leaked across roles')
      const positive=delta(empty,image(right))
      const negative=delta(empty,image({...active,nodes:[card(-.18)]}))
      assert(negative.x<192&&positive.x>192,'Reflection did not move '+JSON.stringify({mode,positive,negative}))
      assert(!delta(empty,image(active)).changed,'Reflection remained after removal')
      const cel=delta(image(active,true),image(right,true))
      assert(cel.changed>0,'No Cel reflection')
      const orbit={...camera,position:[.1,0,1]}
      assert(delta(image({...active,camera:orbit}),image({...right,camera:orbit})).changed>0,'Orbit lost reflection')
      const occluder={shape:'box',id:'lid',scale:[.19,.1,.01],position:[0,.05,.12],color:0x333333}
      const lid=image({...active,nodes:[occluder]})
      const covered=image({...right,nodes:[card(.18),occluder]})
      assert(!delta(lid.subarray(384*192*4),covered.subarray(384*192*4)).changed,'Occluder leaked')
      if(mode==='live'){
        const turned=palette.slice(),angle=.25
        turned[0]=turned[10]=Math.cos(angle)
        turned[2]=-(turned[8]=Math.sin(angle))
        const gaze={...receiver.live,palette:turned,style:'cel'}
        const shifted=delta(image({...active,live:gaze}),image({...right,live:gaze}))
        assert(Math.abs(shifted.x-positive.x)<4,'Reflection locked to UVs')
      }
      const guest=(x,n=1)=>{
        if(mode==='live'){
          const pose=palette.slice()
          pose[12]=x
          pose[14]=.32
          return {live:undefined,liveGroups:[...Array(n).fill(receiver.live),{parts,palette:pose}]}
        }
        return {actors:[...Array.from({length:n},(_,i)=>({id:'h'+i,asset:'sphere'})),
          {id:'guest',asset:'sphere',position:[x,0,.32]}]}
      }
      const withGuest=(n=1)=>({...probe,contributors:mode==='live'?{liveGroups:[n]}:{actors:['guest']}})
      const movement=x=>({...active,...guest(x),reflectionProbe:withGuest()})
      const guestOff=image({...active,...guest(.32)})
      assert(!delta(empty,guestOff).changed,'Actor entered world-only probe')
      const seen=image(movement(.32))
      const guestPositive=delta(empty,seen),guestNegative=delta(empty,image(movement(-.32)))
      assert(guestPositive.changed&&guestNegative.changed&&guestPositive.x>192&&guestNegative.x<192,
        'Guest did not cross reflection '+JSON.stringify({mode,guestPositive,guestNegative}))
      assert(!delta(seen,image(movement(.32))).changed,'Guest reversal drifted')
      const walls=[{shape:'box',id:'floor',position:[0,-.2,0],scale:[2,.02,2],color:0x292929},
        {shape:'box',id:'back',position:[0,0,-.45],scale:[2,1,.02],color:0x474747},
        {shape:'box',id:'roof',position:[0,.2,0],scale:[2,.02,2],color:0x909090}]
      const room=image({...active,nodes:walls})
      const inside=x=>delta(room,image({...movement(x),nodes:walls}))
      assert(inside(.32).x>192&&inside(-.32).x<192,'Guest reflection failed inside room')
      const removed=image({...active,reflectionProbe:{...withGuest(),refresh:false}})
      assert(!delta(empty,removed).changed,'Removed actor left a cached reflection')
      const guestCel=delta(image(active,true),image(movement(.32),true))
      assert(guestCel.changed>0,'Missing Cel guest')
      if(mode==='live'){
        const hidden=movement(.32)
        hidden.liveGroups[1].partOpacity=[0]
        assert(!delta(empty,image(hidden)).changed,'Hidden live part contributed')
        const alpha=await createImageBitmap(new ImageData(2,2))
        try{
          const cutout=movement(.32)
          cutout.liveGroups[1].parts=[{...parts[0],albedo:alpha,cutoff:.5}]
          assert(!delta(empty,image(cutout)).changed,'Transparent cutout contributed')
        }finally{alpha.close()}
      }else{
        view.unloadGLB('sphere')
        await view.loadGLB('sphere',bytes)
        assert(!delta(seen,image(movement(.32))).changed,'Guest reload drifted')
      }
      assert(gl.getError()===gl.NO_ERROR,'WebGL feedback error')
      for(const n of [1,10]){
        const group=mode==='live'?{liveGroups:Array(n).fill(receiver.live)}:
          {actors:Array.from({length:n},(_,i)=>({id:'h'+i,asset:'sphere'}))}
        const measure=async (reflectionProbe,cast=group)=>{
          const draw=()=>view.render({camera,sun,...cast,nodes:[card(.18)],reflectionProbe})
          draw()
          const stats=profile.measure(n,draw)
          await new Promise(resolve=>setTimeout(resolve,20))
          let sample=profile.report().samples.at(-1)
          for(let i=0;i<8&&profile.capabilities.gpuTimer&&sample.gpuMs===null;i++){
            gl.flush()
            await new Promise(resolve=>setTimeout(resolve,10))
            sample=profile.report().samples.at(-1)
          }
          const {passes,gpuMs,textures,geometries,submitMs}=sample
          return {passes,gpuMs,textures,geometries,submitMs,draws:stats.draws,triangles:stats.triangles,bytes:profile.memory().textureBytesRGBA8}
        }
        const disabled=await measure(),enabled=await measure(probe),cached=await measure({...probe,refresh:false})
        assert(enabled.passes===disabled.passes+6&&cached.passes===disabled.passes,'Unexpected capture count')
        assert(enabled.textures===disabled.textures+1,'Expected one shared cube')
        assert(enabled.bytes-disabled.bytes===6*64*64*4 && cached.bytes===enabled.bytes,'Probe memory estimate')
        assert(enabled.draws>disabled.draws&&enabled.triangles>disabled.triangles&&cached.draws===disabled.draws,'Missing reflection submissions')
        const actor=await measure(withGuest(n),guest(.32,n))
        assert(actor.passes===enabled.passes&&actor.draws>enabled.draws&&actor.bytes===enabled.bytes,'Unexpected guest cost')
        results.push({mode,n,actor,guestPositive,guestNegative,guestCel,control:control.changed,positive,negative,cel,disabled,enabled,cached})
      }
    }
    // A thrown native call can leave renderer-internal draw state incomplete.
    // Use a new surface after disposal. Record reuse as a diagnostic only.
    const faults=[]
    for(const opacity of [1,.25]){
      function open(){
        const canvas=document.createElement('canvas')
        canvas.width=canvas.height=128
        const view=createViewport(canvas,{studio:true}),gl=canvas.getContext('webgl2')
        const draw=(partOpacity,style)=>{
          view.render({camera,sun,nodes:[],live:{parts,palette,partOpacity:[partOpacity],style}})
          const pixels=new Uint8Array(128*128*4)
          gl.readPixels(0,0,128,128,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
          return pixels
        }
        return {view,gl,draw,sequence:()=>[draw(1,'material'),...[1,.25,0].map(a=>draw(a,'cel'))]}
      }
      const broken=open()
      let clean
      try{
        clean=broken.sequence()
        assert(delta(clean[1],clean[2]).changed>0&&delta(clean[2],clean[3]).changed>0,'Missing opacity controls')
        const original=broken.gl.drawElements
        const injection=Error('Synthetic WebGL draw failure')
        let caught=false
        broken.gl.drawElements=()=>{throw injection}
        try{broken.draw(opacity,'material')}catch(e){if(e!==injection)throw e;caught=true}
        finally{broken.gl.drawElements=original}
        assert(caught,'Synthetic draw never reached')
        let reuse
        try{reuse=broken.sequence().map((sample,i)=>delta(clean[i],sample).changed)}
        catch(error){reuse=String(error)}
        faults.push({opacity,reuse})
      }finally{broken.view.dispose()}
      const fresh=open()
      try{
        const recovered=fresh.sequence()
        assert(recovered.every((sample,i)=>sample.every((v,j)=>v===clean[i][j])),'Fresh surface failed recovery')
      }finally{fresh.view.dispose()}
    }
    results[0].faults=faults
    return results
  }finally{profile.dispose();bank.dispose();view.dispose()}
}
