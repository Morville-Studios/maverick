import {test} from 'node:test'
import assert from 'node:assert/strict'
import {BufferAttribute,BufferGeometry} from 'three'
import {GarmentCage3D,GarmentLayer3D,SecondaryMesh3D,Wearable3D,ContactSurface3D} from '../dist/production.js'

test('uneven garment trees visit each overlapping pair once after repeated pose changes',()=>{
  function shell(count,vertical){
    const vertices=[]
    for(let i=0;i<count;i++){
      const x=i*4
      vertices.push(...(vertical?[x,-.5,-1,x,-.5,1,x,.5,1]:[x-1,-1,0,x+1,-1,0,x,1,0]))
    }
    const positions=Float32Array.from(vertices)
    return {positions,indices:Uint32Array.from({length:count*3},(_,i)=>i)}
  }
  const base=shell(71,false),cross=shell(37,true)
  const large=new GarmentLayer3D(base),small=new GarmentLayer3D(cross)
  for(const offset of [0,4*70,4*53,1.5,0]){
    small.update(cross.positions.map((v,i)=>i%3===0?v+offset:v))
    const expected=offset===1.5?0:Math.min(37,71-offset/4)
    assert.equal(large.crossings(small),expected)
    assert.equal(small.crossings(large),expected)
  }
  const positions=Float32Array.from([...base.positions,...cross.positions])
  const both=new GarmentLayer3D({positions,indices:Uint32Array.from({length:positions.length/3},(_,i)=>i)})
  assert.equal(both.crossings(),37)
  for(const layer of [large,small,both])layer.dispose()
})

test('a narrow garment crossing just inside a face counts once in either order',()=>{
  const indices=[0,1,2]
  const patch=new GarmentLayer3D({positions:[0,0,0,1,0,0,0,1,0],indices})
  const pose=x=>Float32Array.of(x,.1,-.1,x,.1,.1,x,.3,.1)
  const seam=new GarmentLayer3D({positions:pose(0),indices,pins:indices})
  for(const [distance,count] of [[0,0],[1.7e-6,1],[5e-7,0],[-2e-6,0],[6.2e-6,1]]){
    const positions=pose(distance)
    seam.update(positions)
    assert.equal(patch.crossings(seam),count)
    assert.equal(seam.crossings(patch),count)
    assert.equal(seam.correct(positions,[patch]),count)
    assert.deepEqual(positions,pose(distance))
  }
  // A crossing near a segment endpoint has a separate tolerance.
  for(const [distance,count] of [[0,0],[5e-7,0],[5e-6,1]]){
    seam.update(Float32Array.of(.2,.2,-distance,.2,.3,1,.2,.1,1))
    assert.equal(patch.crossings(seam),count)
    assert.equal(seam.crossings(patch),count)
  }
  patch.dispose()
  seam.dispose()
})

const settings={group:1,accepts:1}
const point=(position,layer='shell',inverseMass=1)=>({position,inverseMass,layer,radius:.001})
test('panel stiffness, damping, initial velocity, drag and density vary independently',()=>{
  const options={...settings,substeps:1,points:[point([0,1,0],'shell',0),point([1,1,0])],edges:[{a:0,b:1}]}
  const sample=(parameters,speed=6)=>{
    const panel=new SecondaryMesh3D({...options,damping:0,edgeStiffness:0,...parameters})
    const frame=panel.frame
    frame.velocities[1]=[speed,0,0]
    panel.restore(frame)
    const {positions}=panel.step(new Map(),[],[0,9.81,0])
    panel.dispose()
    assert.deepEqual(positions[0],[0,1,0])
    return positions[1][0]-1
  }
  assert(Math.abs(sample({})-.1)<1e-8)
  assert(Math.abs(sample({},3)-.05)<1e-8)
  for(const iterations of [1,5,10])assert(Math.abs(sample({iterations,edgeStiffness:.6})-.04)<1e-8)
  assert.equal(sample({edgeStiffness:1}),0)
  assert(sample({damping:8})<sample({damping:2}))
  assert(sample({surfaceDensity:.04})<sample({surfaceDensity:.16}))
  assert(sample({surfaceDensity:.04,dragCoefficient:.8})<sample({surfaceDensity:.04,dragCoefficient:.2}))
  for(const invalid of [{damping:-1},{damping:NaN},{edgeStiffness:1.1},{edgeStiffness:-1}])
    assert.throws(()=>sample(invalid),RangeError)
})
const xyz=(p,i)=>Array.from(p.slice(3*i,3*i+3))
const level=[0,9.81,0]
const patch=new Float32Array([-.04,1,-.04,.04,1,-.04,0,1,.04])
const fold=new Float32Array([0,.994,0,.01,1.006,0,-.01,1.006,0])
const indices=Uint16Array.of(0,2,1)

test('face interiors separate across layers while pinned material stays fixed',()=>{
  const points=[...[0,1,2].map(i=>point(xyz(patch,i),'lining',0)),...[0,1,2].map(i=>point(xyz(fold,i),'shell',i===2?0:1))]
  const options={...settings,points,edges:[],indices:[0,1,2,3,4,5],layerOrder:['lining','shell']}
  const solver=new SecondaryMesh3D(options)
  const initial=solver.frame
  const state=solver.step(new Map(),[],level)
  assert.equal(state.contacts.crossings,1)
  assert.deepEqual(state.positions.slice(0,3),initial.positions.slice(0,3))
  assert.deepEqual(state.positions[5],initial.positions[5])
  assert(state.positions.slice(3).every(v=>v[1]>1))
  solver.restore(initial)
  assert.deepEqual(solver.step(new Map(),[],level),state)
  solver.dispose()
  assert.throws(()=>new SecondaryMesh3D({...options,layerOrder:['lining']}),/layer order/)
  assert.throws(()=>new SecondaryMesh3D({...options,indices:[0,0,1]}),/triangle/)
})

test('transitive UV welds keep exact anchors and report raw overlaps',()=>{
  const points=[point([0,1,0],'seam',0),point([0,1,0],'seam'),point([0,1,0],'seam')]
  const options={...settings,points,edges:[],welds:[[0,1],[1,2]]}
  const solver=new SecondaryMesh3D(options)
  const target=[.4,.85,.01]
  const state=solver.step(new Map([[0,target]]))
  assert.deepEqual(state.positions,[target,target,target])
  assert(state.contacts.joins>0&&state.contacts.self>=state.contacts.joins)
  solver.dispose()
  const conflict=new SecondaryMesh3D({...options,points:[points[0],points[1],points[0]]})
  assert.throws(()=>conflict.step(new Map([[0,target]])),/Conflicting welded pins/)
  assert.equal(conflict.frame.tick,0)
  conflict.dispose()
})

test('posed depth grid is one-sided, transformable and reusable across chains',()=>{
  const surface=new ContactSurface3D({left:-1,top:1,pitch:.02,columns:100,rows:100,maxDepth:.2})
  const pose=[0,0,-1,0,0,1,0,0,1,0,0,0,.1,1,0,1]
  const body=[-.2,-.2,0,.2,-.2,0,0,.2,0]
  surface.update(body,indices,pose)
  assert.deepEqual(surface.project([.2,1,0],.01),[.09000000000000001,1,0])
  for(const p of [[0,1,0],[.4,1,0],[.15,2,0]])assert.equal(surface.project(p),p)
  const strand=new Wearable3D({id:'tail',kind:'hair',points:[[.07,1.1,0],[.15,1,0]],width:.01,color:0})
  const input={pin:[.07,1.1,0],surfaces:[surface]}
  const state=strand.step(input)
  assert(state.motion.contacts.surface>0)
  assert(state.motion.positions[1][0]<.1)
  assert.deepEqual(state.motion.positions[0],input.pin)
  const next=strand.step(input)
  strand.seek(state)
  assert.deepEqual(strand.step(input),next)
  strand.dispose()
  assert.throws(()=>surface.project([NaN,0,0]),/surface point/)
  assert.throws(()=>surface.update(body,indices,pose.map(v=>v*2)),/rigid/)
  surface.update([],[])
  const p=[0,1,0]
  assert.equal(surface.project(p),p)
  surface.dispose()
  assert.throws(()=>surface.project(p),/disposed/)
})

test('relative wind, areal mass and bounded guidance retain deterministic response',()=>{
  const points=[point([0,1,0])]
  const step=(surfaceDensity,airVelocity,travel)=>{
    const solver=new SecondaryMesh3D({...settings,points,edges:[],surfaceDensity})
    const state=solver.step(new Map(),[],level,{airVelocity,guide:{positions:[[0,1,0]],rate:10,travel}})
    solver.dispose()
    return state.positions[0][0]
  }
  assert(step(.04,[3,0,0])>step(.16,[3,0,0]))
  assert(step(.16,[-3,0,0])<0)
  assert.equal(step(.04,[4,0,0],.0005),.0005)
  assert.equal(step(.04,[0,0,0]),0)
  assert.throws(()=>new SecondaryMesh3D({...settings,edges:[],points,surfaceDensity:0}),/density/)
})

test('bounded cage emits full positions, normals and barycentric hardware',()=>{
  const positions=Float32Array.of(0,1,0, 1,1,0, 0,2,0, .3,1.3,0, .3,1.3,0)
  const cage=new GarmentCage3D({positions,indices:[0,1,3,0,4,2,1,2,4],pins:[0],maxPoints:3})
  const solver=cage.createSimulation({...settings,layer:'woven',radius:.001})
  const guide=cage.guide(positions,40,.01)
  const state=solver.step(cage.targets(positions),[],[0,0,2],{guide})
  const out=positions.slice(),normals=out.slice()
  cage.deform(positions,state.positions,out,{normals})
  assert.equal(cage.controlCount,3)
  assert.deepEqual(xyz(out,0),xyz(positions,0))
  assert.deepEqual(xyz(out,3),xyz(out,4))
  assert(out[11]>0&&normals[2]>.99)
  const hardware=new Float32Array(3)
  cage.attachments(out,[{triangle:0,weights:[.2,.3,.5],offset:.01}],hardware)
  assert(Math.abs(hardware[2]-.01)<.001)
  assert.throws(()=>cage.attachments(out,[{triangle:4,weights:[0,0,1]}],hardware),/attachment/)
  solver.dispose()
  cage.dispose()
  assert.throws(()=>cage.targets(out),/disposed/)
})

test('full-resolution layers resolve crossed faces without moving inner or pinned vertices',()=>{
  const skin=new GarmentLayer3D({positions:patch,indices})
  const shell=new GarmentLayer3D({positions:fold,indices})
  const out=fold.slice()
  assert.equal(shell.crossings(skin),1)
  assert.equal(shell.correct(out,[skin],{maxStep:.01}),0)
  assert(out[1]>1)
  assert.equal(shell.crossings(skin),0)
  const pinned=new GarmentLayer3D({positions:fold,indices,pins:[0,1,2]})
  const locked=fold.slice()
  assert.equal(pinned.correct(locked,[skin]),1)
  assert.deepEqual(locked,fold)
  const self=new GarmentLayer3D({positions:[...patch,...fold],indices:[0,1,2,3,4,5]})
  assert.equal(self.crossings(),1)
  const posed=new Float32Array([...patch,...fold])
  const original=posed.slice()
  assert.equal(self.correct(posed,[],{selfContact:true}),0)
  assert.equal(self.crossings(),0)
  const repeat=original.slice()
  assert.equal(self.correct(repeat,[],{selfContact:true}),0)
  assert.deepEqual(repeat,posed)
  const fixed=new GarmentLayer3D({positions:original,indices:[0,1,2,3,4,5],pins:[0,1,2,3,4,5]})
  const lockedSelf=original.slice()
  assert.equal(fixed.correct(lockedSelf,[],{selfContact:true}),1)
  assert.deepEqual(lockedSelf,original)
  fixed.dispose()
  for(const layer of [skin,shell,pinned,self]){
    layer.dispose()
    assert.throws(()=>layer.crossings(),/disposed/)
  }
})

test('mounted components translate as separate rigid groups across a garment',()=>{
  const panel=new GarmentLayer3D({positions:[-1,-1,0,1,-1,0,0,1,0],indices:[0,1,2]})
  const positions=Float32Array.of(-.2,0,-.002, -.1,0,.001, -.2,.1,.003,
    .1,0,.005, .2,0,.003, .1,.1,.004)
  const details=new GarmentLayer3D({positions,indices:[0,1,2,3,4,5],
    welds:[[0,1],[0,2],[3,4],[3,5]]})
  const initial=positions.slice()
  assert.equal(details.crossings(panel),1)
  assert.equal(details.correct(positions,[panel],{passes:24}),0)
  assert.equal(details.crossings(panel),0)
  assert(positions[2]>0)
  for(let i=0;i<9;i++){
    const shift=positions[i%3]-initial[i%3]
    assert(Math.abs(positions[i]-initial[i]-shift)<1e-7)
  }
  assert.deepEqual(positions.slice(9),initial.slice(9))
  details.dispose()
  panel.dispose()
})

test('transitive welded copies stay fixed when only the last duplicate is pinned',()=>{
  const positions=Float32Array.from([...fold,...fold,...fold])
  const welds=[[0,3],[3,6],[1,4],[4,7],[2,5],[5,8]]
  const indices=[0,1,2],skin=new GarmentLayer3D({positions:patch,indices})
  const locked=new GarmentLayer3D({positions,indices,welds,pins:[6,7,8]})
  const free=new GarmentLayer3D({positions,indices,welds})
  const out=positions.slice()
  assert.equal(locked.correct(out,[skin],{selfContact:true}),1)
  assert.deepEqual(out,positions)
  assert.equal(free.correct(out,[skin],{selfContact:true}),0)
  assert.notDeepEqual(out,positions)
  assert.deepEqual(out.slice(0,9),out.slice(9,18))
  assert.deepEqual(out.slice(0,9),out.slice(18))
  for(const layer of [skin,locked,free])layer.dispose()
})

test('local fold smoothing preserves pins, reports residuals and leaves default solves unchanged',()=>{
  // A connected four-triangle fan pokes through a pinned sheet.
  const input=Float32Array.from([
    -.03,-.03,0, .03,-.03,0, 0,.03,0,
    -.01,-.01,.005, .01,-.01,.005, .01,.01,.005, -.01,.01,.005, 0,0,-.014
  ])
  const indices=[0,1,2,3,4,7,4,5,7,5,6,7,6,3,7]
  const layer=new GarmentLayer3D({positions:input,indices,pins:[0,1,2,3,4,5,6]})
  const run=foldRelaxation=>{
    const p=input.slice()
    const left=layer.correct(p,[],{selfContact:true,passes:1,foldRelaxation})
    assert.equal(layer.crossings(),left)
    assert.deepEqual(p.slice(0,21),input.slice(0,21))
    return {p,left}
  }
  const normal=run()
  assert.ok(normal.left>0)
  const local=run('local')
  assert.equal(local.left,0)
  assert.ok(local.p[23]>0)
  assert.deepEqual(run('progressive'),normal)
  assert.deepEqual(run('local'),local)
  assert.throws(()=>run('unknown'),/fold relaxation/)
  assert.equal(layer.crossings(),0)
  assert.deepEqual(run(),normal)
  layer.dispose()
})

test('intentional self overlap excludes only the authored face pair',()=>{
  const positions=new Float32Array([...patch,...fold,...fold])
  const data={positions,indices:[0,1,2,3,4,5,6,7,8]}
  assert.throws(()=>new GarmentLayer3D({...data,excludeSelfPairs:[[0,3]]}),/exclusion/)
  const layer=new GarmentLayer3D({...data,excludeSelfPairs:[[1,0]],pins:[0,1,2,3,4,5]})
  assert.equal(layer.crossings(),1)
  const out=positions.slice()
  assert.equal(layer.correct(out,[],{selfContact:true}),0)
  assert.deepEqual(out.slice(0,18),positions.slice(0,18))
  assert.equal(layer.crossings(),0)
  layer.dispose()
})

test('different hair lengths stay behind a rotating, braking and striking shoulder',()=>{
  for(const build of [.8,1,1.2])for(const links of [5,9,15]){
    const half=.22*build
    const skin=new ContactSurface3D({left:-.5,top:2,pitch:.01,columns:100,rows:180})
    const body=[-half,.3,0,half,.3,0,half,1.8,0,-half,1.8,0]
    const rest=Array.from({length:links},(_,i)=>[0,1.65-i*.055,-.025])
    const chain=new Wearable3D({id:'hair',kind:'hair',points:rest,width:.012,color:0})
    const ticks=[]
    let touched=false
    for(let t=0;t<100;t++){
      const yaw=Math.min(1,t/28)*1.6
      const c=Math.cos(yaw),s=Math.sin(yaw)
      const strike=t>=37&&t<43?-.065:0
      const x=Math.min(t,30)*.004+s*strike,z=c*strike
      const matrix=[c,0,-s,0,0,1,0,0,s,0,c,0,x,0,z,1]
      skin.update(body,[0,1,2,0,2,3],matrix)
      const targets=rest.map(([u,v,w])=>[x+c*u+s*w,v,z-s*u+c*w])
      const frame=chain.step({pin:targets[0],surfaces:[skin],guide:{positions:targets,rate:24,travel:.09}})
      ticks.push(frame.motion)
      touched||=frame.motion.contacts.surface>0
      assert.deepEqual(frame.motion.positions[0],targets[0])
      for(const [u,v,w] of frame.motion.positions.slice(1)){
        const localX=c*(u-x)-s*(w-z),localZ=s*(u-x)+c*(w-z)
        // True bounded rectangle in shoulder space, independent of grid readout.
        assert(Math.abs(localX)<half&&v>=.3&&v<=1.8)
        assert(localZ<-.0018)
      }
    }
    const speed=t=>Math.hypot(...ticks[t].velocities.at(-1))
    assert(touched)
    assert(speed(37)>speed(99))
    assert(speed(99)<.005)
    chain.dispose()
    skin.dispose()
  }
})

test('refit follows migrating triangles across multiple branches without stale contacts',()=>{
  const indices=[],skinXYZ=[],clothXYZ=[]
  for(let i=0;i<36;i++){
    for(const [src,dst] of [[patch,skinXYZ],[fold,clothXYZ]])for(let j=0;j<3;j++){
      const [x,y,z]=xyz(src,j)
      dst.push(x+(i%6)*.12,y,z+Math.floor(i/6)*.12)
    }
    indices.push(3*i,3*i+2,3*i+1)
  }
  const body=new GarmentLayer3D({positions:skinXYZ,indices})
  const layer=new GarmentLayer3D({positions:clothXYZ,indices})
  const out=new Float32Array(clothXYZ)
  assert.equal(layer.crossings(body),36)
  const posed=Float32Array.from(skinXYZ,(v,i)=>i%3===0?.6-v:i%3===1&&Math.floor(i/9)%2?v+.04:v)
  body.update(posed)
  assert.equal(layer.crossings(body),18)
  assert.equal(layer.correct(out,[body],{maxStep:.01}),0)
  assert.equal(layer.crossings(body),0)
  body.update(skinXYZ)
  assert.equal(layer.crossings(body),18)
  layer.update(clothXYZ)
  assert.equal(layer.crossings(body),36)
  layer.dispose()
  body.dispose()
})

test('packed normals match Three.js on folded, degenerate and unused vertices',()=>{
  const positions=Float32Array.of(0,.3,.5,.9,-.15,0,-.1,.7,.8,.3,.9,-.2,.1,.3,0, 1,0,0)
  const indices=Uint32Array.of(0,1,2,2,1,3,1,4,3,0,1,4,2,3,3)
  const cage=new GarmentCage3D({positions,indices,maxPoints:4})
  const geometry=new BufferGeometry()
  geometry.setIndex(new BufferAttribute(indices,1))
  geometry.setAttribute('position',new BufferAttribute(positions,3))
  const out=positions.slice()
  for(let i=0;i<6;i++){
    positions[3*i]-=.12
    geometry.computeVertexNormals()
    cage.normals(positions,out)
    assert.deepEqual(out,geometry.getAttribute('normal').array)
  }
  geometry.dispose()
  cage.dispose()
})
