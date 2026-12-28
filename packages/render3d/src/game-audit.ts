export interface AuditScene {
  location:string
  /** Use allocation identity, not material references, for the same content and sampler. */
  textures?:readonly {contentKey:string,allocation:string}[]
  scenery?:{groups:readonly (readonly string[])[],excluded:readonly string[]}
  models?:readonly {location:string,triangles:number,tiers:number}[]
  tierThreshold?:number
  latePrograms?:number
}
export interface AuditSource {
  path:string
  role:'runtime'|'adapter'|'game-rule'|'specialized'
  source:string
}

const rules=[
  ['collision',/\b(?:function\s+|const\s+)(?:aabb|checkCollision|intersects)\b[^{}]*\{[^{}]{0,800}\.(?:width|right)\b[^{}]{0,800}\.(?:height|bottom)\b/i,'CollisionSystem'],
  ['rendering',/new\s+(?:THREE\.)?(?:WebGLRenderer|WebGPURenderer)\s*\(/,'Game'],
  ['loading',/\b(?:async\s+)?function\s+load(?:Assets?|Manifest|Textures?)\b[^{}]*\{[^{}]{0,800}\bfetch\s*\(/i,'AssetManifestLoader'],
  ['timing',/\brequestAnimationFrame\s*\(\s*(?:loop|tick|gameLoop|animate)\s*\)/,'Game']
] as const

/** Findings are review leads only. Never alter source or scene state. */
export function auditGame(scenes:readonly AuditScene[],sources:readonly AuditSource[]=[]) {
  const findings:{location:string,kind:string,evidence:string,recommendation:string}[]=[]
  function add(location:string,kind:string,evidence:string,recommendation:string){
    findings.push({location,kind,evidence,recommendation})
  }
  for(const scene of scenes){
    const allocations=new Map<string,Set<string>>()
    for(const {contentKey,allocation} of scene.textures??[]){
      const set=allocations.get(contentKey)??new Set<string>()
      set.add(allocation)
      allocations.set(contentKey,set)
    }
    for(const [key,set] of allocations)if(set.size>1)
      add(scene.location,'texture',key+' uses '+set.size+' allocations','Share the same texture and sampler')
    for(const group of scene.scenery?.groups??[])if(group.length>1)
      add(scene.location+'/'+group[0],'instancing',group.length+' eligible meshes','Review batchScenery3D for static scenery')
    for(const model of scene.models??[])if(model.triangles>(scene.tierThreshold??0)&&model.tiers<2)
      add(model.location,'detail',model.triangles+' triangles, '+model.tiers+' tiers','Provide authored tiers for CharacterStream3D')
    if(scene.latePrograms&&scene.latePrograms>0)
      add(scene.location,'shader',scene.latePrograms+' new programs during play','Call prepareFrameAsync during loading')
  }
  for(const file of sources){
    if(file.role!=='runtime')continue
    for(const [kind,re,api] of rules){
      const match=re.exec(file.source)
      if(match)add(file.path+':'+file.source.slice(0,match.index).split('\n').length,kind,
        'Possible duplicate · '+match[0].split('\n')[0].slice(0,80),'Review behavior against '+api+' before removing any code')
    }
  }
  return findings
}
