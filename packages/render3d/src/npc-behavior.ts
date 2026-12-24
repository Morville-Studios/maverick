import { canSeeCharacter3D, type CharacterObstacle3D, type CharacterPosition3D } from './character.js'
import type { NavigationPoint3D } from './navigation.js'

export type BehaviorResult3D='success'|'failure'|'running'
export type BehaviorNode3D<C> =
  | { kind:'sequence'|'selector'; children:readonly BehaviorNode3D<C>[] }
  | { kind:'condition'; test:(context:C)=>boolean }
  | { kind:'action'; run:(context:C,dt:number)=>BehaviorResult3D; stop?:(context:C)=>void }

/** Reactive sequences retest their conditions every tick. A preempted running
 * action stops once when a different branch wins. Allocate one tree per actor.
 */
export class BehaviorTree3D<C> {
  private current?:Extract<BehaviorNode3D<C>,{kind:'action'}>
  constructor(private readonly root:BehaviorNode3D<C>){
    const seen=new Set<BehaviorNode3D<C>>()
    const verify=(node:BehaviorNode3D<C>,depth:number)=>{
      if(!node||depth>64||seen.has(node))throw new RangeError('Expected a finite behavior tree with unique nodes')
      seen.add(node)
      if(node.kind==='sequence'||node.kind==='selector'){
        if(!node.children.length)throw new RangeError('Empty behavior branch')
        for(const child of node.children)verify(child,depth+1)
      }else if(node.kind==='condition'?typeof node.test!=='function':node.kind!=='action'||typeof node.run!=='function'){
        throw new TypeError('Invalid behavior node')
      }
    }
    verify(root,0)
  }

  reset(context:C):void {
    const action=this.current
    this.current=undefined
    action?.stop?.(context)
  }
  tick(context:C,dt:number):BehaviorResult3D {
    if(!Number.isFinite(dt)||dt<=0)throw new RangeError('Invalid behavior tick')
    const previous=this.current
    let completed=false
    const visit=(node:BehaviorNode3D<C>):BehaviorResult3D=>{
      if(node.kind==='condition')return node.test(context)?'success':'failure'
      if(node.kind==='action'){
        const result=node.run(context,dt)
        if(result!=='running'&&result!=='success'&&result!=='failure')throw new RangeError('Invalid behavior result')
        if(node===previous) completed=result!=='running'
        if(result==='running')this.current=node
        return result
      }
      const next=node.kind==='sequence'?'success':'failure'
      for(const child of node.children){
        const result=visit(child)
        if(result!==next)return result
      }
      return next
    }
    const result=visit(this.root)
    if(result!=='running')this.current=undefined
    if(previous&&previous!==this.current&&!completed)previous.stop?.(context)
    return result
  }
}

export interface PerceptionTarget3D extends CharacterPosition3D { id:string }
export interface PatrolOptions3D {
  route: readonly NavigationPoint3D[]
  range:number
  fieldOfView:number
  memorySeconds?:number
  arrivalRadius?:number
}
export interface PatrolIntent3D {
  mode:'patrol'|'pursue'|'search'
  goal:NavigationPoint3D
  targetId?:string
  /** Send to NavigationAgent3D.setGoal only when changed, preserving incremental searches. */
  changed:boolean
}

/** Decide where to move. Navigation or the character controller remains the only writer of motion. */
export class PatrolPursuit3D {
  private cursor=0
  private target?:{id:string;x:number;z:number}
  private remaining=0
  private goal?:NavigationPoint3D
  private readonly options:Required<PatrolOptions3D>

  constructor(options:PatrolOptions3D){
    const {range,fieldOfView,route,memorySeconds=2,arrivalRadius=.15}=options
    if(!route.length||!route.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.z))||
      ![range,fieldOfView,memorySeconds,arrivalRadius].every(Number.isFinite)||range<=0||
      fieldOfView<0||fieldOfView>2*Math.PI||memorySeconds<0||arrivalRadius<=0)
      throw new RangeError('Invalid patrol')
    this.options={range,fieldOfView,route:route.map(({x,z})=>({x,z})),memorySeconds,arrivalRadius}
  }
  reset(){
    this.goal=undefined
    this.target=undefined
    this.remaining=0
    this.cursor=0
  }
  tick(dt:number,eye:CharacterPosition3D & {heading:number},targets:readonly PerceptionTarget3D[],
    obstacles:readonly CharacterObstacle3D[]=[]):PatrolIntent3D{
    if(![dt,eye.x,eye.y??0,eye.z,eye.heading].every(Number.isFinite)||dt<=0)throw new RangeError('Invalid perception tick')
    const {range,fieldOfView,route,memorySeconds,arrivalRadius}=this.options
    const distance=(p:NavigationPoint3D)=>Math.hypot(p.x-eye.x,p.z-eye.z)
    let seen:PerceptionTarget3D|undefined
    for(const candidate of targets){
      if(!candidate.id)throw new RangeError('Missing perception ID')
      if(!canSeeCharacter3D(eye,candidate,range,fieldOfView,obstacles))continue
      if(!seen||distance(candidate)<distance(seen)||distance(candidate)===distance(seen)&&candidate.id<seen.id)seen=candidate
    }
    if(seen){
      this.target={id:seen.id,x:seen.x,z:seen.z}
      this.remaining=memorySeconds
    }else if(this.target){
      this.remaining-=dt
      if(this.remaining<=0||distance(this.target)<=arrivalRadius)this.target=undefined
    }
    if(!this.target&&distance(route[this.cursor])<=arrivalRadius)this.cursor=(this.cursor+1)%route.length
    const {x,z}=this.target??route[this.cursor]
    const changed=!this.goal||Math.hypot(x-this.goal.x,z-this.goal.z)>arrivalRadius/2
    if(changed)this.goal={x,z}
    return {mode:seen?'pursue':this.target?'search':'patrol',goal:{x,z},targetId:this.target?.id,changed}
  }
}
