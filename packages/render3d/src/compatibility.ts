import {compareDevice,validateDeviceRequirements,type DeviceScore,type DeviceRequirements} from './device-score.js'
import {describeDevice} from './device-report.js'
export * from './device-confidence.js'
export {PresetSession} from './preset-session.js'
export * from './device-score.js'
export {describeDevice}

const maxBytes=65536
async function metadata(response:Response,signal?:AbortSignal):Promise<DeviceRequirements>{
  const body=response.body
  if(!response.ok||!body||Number(response.headers.get('content-length'))>maxBytes){
    await body?.cancel()
    throw Error('Requirements missing or too large')
  }
  const reader=body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true})
  let bytes=0,text=''
  const cancel=()=>{void reader.cancel().catch(()=>{})}
  signal?.addEventListener('abort',cancel,{once:true})
  try{
    while(true){
      signal?.throwIfAborted()
      const {done,value}=await reader.read()
      if(done)break
      bytes+=value.byteLength
      if(bytes>maxBytes)throw RangeError('Requirements exceed 64 KiB')
      text+=decoder.decode(value,{stream:true})
    }
    signal?.throwIfAborted()
    return validateDeviceRequirements(JSON.parse(text+decoder.decode()))
  }finally{
    signal?.removeEventListener('abort',cancel)
    await reader.cancel().catch(()=>{})
    reader.releaseLock()
  }
}

/** Invoke only after the player opts in. Never starts a game or downloads its assets. */
export async function checkGameDevice(url:string|URL,measure:(signal?:AbortSignal)=>Promise<DeviceScore>,
  options:{signal?:AbortSignal,fetcher?:typeof fetch}={}){
  const {signal,fetcher=fetch}=options
  let stage='requirements'
  try{
    signal?.throwIfAborted()
    const requirements=await metadata(await fetcher(url,{signal,cache:'no-store'}),signal)
    stage='benchmark'
    const score=await measure(signal)
    signal?.throwIfAborted()
    return {...describeDevice(score,requirements),...compareDevice(score,requirements),playAnyway:true as const}
  }catch(error){
    const cancelled=signal?.aborted||error instanceof Error&&error.name==='AbortError'
    return {status:'unverified' as const,playAnyway:true as const,summary:'Unverified',
      details:[cancelled?'Device test cancelled':stage==='requirements'?'Requirements unavailable':'Device measurements unavailable']}
  }
}
