import test from 'node:test'
import assert from 'node:assert/strict'
import {snapshot} from '../dist/cinematic/motion.js'
import {Scene,PerspectiveCamera} from 'three'
import {worlds} from '../dist/passes.js'
import {Breakable3D,ParticleEmitter3D,WaterSurface3D,particlePresets3D,particleSettings3D,starterRoom,validateRoom} from '../dist/production.js'

test('particles are bounded, seeded and independent of frame history',()=>{
  for(const preset of particlePresets3D){
    const config={preset,count:36,seed:37,wind:[.2,0,.1]}
    const a=new ParticleEmitter3D(config),b=new ParticleEmitter3D(config)
    a.update(.31)
    const pose=a.positionAt(2)
    assert.ok(pose.every(Number.isFinite))
    a.update(3e4);a.update(.31);b.update(.31)
    assert.deepEqual(a.positionAt(2),pose)
    assert.deepEqual(b.positionAt(2),pose)
    b.update(.43)
    assert.notDeepEqual(b.positionAt(2),pose)
    if(preset!=='ripple'){
      const nodes=a.nodes('fx',.31)
      assert.equal(nodes[2].id,'fx-2')
      assert.deepEqual(nodes[2].position,pose)
      assert.ok(nodes[2].rotation.every(Number.isFinite))
    }
    config.wind[0]=9000
    assert.equal(a.settings.wind[0],.2)
    a.dispose();b.dispose()
    assert.throws(()=>a.update(1),/disposed/)
  }
})
test('one-shot expiry, restart and invalid input',()=>{
  const p=new ParticleEmitter3D({preset:'explosion',lifetime:1,count:21})
  p.update(1);assert.equal(p.activeCount,0)
  p.restart(20);assert.equal(p.activeCount,21)
  p.update(19);assert.equal(p.activeCount,0)
  p.update(20.1);assert.equal(p.activeCount,21)
  for(const invalid of [{count:0},{count:8193},{count:.4},{position:[0,NaN,1]},{preset:'oops'},{seed:-1},{wind:[]},{lifetime:0}])
    assert.throws(()=>particleSettings3D({preset:'rain',...invalid}))
  p.dispose()
})
test('spray lands at the ripple centre and waves seek with scene time',()=>{
  const jet=new ParticleEmitter3D({preset:'fountain',position:[0,.58,0]})
  const ring=new ParticleEmitter3D({preset:'ripple',position:[0,.58,0]})
  jet.update(.899999)
  jet.positionAt(0).forEach((n,i)=>assert.ok(Math.abs(n-ring.positionAt(0)[i])<.0001))
  const surface=new WaterSurface3D({position:[1,2,1],radius:1,reflection:128})
  assert.notEqual(surface.heightAt(1,1,0),surface.heightAt(1,1,.4))
  surface.setReflections(false);surface.update(1)
  for(const effect of [surface,jet,ring])effect.dispose()
})
test('breakable geometry, reverse seek, reset and viewport cleanup',()=>{
  const v={},scene=new Scene(),leases=new Set()
  worlds.set(v,{scene,leases})
  const wall=new Breakable3D({size:[2,2,1],pieces:[4,4,2],position:[0,0,0]}).attach(v)
  const mesh=scene.children[0].children[0]
  const original=mesh.instanceMatrix.array.slice()
  const prior=snapshot(scene,new PerspectiveCamera()).meshes.get(mesh.uuid)
  assert.equal(prior.points.length,32*mesh.geometry.attributes.position.count*3)
  wall.breakAt(1);wall.update(1.4)
  assert.notDeepEqual(mesh.instanceMatrix.array,original)
  wall.update(.8);assert.deepEqual(mesh.instanceMatrix.array,original)
  wall.update(4);assert.ok(wall.broken)
  wall.reset();assert.deepEqual(mesh.instanceMatrix.array,original)
  wall.dispose();wall.dispose()
  assert.equal(leases.size,0);assert.equal(scene.children.length,0)
})
test('room emitter count and aggregate work are checked before mounting',()=>{
  const room=starterRoom()
  room.particles=[{preset:'snow'}]
  validateRoom(room)
  room.particles=Array(5).fill({preset:'rain',count:8192})
  assert.throws(()=>validateRoom(room),/particle budget/)
})

test('reattaching a burst keeps age through seeks and resets at the next cue',()=>{
  const input={preset:'explosion',lifetime:1.28,count:185,seed:509,loop:false}
  const burst=new ParticleEmitter3D(input,'impact')
  const fresh=new ParticleEmitter3D(input)
  const point=[1,2,-1]
  for(const emitter of [burst,fresh]){
    emitter.restart(17.112)
    emitter.update(17.25,point)
  }
  const fixed=burst.sampleAt(12)
  assert.ok(Math.abs(fixed.age-.138)<1e-12)
  burst.update(17.25,[2,2,-1])
  const moved=burst.sampleAt(12)
  assert.ok(Math.abs(moved.position[0]-fixed.position[0]-1)<1e-6)
  assert.equal(fixed.age,moved.age)
  burst.update(20)
  assert.throws(()=>burst.sampleAt(12),/active/)
  burst.update(17.25,point)
  assert.deepEqual(burst.sampleAt(12),fresh.sampleAt(12))
  burst.restart(18)
  assert.equal(burst.sampleAt(12).age,0)
  assert.equal(burst.sampleAt(12).start,18)
  burst.dispose();fresh.dispose()
})

test('GPU previews preserve CPU sampling, motion data, restarts and fallback',()=>{
  for(const preset of particlePresets3D){
    const v={},scene=new Scene()
    worlds.set(v,{scene,leases:new Set()})
    const opts={preset,count:7,seed:97,wind:[.01,0,-.1]}
    const cpu=new ParticleEmitter3D(opts)
    const gpu=new ParticleEmitter3D(opts,undefined,'gpu').attach(v)
    const ids=new ParticleEmitter3D(opts,'pick','gpu')
    assert.equal(ids.simulation,'cpu')
    assert.equal(gpu.simulation,['snow','magic','fireworks','sparks','explosion'].includes(preset)?'gpu':'cpu')
    for(const emitter of [cpu,gpu]){
      emitter.restart(2)
      emitter.update(2.27,[2,3,4])
    }
    const before=snapshot(scene,new PerspectiveCamera()).meshes.values().next().value
    gpu.detach();cpu.attach(v)
    const after=snapshot(scene,new PerspectiveCamera()).meshes.values().next().value
    assert.deepEqual(before.points,after.points)
    assert.deepEqual(before.cycles,after.cycles)
    assert.deepEqual(gpu.sampleAt(2),cpu.sampleAt(2))
    if(preset!=='ripple')assert.deepEqual(gpu.nodes('id',2.1),cpu.nodes('id',2.1))
    for(const emitter of [cpu,gpu,ids])emitter.dispose()
  }
})
