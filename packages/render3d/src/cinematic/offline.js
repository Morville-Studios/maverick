import {createViewport} from '../index.js'
import {surfaces} from '../passes.js'
import {createCameraBank} from './views.js'
import {exposureCache,integrate} from './capture.js'

const offsets=[[-.125,.375],[.375,.125],[-.375,-.125],[.125,-.375]]

function shift(panel,[x,y]){
  const [dx,dy]=panel.jitter??[0,0]
  if(!Number.isFinite(dx)||!Number.isFinite(dy))throw RangeError('Invalid panel jitter')
  return {...panel,jitter:[dx+x,dy+y]}
}

// One immutable simulation instant. Shutter timing stays with the caller.
export function createOfflineCapture3D(canvas,options){
  const gl=canvas.getContext('webgl2',{antialias:false,alpha:true,preserveDrawingBuffer:!!options?.retain2D})
  const attributes=gl?.getContextAttributes()
  if(!attributes||attributes.antialias||!attributes.alpha)
    throw Error('Offline capture needs a fresh WebGL2 canvas with alpha and no MSAA')
  const view=createViewport(canvas,options)
  let bank,cache,busy=false,disposed=false
  try{
    bank=createCameraBank(view,surfaces.get(view),undefined,true)
    cache=exposureCache()
  }catch(error){view.dispose();throw error}

  function ready(){
    if(disposed||view.status!=='ready'||gl.isContextLost())throw Error('Offline capture unavailable')
  }
  return {
    view,
    get evaluations(){return bank.evaluations},
    diagnostics:()=>bank.diagnostics(),
    async prepareFrameAsync(frame,panels,settings){
      ready()
      if(busy)throw Error('Offline capture busy')
      busy=true
      try{return await bank.prepareFrameAsync(frame,panels,settings)}
      finally{busy=false}
    },
    async capture(frame,panels,settings={}){
      ready()
      if(busy)throw Error('Offline capture busy')
      busy=true
      try{
        bank.resetHistory()
        const result=await integrate(offsets,offset=>{
          ready()
          const feeds=settings.feeds?.map(feed=>({...feed,panel:shift(feed.panel,offset)}))
          return bank.capture(frame,panels.map(panel=>shift(panel,offset)),'beauty',{...settings,feeds})
        },cache)
        ready()
        return result
      }finally{busy=false}
    },
    dispose(){
      if(disposed)return
      disposed=true
      cache=undefined
      try{bank.dispose()}finally{view.dispose()}
    }
  }
}
