import {MeshStandardMaterial,WebGLRenderTarget} from 'three'
import {createOptics} from './optics.js'

// A feed has one output and never sees another feed's display. The current frame
// supplies geometry and poses once for the whole bank, including auxiliary views.
export function validateFeeds(renderer,frame,panels,feeds,validate){
  if(feeds===undefined)return
  if(!Array.isArray(feeds)||feeds.length>2)throw RangeError('Expected up to two camera feeds')
  const ids=new Set(panels.map(view=>view.id)),screens=new Set(frame.screens?.map(s=>s.node))
  const limit=Math.min(2048,renderer.capabilities.maxTextureSize)
  for(const {node,panel,width,height,exclude=[]} of feeds){
    validate([panel])
    if(!panel.rect.every((v,i)=>v===(i<2?0:1))||ids.has(panel.id))
      throw Error('Expected a distinct full-size feed panel')
    if(![width,height].every(n=>Number.isInteger(n)&&n>=1&&n<=limit))
      throw RangeError('Invalid camera feed dimensions')
    if(!frame.nodes.some(n=>n.id===node&&n.shape==='box')||screens.has(node))
      throw Error('Camera feed needs a dedicated box')
    if(!Array.isArray(exclude)||!exclude.every(id=>typeof id==='string'&&id.length))
      throw Error('Invalid camera feed exclusions')
    ids.add(panel.id)
    screens.add(node)
  }
}

function surface(renderer,width,height,offline){
  const target=new WebGLRenderTarget(width,height)
  const optics=createOptics(renderer,offline)
  const material=new MeshStandardMaterial({color:0,emissive:0xffffff,emissiveMap:target.texture})
  return {target,material,optics,dispose(){material.dispose();target.dispose();optics.dispose()}}
}

function hide(objects){
  const visible=[]
  for(const object of objects){
    if(object.visible){object.visible=false;visible.push(object)}
  }
  return ()=>{for(const object of visible)object.visible=true}
}

export function cameraFeeds(renderer,offline){
  const buffers=[]
  function trim(length){
    while(buffers.length>length)buffers.pop().dispose()
  }
  function present(scene,feeds,paint,main){
    trim(feeds.length)
    const screens=new Map(),actors=new Map()
    scene.traverse(o=>{
      if(o.userData.frameNodeId)screens.set(o.userData.frameNodeId,o)
      if(o.userData.actorId)actors.set(o.userData.actorId,o)
    })
    const displays=feeds.map(({node})=>screens.get(node))
    const show=hide(displays),old=renderer.getRenderTarget()
    try{
      for(const [i,feed] of feeds.entries()){
        const {panel,width,height,exclude=[]}=feed
        const buffer=buffers[i]??=surface(renderer,width,height,offline)
        buffer.target.setSize(width,height)
        const restore=hide(exclude.flatMap(id=>[screens.get(id),actors.get(id)]).filter(Boolean))
        try{
          renderer.setRenderTarget(buffer.target)
          paint(panel,buffer.optics,{left:0,top:0,width,height})
        }finally{restore()}
      }
    }finally{
      renderer.setRenderTarget(old)
      show()
    }
    const originals=displays.map(o=>o.material)
    try{
      displays.forEach((o,i)=>{o.material=buffers[i].material})
      return main()
    }finally{displays.forEach((o,i)=>{o.material=originals[i]})}
  }
  return {present,get pixels(){return buffers.reduce((n,{target})=>n+target.width*target.height,0)},
    dispose(){trim(0)}}
}
