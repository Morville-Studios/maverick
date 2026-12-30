import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide,Mesh,Bone,Group,Skeleton,SkinnedMesh,MeshStandardMaterial,Matrix4,Scene,PerspectiveCamera,Sphere} from 'three'
import {ActorMotionRow} from '../dist/actor-motion-row.js'
import {ActorBatches} from '../dist/actor-batches.js'

function instance(i){
  const root=new Group(),a=new Bone(),b=new Bone(),pivot=new Group()
  root.userData.actorId='actor'+i
  root.position.set(i*10,.125,-5)
  root.rotation.y=.3
  root.scale.setScalar(1.1)
  a.position.set(1.1,.21,.03)
  a.rotation.x=-.41
  pivot.rotation.z=.5
  pivot.position.set(-1,.01,1.2)
  b.position.set(-1.2,2.3,3.1)
  a.add(pivot);pivot.add(b);root.add(a)
  const skeleton=new Skeleton([b,a],[new Matrix4().makeTranslation(1.1,2.1,-.4),new Matrix4().makeRotationY(.17)])
  const meshes=[false,true].map(transparent=>{
    const m=new SkinnedMesh(undefined,new MeshStandardMaterial({transparent}))
    m.bind(skeleton,new Matrix4())
    m.boundingSphere=new Sphere()
    root.add(m)
    return m
  })
  root.updateMatrixWorld(true)
  return {root,a,b,meshes,skeleton}
}

test('cached motion preserves exact Three translations across nested nonbone pivots',()=>{
  const {root,meshes,skeleton}=instance(1)
  const row=new ActorMotionRow(root,meshes[0])
  const data=new Float32Array(16).fill(-1)
  for(const x of [1e-8,1e6,-1.111,15.55,-1e5,0]){
    root.position.set(x,2*x,-x)
    root.updateMatrixWorld(true)
    skeleton.update()
    const world=row.place(x,2*x,-x,data,4)
    assert.deepEqual(world.elements,meshes[0].matrixWorld.elements)
    for(let i=0;i<2;i++){
      assert.deepEqual(data.slice(4+i*4,7+i*4),skeleton.boneMatrices.slice(i*16+12,i*16+15))
      assert.equal(data[7+i*4],-1)
    }
  }
})

test('compact draws restore alpha order, skeletons and source roots after failure',()=>{
  const scene=new Scene(),camera=new PerspectiveCamera(),batch=new ActorBatches(scene)
  const actors=Array.from({length:8},(_,i)=>instance(i))
  const list=actors.map(({root},i)=>({id:root.userData.actorId,asset:'test',motion:{clip:'cycle',seconds:i}}))
  for(const actor of actors)scene.add(actor.root)
  const children=scene.children
  batch.sync(list)
  batch.draw(camera,()=>{},true)
  const materials=actors.map(({meshes})=>meshes[1].material)
  const compact=()=>{
    assert.equal(scene.children.length,9)
    for(const actor of actors){
      assert.ok(scene.children.includes(actor.meshes[1]))
      assert.equal(actor.meshes[1].matrixWorld.elements[12],actor.root.position.x)
    }
  }
  for(const actor of actors)actor.root.position.x-=12.5
  assert.throws(()=>batch.draw(camera,()=>{compact();throw Error('interrupted')},true),/interrupted/)
  assert.equal(scene.children,children)
  assert.equal(scene.matrixWorldAutoUpdate,true)
  actors.forEach(({meshes,skeleton},i)=>{
    assert.equal(meshes[1].material,materials[i])
    assert.equal(meshes[1].skeleton,skeleton)
  })
  batch.draw(camera,compact,true)
  actors[1].root.position.copy(actors[0].root.position)
  batch.draw(camera,()=>assert.equal(scene.children,children),true)
  batch.dispose()
})

test('cached crowd draws respect changed and conflicting shadow receivers',()=>{
  const scene=new Scene(),camera=new PerspectiveCamera(),batch=new ActorBatches(scene)
  const actors=Array.from({length:8},(_,i)=>instance(i))
  for(const actor of actors)scene.add(actor.root)
  const draw=expected=>{
    batch.sync(actors.map(({root,meshes})=>({id:root.userData.actorId,asset:'test',
      motion:{clip:'cycle',seconds:0},receiveShadow:meshes[0].receiveShadow})))
    batch.draw(camera,()=>{
      const receivers=[]
      scene.traverseVisible(o=>{
        if(o.geometry?.isInstancedBufferGeometry&&!o.material.transparent)receivers.push(o.receiveShadow)
      })
      assert.deepEqual(receivers,expected)
    },true)
  }
  try{
    draw([false])
    draw([false])
    actors[1].meshes[0].receiveShadow=true
    draw([])
    for(const actor of actors)actor.meshes[0].receiveShadow=true
    draw([true])
    draw([true])
    for(const actor of actors)actor.meshes[0].receiveShadow=false
    draw([false])
  }finally{batch.dispose()}
})

test('resident poses stay pinned through eviction and a cold incompatible frame',()=>{
  const scene=new Scene(),camera=new PerspectiveCamera(),batch=new ActorBatches(scene)
  const actors=Array.from({length:8},(_,i)=>instance(i))
  const list=actors.map(({root},i)=>({id:root.userData.actorId,asset:'test',motion:{clip:'cycle',seconds:i}}))
  for(const actor of actors)scene.add(actor.root)
  batch.sync(list)
  const original=scene.children
  try{
    batch.draw(camera,()=>{},true)
    for(let frame=1;frame<=80;frame++){
      for(let j=1;j<actors.length;j++){
        list[j].motion.seconds+=8
        actors[j].b.position.y=list[j].motion.seconds/100
      }
      if(frame===70)actors[7].meshes[1].position.x=.1
      batch.draw(camera,()=>{
        if(frame===70){
          assert.equal(scene.children,original)
          return
        }
        if(frame!==71)assert.notEqual(scene.children,original)
        const solid=scene.children.find(o=>o.isGroup&&!o.userData.actorId)
        const attributes=solid.children[0].geometry.attributes
        assert.equal(attributes.cast8.getY(0),0)
        const rows=actors.map((_,i)=>attributes.cast8.getY(i))
        assert.equal(new Set(rows).size,8)
        assert.ok(rows.every(i=>i>=0&&i<512))
      },true)
      actors[7].meshes[1].position.x=0
    }
  }finally{batch.dispose()}
})

test('early GPU submission fires once per large compact batch and never during ordinary passes',()=>{
  const scene=new Scene(),camera=new PerspectiveCamera(),batch=new ActorBatches(scene)
  const actors=Array.from({length:64},(_,i)=>instance(i))
  for(const actor of actors)scene.add(actor.root)
  batch.sync(actors.map(({root},i)=>({id:root.userData.actorId,asset:'cast',motion:{clip:'cycle',seconds:i}})))
  let calls=0
  const renderer={getContext:()=>({flush(){calls++}})}
  function draw(){
    const group=scene.children.find(o=>o.isGroup&&!o.userData.actorId)
    const mesh=group.children[0]
    mesh.onAfterRender(renderer)
    mesh.onAfterRender(renderer)
  }
  try{
    batch.draw(camera,draw,true)
    assert.equal(calls,0)
    batch.draw(camera,draw,true)
    assert.equal(calls,1)
    batch.draw(camera,draw,false)
    assert.equal(calls,1)
    batch.draw(camera,draw,true)
    assert.equal(calls,2)
  }finally{batch.dispose()}
})

test('sorted transparent draws preserve camera order, chunk boundaries and fallback',()=>{
  const scene=new Scene(),camera=new PerspectiveCamera(),batch=new ActorBatches(scene)
  const actors=Array.from({length:65},(_,i)=>instance(i))
  for(const [i,{root}] of actors.entries()){
    root.rotation.set(0,0,0)
    root.scale.setScalar(1)
    root.position.set(i,0,-(i+1))
    scene.add(root)
  }
  const original=scene.children
  batch.sync(actors.map(({root},i)=>({id:root.userData.actorId,asset:'test',motion:{clip:'idle',seconds:i}})))
  const fallback=()=>assert.ok(actors.every(a=>scene.children.includes(a.meshes[1])))
  let disposed=0
  function grouped(reverse){
    const draws=scene.children.filter(m=>m.isSkinnedMesh)
    assert.equal(draws.length,2)
    const slots=[]
    for(const [i,m] of draws.entries()){
      m.onBeforeRender()
      assert.equal(m.geometry.instanceCount,i?1:64)
      const shader={uniforms:{},vertexShader:'',fragmentShader:''}
      m.material.onBeforeCompile(shader,{})
      slots.push(...shader.uniforms.actorSlots.value.slice(0,m.geometry.instanceCount))
    }
    assert.deepEqual(slots,actors.map((_,i)=>reverse?i:64-i))
    if(!reverse){
      draws[0].geometry.addEventListener('dispose',()=>disposed++)
      for(const m of draws)m.material.addEventListener('dispose',()=>disposed++)
    }
  }
  try{
    batch.draw(camera,()=>{},true)
    batch.draw(camera,()=>grouped(false),true)
    camera.position.z=-100
    camera.rotation.y=Math.PI
    batch.draw(camera,()=>grouped(true),true)
    const extra=new Mesh()
    scene.add(extra)
    batch.draw(camera,fallback,true)
    scene.remove(extra)
    const part=actors[0].meshes[1]
    part.material.side=DoubleSide
    batch.draw(camera,fallback,true)
    part.material.forceSinglePass=true
    actors[1].meshes[1].material.color.setHex(0xff0000)
    batch.draw(camera,fallback,true)
    assert.equal(scene.children,original)
  }finally{batch.dispose()}
  assert.equal(disposed,3)
})
