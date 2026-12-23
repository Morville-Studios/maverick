/** Actors are evaluated by the viewport before picking. Include visible scenery
 * so a target behind a wall cannot receive a trigger meant for the wall. */
export function pickScene3D(raycaster,scene){
  let best
  const hits=[]
  function visit(node,actor,action){
    if(!node.visible||node.userData.ignorePicking)return
    actor=node.userData.actorId??actor
    action=node.userData.action??action
    if(node.isMesh&&node.layers.test(raycaster.layers)){
      const materials=Array.isArray(node.material)?node.material:[node.material]
      if(materials.some(m=>m.visible&&m.opacity>0)){
        if(node.isSkinnedMesh){
          node.computeBoundingSphere()
          if(node.boundingBox)node.computeBoundingBox()
        }
        hits.length=0
        node.raycast(raycaster,hits)
        for(const hit of hits){
          const mat=materials[hit.face?.materialIndex]??materials[0]
          if(!mat.visible||mat.opacity<=0||best&&hit.distance>=best.distance)continue
          best={actor,action,distance:hit.distance,point:hit.point.toArray()}
        }
      }
    }
    for(const child of node.children)visit(child,actor,action)
  }
  scene.updateWorldMatrix(true,true)
  visit(scene)
  return best
}
