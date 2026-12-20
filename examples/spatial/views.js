import * as T from 'three'

// Host-owned time and rectangles. The viewport evaluates one immutable frame;
// the surface draws it through every requested camera before returning.
export function frameSeconds(frame, rate) {
  if (!Number.isSafeInteger(frame)||frame<0||!Number.isSafeInteger(rate.numerator)||rate.numerator<1||
      !Number.isSafeInteger(rate.denominator)||rate.denominator<1) throw RangeError('Invalid frame or rate')
  return frame*rate.denominator/rate.numerator
}
export function validateViews(views) {
  if(!Array.isArray(views)||!views.length) throw Error('Expected camera views')
  const ids=new Set()
  for(const {id,position,target,fov,rect,look='realistic'} of views){
    if(!id||ids.has(id))throw Error('Expected distinct camera IDs')
    ids.add(id)
    if(![position,target].every(a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite))||
       position.every((v,i)=>v===target[i])||!(fov>0&&fov<Math.PI))throw RangeError('Invalid camera')
    if(!Array.isArray(rect)||rect.length!==4||!rect.every(Number.isFinite))throw RangeError('Invalid view')
    const [x,y,w,h]=rect
    if(x<0||y<0||w<=0||h<=0||x+w>1||y+h>1)throw RangeError('View outside frame')
    if(!['realistic','cel'].includes(look))throw Error('Unsupported look')
  }
}

export function createCameraBank(viewport, renderer) {
  if(renderer.present)throw Error('Surface occupied')
  const toon=new Map()
  const gradient=new T.DataTexture(new Uint8Array([60,145,218,255]),4,1,T.RedFormat)
  gradient.needsUpdate=true
  const lens=new T.PerspectiveCamera()
  let active,cached,disposed=false, evaluations=0
  function drawStylized(scene,draw){
    const restore=[]
    try{
      scene.traverse(obj=>{
        const source=obj.material
        if(!obj.isMesh||!source?.isMeshStandardMaterial)return
        let target=toon.get(source)
        if(!target){
          target=new T.MeshToonMaterial({gradientMap:gradient,map:source.map,side:source.side,
            transparent:source.transparent,alphaTest:source.alphaTest,alphaMap:source.alphaMap})
          toon.set(source,target)
        }
        target.color.copy(source.color)
        restore.push([obj,source]);obj.material=target
      })
      draw(lens)
    } finally { for(const [obj,source] of restore)obj.material=source }
  }
  function present(scene,camera,draw){
    if(!active){cached=undefined;return draw(camera)}
    if(!cached)cached={scene,camera,draw}
    const vp=renderer.getViewport(new T.Vector4()), sc=renderer.getScissor(new T.Vector4())
    const clipped=renderer.getScissorTest(),size=renderer.getSize(new T.Vector2())
    const auto=renderer.autoClear
    try{
      renderer.setScissorTest(false);renderer.clear()
      renderer.autoClear=true
      renderer.setScissorTest(true)
      for(const view of active){
        const [x,y,w,h]=view.rect
        const left=Math.round(x*size.x),bottom=Math.round(y*size.y)
        const width=Math.round((x+w)*size.x)-left,height=Math.round((y+h)*size.y)-bottom
        if(width<1||height<1)throw RangeError('View smaller than one pixel')
        renderer.setViewport(left,bottom,width,height)
        renderer.setScissor(left,bottom,width,height)
        lens.position.set(...view.position);lens.lookAt(...view.target)
        lens.fov=T.MathUtils.radToDeg(view.fov);lens.aspect=width/height
        lens.near=camera.near;lens.far=camera.far;lens.updateProjectionMatrix()
        if(view.look==='cel')drawStylized(scene,draw)
        else draw(lens)
      }
    } finally {
      renderer.setViewport(vp);renderer.setScissor(sc);renderer.setScissorTest(clipped)
      renderer.autoClear=auto
    }
  }
  renderer.present=present
  return {
    get evaluations(){return evaluations},
    render(frame,views){
      if(disposed||active)throw Error('Camera bank unavailable')
      validateViews(views)
      active=views
      try{
        if(cached?.frame===frame && viewport.status==='ready'){
          present(cached.scene,cached.camera,cached.draw)
          return cached.stats
        }
        cached=undefined
        const stats=viewport.render(frame)
        evaluations++
        if(cached)Object.assign(cached,{frame,stats})
        return stats
      }catch(error){cached=undefined;throw error}
      finally{active=null}
    },
    dispose(){
      if(disposed)return
      disposed=true;cached=undefined
      if(renderer.present===present)delete renderer.present
      for(const material of toon.values())material.dispose()
      gradient.dispose();toon.clear()
    }
  }
}
