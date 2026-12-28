import type {Frame3D} from './scene.js'

/** Only the engine's closed set of static world inputs can be reused safely.
 * The main camera still renders on every frame. Probe captures are world-space. */
export function lightingSignature(frame:Frame3D){
  if(!frame.cacheLighting||frame.actors?.length||frame.live||frame.liveGroups?.length||
    frame.screens?.length||frame.nodes.some(n=>n.materialProgram)||
    frame.reflectionProbe?.refresh!==undefined||frame.reflectionProbes?.some(p=>p.refresh!==undefined))return
  const {ambient,background,sun,reflectionProbe,reflectionProbes}=frame
  const nodes=frame.nodes.map(n=>[n.id,n.shape,n.parent,n.position,n.rotation,n.scale,n.color,
    n.emissive,n.metalness,n.roughness,n.castShadow,n.receiveShadow])
  return JSON.stringify([nodes,ambient,background,sun,reflectionProbe,reflectionProbes])
}
