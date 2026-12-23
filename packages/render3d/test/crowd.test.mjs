import {test} from 'node:test'
import assert from 'node:assert/strict'
import {CrowdDirector3D,bakeCrowdPoses3D} from '../dist/crowd.js'

const config={reduceAt:10,impostorAt:20,hysteresis:1,poseBudget:4,physicsBudget:1,reducedFps:10,cacheEntries:2}
const view={width:640,height:360,camera:{kind:'perspective',position:[0,1,0],target:[0,1,-1],fov:Math.PI/2,far:60}}
function actor(id,distance,seconds=.345) {
  const model=new Float32Array(16)
  model[0]=model[5]=model[10]=model[15]=1
  model[14]=-distance
  return {id,model,skin:'human',radius:1,physics:true,motion:{clip:'walk',seconds}}
}
function resources(){
  const full=new Float32Array(32), reduced=new Float32Array(16)
  const requests=[], sprites=[]
  return {
    requests,sprites,
    skins:new Map([['human',{full:{palette:full},reduced:{palette:reduced}}]]),
    sample(pose){
      requests.push(pose)
      const palette=pose.tier==='full'?full:reduced
      palette[0]=pose.motion.seconds
      return palette
    },
    impostor(input){
      sprites.push(input)
      return {image:{width:64,height:64},crop:[0,0,64,64]}
    }
  }
}

test('baked rows retain samples from reused buffers and clamp defeat poses',()=>{
  const scratch=new Float32Array(32)
  const atlas=bakeCrowdPoses3D(4,2,time=>{scratch[0]=time;return scratch})
  assert.deepEqual([atlas.width,atlas.height,atlas.data.length],[8,4,128])
  assert.equal(atlas.at(.6)[0],.5)
  assert.equal(atlas.at(2)[0],0)
  assert.equal(atlas.at(2,false)[0],1.5)
  assert.equal(atlas.at(0).buffer,atlas.data.buffer)
  assert.throws(()=>atlas.at(-1))
  assert.throws(()=>bakeCrowdPoses3D(2,1,t=>new Float32Array(t?16:32)))
})

test('hysteresis works in both directions without altering phase or leaking removed IDs',()=>{
  const director=new CrowdDirector3D(config), assets=resources()
  const tiers=[8,10.9,11,9.1,8.9,21.1,19.2,18.9].map(d=>{
    const {stats}=director.prepare([actor('a',d)],view,assets)
    return [stats.full,stats.reduced,stats.impostors].indexOf(1)
  })
  assert.deepEqual(tiers,[0,0,1,1,0,2,2,1])
  assert.equal(assets.requests[1].motion.seconds,.3)
  assert.equal(assets.sprites[0].motion.seconds,.345)
  director.prepare([],view,assets)
  assert.equal(director.prepare([actor('a',9.5)],view,assets).stats.full,1)
})

test('shared poses keep independent transforms and reject stale action samples',()=>{
  const director=new CrowdDirector3D(config), assets=resources()
  const a=actor('a',5), b=actor('b',6), c={...actor('c',7),variant:'scar'}
  const first=director.prepare([a,b,c],view,assets)
  assert.equal(first.stats.samples,2)
  const instances=first.liveGroups[0].instances
  assert.equal(instances[0].palette,instances[1].palette)
  assert.notEqual(instances[0].model,instances[1].model)
  assert.notEqual(instances[1].palette,instances[2].palette)
  assert.equal(director.prepare([a],view,assets).stats.samples,0)
  const critical={...actor('strike',12),action:'strike'}
  const fall={...critical,action:'defeat'}
  director.prepare([critical],view,assets)
  director.prepare([fall],view,assets)
  assert.deepEqual(assets.requests.slice(-2).map(p=>[p.action,p.motion.seconds]),[['strike',.345],['defeat',.345]])
  assert.equal(first.liveGroups[0].instances[0].palette[0],Math.fround(.345))
  director.reset()
  assert.equal(director.prepare([a],view,assets).stats.samples,1)
})

test('budgeted priorities, round-robin physics and explicit overload without stale data',()=>{
  const director=new CrowdDirector3D({...config,poseBudget:1,cacheEntries:0}), assets=resources()
  const actors=[actor('near',2),actor('other',4,.8)]
  const first=director.prepare(actors,view,assets)
  assert.deepEqual(first.physics,['near'])
  assert.equal(first.stats.impostors,1)
  assert.deepEqual(director.prepare(actors,view,assets).physics,['other'])
  assert.equal(assets.requests.at(-1).motion.seconds,.8)
  actors[1].action='strike'
  const next=director.prepare(actors,view,{...assets,impostor:undefined})
  assert.deepEqual(next.physics,['other'])
  assert.deepEqual(next.deferred,['near'])
  assert.equal(next.stats.cached,0)
  assert.equal(assets.requests.at(-1).action,'strike')
})

test('view planes cull without sampling, billboard projection preserves far-to-near order',()=>{
  const director=new CrowdDirector3D(config), assets=resources()
  const side=actor('side',10)
  side.model[12]=22
  const frame=director.prepare([actor('back',-5),actor('beyond',62),side,actor('one',30),actor('two',50)],view,assets)
  assert.deepEqual(frame.culled,['back','beyond','side'])
  assert.equal(frame.stats.samples,0)
  const [back,front]=frame.overlay.items
  assert.ok(front.width>back.width)
  assert.equal(front.x+front.width/2,320)
  const overhead={...view,camera:{kind:'orthographic',position:[0,10,0],target:[0,0,0],height:10}}
  assert.deepEqual(director.prepare([actor('a',2),actor('b',10)],overhead,assets).culled,['b'])
})

test('invalid budgets, duplicate IDs and incompatible palettes fail before returning a frame',()=>{
  assert.throws(()=>new CrowdDirector3D({...config,poseBudget:-1}))
  const director=new CrowdDirector3D(config), assets=resources()
  assert.throws(()=>director.prepare([actor('a',3),actor('a',5)],view,assets))
  assert.throws(()=>director.prepare([actor('a',3)],view,{...assets,sample:()=>new Float32Array(16)}))
  assert.throws(()=>director.prepare([actor('a',3)],view,{...assets,skins:new Map()}))
})

test('shared poses respect hard instance and billboard caps for dense crowds',()=>{
  const director=new CrowdDirector3D({...config,instanceBudget:32,spriteBudget:50})
  const assets=resources()
  const actors=Array.from({length:2000},(_,i)=>actor(String(i),3))
  const {stats,deferred}=director.prepare(actors,view,assets)
  assert.equal(stats.samples,1)
  assert.equal(stats.full,32)
  assert.equal(stats.impostors,50)
  assert.equal(deferred.length,1918)
  assert.equal(assets.sprites.length,50)
  assert.throws(()=>new CrowdDirector3D({...config,spriteBudget:-1}),/budget/)
})

test('debug markers show the tier actually drawn without counting extra actors',()=>{
  const crowd=new CrowdDirector3D(config)
  const frame=crowd.prepare([actor('a',2),actor('b',13),actor('c',30)],{...view,debugTiers:true},resources())
  assert.deepEqual(frame.overlay.items.slice(1).map(i=>i.color).sort(),[0x30db68,0xffbb33,0x3399ff].sort())
  assert.equal(frame.stats.impostors,1)
})

test('display coverage, stereo and distance share hysteresis across zoom and cuts',()=>{
  const director=new CrowdDirector3D({...config,pixels:{below:[50,20],margin:3}})
  const assets=resources(), player=actor('one',30)
  const ortho=px=>({...view,camera:{...view.camera,kind:'orthographic',height:720/px}})
  const tier=(px,otherViews=[])=>{
    const {stats}=director.prepare([player],{...ortho(px),otherViews},assets)
    return stats.full?0:stats.reduced?1:2
  }
  assert.equal(tier(60),0)
  for(let i=0;i<300;i++)assert.equal(tier(i%2?48:52),0)
  assert.deepEqual([46,48,20,16,22,24,52,54].map(n=>tier(n)),[1,1,1,2,2,1,1,0])
  assert.equal(tier(10,[ortho(64)]),0)
  player.model[14]=-5
  assert.equal(tier(10),0)
  assert.throws(()=>new CrowdDirector3D({...config,pixels:{below:[10,20],margin:1}}))
})

test('camera, profile and optional simulation tickets never advance authoritative clocks',async()=>{
  const {ThrowableSphere3D,bindPose3D,PreviewQuality3D}=await import('../dist/production.js')
  const clip=bindPose3D({root:'origin',linear:true,duration:1,tracks:{
    origin:[{time:0},{time:1,pos:[1,0,0]}]},events:[{name:'strike',time:.5}]},
    {joints:{origin:{target:'feet'}}})
  function replay(mode,visibility){
    const preview=new PreviewQuality3D({mode}), cursor=clip.cursor()
    const ball=new ThrowableSphere3D([0,1,0],{radius:.12,obstacles:[{position:[0,-.1,0],rotation:[0,0,0,1],geometry:{kind:'box',halfExtents:[10,.1,10]}}]})
    const director=new CrowdDirector3D(config), assets=resources(), input=[]
    let seed=29, travel=0, tickets=0, impacts=0
    const ticks=[]
    for(let tick=1;tick<=240;tick++){
      const seconds=tick/60
      seed=(Math.imul(1664525,seed)+1013904223)>>>0
      if(tick%60===1){
        input.push(tick)
        ball.grab(ball.position)
        ball.release([seed/2**32,2,0])
      }
      const before=ball.velocity[1]
      ball.advance(1/60)
      if(before<0&&ball.velocity[1]>0)impacts++
      const {delta,events}=cursor.advance(seconds)
      travel+=delta[0]
      const subject=actor('target',5,seconds)
      const hidden=visibility==='hidden'||visibility==='alternate'&&tick%2===0
      preview.observe(tick<120?30:10)
      const plan=director.prepare([subject],hidden?{...view,camera:{...view.camera,target:[0,1,1]}}:view,assets)
      tickets+=plan.physics.length
      if(!hidden)assert.equal(plan.liveGroups[0].instances[0].palette[0],Math.fround(seconds))
      ticks.push(JSON.stringify([tick,input,travel,events,ball.position,ball.velocity,impacts,subject.id,subject.motion]))
    }
    assert.ok(impacts>0)
    assert.equal(tickets,visibility==='hidden'?0:visibility==='alternate'?120:240)
    return ticks
  }
  const reference=replay('quality','visible')
  for(const mode of ['performance','balanced','quality','auto'])
    for(const visibility of ['hidden','alternate','visible'])assert.deepEqual(replay(mode,visibility),reference)
})
