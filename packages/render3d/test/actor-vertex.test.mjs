import assert from 'node:assert/strict'
import test from 'node:test'
import {CastBatch} from '../dist/actor-cast-batch.js'
import {Bone,Group,MeshStandardMaterial,PerspectiveCamera,Skeleton,SkinnedMesh,BufferGeometry,Float32BufferAttribute,Matrix3,Matrix4} from 'three'
import {morphReads} from '../dist/actor-batch-shader.js'
import {InstanceTransforms,weightLanes,morphMask,writeAffinePalette,writeJointTranslation} from '../dist/actor-vertex.js'

test('weight pruning scans every vertex and keeps tiny or sparse influences',()=>{
  const geometry=new BufferGeometry()
  assert.equal(weightLanes(geometry),15)
  const weights=new Float32BufferAttribute([1,0,0,0,1,0,0,0],4)
  geometry.setAttribute('skinWeight',weights)
  assert.equal(weightLanes(geometry),1)
  weights.setW(1,1e-10)
  assert.equal(weightLanes(geometry),9)
  weights.setY(0,.5)
  weights.setZ(1,.5)
  assert.equal(weightLanes(geometry),15)
})

test('camera, inverse bind and normal transforms share one buffer across parts',()=>{
  const transforms=new InstanceTransforms(2)
  const a=new BufferGeometry(),b=new BufferGeometry()
  transforms.attach(a)
  transforms.attach(b)
  const view=new Matrix4().makeRotationY(.7).setPosition(2,3,4)
  const inverse=view.clone().invert(),normal=new Matrix3().getNormalMatrix(view)
  transforms.set(1,inverse,view,normal,129)
  transforms.commit()
  const data=a.attributes.cast0.data
  assert.equal(data,b.attributes.cast8.data)
  assert.equal(data.version,1)
  const affine=m=>m.elements.filter((_,i)=>i%4!==3)
  assert.deepEqual(data.array.slice(36),Float32Array.from([...affine(inverse),...affine(view),...normal.elements,129,0,0]))
  assert.equal(data.array.slice(0,36).some(Boolean),false)
})

test('batched morph reads use one fetch per covered texel for short shapes',()=>{
  for(let offset=36;offset<40;offset++)for(let count=1;count<=16;count++){
    const shader=morphReads(offset,count)
    const reads=shader.match(/texelFetch/g)
    assert.equal(reads.length,Math.ceil((offset%4+count)/4))
    for(let i=0;i<count;i++){
      const word=Math.floor((offset+i)/4)-Math.floor(offset/4)
      const component='xyzw'[(offset+i)%4]
      assert.ok(shader.includes('morphTargetInfluences['+i+']=weights'+word+'.'+component+';'))
    }
  }
  assert.equal(morphReads(4,0),'')
  assert.match(morphReads(7,17),/i<MORPHTARGETS_COUNT/)
})

test('sparse batches skip only vertices with zero relative deltas across all channels',()=>{
  const geometry=new BufferGeometry(), attr=()=>new Float32BufferAttribute(new Float32Array(30),3)
  geometry.setAttribute('position',attr())
  const a=attr(),b=attr(),n=attr(),c=new Float32BufferAttribute(new Float32Array(40),4)
  a.setX(0,1e-20)
  b.setY(1,-.1)
  n.setZ(3,-1)
  c.setW(7,.3)
  geometry.morphAttributes={position:[a,b,attr(),attr()],normal:[n],color:[c]}
  assert.equal(morphMask(geometry),undefined)
  geometry.morphTargetsRelative=true
  assert.deepEqual([...morphMask(geometry).array],[1,1,0,1,0,0,0,1,0,0])
  geometry.setAttribute('color',c)
  geometry.morphAttributes.color=[attr()]
  assert.equal(morphMask(geometry),undefined)
  geometry.deleteAttribute('color')
  for(let i=0;i<5;i++)geometry.setAttribute('extra'+i,attr())
  assert.equal(morphMask(geometry),undefined)
  geometry.deleteAttribute('extra4')
  for(let i=0;i<10;i++)a.setY(i,.001)
  assert.equal(morphMask(geometry),undefined)
})

test('shared poses write each translated joint exactly as Three does',()=>{
  const data=new Float32Array(8).fill(-1)
  for(const x of [1.1,1e6,-1e-6,0,-1e9]){
    const world=new Matrix4().makeRotationY(.37).scale({x:1.7,y:.004,z:-.2}).setPosition(x,-4,x/3)
    const inverse=new Matrix4().makeRotationX(.81).setPosition(-x,9,-.002).invert()
    const expected=new Matrix4().multiplyMatrices(world,inverse)
    writeJointTranslation(data,4,world,inverse)
    assert.deepEqual(data.slice(4,7),Float32Array.from(expected.elements.slice(12,15)))
    assert.equal(data[3],-1)
    assert.equal(data[7],-1)
  }
})

test('affine joint packing preserves exact basis and translation without overwriting morphs',()=>{
  const palette=new Float32Array(32)
  new Matrix4().makeRotationY(.7).setPosition(2,3,4).toArray(palette)
  new Matrix4().makeScale(-.5,1.2,3).setPosition(-10000.1,-0,.03).toArray(palette,16)
  const data=new Float32Array(32).fill(42)
  assert.equal(writeAffinePalette(data,4,palette,2),28)
  for(let i=0;i<2;i++){
    const [a,b,c,x,d,e,f,y,g,h,j,z]=data.subarray(4+i*12)
    assert.deepEqual([a,b,c,0,d,e,f,0,g,h,j,0,x,y,z,1],Array.from(palette.subarray(i*16,i*16+16)))
  }
  assert.equal(data[3],42)
  assert.equal(data[28],42)
})

test('small casts retain complete joint columns through shared poses and use constant per-instance tint',()=>{
  for(const count of [2,7,8]){
    const entries=Array.from({length:count},(_,i)=>{
      const root=new Group(),bone=new Bone(),child=new Bone()
      const mesh=new SkinnedMesh(new BufferGeometry(),new MeshStandardMaterial())
      mesh.add(bone)
      bone.add(child)
      child.position.y=.3
      mesh.bind(new Skeleton([bone,child]))
      root.add(mesh)
      root.position.x=i+1
      root.updateMatrixWorld(true)
      return {root,parts:[mesh],spec:{motion:{clip:'idle',seconds:0}}}
    })
    const batch=new CastBatch(count,entries)
    try{
      const camera=new PerspectiveCamera()
      for(const x of [1,3.125]){
        entries[0].root.position.x=x
        entries[0].root.updateMatrixWorld(true)
        batch.prepare(entries,camera)
        for(let i=0;i<count;i++)for(const k of [0,1]){
          const start=i*28+20+k*4
          assert.equal(batch.instances.data[start],entries[i].root.position.x)
          assert.equal(batch.instances.data[start+3],count<8?1:0)
        }
      }
      const shader={uniforms:{},vertexShader:'#include <skinning_pars_vertex>',fragmentShader:'vec4 diffuseColor = vec4( diffuse, opacity );'}
      batch.meshes[0].material.onBeforeCompile(shader)
      assert.equal(shader.fragmentShader.includes('tints[int(actorTint.x+.5)]'),count<8)
      if(count<8){
        const colors=shader.uniforms.tints.value
        assert.equal(colors,batch.meshes[0].geometry.getAttribute('batchTint').array)
        entries[1].parts[0].material.color.setRGB(.125,.375,.625)
        batch.prepare(entries,camera)
        assert.deepEqual([...colors.slice(3,6)],[.125,.375,.625])
        assert.equal(colors[0],1)
      }
      assert.equal(shader.vertexShader.includes('a,b,c,actorVec(5+int(joint))'),count<8)
    }finally{batch.dispose()}
  }
})

test('moving an actor with a shared clip refreshes its packed translation across cameras',()=>{
  const entries=[1,3].map(x=>{
    const root=new Group(),bone=new Bone(),mesh=new SkinnedMesh(new BufferGeometry(),new MeshStandardMaterial())
    mesh.add(bone)
    mesh.bind(new Skeleton([bone]))
    root.add(mesh)
    root.position.x=x
    root.updateMatrixWorld(true)
    return {root,parts:[mesh],spec:{clipLayers:[{clip:'wave',seconds:1}]}}
  })
  const batch=new CastBatch(2,entries)
  try{
    assert.equal(batch.packed,true)
    const readX=j=>batch.poses.data[batch.instances.data[j*20+16]*12+3]
    batch.prepare(entries,new PerspectiveCamera())
    assert.deepEqual([readX(0),readX(1)],[1,3])
    const version=batch.poses.map.version
    batch.prepare(entries,new PerspectiveCamera())
    assert.equal(batch.poses.map.version,version)
    entries[0].root.position.x=-2
    entries[0].root.updateMatrixWorld(true)
    batch.prepare(entries,new PerspectiveCamera())
    assert.deepEqual([readX(0),readX(1)],[-2,3])
  }finally{batch.dispose()}
})
