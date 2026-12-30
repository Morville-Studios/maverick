import {encodeGLB,testGLB} from './glb-fixture.js'

// Three overlapping names, independently driven vowels and a rigid wrist marker.
// Construct disposable triangles in memory. Never modify a supplied model.
export function fixture(baseline,splitDental=false) {
  const names=['jawOpen','mouth_O','mouth_U','smile','seal','blink']
  const parts=['Character_bodySkin','Character_teethMat','tongue']
  const frames=[425,428,430,433,435]
  const curves=frames.map((_,i)=>[.125,.25,.375,.25,.125].map(v=>v/2).concat(i/16))
  const bytes=[],accessors=[],bufferViews=[]
  function add(type,data,bounds={}){
    const values=data instanceof Uint8Array?data:new Float32Array(data)
    const bufferView=bufferViews.push({buffer:0,byteOffset:bytes.length,byteLength:values.byteLength})-1
    bytes.push(...new Uint8Array(values.buffer))
    return accessors.push({type,count:data.length/({VEC3:3,VEC4:4,SCALAR:1}[type]),
      componentType:values.BYTES_PER_ELEMENT===1?5121:5126,bufferView,...bounds})-1
  }
  const attributes={
    POSITION:add('VEC3',[0,0,0, 1,0,0, 0,1,0],{min:[0,0,0],max:[1,1,0]}),
    JOINTS_0:add('VEC4',new Uint8Array(12)),
    WEIGHTS_0:add('VEC4',[1,0,0,0, 1,0,0,0, 1,0,0,0])
  }
  const targets=names.map((_,j)=>{
    const delta=(j+1)/32
    return {POSITION:add('VEC3',[0,0,0, 0,0,0, 0,0,delta],{min:[0,0,0],max:[0,0,delta]})}
  })
  const times=frames.map(x=>x/24)
  const input=add('SCALAR',times,{min:[times[0]],max:[times.at(-1)]})
  const output=add('SCALAR',curves.flat())
  const doc={asset:{version:'2.0'},scenes:[{nodes:[0,1,2,3]}],
    meshes:parts.map(name=>({name,extras:{targetNames:names},primitives:[{attributes,targets}]})),
    nodes:[...parts.map((name,mesh)=>({name,mesh,skin:0})),{name:'root',children:[4]},
      {name:'upper',children:[5]},{name:'middle',translation:[0,1,0],children:[6]},
      {name:'tip',translation:[0,1,0]}],
    skins:[{joints:[3,4,5,6],skeleton:3}],animations:[{name:'baked',samplers:[{input,output}],
      channels:parts.map((_,node)=>({sampler:0,target:{node,path:'weights'}}))}],
    accessors,bufferViews,buffers:[{byteLength:bytes.length}]}
  // Independent authored tracks on the reference actor. No live channels.
  const vowels=[[0,.125,.25,.125,0],[.25,.125,0,.125,.25]]
  for(const [index,name] of ['mouth_O','mouth_U'].entries()){
    const weights=vowels[index].flatMap(value=>names.map(n=>n===name?value:0))
    doc.animations.push({name,samplers:[{input,output:add('SCALAR',weights)}],
      channels:parts.map((_,node)=>({sampler:0,target:{node,path:'weights'}}))})
  }
  const layered=curves.flatMap(([jaw,o,u,smile,seal,blink])=>[.5,o+.125,u+.125,smile+.375,seal,blink+.125])
  doc.animations.push({name:'reference',samplers:[{input,output:add('SCALAR',layered)}],
    channels:[{sampler:0,target:{node:0,path:'weights'}}]})
  if(splitDental){
    doc.nodes[1].name='upperDental'
    doc.scenes[0].nodes.push(doc.nodes.length)
    doc.nodes.push({name:'lowerDental',mesh:doc.meshes.length,skin:0})
    doc.meshes.push({...doc.meshes[1],name:'lowerDental'})
  }
  doc.buffers[0].byteLength=bytes.length
  return {baseline,names,parts,frames,curves,vowels,
    glb:Buffer.from(encodeGLB(doc,Uint8Array.from(bytes))).toString('base64'),
    prop:Buffer.from(testGLB()).toString('base64')}
}

export async function check({baseline,names,parts,frames,curves,vowels,glb,prop}){
  const {createGraphicsSession3D,facialTrack3D,solveLimb3D}=await import('@morvillestudios/maverick/production')
  const decode=data=>Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer
  const bytes=decode(glb)
  const session=await createGraphicsSession3D(document.createElement('div'),{backend:'webgl2'})
  const frame={camera:{kind:'orthographic',position:[0,1,5],target:[0,1,0],height:5},nodes:[],ambient:1.4}
  let error=0
  const verify=(pass,message)=>{if(!pass)throw Error(message)}
  function near(a,b){
    verify(Number.isFinite(a)&&Math.abs(a-b)<=2e-6,'Expected '+b+', got '+a)
    error=Math.max(error,Math.abs(a-b))
  }
  const one={id:'lead',asset:'face'},other={id:'other',asset:'face',position:[1,0,0]}
  const sample=(actor,mesh)=>session.view.readGeometry(actor.id,mesh)
  const draw=(a=one,b=other)=>session.render({...frame,actors:[a,b,{id:'marker',asset:'prop',attachedTo:{actor:'lead',joint:'tip'}}]})
  try{
    session.resize(260,260)
    const info=await session.loadGLB('face',bytes)
    await session.loadGLB('prop',decode(prop))
    const binding=JSON.stringify(parts.map(name=>[name,names]))
    const signature=()=>JSON.stringify(info.meshes.map(m=>[m.name,m.morphs]))
    verify(signature()===binding,'Unexpected mesh bindings '+signature())
    draw({...one,morphs:{jawOpen:.5}})
    const shared=parts.map((_,i)=>sample(one,i).weights[0])
    shared.forEach(w=>near(w,.5))
    let clipChecks=0
    for(const index of [0,1,2,3,4,2]){
      draw({...one,motion:{clip:'baked',seconds:frames[index]/24,loop:false}})
      for(let mesh=0;mesh<3;mesh++){
        sample(one,mesh).weights.forEach((w,j)=>{near(w,curves[index][j]);clipChecks++})
        sample(other,mesh).weights.forEach(w=>near(w,0))
      }
    }
    if(baseline)return {shared,clipChecks,error,meshInspection:typeof session.view.readMorphs}
    const bite=[0,.1,.2,.4,0],original=new Uint8Array(decode(glb))
    const track=(name,target,mesh,values,options={})=>facialTrack3D(info,[{
      name,keys:frames.map((frame,i)=>({frame,weight:values[i]})),meshMorphs:[{mesh,target,gain:1}]
    }],options)
    const dental=track('jawBite','jawOpen',parts[1],bite,{layer:'speech'})
    const smile=track('grin','smile',0,frames.map(()=>.25),{relative:true,layer:'smile'})
    const blink=track('eyes','blink',0,frames.map(()=>.125),{relative:true,layer:'blink'})
    const ik=solveLimb3D({base:[0,0,0],middle:[0,1,0],end:[0,2,0],target:[1,1,0],
      pole:[0,1,0],baseRotation:[0,0,0,1],middleRotation:[0,0,0,1]})
    const jaw=(mesh,weight)=>({mesh,target:'jawOpen',layer:'mouth',channel:'open',weight})
    const report=actor=>session.view.readMorphs(actor.id)
    const expected=(a,b)=>{verify(a.length===b.length,'Unexpected length');a.forEach((v,i)=>near(v,b[i]))}
    const backends=[]
    let samples=0
    function compare(actor,mesh,weights){
      const geom=sample(actor,mesh),x=actor.position?.[0]??0
      expected(geom.weights,weights)
      const z=weights.reduce((v,w,i)=>v+w*(i+1)/32,0),n=1/Math.hypot(z,1)
      expected(geom.positions,[x,0,0,x+1,0,0,x,1,z])
      expected(geom.normals,[0,-z*n,n,0,-z*n,n,0,-z*n,n])
      samples++
    }
    async function exercise(){
      backends.push(session.info.actual)
      const base=i=>({motion:{clip:'baked',seconds:frames[i]/24,loop:false}})
      function play(i,gain,inspect=true){
        const speech=facialTrack3D(info,[{name:'vowels',keys:[{frame:frames[i],weight:.25}],
          meshMorphs:['mouth_O','mouth_U','seal','smile'].map(target=>({target,mesh:0,gain:1}))}],
          {relative:true,layer:'speech',meshMask:['mouth_O','mouth_U','smile'].map(target=>({target,mesh:parts[0],gain}))})
        const lead={...one,...base(i),inspectMorphs:inspect,
          jointOffsets:{upper:ik.baseOffset,middle:ik.middleOffset},
          bakedMorphs:[{mesh:0,target:'seal'}],meshMorphs:[jaw(0,.5),jaw(2,.35)]}
        const a=blink(smile(speech(dental(lead,frames[i]),frames[i]),frames[i]),frames[i])
        const b={...other,...base(i),inspectMorphs:inspect,morphs:{jawOpen:.5},meshMorphs:[jaw(1,.25)]}
        if(gain===.5){
          draw(a,{...other,motion:{...base(i).motion,clip:'reference'},position:[0,0,0]})
          const live=sample(one,0),ref=sample(other,0)
          for(const field of ['weights','positions','normals'])expected(live[field],ref[field])
        }
        draw(a,b)
        for(let mesh=0;mesh<3;mesh++){
          const w=[...curves[i]]
          w[0]=[.5,bite[i],.35][mesh]
          if(mesh===0){w[1]+=.25*gain;w[2]+=.25*gain;w[3]+=.25*(1+gain);w[5]+=.125}
          compare(one,mesh,w)
          compare(other,mesh,[mesh===1?.25:.5,...curves[i].slice(1)])
        }
        const marker=session.view.readGeometry('marker',0)
        expected(marker.positions,[1,1,0,1,0,0,2,1,0])
        if(!inspect){verify(!report(a).length,'Stale report');return}
        for(const actor of [a,b]){
          const rows=report(actor)
          verify(rows.length===18,'Missing reports')
          for(const r of rows){
            verify(r.actor===actor.id&&r.meshName===parts[r.mesh]&&r.target===names[r.index],'Wrong binding')
            verify(r.clips.length===1&&r.clips[0].name==='baked','Missing clip '+JSON.stringify(r))
            near(r.clips[0].contribution,curves[i][r.index])
            near(r.final,sample(actor,r.mesh).weights[r.index])
            verify(r.conflict===(actor===b&&r.mesh===1&&r.index===0),'Conflict detection')
            if(r.baked)verify(r.writers.length===1,'Live writer on baked target')
          }
          if(actor===a){
            verify(rows[4].baked&&rows[6].writers[1].channel==='jawBite','Remap')
            const addition=rows[3].writers.find(w=>w.layer==='speech')
            if(gain)near(addition.delta,.25*gain)
            else verify(!addition,'Zero mask')
          }
          rows[0].final=9
          near(report(actor)[0].final,.5)
        }
        return JSON.stringify([report(a),report(b)])
      }
      draw({...one,inspectMorphs:true,motions:[
        {clip:'mouth_O',seconds:430/24,weight:.25,loop:false},
        {clip:'baked',seconds:430/24,weight:.75,loop:false}]})
      const o=report(one)[1]
      near(o.clips.find(c=>c.name==='mouth_O').contribution,.25*.25)
      near(o.clips.find(c=>c.name==='baked').contribution,.75*.125)
      near(o.final,.25*.25+.75*.125)
      for(const gain of [0,.5,1]){
        for(const i of [0,1,2,3,4,2]){
          const first=play(i,gain)
          verify(first===play(i,gain),'Repeated frame changed')
          draw()
          verify(first===play(i,gain),'Seek changed')
        }
      }
      play(2,.5,false)
      const before=play(2,.5)
      let rejected=false
      try{draw(one,{...other,meshMorphs:[jaw('missing',.1)]})}catch{rejected=true}
      verify(rejected&&before===JSON.stringify([report(one),report(other)]),'Partial update')
      await session.recover()
      verify(before===JSON.stringify([report(one),report(other)]),'Writer recovery changed')
      play(4,.5)
      verify(before===play(2,.5),'Reverse seek changed')
      draw({...one,...base(2),inspectMorphs:true})
      parts.forEach((_,i)=>compare(one,i,curves[2]))
      for(const [k,target] of ['mouth_O','mouth_U'].entries()){
        const vowel=track(target,target,0,vowels[k])
        for(const index of [0,1,2,3,4,2]){
          draw(vowel(one,frames[index]),{...other,position:[0,0,0],motion:{...base(index).motion,clip:target}})
          compare(one,0,names.map(name=>name===target?vowels[k][index]:0))
          const live=sample(one,0),ref=sample(other,0)
          for(const field of ['weights','positions','normals'])expected(live[field],ref[field])
        }
      }
      verify(signature()===binding&&bytes.byteLength===original.length&&new Uint8Array(bytes).every((v,i)=>v===original[i]),'Source changed')
    }
    await exercise()
    const selected=await session.switchBackend('webgpu')
    if(selected.actual==='webgpu')await exercise()
    return {shared,clipChecks,error,samples,backends,reason:selected.reason}
  }finally{session.dispose()}
}
