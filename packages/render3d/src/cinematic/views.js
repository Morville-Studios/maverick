import {shadowCapture} from './shadow-capture.js'
import {groupRead} from '../stereo14/readback.js'
import {cameraDiagnostics} from './bank-diagnostics.js'
import {sharedViews,eligibleViews} from './shared-views.js'
import {omitPoseBranches} from '../skin-cache.js'
import {cameraFeeds,validateFeeds} from './live-feeds.js'
import {validateAtmosphere} from './atmosphere.js'
import {beginCharacterBank} from '../character-passes.js'
import {drawActors,drawPanelActors} from '../actor-batches.js'
import {inspectPanel} from './panel-query.js'
import {validateIndirect} from './indirect.js'
import {inheritPortrait} from '../portrait-binding.js'
import {inheritReflection} from '../reflections.js'
import {initializers,checkAbort} from '../shader-ready.js'
import {attachProps} from './attachments.js'
import {ScreenPasses,frameStats} from '../passes.js'
import {snapshot,vectors} from './motion.js'
import {captureMaterials,exposureCache,integrate,passes,readPixels,shutterSamples} from './capture.js'
import {projection,createOptics} from './optics.js'
import * as T from 'three'

// Host-owned time and rectangles. The viewport evaluates one immutable frame;
// the surface draws it through every requested camera before returning.
export function frameSeconds(frame, rate) {
  if (!Number.isSafeInteger(frame)||frame<0||!Number.isSafeInteger(rate.numerator)||rate.numerator<1||
      !Number.isSafeInteger(rate.denominator)||rate.denominator<1) throw RangeError('Invalid frame or rate')
  return frame*rate.denominator/rate.numerator
}
function validateAnime(s={}){
  for(const [key,lo,hi,integral] of [
    ['rim',0,1],['rimColor',0,0xffffff,true],['bands',2,8,true],['ink',0,1],['brush',0,1],['inkWidth',0,5],
    ['inkColor',0,0xffffff,true],['shadowTint',0,0xffffff,true]
  ]){
    const n=s[key]
    if(n!==undefined&&(!Number.isFinite(n)||n<lo||n>hi||(integral&&!Number.isInteger(n))))
      throw RangeError('Invalid anime '+key)
  }
}
function validateOptics({settings:s,lightMode,surfaces}){
  if(s?.float32Blend!==undefined&&typeof s.float32Blend!=='boolean')throw TypeError('Invalid float32Blend')
  if(lightMode!==undefined&&!['append','replace'].includes(lightMode))throw RangeError('Invalid lightMode')
  if(s?.brushSpace!==undefined&&!['panel','surface'].includes(s.brushSpace))throw RangeError('Invalid brushSpace')
  if(s?.focusGuide!==undefined&&(!Number.isFinite(s.focusGuide)||s.focusGuide<=0))throw RangeError('Invalid focusGuide')
  if(s?.depthAwareFocus!==undefined&&typeof s.depthAwareFocus!=='boolean')throw TypeError('Invalid depthAwareFocus')
  validateAtmosphere(s?.atmosphere)
  validateIndirect(s?.indirect)
  if(!surfaces)return
  for(const [name,surface] of Object.entries(surfaces)){
    if(!surface||typeof surface!=='object'||(surface.detail!==undefined&&typeof surface.detail!=='boolean'))
      throw TypeError('Invalid surface '+name)
    for(const key of ['roughness','specularIntensity','anisotropy','sheen','normalScale','brush','ink','inkWidth']){
      const value=surface[key],max=key==='inkWidth'?5:key==='normalScale'?4:1
      if(value!==undefined&&(!Number.isFinite(value)||value<0||value>max))
        throw RangeError('Invalid surface '+name+' '+key)
    }
  }
}
export function validateViews(views) {
  if(!Array.isArray(views)||!views.length) throw Error('Expected camera views')
  const ids=new Set()
  for(const view of views){
    const {id,position,target,fov,rect,settings,look=settings?.look??'realistic'}=view
    validateOptics(view)
    if(!id||ids.has(id))throw Error('Expected distinct camera IDs')
    ids.add(id)
    if(![position,target].every(a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite))||
       position.every((v,i)=>v===target[i])||!(fov>0&&fov<Math.PI))throw RangeError('Invalid camera')
    if(!Array.isArray(rect)||rect.length!==4||!rect.every(Number.isFinite))throw RangeError('Invalid view')
    const [x,y,w,h]=rect
    if(x<0||y<0||w<=0||h<=0||x+w>1||y+h>1)throw RangeError('View outside frame')
    for(const [key,low,high] of [['shadowStrength',0,1],['shadowBias',-.01,.01],['normalBias',0,.1]]){
      const value=settings?.[key]
      if(value!==undefined&&(!Number.isFinite(value)||value<low||value>high))throw RangeError('Invalid '+key)
    }
    if(look==='anime')validateAnime(settings)
    else if(!['realistic','cel'].includes(look))throw Error('Unsupported look')
  }
}

// WebGLRenderer caches a transmission target per scene and camera identity.
// Only one bank can present at a time. Reuse its lens across remounts so
// reopening a bank cannot grow that cache for the lifetime of the scene.
const lenses=new WeakMap()
export function createCameraBank(viewport, renderer, beforeDraw, offline=false) {
  if(renderer.present)throw Error('Surface occupied')
  let feeds,feedPool,diagnostics,profile=false
  let overlays,transfer
  let pass='beauty'
  let precompile=false,compiled=false,batchShadows=false
  let shared,sharing=false
  const materials=captureMaterials(renderer)
  const shadows=shadowCapture(renderer)
  const optics=createOptics(renderer,offline)
  const cel=createCelPass(viewport.authoredCel)
  let lens=lenses.get(viewport)
  if(!lens)lenses.set(viewport,lens=new T.PerspectiveCamera())
  let reference,previous,attachment,active,cached,disposed=false, evaluations=0
  let checkPresentation,inspector,loss=0
  function checkCapture(generation){
    if(disposed||generation!==loss||viewport.status!=='ready'||renderer.getContext().isContextLost())
      throw Error('Camera capture interrupted: '+(disposed?'disposed':viewport.status==='ready'?'context lost':viewport.status))
  }
  function present(scene,camera,draw){
    if(!active){cached=undefined;return draw(camera)}
    const restore=beforeDraw?.(scene,camera)
    try{checkPresentation?.();return drawPanels(scene,camera,draw)}
    finally{restore?.()}
  }
  function drawPanels(scene,camera,draw,queue=false){
    if(!cached&&!queue){
      if(Array.isArray(attachment))attachProps(scene.children,viewport,attachment)
      else if(attachment){
        const {actor,joint,offset,scale,children}=attachment
        const point=viewport.joints(actor)[joint]
        const props=scene.children.filter(o=>o.isGroup&&o.scale.x===scale&&o.children.length===children)
        if(!point||props.length!==1)throw Error('Ambiguous or missing attachment '+actor+'/'+joint)
        props[0].position.fromArray(point.map((n,i)=>n+offset[i]))
      }
      cached={scene,camera,draw}
    }
    const vp=renderer.getViewport(new T.Vector4()), sc=renderer.getScissor(new T.Vector4())
    const clipped=renderer.getScissorTest(),size=renderer.getSize(new T.Vector2())
    const auto=renderer.autoClear
    const restore=sharing&&omitPoseBranches(scene)
    try{
      if(!queue){renderer.setScissorTest(false);renderer.clear()}
      renderer.autoClear=true
      renderer.setScissorTest(true)
      const submit=(view,effects,rect)=>{
        if(view.look===undefined&&view.settings?.look)view={...view,look:view.settings.look}
        if(profile&&!queue){
          diagnostics??=cameraDiagnostics(renderer)
          diagnostics.measure(view.id,!!rect,pass,()=>drawView(view,effects,rect))
        }else drawView(view,effects,rect)
      }
      function main(){
        for(const view of active)submit(view,optics)
      }
      const surfaces=sharing?[]:undefined
      const group=sharing&&eligibleViews(renderer,scene,active,feeds,surfaces)
        ? (shared??=sharedViews(renderer)).begin(scene,size,surfaces) : null
      if(!group&&shared&&!queue&&pass==='beauty'&&!inspector&&!reference){
        shared.dispose()
        shared=undefined
      }
      if(feeds?.length&&pass==='beauty'){
        feedPool??=cameraFeeds(renderer,offline)
        feedPool.present(scene,feeds,submit,main)
      }else{
        if(!feeds?.length&&feedPool){feedPool.dispose();feedPool=null}
        main()
      }

      function drawView(view,effects,rect){
        let width,height
        if(rect)({width,height}=rect)
        else{
          const [x,y,w,h]=view.rect
          const left=Math.round(x*size.x),bottom=Math.round(y*size.y)
          width=Math.round((x+w)*size.x)-left;height=Math.round((y+h)*size.y)-bottom
          if(width<1||height<1)throw RangeError('View smaller than one pixel')
          renderer.setViewport(left,bottom,width,height)
          renderer.setScissor(left,bottom,width,height)
        }
        lens.near=camera.near;lens.far=camera.far
        if(view.track){
          const {actor,joint,offset=[0,0,0],boom}=view.track
          const origin=viewport.joints(actor)?.[joint]
          if(!origin)throw Error('Missing rig target '+actor+'/'+joint)
          const target=offset.map((v,i)=>origin[i]+v)
          view={...view,target,position:boom?boom.map((v,i)=>target[i]+v):view.position}
          validateViews([view])
        }
        const mark=view.focusOn
        if(mark){
          const joint=viewport.joints(mark.actor)?.[mark.joint]
          if(!joint)throw Error('Missing joint '+mark.actor+'/'+mark.joint)
          const delta=new T.Vector3().fromArray(joint).sub(new T.Vector3().fromArray(view.position))
          const direction=new T.Vector3().fromArray(view.target).sub(new T.Vector3().fromArray(view.position)).normalize()
          view={...view,settings:{...view.settings,focus:Math.max(.001,delta.dot(direction))}}
        }
        projection(lens,view,width,height)
        if(inspector&&!queue){
          const {x,y,z,w}=renderer.getCurrentViewport(new T.Vector4())
          inspectPanel(viewport,scene,lens,view,rect??{left:x,top:renderer.getContext().drawingBufferHeight-y-w,
            width:z,height:w},inspector)
        }
        if(reference)reference.set(view.id,snapshot(scene,lens))
        if(pass==='motion'){vectors(renderer,scene,lens,previous?.get(view.id),draw);return}
        const paint=()=>{
          if(view.look==='cel')return cel.draw(scene,lens,draw)
          // Queue material links together before the first per-mesh shader readback.
          // The panel's lighting and target must already be active.
          if(!queue&&precompile&&!compiled){
            renderer.compile(scene,lens)
            compiled=true
          }
          if(view.jitter)return drawPanelActors(scene,'jitter',()=>draw(lens))
          if(group)return group.paint(!!rect,()=>drawPanelActors(scene,'shared',()=>{
            if(!queue)return draw(lens)
            // Three.compile traverses even hidden source meshes. Queue only
            // the objects the batched draw can actually submit to this lens.
            drawActors(scene,lens,renderer,()=>{
              const list=[]
              scene.traverseVisible(o=>{
                if((o.isMesh||o.isLine||o.isPoints||o.isSprite)&&o.layers.test(lens.layers))list.push(o)
              })
              const visit=fn=>list.forEach(fn)
              renderer.compile({traverse:visit,traverseVisible:visit},lens,rect?group.feedScene:scene)
            })
          }))
          if(batchShadows&&!queue&&!view.surfaces&&!view.settings?.detail&&!view.settings?.cascades&&
             (!view.look||view.look==='realistic'))return drawPanelActors(scene,'shadows',()=>draw(lens))
          return draw(lens)
        }
        if(pass==='shadow')shadows.draw(()=>materials.draw(pass,scene,lens,draw))
        else if(pass!=='beauty')materials.draw(pass,scene,lens,draw)
        else{
          const bg=scene.background,alpha=renderer.getClearAlpha()
          try{
            if(view.transparent){scene.background=null;renderer.setClearAlpha(0)}
            effects.apply(scene,lens,view,width,height,paint,draw)
          }finally{scene.background=bg;renderer.setClearAlpha(alpha)}
        }
      }
    } finally {
      if(restore)restore()
      renderer.setViewport(vp);renderer.setScissor(sc);renderer.setScissorTest(clipped)
      renderer.autoClear=auto
    }
  }
  function validate(frame,views,options){
    if(disposed||active)throw Error('Camera bank unavailable')
    validateViews(views)
    validateFeeds(renderer,frame,views,options.feeds,validateViews)
    if(options.attachments && options.attachment)throw Error('Choose one attachment format')
  }
  function presentFrame(frame,views,options,submit,check){
    attachment=options.attachments??options.attachment
    precompile=!submit&&options.precompile===true
    batchShadows=options.batchShadows===true
    sharing=share(options)
    feeds=options.feeds;profile=options.profile===true
    checkPresentation=check
    active=views
    // Three resets counters at each draw. Keep all panels and postprocessing
    // in one frame, respecting an enclosing FrameProfiler3D measurement.
    const {info}=renderer,reset=info.autoReset
    try{
      if(reset){info.autoReset=false;info.reset()}
      if(!submit&&cached?.frame===frame && viewport.status==='ready' && cached.attachment===attachment &&
        !frame.screens?.length && !frame.overlays?.length){
        present(cached.scene,cached.camera,cached.draw)
        return frameStats(renderer,viewport.status,true)
      }
      cached=undefined
      const stats=submit?submit():viewport.render(frame,{capture:!!options.capture})
      if(!submit)evaluations++
      if(cached)Object.assign(cached,{frame,attachment})
      return stats
    }catch(error){cached=undefined;throw error}
    finally{info.autoReset=reset;active=null;feeds=null;profile=false;checkPresentation=null;attachment=null;sharing=false}
  }
  function share(options){
    return options.sharedViewWork===true&&!offline&&!beforeDraw&&!inspector&&!reference&&
      pass==='beauty'&&!options.attachment&&!options.attachments
  }
  beginCharacterBank(renderer)
  renderer.present=present
  const bank = {
    diagnostics(){
      if(disposed||viewport.status!=='ready')throw Error('Camera bank unavailable')
      diagnostics??=cameraDiagnostics(renderer)
      return diagnostics.read(optics.hdr,feedPool)
    },
    inspect(frame,views,visit,options={}){
      if(active||typeof visit!=='function')throw Error('Invalid panel inspection')
      inspector=visit
      try{return this.render(frame,views,options)}finally{inspector=null}
    },
    resetHistory(history,panelId){
      if(disposed||active)throw Error('Camera bank unavailable')
      if(panelId===undefined)history?.clear()
      else history?.delete(panelId)
      cached=undefined
    },
    reference(frame,views,options={}){
      if(active)throw Error('Camera bank unavailable')
      reference=new Map()
      try{this.render(frame,views,options);return reference}finally{reference=null}
    },
    async expose(params,sample){
      const generation=loss
      const {finalScreen,screenTiming='final',signal,target}=params
      if(!['final','sample'].includes(screenTiming))throw RangeError('Invalid screen timing')
      const layers=screenTiming==='sample'&&finalScreen
        ? Array.isArray(finalScreen)?finalScreen:[finalScreen]
        : null
      signal?.throwIfAborted()
      const marks=shutterSamples(params)
      checkCapture(generation)
      // Beauty readbacks are bytes. Reuse only the color transfer tables,
      // never a sampled frame or its accumulation buffer.
      if(!transfer||!!transfer.pair!==(marks.length===2))transfer=exposureCache(marks.length)
      const pixels=await integrate(marks,async mark=>{
        signal?.throwIfAborted()
        checkCapture(generation)
        const {frame,views,options}=await sample(mark.seconds)
        signal?.throwIfAborted()
        checkCapture(generation)
        const scene=layers?.length ? {...frame,overlays:[...(frame.overlays??[]),...layers]} : frame
        return this.capture(scene,views.map(v=>({...v,jitter:mark.jitter})),'beauty',options)
      },transfer)
      signal?.throwIfAborted()
      checkCapture(generation)
      if(finalScreen&&screenTiming==='final'){
        overlays??=new ScreenPasses(renderer)
        overlays.compose(pixels.width,pixels.height,pixels.rgba,finalScreen)
        return readPixels(renderer,'beauty',target)
      }
      if(!target)return pixels
      if(target.width!==pixels.width||target.height!==pixels.height||target.rgba.length!==pixels.rgba.length)
        throw RangeError('Invalid exposure target')
      target.rgba.set(pixels.rgba)
      return target
    },
    capture(frame,views,channel='beauty',options={}){
      if(active)throw Error('Camera bank unavailable')
      checkCapture(loss)
      if(!passes.includes(channel))throw Error('Unsupported capture pass')
      if(channel==='id')materials.objects.clear()
      previous=options.previous
      pass=channel
      try{
        const stats=this.render(frame,views,{...options,capture:true})
        if(stats.status!=='ready')throw Error('Capture unavailable: '+stats.status)
        return {...readPixels(renderer,channel,undefined,options[groupRead]),labels:channel==='id'?Object.fromEntries(materials.labels):undefined,
          ...(channel==='id'?{objects:Object.fromEntries(materials.objects)}:{})}
      }finally{pass='beauty';previous=null}
    },
    get hdr(){return optics.hdr},
    get evaluations(){return evaluations},
    async prepareFrameAsync(frame,views,options={}){
      const {signal,capture}=options
      checkAbort(signal)
      validate(frame,views,options)
      const upcoming=options.upcomingLooks??[]
      if(!Array.isArray(upcoming)||upcoming.some(look=>!['realistic','cel','anime'].includes(look)))
        throw Error('Invalid upcoming camera looks')
      const hints=[...new Set(upcoming)]
      const queue=hints.length?views.flatMap(panel=>[panel,...hints
        .filter(look=>look!==(panel.look??panel.settings?.look??'realistic'))
        // Supplying settings to a direct view would compile its materials
        // for a linear offscreen target instead of the display.
        .map(look=>({...panel,look,settings:panel.settings&&{...panel.settings,look}}))]):views
      if(hints.length)for(const panel of queue)validateViews([panel])
      const start=initializers.get(viewport)
      if(!start||viewport.status!=='ready')throw Error('Viewport unavailable during preparation: '+viewport.status)
      const check=()=>{
        checkAbort(signal)
        if(disposed)throw new DOMException('Camera bank disposed','AbortError')
      }
      return start(frame,signal,{
        check,capture,
        compile(scene,camera){
          evaluations++
          feeds=options.feeds
          active=queue
          sharing=share(options)&&!hints.length
          try{
            // Reuse the actual lenses, light counts, material substitutions,
            // offscreen targets and post passes without clearing or drawing.
            drawPanels(scene,camera,(lens,content=scene)=>
              drawActors(content,lens,renderer,()=>renderer.compile(content,lens)),true)
          }finally{active=null;feeds=null;sharing=false}
        },
        present(submit){return presentFrame(frame,views,options,submit,check)}
      },options.measure)
    },
    render(frame,views,options={}){
      validate(frame,views,options)
      return presentFrame(frame,views,options)
    },
    dispose(){
      if(disposed)return
      disposed=true;cached=undefined;transfer=undefined
      shared?.dispose();shared=undefined
      if(renderer.present===present){delete renderer.present;delete renderer.releaseBank}
      feedPool?.dispose();diagnostics?.dispose()
      cel.dispose()
      overlays?.dispose()
      materials.dispose();shadows.dispose();optics.dispose()
    }
  }
  renderer.releaseBank=dispose=>{
    cached=undefined
    if(viewport.status==='lost'){
      loss++
      shadows.dispose()
      shared?.dispose();shared=undefined
      feedPool?.dispose();feedPool=null
      diagnostics?.dispose();diagnostics=null
    }
    if(dispose)bank.dispose()
  }
  return bank
}

export function createCelPass(authored=false){
  const toon=new Map()
  const gradient=new T.DataTexture(new Uint8Array([60,145,218,255]),4,1,T.RedFormat)
  gradient.needsUpdate=true
  function drawStylized(scene,lens,draw){
    const restore=[]
    try{
      scene.traverse(obj=>{
        const source=obj.material
        // Instanced skins carry their transforms and cel bands in LiveDraw.
        // Replacing that material would collapse every actor onto the origin.
        if(!obj.isMesh||!source?.isMeshStandardMaterial||obj.geometry?.isInstancedBufferGeometry)return
        // Toon opacity cannot express refraction. Let Three.js draw clear
        // authored layers over the cel-shaded surfaces behind them.
        if(authored&&source.isMeshPhysicalMaterial&&source.transmission>0)return
        let target=toon.get(source)?.target
        if(!target){
          target=new T.MeshToonMaterial({gradientMap:gradient,map:source.map,side:source.side,
            transparent:source.transparent,alphaTest:source.alphaTest,alphaMap:source.alphaMap})
          const alpha=source.userData.liveAlpha
          if(alpha){
            target.customProgramCacheKey=()=>'live-toon-alpha'
            target.onBeforeCompile=shader=>{
              shader.uniforms.liveAlpha=alpha
              shader.fragmentShader='uniform float liveAlpha;\n'+shader.fragmentShader.replace(
                '#include <opaque_fragment>','diffuseColor.a *= liveAlpha;\n#include <opaque_fragment>')
            }
          }
          source.addEventListener('dispose',release)
          function release(){
            source.removeEventListener('dispose',release)
            target.dispose()
            toon.delete(source)
          }
          toon.set(source,{target,release})
        }
        // Vertex paint and opacity carry authored color and coverage even
        // without a texture (for example hair strands and clear lenses).
        const painted=authored&&source.vertexColors
        if(target.transparent!==source.transparent||target.vertexColors!==painted){
          target.vertexColors=painted
          target.transparent=source.transparent
          target.needsUpdate=true
        }
        inheritPortrait(source,target,true)
        inheritReflection(source,target)
        if(authored)target.opacity=source.opacity
        if(authored||source.userData.liveAlpha)target.depthWrite=source.depthWrite
        target.color.copy(source.color)
        // Screen textures can be attached or removed on an already cached material.
        if(target.emissiveMap?.channel!==source.emissiveMap?.channel)target.needsUpdate=true
        target.emissive.copy(source.emissive)
        target.emissiveIntensity=source.emissiveIntensity
        target.emissiveMap=source.emissiveMap
        restore.push([obj,source]);obj.material=target
      })
      draw(lens)
    } finally { for(const [obj,source] of restore)obj.material=source }
  }
  return {draw:drawStylized,dispose(){
    for(const {release} of toon.values())release()
    gradient.dispose()
    toon.clear()
  }}
}
