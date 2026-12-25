import test from 'node:test'
import assert from 'node:assert/strict'
import {MotionSearch3D,warpMotion3D,bindPose3D,solveEffectors3D,AnimationGraph3D} from '../dist/production.js'
import {Vector3} from 'three'

test('G045 deterministic weighted trajectory search against exhaustive cost',()=>{
  const feature=i=>Array.from({length:8},(_,j)=>Math.sin(i*(j+1)*.1))
  const samples=Array.from({length:10000},(_,i)=>({id:String(i).padStart(5,'0'),values:feature(i)}))
  samples.at(-1).values=samples[0].values
  const weights=[1,2,3,4,1,2,3,4],bank=new MotionSearch3D(samples.slice().reverse(),weights),times=[]
  assert.equal(bank.nearest(feature(0)).id,'00000')
  for(let i=0;i<1000;i++){
    const q=feature(i+.27),start=performance.now(),result=bank.nearest(q)
    times.push(performance.now()-start)
    let cost=Infinity,id
    for(const sample of samples){
      let sum=0
      for(let j=0;j<8;j++)sum+=(sample.values[j]-q[j])**2*weights[j]
      if(sum<cost){cost=sum;id=sample.id}
    }
    assert.equal(result.id,id)
    assert.ok(result.cost<=cost*1.01+1e-10)
  }
  const p95=times.sort((a,b)=>a-b)[949]
  console.log({p95})
  assert.ok(p95<=2)
})

test('G046 moving and fixed targets keep deltas outside window and emit events once',()=>{
  for(let i=0;i<100;i++){
    const speed=1+i*.01
    const actor=bindPose3D({duration:2,linear:true,loop:false,root:'hips',events:[{name:'hit',time:1}],
      tracks:{hips:[{time:0,pos:[0,0,0]},{time:2,pos:[2*speed,0,0]}]}},{joints:{hips:{target:'hips'}}})
    const motion=warpMotion3D(actor.cursor(),.25,1,{position:[speed,0,0],yaw:0})
    const position=new Vector3()
    let yaw=0,hits=0
    for(let frame=0;frame<=80;frame++){
      const t=frame/60,goal={position:[1.5,0,(i%2?t:1)*.2],yaw:Math.sin(i+t)}
      const {delta,yawDelta,events}=motion.advance(t,goal)
      hits+=events.length
      position.add(new Vector3(...delta));yaw+=yawDelta
      if(frame===60){
        assert.ok(position.distanceTo(new Vector3(...goal.position))<.02)
        assert.ok(Math.abs(yaw-goal.yaw)<.0349)
        assert.deepEqual(motion.advance(t,goal).delta,[0,0,0])
      }
      if(frame&& (frame<=15||frame>60)){
        assert.ok(Math.abs(delta[0]-speed/60)<1e-6)
        assert.ok(Math.abs(yawDelta)<1e-8)
      }
    }
    assert.equal(hits,1)
  }
})

test('G047 constrained three- and seven-joint reaches on four effectors',()=>{
  for(let i=0;i<100;i++){
    const chains=Array.from({length:4},(_,k)=>{
      const n=k%2?6:2,angle=(i+k)*.0628
      const base=[k,0,0],target=[k+Math.cos(angle)*n*.68,n*.24,Math.sin(angle)*n*.68]
      const joints=Array.from({length:n+1},(_,j)=>[k+j,0,0])
      return {id:String(k),joints,target,pole:[k,1,0],bends:Array.from({length:n-1},()=>[0,2.6])}
    })
    for(const {joints,error} of solveEffectors3D(chains)){
      assert.ok(error<.01,'error '+error)
      let previous
      for(let j=1;j<joints.length;j++){
        const axis=new Vector3(...joints[j]).sub(new Vector3(...joints[j-1]))
        assert.ok(Math.abs(axis.length()-1)<1e-6)
        if(previous)assert.ok(previous.angleTo(axis)<=2.600001)
        previous=axis
      }
    }
    const [miss]=solveEffectors3D([{...chains[1],target:[99,0,0]}])
    assert.ok(miss.error>90&&miss.joints.flat().every(Number.isFinite))
    assert.ok(new Vector3(...miss.joints.at(-1)).distanceTo(new Vector3(1,0,0))<=6.000001)
  }
})

test('G048 nested blend spaces interrupt without altering unmasked joints',()=>{
  const leaf=name=>({samples:[{clip:name+'0',at:0},{clip:name+'1',at:1}]})
  const root={initial:'move',states:{move:{initial:'run',states:{run:leaf('run'),walk:leaf('walk')}},rest:leaf('rest')}}
  const graph=new AnimationGraph3D(root)
  const paths=[['move','run'],['move','walk'],['rest']]
  const base={leg:[.1,0,0],arm:[0,0,0]}
  let prev=[]
  for(let i=0;i<100;i++){
    const path=paths[i%3],{events,weights,path:actual}=graph.step(.1,.4,{path,seconds:.4})
    const skip=prev[0]===path[0]?1:0
    assert.deepEqual(actual,path)
    assert.deepEqual(events,[...prev.slice(skip).reverse().map(state=>({type:'exit',state})),...path.slice(skip).map(state=>({type:'enter',state}))])
    assert.ok(Math.abs([...weights.values()].reduce((a,b)=>a+b,0)-1)<.001)
    assert.ok(weights.get(path.at(-1)+'1')>=.099)
    const pose=graph.pose(base,()=>({leg:[1,0,0],arm:[1,0,0]}),{arm:1})
    assert.deepEqual(pose.leg,base.leg)
    assert.ok(Math.abs(pose.arm[0]-1)<.001)
    prev=path
  }
})

test('G048 missing channels contribute the base pose in both sample orders',()=>{
  for(const clips of [['first','empty'],['empty','first']]){
    const graph=new AnimationGraph3D({samples:clips.map((clip,at)=>({clip,at}))})
    graph.step(.1,.5)
    const sample=clip=>clip==='first'?{arm:[1,0,0],head:[0,1,0]}:{}
    const pose=graph.pose({arm:[.2,0,0]},sample)
    assert.ok(Math.abs(pose.arm[0]-.6)<1e-6)
    assert.ok(Math.abs(pose.head[1]-.5)<1e-6)
    assert.deepEqual(graph.pose({arm:[.2,0,0]},sample,{head:1}).arm,[.2,0,0])
  }
})
