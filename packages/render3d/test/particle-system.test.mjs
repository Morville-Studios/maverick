import test from 'node:test'
import assert from 'node:assert/strict'
import {ParticleSystem3D,sampleGrid3D} from '../dist/production.js'
import {randomStream} from '../dist/particles.js'
const close=(x,y,tol=.000001)=>assert.ok(Math.abs(x-y)<=tol,x+' != '+y)
const seed={position:[0,2,0],velocity:[0,-240,0],color:[.1,.3,.9],lifetime:20}
const plane={id:'floor',kind:'plane',point:[0,0,0],normal:[0,1,0],response:.5}

test('G053 continuous point contacts and exactly one callback for each of 1000 seeded crossings',()=>{
  const random=randomStream(145),events=[]
  const sphere={kind:'collider',id:'ball',response:'kill',body:{id:'ball',position:[0,0,0],rotation:[0,0,0,1],geometry:{kind:'sphere',radius:1}}}
  const seeds=Array.from({length:1000},(_,i)=>({...seed,position:[i%2?2:random()*.99,2,0]}))
  const sim=new ParticleSystem3D([{id:'spray',seeds,contacts:[sphere,plane]}],{onEvent:e=>events.push(e)})
  sim.step()
  const hits=events.filter(e=>e.kind==='collision')
  assert.equal(hits.length,1000)
  assert.equal(new Set(hits.map(e=>e.particle.serial)).size,1000)
  for(const {surface,particle:{position:[x,y]}} of hits){
    assert.equal(surface,x===2?'floor':'ball')
    close(y,x===2?0:Math.sqrt(1-x*x))
  }
  assert.equal(sim.states.length,500)
  for(const s of sim.states){close(s.position[1],1);close(s.velocity[1],120)}
  assert.equal(events.filter(e=>e.kind==='death').length,500)
})

test('G054 point, volume and trilinear fields versus independent trajectories, 1024 x 120',()=>{
  const random=randomStream(184),min=[-4,-4,-4],max=[4,4,4]
  const values=Float32Array.from({length:24},(_,i)=>i%3===0?(Math.floor(i/3)%2?1:-1):0)
  const fields=[{kind:'point',position:[0,0,0],radius:8,strength:1},
    {kind:'volume',min,max,acceleration:[0,.2,0]},{kind:'grid',grid:{min,max,dimensions:[2,2,2],values}}]
  const seeds=Array.from({length:1024},()=>({...seed,velocity:[0,0,0],position:[random(),random(),random()]}))
  const sim=new ParticleSystem3D([{id:'a',seeds,fields}])
  for(let t=0;t<120;t++){
    if([60,80,100].includes(t))fields[(t-60)/20].enabled=false
    sim.step()
    seeds.forEach(({position:p,velocity:v},i)=>{
      const d=Math.hypot(...p),f=t<60?(1/8-1/d):0
      for(let k=0;k<3;k++){
        v[k]+=(f*p[k]+(k===0&&t<100?p[0]/4:k===1&&t<80?.2:0))/60
        p[k]+=v[k]/60
        close(p[k],sim.states[i].position[k])
      }
    })
  }
})

test('G055 inherited velocity and color, 100 ordered triples, silent seek and reset',()=>{
  const events=[]
  const children=['birth','collision','death'].map((when,i)=>({when,emitter:'child',count:i+1,lifetime:1}))
  const sim=new ParticleSystem3D([{id:'a',seeds:Array(100).fill(seed),children,contacts:[{...plane,response:'kill'}]},
    {id:'child'}],{onEvent:e=>events.push(e)})
  sim.step()
  assert.deepEqual(events.map(e=>e.kind),Array(100).fill(['birth','collision','death']).flat())
  assert.equal(sim.states.length,600)
  for(const s of sim.states){
    assert.deepEqual(s.velocity,seed.velocity)
    assert.deepEqual(s.color,seed.color)
    close(s.position[1],(s.serial-100)%6===0?2:0)
  }
  const ref=structuredClone(sim.states)
  sim.seek(0);sim.step()
  assert.equal(events.length,300)
  assert.deepEqual(sim.states,ref)
  sim.reset();sim.step()
  assert.equal(events.length,600)
})

test('G057 three ordered modules, two coupled emitters, reject cycles before first update',()=>{
  const modules=[{id:'damp',after:['add'],update(p){p.velocity=[p.velocity[0]*.5,0,0]}},
    {id:'add',after:['tint'],update(p){p.velocity=[p.velocity[0]+p.color[0],0,0]}},
    {id:'tint',update(p){p.color=[1,0,0]}}]
  const groups=[{id:'a',seeds:[seed],modules,children:[{when:'birth',emitter:'b',count:1,lifetime:20}]},{id:'b',modules}]
  const events=[]
  const sim=new ParticleSystem3D(groups,{onEvent:e=>events.push([e.tick,e.kind,e.particle.emitter])})
  for(let i=0;i<2;i++){
    sim.reset();events.length=0
    for(let tick=1;tick<=600;tick++){
      sim.step()
      for(const p of sim.states){
        const n=tick-(p.emitter==='b'?1:0)
        close(p.position[0],(n-1+.5**n)/60)
        close(p.velocity[0],1-.5**n)
      }
    }
    assert.deepEqual(events,[[1,'birth','a'],[2,'birth','b']])
  }
  modules[2].after=['damp']
  assert.throws(()=>new ParticleSystem3D(groups),/Cyclic/)
  groups[1].children=[{when:'birth',emitter:'a',count:1,lifetime:1}]
  assert.throws(()=>new ParticleSystem3D(groups),/Cyclic/)
  assert.deepEqual(seed.velocity,[0,-240,0])
})

test('G020 20 probes x 240 samples, interpolation across cell boundaries and no sealed region leak',()=>{
  const values=new Float32Array(192),regions=new Uint16Array(64)
  const grid={min:[0,0,0],max:[3,3,3],dimensions:[4,4,4],values}
  for(let i=0;i<64;i++){
    const x=i%4,y=(i>>2)%4,z=i>>4
    values.set([x*y*z,y+z,x],3*i);regions[i]=Number(x>=2)
  }
  for(let t=0;t<240;t++)for(let i=0;i<20;i++){
    const x=t%4===0?t%3:3*t/239,y=3*i/19,z=3-y
    const [r,g,b]=sampleGrid3D(grid,[x,y,z])
    close(r,x*y*z);close(g,y+z);close(b,x)
    const sealed=sampleGrid3D({...grid,regions},[x,y,z],0)
    assert.ok(sealed[2]<=1.000001)
    if(x>=2)assert.deepEqual(sealed,[0,0,0])
  }
})
