import {Vector3} from 'three'
import type {Light,Panel,Settings} from './cinematic/views.js'
import {validateFrame,type Frame3D,type Vec3} from './scene.js'
import type {VectorGrid3D} from './vector-grid.js'
import {validateLighting,type ReceiverLighting3D} from './receiver-light.js'
import {nodeBounds3D} from './node-bounds.js'

export interface SceneLighting3D {
  /** Shared linear irradiance and finite-radius diffuse emitters. Defaults to all eligible nodes. */
  receivers?:readonly string[]
  grid?:VectorGrid3D
  lights?:ReceiverLighting3D['lights']
  /** Opaque boxes in the evaluated frame, with optional literal transmission. */
  blockers?:readonly {node:string;transmission?:number}[]
  /** Additional studio lights, including shadows on meshes and animated actors. */
  lamps?:readonly Light[]
  /** Bind a reflection probe's position to a moving node or an actor's evaluated root. */
  follow?:readonly ({probe:number}&({node:string}|{actor:string}))[]
  /** Default screen effects. Explicit panel settings take precedence. */
  effects?:Pick<Settings,'indirect'|'contacts'>
}

/** Bind authored lighting to one immutable scene sample. Re-evaluate on changes
 * to transforms, lights, occluders or materials. Scene units are metres.
 * Use the returned frame and panels together with a WebGL2 camera bank.
 */
export function prepareSceneLighting3D(frame:Frame3D,panels:readonly Panel[],options:SceneLighting3D):{
  frame:Frame3D;panels:Panel[];requires:readonly ['cinematic']
}{
  validateFrame(frame)
  const nodes=new Map(frame.nodes.map(n=>[n.id,n]))
  const bounds=new Map<string,ReturnType<typeof nodeBounds3D>>()
  function box(id:string){
    const n=nodes.get(id)
    if(!n||n.shape==='group')throw RangeError('Expected primitive lighting node '+id)
    let value=bounds.get(id)
    if(!value)bounds.set(id,value=nodeBounds3D(n,nodes))
    return value
  }
  const center=(id:string):Vec3=>box(id).getCenter(new Vector3()).toArray()
  const selected=options.receivers&&new Set(options.receivers)
  if(selected){
    if(selected.size!==options.receivers?.length)throw RangeError('Duplicate lighting receiver')
    for(const id of selected)box(id)
  }
  const blockers=(options.blockers??[]).map(({node,transmission})=>{
    const b=box(node)
    return {node,min:b.min.toArray(),max:b.max.toArray(),transmission}
  })
  if(new Set(blockers.map(b=>b.node)).size!==blockers.length)throw RangeError('Duplicate lighting blocker')
  validateLighting({lights:options.lights,blockers})
  const contacts=options.effects?.contacts
  if(contacts!==undefined&&(!Number.isFinite(contacts)||contacts<0||contacts>1))throw RangeError('Invalid contact strength')
  const screens=new Set(frame.screens?.map(s=>s.node))
  const lit=frame.nodes.map(n=>{
    const program=n.materialProgram
    const local=program?.lighting
    const shadowOnly=blockers.length&&local?.lights?.length
    if(n.shape==='group'||screens.has(n.id)||program?.enabled===false||
      selected&&!selected.has(n.id)||!options.grid&&!options.lights?.length&&!shadowOnly)return n
    const anchor=center(n.id)
    const lighting:ReceiverLighting3D={
      ...local,
      lights:[...local?.lights??[],...options.lights??[]],
      blockers:[...local?.blockers??[],...blockers.filter(b=>b.node!==n.id)],
      probes:local?.probes??(options.grid?{grid:options.grid,anchor}:undefined),
      // Displaced vertices may extend beyond the supplied primitive.
      bounds:local?.bounds??(program?.shader?undefined:
        {center:anchor,radius:box(n.id).getSize(new Vector3()).length()*.5})
    }
    validateLighting(lighting)
    return {...n,materialProgram:{layers:[],...program,lighting}}
  })
  const probes=frame.reflectionProbes??(frame.reflectionProbe?[frame.reflectionProbe]:[])
  const positions=new Map<number,Vec3>()
  for(const binding of options.follow??[]){
    const {probe}=binding
    if(!Number.isInteger(probe)||!probes[probe]||positions.has(probe))throw RangeError('Invalid probe binding')
    if('actor' in binding){
      const actor=frame.actors?.find(a=>a.id===binding.actor)
      if(!actor||actor.attachedTo)throw RangeError('Expected root actor '+binding.actor)
      positions.set(probe,actor.position??[0,0,0])
    }else positions.set(probe,center(binding.node))
  }
  // Refresh from this same sample even when only an occluder or contributor moved.
  const captures=probes.map((probe,i)=>({...probe,position:positions.get(i)??probe.position,refresh:true}))
  const result={...frame,nodes:lit,
    reflectionProbe:frame.reflectionProbe?captures[0]:undefined,
    reflectionProbes:frame.reflectionProbes?captures:undefined}
  const views=panels.map(panel=>({
    ...panel,
    ...(options.lamps?.length?{
      lights:[...panel.lights??[],...options.lamps],
      lightMode:panel.lightMode??(panel.lights?'replace' as const:'append' as const)
    }:{}),
    ...(options.effects?{settings:{...options.effects,...panel.settings}}:{})
  }))
  return {frame:result,panels:views,requires:['cinematic'] as const}
}
