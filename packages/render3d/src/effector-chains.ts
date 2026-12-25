import type {Vec3} from './scene.js'
import {vector,sub,add,mul,dot,length,identity,clamp} from './rig-math.js'
import {solveLimb3D} from './pose.js'

export interface EffectorChain3D {
  id:string
  /** Animated joint positions in world space, with a fixed base. */
  joints:readonly Vec3[]
  target:Vec3
  pole?:Vec3
  /** Minimum and maximum bend radians at each interior joint, zero is straight. */
  bends?:readonly (readonly [number,number])[]
}
const unit=(v:Vec3,fallback:Vec3)=>length(v)>1e-10?mul(v,1/length(v)):fallback
function normal(axis:Vec3,pole:Vec3){
  const reject=(v:Vec3)=>sub(v,mul(axis,dot(v,axis)))
  const side=reject(Math.abs(axis[0])<.9?[1,0,0]:[0,1,0])
  return unit(reject(pole),mul(side,1/length(side)))
}

/** Solve disjoint moving chains together. Roots may coincide. No changes to source poses. */
export function solveEffectors3D(chains:readonly EffectorChain3D[],iterations=96){
  if(!Number.isSafeInteger(iterations)||iterations<1||iterations>1024)throw RangeError('Invalid iteration limit')
  const ids=new Set<string>()
  return chains.map(({id,joints,target,pole,bends})=>{
    const n=joints.length-1,p=joints.map(vector),base=p[0]
    vector(target)
    if(!id||ids.has(id)||n<2||bends&&bends.length!==n-1||
      bends?.some(([min,max])=>!(min>=0&&min<=max&&max<=Math.PI)))throw Error('Invalid effector chain')
    ids.add(id)
    const lengths=p.slice(1).map((v,i)=>length(sub(v,p[i])))
    if(lengths.some(d=>d<=1e-8))throw Error('Zero-length segment')
    const hint=vector(pole??p[1])
    if(n===2){
      const solved=solveLimb3D({base,middle:p[1],end:p[2],target,pole:hint,baseRotation:identity,middleRotation:identity,bend:bends?.[0]})
      return {id,joints:[base,solved.middle,solved.end],error:solved.error}
    }
    const ray=unit(sub(target,base),[1,0,0]),side=normal(ray,sub(hint,base))
    // Break a collinear rest-pose singularity before forward/backward reaching.
    if(p.every(v=>Math.abs(dot(sub(v,base),side))<1e-9))p[Math.floor(n/2)]=add(p[Math.floor(n/2)],mul(side,lengths[0]*.2))
    let best:Vec3[]=[],error=Infinity
    for(let pass=0;pass<iterations;pass++){
      p[n]=target
      for(let i=n-1;i>0;i--)p[i]=add(p[i+1],mul(unit(sub(p[i],p[i+1]),mul(ray,-1)),lengths[i]))
      let axis=ray
      for(let i=0;i<n;i++){
        let dir=unit(sub(p[i+1],p[i]),axis)
        if(i&&bends){
          const angle=Math.acos(clamp(dot(axis,dir),-1,1)),limited=clamp(angle,...bends[i-1])
          if(angle!==limited)dir=add(mul(axis,Math.cos(limited)),mul(normal(axis,dir),Math.sin(limited)))
        }
        p[i+1]=add(p[i],mul(dir,lengths[i]))
        axis=dir
      }
      const residual=length(sub(p[n],target))
      if(residual<error){error=residual;best=p.slice()}
      if(error<.0001)break
    }
    return {id,joints:best,error}
  })
}
