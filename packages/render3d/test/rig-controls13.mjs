// Optional CPU geometry review. Pass authorized exported GLBs as arguments.
// Image decoding is stubbed in this standalone Node process only. No pixels
// or materials qualify here. The browser controls exercise the actual images.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {AnimationMixer,Euler,LoopOnce,Quaternion,Scene,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {Cast} from '../dist/actors.js'
import {testGLB} from './glb-fixture.js'

globalThis.self=globalThis
globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}})
if(!globalThis.ProgressEvent)globalThis.ProgressEvent=class extends Event{}
assert.ok(process.argv.length>2,'Supply local compatible review GLBs')
for(const file of process.argv.slice(2)){
  const bytes=Uint8Array.from(readFileSync(file)).buffer
  const direct=await new GLTFLoader().parseAsync(bytes,'')
  const cast=new Cast(new Scene(),true)
  const rig=await cast.load('model',bytes)
  await cast.load('marker',testGLB())
  const report={sha256:createHash('sha256').update(new Uint8Array(bytes)).digest('hex'),
    rig:direct.parser.json.skins[0].extras?.avatarium?.id,joints:rig.joints.length,meshes:rig.meshes.length,
    targets:rig.morphs.length,clips:rig.clips.map(c=>[c.name,c.morphBindings?.length]),cases:[]}
  const jaw=rig.joints.includes('jaw')
  const rest={id:'actor',asset:'model'}
  const prop={id:'marker',asset:'marker',attachedTo:{actor:'actor',joint:'hand_l'}}
  const face=rig.clips.find(c=>c.name==='face_concertProbe')??rig.clips[0]
  try{
    for(const [label,seconds,jointOffsets] of [['rest'],['bend',undefined,{forearm_l:[.63,0,0]}],
      ['twist',undefined,{forearm_l:[0,.39,0],...(jaw?{jaw:[.09,0,0]}:{})}],
      ['direct',1.77],['later',2.8],['reverse',1.77]]){
      const source=clone(direct.scene)
      const actor={...rest,jointOffsets,inspectMorphs:true}
      if(seconds!==undefined){
        actor.motion={clip:face.name,seconds,loop:false}
        assert.ok(face.morphBindings)
        actor.bakedMorphs=face.morphBindings
        const player=new AnimationMixer(source)
        const action=player.clipAction(direct.animations.find(a=>a.name===face.name))
        action.clampWhenFinished=true
        action.setLoop(LoopOnce,1).play()
        player.setTime(seconds)
      }
      for(const [name,angles] of Object.entries(jointOffsets??{}))
        source.getObjectByName(name).quaternion.multiply(new Quaternion().setFromEuler(new Euler(...angles)))
      source.updateMatrixWorld(true)
      cast.sync([actor,prop])
      const live=cast.current('actor'),pose=live.readPose()
      let error=0,vertices=0
      const compare=(a,b)=>{error=Math.max(error,Math.abs(a-b))}
      pose.joints.forEach((name,j)=>source.getObjectByName(name).matrixWorld.elements.forEach((n,i)=>
        compare(n,pose.worldMatrices[16*j+i])))
      const marker=cast.current('marker').readGeometry(0)
      source.getObjectByName(prop.attachedTo.joint).getWorldPosition(new Vector3()).toArray()
        .forEach((n,i)=>compare(n,marker.positions[i]))
      const p=new Vector3()
      let mesh=0
      source.traverse(m=>{
        if(!m.isMesh)return
        const g=live.readGeometry(mesh++)
        m.morphTargetInfluences?.forEach((value,i)=>compare(value,g.weights[i]))
        for(let j=0;j<m.geometry.attributes.position.count;j++){
          m.getVertexPosition(j,p).applyMatrix4(m.matrixWorld)
          compare(p.x,g.positions[j*3]);compare(p.y,g.positions[j*3+1]);compare(p.z,g.positions[j*3+2])
          vertices++
        }
      })
      assert.equal(mesh,rig.meshes.length)
      assert.ok(error<=2e-6,label+' '+error)
      const rows=live.readMorphs()
      assert.ok(rows.every(row=>!row.conflict&&(!row.baked||row.clips.length===1)))
      report.cases.push({label,error,vertices})
    }
    console.log(JSON.stringify(report))
  }finally{cast.reset(true)}
}
