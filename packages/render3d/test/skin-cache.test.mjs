import test from 'node:test'
import assert from 'node:assert/strict'
import {AnimationMixer,Scene} from 'three'
import {Cast} from '../dist/actors.js'
import {testGLB} from './glb-fixture.js'

test('only unchanged cloned skin palettes skip uploads, including after a seek',async()=>{
  const scene=new Scene(),cast=new Cast(scene,false,false,true)
  const hero={id:'hero',asset:'rig',motion:{clip:'walk',seconds:.2}}
  try{
    await cast.load('rig',testGLB(1,1))
    cast.sync([hero])
    let skin
    scene.traverse(node=>{if(node.isSkinnedMesh)skin=node.skeleton})
    skin.computeBoneTexture()
    const pose=()=>{
      cast.sync([hero])
      const {palette}=cast.current('hero').readPose()
      skin.update()
      return Array.from(palette)
    }
    const initial=pose(),version=skin.boneTexture.version
    assert.deepEqual(pose(),initial)
    assert.equal(skin.boneTexture.version,version)
    hero.motion.seconds=.7
    assert.notDeepEqual(pose(),initial)
    assert.equal(skin.boneTexture.version,version+1)
    hero.motion.seconds=.2
    assert.deepEqual(pose(),initial)
    hero.position=[1,0,0]
    assert.notDeepEqual(pose(),initial)
    hero.position=[0,0,0]
    hero.jointOffsets={fin:[.1,0,0]}
    assert.notDeepEqual(pose(),initial)
    delete hero.jointOffsets
    assert.deepEqual(pose(),initial)
    const inverse=skin.boneInverses[0].clone()
    skin.boneInverses[0].elements[12]+=.1
    assert.notDeepEqual(pose(),initial)
    skin.boneInverses[0].copy(inverse)
    assert.deepEqual(pose(),initial)
    cast.sync([])
    assert.equal(skin.boneTexture,null)
    cast.sync([hero])
    assert.deepEqual(Array.from(cast.current('hero').readPose().palette),initial)
  }finally{cast.reset(true)}
})

test('cached motion preserves independent tints, attachment transforms and overrides',async()=>{
  async function sample(cache){
    const scene=new Scene(),cast=new Cast(scene,false,true,cache)
    const frames=[]
    const prop={id:'prop',asset:'rigid',position:[0,.5,0],attachedTo:{actor:'hero',joint:'fin'}}
    const motion={clip:'walk',seconds:.25}
    const other={id:'other',asset:'rig',motion:{...motion}}
    const hero={id:'hero',asset:'rig',motion}
    try{
      await cast.load('rigid',testGLB())
      await cast.load('rig',testGLB(1,1,{name:'color'}))
      function frame(changes){
        cast.sync([prop,{...hero,...changes},other])
        const colors=[]
        scene.traverse(node=>{if(node.isSkinnedMesh)colors.push(node.material.color.getHex())})
        frames.push([cast.current('prop').readGeometry(0).positions,
          cast.current('hero').readPose(),cast.current('other').readPose(),colors])
      }
      frame()
      frame({colors:{color:0xff2211},position:[2,0,0],scale:2})
      frame({jointOffsets:{fin:[.2,0,0]}})
      frame({clipOrder:['walk']})
      motion.seconds=1.125
      frame()
      motion.loop=true
      frame()
      frame()
      frame({motion:undefined})
      motion.seconds=.25
      frame()
      assert.deepEqual(frames.at(-1),frames[0])
      assert.notDeepEqual(frames[1][0],frames[0][0])
      assert.notEqual(frames[1][3][0],frames[1][3][1])
      return frames
    }finally{cast.reset(true)}
  }
  assert.deepEqual(await sample(true),await sample(false))
})

test('only changed clip samples advance the opt-in mixer',async()=>{
  const original=AnimationMixer.prototype.update
  let evaluations=0
  AnimationMixer.prototype.update=function(dt){
    evaluations++
    return original.call(this,dt)
  }
  try{
    for(const cache of [false,true]){
      const cast=new Cast(new Scene(),false,false,cache)
      try{
        await cast.load('rig',testGLB(1,1))
        for(const n of [2,6,12,2]){
          const actors=Array.from({length:n},(_,i)=>({asset:'rig',id:String(i),motion:{clip:'walk',seconds:i/24}}))
          cast.sync(actors)
          evaluations=0
          for(let i=0;i<24;i++)cast.sync(actors)
          assert.equal(evaluations,cache?0:24*n)
          for(const actor of actors)actor.motion.seconds+=.01
          evaluations=0
          cast.sync(actors)
          assert.equal(evaluations,n)
        }
      }finally{cast.reset(true)}
    }
  }finally{AnimationMixer.prototype.update=original}
})
