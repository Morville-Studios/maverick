import {encodeGLB} from './glb-fixture.js'
import {fixture as face} from './render-facial12.mjs'

export function collision(first,second,edit=()=>{}){
  const data=Buffer.from(face().glb,'base64'),n=data.readUInt32LE(12)
  const doc=JSON.parse(data.subarray(20,20+n))
  doc.nodes[0].name=first
  doc.nodes[1].name=second
  doc.animations=[doc.animations.at(-1)]
  doc.animations[0].channels[0].target.node=1
  edit(doc)
  return encodeGLB(doc,data.subarray(28+n))
}

export function fixture(){
  return {names:face().names,examples:[['Head','Head'],['A B','A_B']].map(([a,b])=>({
    expected:b+'_1',data:Buffer.from(collision(a,b)).toString('base64')
  }))}
}

export async function check({names,examples}){
  const {createGraphicsSession3D}=await import('@morvillestudios/maverick/production')
  const session=await createGraphicsSession3D(document.createElement('div'),{backend:'webgl2'})
  const camera={kind:'orthographic',position:[0,1,5],target:[0,1,0],height:5}
  const assert=(ok,message)=>{if(!ok)throw Error(message)}
  let checks=0
  try{
    session.resize(96,96)
    for(const {data,expected} of examples){
      const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer
      for(let run=0;run<2;run++){
        const info=await session.loadGLB('face',bytes)
        const owner=info.clips[0].morphBindings
        assert(owner?.length===names.length&&owner.every((b,i)=>b.mesh===1&&b.meshName===expected&&
          b.index===i&&b.target===names[i]),'Wrong ownership after load')
        const actor={id:'lead',asset:'face',inspectMorphs:true,motion:{clip:'reference',seconds:430/24},
          bakedMorphs:owner,meshMorphs:[{mesh:0,target:'jawOpen',channel:'open',layer:'speech',weight:.125}]}
        const draw=()=>session.render({camera,nodes:[],actors:[actor]})
        function verify(){
          const rows=session.view.readMorphs(actor.id)
          for(const {mesh,index,target} of owner){
            const row=rows.find(r=>r.mesh===mesh&&r.index===index)
            assert(row?.target===target&&row.baked&&row.clips.length===1&&row.clips[0].name==='reference',
              'Reserved vector differs from submitted clip')
          }
          assert(session.view.readGeometry(actor.id,0).weights[0]===.125&&
            session.view.readGeometry(actor.id,1).weights[0]===.5,'Controls affected the wrong mesh')
          checks++
        }
        draw();verify()
        await session.recover()
        verify();draw();verify()
        session.unloadGLB('face')
      }
    }
    return {checks}
  }finally{session.dispose()}
}
