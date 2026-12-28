import test from 'node:test'
import assert from 'node:assert/strict'
import {NavigationTiles3D,CrowdPaths3D,InteractionSlots3D,tacticalPosition3D,SenseMemory3D,generateTerrain3D} from '../dist/production.js'

const grid={columns:16,rows:16,x:0,z:0,size:1,stepHeight:.25}
function scene(blocked=new Set(),seed=0,links=[]){
  const geometry=generateTerrain3D({...grid,cellSize:1,elevation:(x,z)=>Math.sin(x+z+seed)*.05,hole:(x,z)=>blocked.has(z*16+x)})
  return new NavigationTiles3D({...geometry,radius:.15,height:1.7,maxSlopeRadians:.5},grid,links)
}
function reachable(blocked,start,goal){
  const seen=new Set([start]),stack=[start]
  while(stack.length){
    const i=stack.pop()
    if(blocked.has(i))continue
    if(i===goal)return true
    for(const n of [i-16,i+16,i-1,i+1])if(n>=0&&n<256&&Math.abs(i%16-n%16)<2&&!seen.has(n)){
      seen.add(n);stack.push(n)
    }
  }
  return false
}

test('G058 P27 resolve dynamic dead ends and doors in the edit tick, independent of order',()=>{
  const map=scene(),a=new CrowdPaths3D(map),b=new CrowdPaths3D(map)
  const agents=Array.from({length:100},(_,i)=>{
    const current=i%10+(i%10>=5?5:0)+Math.floor(i/10)*16
    return {...map.tile(current),current,goal:Math.floor(current/16)*16+15-current%16,id:String(i),radius:.16,height:1.7,speed:3}
  })
  let previous=new Set()
  for(let seed=0;seed<20;seed++){
    const blocked=new Set()
    for(let z=0;z<16;z++)if(seed%4===0||z!==seed*7%16)blocked.add(z*16+7)
    for(let z=0;z<16;z++)if((z+seed)%4===0){blocked.add(z*16+5);blocked.add(z*16+6)}
    for(const id of previous)map.edit(id,{walkable:true})
    for(const id of blocked)map.edit(id,{walkable:false})
    previous=blocked
    const walls=[...blocked].map(i=>({min:[i%16,-1,Math.floor(i/16)],max:[i%16+1,2,Math.floor(i/16)+1]}))
    const dt=.125
    const left=a.step(agents,dt,walls),right=b.step(agents.slice().reverse(),dt,walls)
    const swept=[]
    for(const agent of agents){
      const plan=left.get(agent.id)
      assert.deepEqual(plan,right.get(agent.id))
      assert.equal(plan.status,reachable(blocked,agent.current,agent.goal)?'running':'failure')
      const x=agent.x+dt*plan.velocity.x,z=agent.z+dt*plan.velocity.z
      const box=[Math.min(agent.x,x)-.16,Math.min(agent.z,z)-.16,Math.max(agent.x,x)+.16,Math.max(agent.z,z)+.16]
      for(const other of swept)assert.ok(box[0]>=other[2]||box[1]>=other[3]||other[0]>=box[2]||other[1]>=box[3])
      for(const wall of walls)assert.ok(box[0]>=wall.max[0]||box[1]>=wall.max[2]||box[2]<=wall.min[0]||box[3]<=wall.min[2])
      swept.push(box)
    }
  }
})

test('G059 ten browser scene meshes, 100 local edits, 500 independent rebuild queries',()=>{
  for(let seed=0;seed<10;seed++){
    const blocked=new Set(),map=scene(blocked,seed)
    for(let edit=0;edit<10;edit++){
      const id=(seed*31+edit*19)%256,prior=Array.from({length:256},(_,i)=>map.tile(i))
      blocked.add(id)
      map.edit(id,{walkable:false})
      const full=scene(blocked,seed)
      for(let i=0;i<prior.length;i++){
        assert.equal(map.tile(i)===prior[i],i!==id,'Only the changed tile is rebuilt')
        assert.equal(map.tile(i).walkable,full.tile(i).walkable,'Edit is fully applied before path queries')
      }
      for(let i=0;i<5;i++){
        const x=(id+i*43)%256,y=(seed+i*59)%256,path=map.path(x,y)
        assert.equal(!!path.length,!!full.path(x,y).length)
        assert.equal(!!path.length,reachable(blocked,x,y))
        for(const {tile} of path)assert.equal(blocked.has(tile.id),false)
      }
    }
  }
})

test('G060 directed off-mesh links, costs, completion, cancellation and despawn',()=>{
  const blocked=new Set(Array.from({length:16},(_,i)=>i*16+7))
  for(const kind of ['jump','ladder','door']){
    const map=scene(blocked,0,[{id:kind,kind,from:6,to:8,capacity:2,cost:7}])
    for(let i=0;i<10;i++){
      const id=kind+i
      assert.equal(map.path(5,9).at(-1).cost,9)
      assert.equal(map.path(9,5).length,0)
      assert.equal(map.reserve(kind,id,8,6),undefined)
      const done=map.reserve(kind,id,6,8)
      const cancel=map.reserve(kind,'other',6,8)
      assert.equal(map.path(5,9).length,0)
      assert.equal(map.reserve(kind,'third',6,8),undefined)
      done();cancel()
      map.reserve(kind,id,6,8)
      map.reservations.release(id)
      assert.equal(map.reservations.size,0)
    }
  }
})

test('G061 500 points across 20 maps, independent legal ranking and empty sets',()=>{
  const origin={x:0,y:0,z:0}
  for(let seed=0;seed<20;seed++){
    const wall=1+seed*.25
    const points=Array.from({length:500},(_,i)=>({id:String(i),x:i%9+.125,z:(i+seed)%7,y:0,concealment:i%4,blocked:i%11===0}))
    const options={range:[2,8],preferred:4,coverWeight:3,concealmentWeight:.5,
      obstacles:[{min:[wall,-1,-9],max:[wall+.1,1,9]}]}
    const distance=p=>Math.hypot(p.x,p.z)
    const score=p=>Number(p.x>wall)*3+p.concealment/2-Math.abs(distance(p)-4)
    const ranked=points.filter(p=>!p.blocked&&distance(p)>=2&&distance(p)<=8)
      .sort((a,b)=>score(b)-score(a)||(a.id<b.id?-1:1))
    assert.equal(tacticalPosition3D(points.reverse(),origin,options).point.id,ranked[0].id)
    assert.equal(tacticalPosition3D(points,origin,{...options,range:[99,100]}),undefined)
  }
})

test('G062 visible, audible, friendly and damage stimuli expire exactly on tick',()=>{
  const senses=new SenseMemory3D({ticks:3,sight:5,fieldOfView:1,occludedSound:.25})
  const eye={x:0,y:0,z:0,team:'a',heading:0}
  for(let i=0;i<200;i++){
    const kind=['sound','sight','damage','sight'][i%4]
    const wall=i%3===0?[{min:[-1,-1,1],max:[1,1,2]}]:[]
    const stimulus={kind,team:i%4===3?'a':'b',id:String(i),x:0,y:0,z:3,radius:5}
    const expected=Number(i%4!==3&&(kind==='damage'||!wall.length))
    assert.equal(senses.step(i*4,eye,[stimulus],wall).length,expected)
    assert.equal(senses.step(i*4+2,eye,[]).length,expected)
    assert.equal(senses.step(i*4+3,eye,[]).length,0)
  }
})

test('G063 100 actors, 10 slots and 500 requests',()=>{
  const slots=new InteractionSlots3D(Array.from({length:10},(_,i)=>({id:String(i)})))
  const held=new Map()
  for(let i=0;i<500;i++){
    const key=String(i%10),actor=String(i%100)
    const release=slots.reserve(key,actor,a=>Number(a)%3!==0)
    assert.equal(!!release,!held.has(key)&&Number(actor)%3!==0)
    if(release)held.set(key,release)
    if(i%4===0){held.get(key)?.();held.delete(key)}
    assert.equal(slots.size,held.size)
  }
  slots.clear()
  assert.equal(slots.size,0)
})

test('G061 G062 overhead sound and cover depend on actual obstructions',()=>{
  const eye={x:0,y:0,z:0,heading:0,team:'a'}
  const point={id:'upper',x:0,y:1,z:0,concealment:0}
  for(const blocked of [false,true]){
    const obstacles=blocked?[{min:[-1,.3,-1],max:[1,.4,1]}]:[]
    const senses=new SenseMemory3D({ticks:3,sight:5,fieldOfView:1,occludedSound:.25})
    const result=senses.step(1,eye,[{...point,kind:'sound',team:'b',radius:2}],obstacles)
    assert.equal(result.length,blocked?0:1)
    assert.equal(tacticalPosition3D([point],eye,{range:[0,2],preferred:1,coverWeight:1,
      concealmentWeight:0,obstacles}).covered,blocked)
  }
})
