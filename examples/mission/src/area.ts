import {LoadingSession} from '@morvillestudios/maverick'

export const day = {sky:0xffc5a1, pines:0x146258, leaves:0xff9457, grass:0x4aab88, rock:0x4d4e68, sun:0xffecb5}
export type Pad = {id:string,x:number,z:number}
export type Area = {id:string,palette:typeof day,pads:Pad[],route:string[]}
export const base: Area = {
  id:'orchard',palette:day,
  pads:[{id:'core',x:0,z:3},{id:'relay',x:0,z:0},{id:'portal',x:0,z:-5}],
  route:['core','relay','portal']
}

export function validateArea(value: Area) {
  if (value.id !== 'observatory' || !Array.isArray(value.pads) ||
      !Array.isArray(value.route) || value.route.length !== 3) throw Error('Invalid observatory data')
  const ids = new Set<string>()
  for (const pad of value.pads) {
    if (!pad.id || !Number.isFinite(pad.x) || !Number.isFinite(pad.z) ||
        Math.abs(pad.x)>4 || Math.abs(pad.z)>5 || ids.has(pad.id)) throw Error('Invalid pad '+pad.id)
    ids.add(pad.id)
  }
  for (const [index,id] of value.route.entries()) {
    if (!ids.has(id)) throw Error('route['+index+'] references unknown pad '+id)
  }
  if (value.route.join('/')!=='west/east/summit') throw Error('Invalid observatory route')
  // The optional night palette falls back to the resident daylight paint.
  for (const key of Object.keys(day) as (keyof typeof day)[]) {
    const color=value.palette?.[key]
    if (!Number.isInteger(color) || color<0 || color>0xffffff) return {...value,palette:day}
  }
  return value
}

export class Crossing {
  private session = new LoadingSession()
  private request?: ReturnType<LoadingSession['run']>
  area?: Area
  failed=false

  start(url:string) {
    this.cancel()
    const pending=this.session.run('observatory',batch=>{
      batch.task('sky',async signal=>{
        const response=await fetch(url,{signal})
        if(!response.ok) throw Error('Observatory unavailable')
        return validateArea(await response.json())
      })
    })
    this.request=pending
    return pending.ready.then(()=>{
      if(this.request===pending) this.area=this.session.get<Area>('sky')
    }).catch(()=>{
      if(this.request===pending) this.failed=true
    })
  }

  cancel(){
    this.request?.cancel()
    this.request=undefined
    this.session.releaseScene('observatory')
    this.area=undefined
    this.failed=false
  }

  dispose(){ this.cancel(); this.session.dispose() }
}
