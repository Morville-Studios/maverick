import {describeDevice,inspectDevice3D,inspectGLB,testDevice3D} from '@morvillestudios/maverick/production'
import {testHeadset3D} from '@morvillestudios/maverick/xr'

const byId=id=>document.getElementById(id)
const mode=byId('mode'),size=byId('size'),result=byId('result'),model=byId('model')
const settings=byId('settings'),start=byId('start'),cancel=byId('cancel')
let active
function refresh(){
  size.disabled=mode.value==='vr'
  result.textContent=''
}
settings.addEventListener('change',refresh)
refresh()
cancel.onclick=()=>active?.abort()
window.addEventListener('pagehide',()=>active?.abort())
document.querySelector('form').onsubmit=async event=>{
  event.preventDefault()
  if(active)return
  const file=model.files[0]
  if(file&&file.size>32*1024**2){
    result.textContent='Choose a model up to 32 MiB or clear the file selection.'
    return
  }
  active=new AbortController()
  const {signal}=active
  settings.disabled=start.disabled=true
  cancel.hidden=false
  const progress=text=>{result.textContent=text}
  progress('Starting…')
  try{
    // The headset request must run within the click gesture.
    const height=Number(size.value)
    const score=mode.value==='vr'?await testHeadset3D({signal,progress}):
      await testDevice3D({signal,progress,width:height*16/9,height,hz:60,backend:mode.value})
    signal.throwIfAborted()
    const hints=await inspectDevice3D()
    let error
    if(file){
      try{
        const bytes=await file.arrayBuffer()
        signal.throwIfAborted()
        const start=performance.now()
        inspectGLB(bytes)
        hints.asset={operation:'Local GLB validation',ms:performance.now()-start}
      }catch{error='The model could not be validated.'}
    }
    signal.throwIfAborted()
    const display=describeDevice(score,undefined,hints)
    progress([display.summary,...display.details,error].filter(Boolean).join('\n'))
  }catch(error){
    progress(signal.aborted||error.name==='AbortError'?'Test cancelled.':
      'Unverified. Check browser support, keep the page visible and try again.')
  }finally{
    settings.disabled=start.disabled=false
    cancel.hidden=true
    active=undefined
  }
}
