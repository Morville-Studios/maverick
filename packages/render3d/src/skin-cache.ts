import type {Object3D,Scene,Skeleton} from 'three'

// A camera bank owns one immutable pose during a synchronous set of views.
// Never use a simulation time or a frame number here: a seek can change the
// pose without changing either. Nested draws restore the outer scope.
const scopes=new WeakMap<Object3D,object>()
const poseBranches=new WeakMap<Object3D,readonly Object3D[]>()

// Cloned actor hierarchies are fixed. Props follow joints in world space.
// Only omit subtrees made exclusively of bones from render-list traversal.
export function registerPoseBranches(root:Object3D,bones:readonly Object3D[]){
  const set=new Set(bones)
  const pure=(o:Object3D):boolean=>set.has(o)&&o.children.every(pure)
  poseBranches.set(root,bones.filter(b=>!(b.parent&&set.has(b.parent))&&pure(b)))
  const invalidate=()=>poseBranches.delete(root)
  for(const bone of bones)bone.addEventListener('childadded',invalidate)
}

export function omitPoseBranches(scene:Scene){
  const restore:Object3D[]=[]
  for(const root of scene.children){
    const branches=poseBranches.get(root)
    if(branches)for(const b of branches)if(b.visible){
      b.visible=false
      restore.push(b)
    }
  }
  // Matrix evaluation still includes hidden bones.
  return ()=>{for(const b of restore)b.visible=true}
}
export function viewScope(root:Object3D|null){return root?scopes.get(root):undefined}
export function withViewScope<T>(scene:Scene,token:object,draw:()=>T):T{
  const prior=scopes.get(scene)
  scopes.set(scene,token)
  try{return draw()}finally{
    if(prior)scopes.set(scene,prior)
    else scopes.delete(scene)
  }
}

// Scoped to one engine-owned clone. Three schedules a skeleton update once per
// render, so drawing another camera normally uploads the entire palette again.
// Snapshot all matrix inputs (including attachments), never the actor's clock.
export function cacheSkinUpdates(skin:Skeleton,scene?:Scene){
  const refresh=skin.update.bind(skin)
  const snapshot=new Float64Array(32*skin.bones.length)
  let valid=false
  let palette=skin.boneMatrices
  let texture=skin.boneTexture
  let previous:object|undefined
  skin.update=()=>{
    let dirty=!valid||palette!==skin.boneMatrices||texture!==skin.boneTexture
    const token=scene&&viewScope(scene)
    if(!dirty&&token&&token===previous)return
    previous=token
    for(let i=0;i<skin.bones.length;i++){
      const world=skin.bones[i].matrixWorld.elements,inverse=skin.boneInverses[i].elements
      const offset=i*32
      if(!dirty)for(let j=0;j<16;j++){
        if(world[j]!==snapshot[offset+j]||inverse[j]!==snapshot[offset+j+16]){
          dirty=true
          break
        }
      }
      if(dirty){
        snapshot.set(world,offset)
        snapshot.set(inverse,offset+16)
      }
    }
    if(!dirty)return
    valid=false
    refresh()
    palette=skin.boneMatrices
    texture=skin.boneTexture
    valid=true
  }
}
