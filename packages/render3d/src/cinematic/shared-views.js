import {Group,Material,Object3D,PCFSoftShadowMap,REVISION} from 'three'
import {studioFringe} from '../studio.js'
import {withViewScope} from '../skin-cache.js'
import {materialVariants} from '../character-passes.js'
import {canBatchActors,releaseSharedActors} from '../actor-batches.js'
import {groupedDepth} from './grouped-depth.js'
import {resolvedColor} from './resolved-color.js'

// A shared shadow can only grow during one presentation. Removing a caster
// or changing its projection requires a fresh depth pass.
function casters(scene,camera){
  const set=new Set()
  scene.traverseVisible(o=>{
    if(o.castShadow&&(o.isMesh||o.isLine||o.isPoints)&&o.layers.test(camera.layers))set.add(o)
  })
  return set
}

function reusable(first,light,scene,camera){
  const shadow=light.shadow
  if(!first||first.shadow!==shadow||first.map!==shadow.map||first.layers!==camera.layers.mask||
    shadow.map.width!==shadow.mapSize.x||shadow.map.height!==shadow.mapSize.y)return
  shadow.updateMatrices(light)
  if(!first.projection.equals(shadow.matrix))return
  const visible=casters(scene,camera)
  for(const o of first.casters)if(!visible.delete(o))return
  return visible
}

// r180 clears the selected target exactly once immediately before its
// directional draw. Keep that depth for additional leaf casters only.
function append(renderer,prior,lights,camera,extra){
  const root=new Group(),target=lights[0].shadow.map,clear=renderer.clear
  root.children.push(...extra)
  let retained=false
  renderer.clear=function(...args){
    if(!retained&&renderer.getRenderTarget()===target){retained=true;return}
    return clear.apply(this,args)
  }
  try{return prior(lights,root,camera)}
  finally{renderer.clear=clear}
}

export function eligibleViews(renderer,scene,views,feeds,surfaces){
  if(!canBatchActors(scene)||scene.overrideMaterial||renderer.xr.isPresenting||
    renderer.localClippingEnabled||renderer.clippingPlanes?.length||
    feeds?.length!==2||views.length!==1)return false
  const realistic=p=>!p.jitter&&!p.surfaces&&!p.flags&&!p.environment&&!p.lut&&
    !p.transparent&&!p.settings?.detail&&!p.settings?.cascades&&
    (p.look??p.settings?.look??'realistic')==='realistic'
  let managed=true
  scene.traverseVisible(o=>{
    if(o.isGroup&&o.renderOrder||o.material?.transparent&&o.renderOrder<0)managed=false
    if(o.material?.transmission>0){
      if(o.userData.frameNodeId)managed=false
      surfaces?.push(o)
    }
    // A mirror or another custom draw can enter a new camera between the
    // opaque draw and refraction. Only the engine's fringe hook is local.
    if(o!==scene&&(o.isReflector||o.onAfterRender!==Object3D.prototype.onAfterRender||
      (o.onBeforeRender!==Object3D.prototype.onBeforeRender&&studioFringe(o.parent)!==o)||
      (o.material&&(Array.isArray(o.material)||o.material.onBeforeRender!==Material.prototype.onBeforeRender))))
      managed=false
    if(o.castShadow&&(o.customDepthMaterial||o.customDistanceMaterial||
      o.onBeforeShadow!==Object3D.prototype.onBeforeShadow||
      o.onAfterShadow!==Object3D.prototype.onAfterShadow))managed=false
  })
  return managed&&realistic(views[0])&&feeds.every(({panel:p,exclude})=>!exclude?.length&&
    realistic(p)&&!p.lights&&p.settings&&Object.keys(p.settings).every(k=>k==='exposure'))
}

export function sharedViews(renderer){
  let depth,color,current,width,height,feedScene
  const feedMaterials=materialVariants(true)
  function dispose(){
    feedMaterials.reset()
    depth?.dispose()
    color?.dispose()
    if(current)releaseSharedActors(current)
    current=depth=color=feedScene=undefined
  }
  function begin(scene,size,surfaces){
    if(current!==scene||width!==size.x||height!==size.y){
      dispose()
      current=scene;width=size.x;height=size.y
      // Three caches light layouts by scene identity. Feeds have the same
      // actor tree but no primary panel lights. Do not reparent any objects.
      feedScene=Object.create(scene)
      depth=groupedDepth(renderer)
      color=resolvedColor(renderer)
    }
    // The identity of this scope is one call to drawPanels. No cached map
    // survives a pose update, preparation, seek or new presentation.
    let first
    const token={}
    function paint(feed,submit){
      const maps=renderer.shadowMap,original=maps.render
      const direct=renderer.renderBufferDirect
      const render=renderer.render
      if(feed)renderer.render=function(content,camera){
        return render.call(this,content===scene?feedScene:content,camera)
      }
      if(feed)renderer.renderBufferDirect=function(camera,world,geometry,material,object,group){
        const local=object.isSkinnedMesh&&material.type==='MeshStandardMaterial'
          ?feedMaterials.variant(material,token):material
        return direct.call(this,camera,world,geometry,local,object,group)
      }
      const prior=original.bind(maps)
      maps.render=(lights,content,camera)=>{
        if((content!==scene&&content!==feedScene)||maps.type!==PCFSoftShadowMap||!maps.enabled||
          !maps.autoUpdate||maps.needsUpdate||lights.length!==1||!lights[0].isDirectionalLight){
          first=undefined
          return prior(lights,content,camera)
        }
        const shadow=lights[0].shadow
        if(!shadow.autoUpdate||shadow.needsUpdate){
          first=undefined
          return prior(lights,content,camera)
        }
        const extra=reusable(first,lights[0],content,camera)
        if(extra?.size===0){
          shadow.autoUpdate=false
          try{return prior(lights,content,camera)}finally{shadow.autoUpdate=true}
        }
        if(!feed&&REVISION==='180'&&extra&&extra.size<=2&&
           Array.from(extra).every(o=>o.userData.frameNodeId&&o.isMesh&&!o.children.length))
          return append(renderer,prior,lights,camera,extra)
        first=undefined
        depth.render(prior,lights,content,camera)
        if(feed&&shadow.map)first={shadow,map:shadow.map,layers:camera.layers.mask,
          projection:shadow.matrix.clone(),casters:casters(content,camera)}
      }
      try{return withViewScope(scene,token,()=>color.draw(scene,submit,surfaces))}
      finally{maps.render=original;renderer.renderBufferDirect=direct;renderer.render=render}
    }
    return {paint,feedScene}
  }
  return {begin,dispose}
}
