import type {Frame3D} from '../scene.js'
import type {createCameraBank,Options,Panel,Pass} from '../cinematic/views.js'
import type {InkFrame} from './settings.js'

export type InkBank=Pick<ReturnType<typeof createCameraBank>,'capture'>

/** Capture registered camera-bank data at the current output size. Read each
 * pass once. Hosts keep animation, lighting and particle time fixed during a call.
 * Camera-bank lenses are perspective even for orthographic game viewports. */
export function captureInkFrame(bank:InkBank,frame:Frame3D,panels:readonly Panel[],frameId:string,
  options:Options={},signal?:AbortSignal):InkFrame&{labels:Record<number,string>}{
  if(!frameId||!panels.length||options.feeds?.length||frame.overlays?.some(p=>p.capture!==false))
    throw Error('Ink requires a frame ID and registered panels without beauty-only feeds or overlays')
  if(panels.some(p=>p.settings?.distortion))
    throw Error('Apply lens distortion after illustration to keep camera passes registered')
  const capture=(pass:Pass)=>{
    signal?.throwIfAborted()
    return bank.capture(frame,panels,pass,options)
  }
  const {width,height,rgba:beauty}=capture('beauty')
  const n=width*height
  if(!Number.isSafeInteger(n)||n<=0||n>67108864||beauty.length!==n*4)throw RangeError('Invalid ink capture')
  // Keep only the inputs to the camera-bank projection. A scene environment
  // can hold circular references and color LUTs can be several megabytes.
  const projection=JSON.stringify([frame.camera,width,height,panels.map(p=>{
    const s=p.settings
    return [p.id,p.rect,p.position,p.target,p.fov,p.track,p.focusOn,p.jitter,
      s?.roll,s?.sensorWidth,s?.sensorHeight,s?.fit,s?.focalLength,s?.breathing,s?.focus,s?.shift,s?.rise]
  })])
  const alpha=new Uint8Array(n),shadow=new Uint8Array(n),objectId=new Uint32Array(n)
  const normal=new Float32Array(3*n),depth=new Float32Array(n)
  const near=frame.camera.near??.05,far=frame.camera.far??500
  let labels:Record<number,string>={}
  for(const pass of ['alpha','id','depth','normal','shadow'] as const){
    const data=capture(pass),v=data.rgba
    if(data.width!==width||data.height!==height||v.length!==n*4)throw RangeError('Ink capture resized')
    if(pass==='id')labels={...data.labels}
    for(let i=0,j=0;i<n;i++,j+=4){
      if(pass==='alpha')alpha[i]=v[j]
      else if(pass==='shadow')shadow[i]=v[j]
      else if(pass==='id')objectId[i]=v[j]*65536+v[j+1]*256+v[j+2]
      else if(pass==='normal'){
        const a=v[j]-127.5,b=v[j+1]-127.5,c=v[j+2]-127.5
        const len=Math.hypot(a,b,c)
        normal[3*i]=a/len;normal[3*i+1]=b/len;normal[3*i+2]=c/len
      }else{
        // Three RGBA depth packing uses the full last byte and high-byte-first ordering.
        const z=(v[j]+(v[j+1]+(v[j+2]+v[j+3]/255)/256)/256)/256
        depth[i]=near*far/(far-z*(far-near))
      }
    }
  }
  signal?.throwIfAborted()
  return {frameId,projection,width,height,beauty,alpha,shadow,objectId,normal,depth,labels}
}
