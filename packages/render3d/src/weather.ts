import {Color,FogExp2} from 'three'
import type {Viewport3D} from './index.js'
import {worlds} from './passes.js'
import {bounded,ParticleEmitter3D,point,WorldEffect3D,type ParticleOptions3D} from './particles.js'
import {sampleSun3D} from './solar-clock.js'
import type {Vec3} from './scene.js'

export interface WeatherOptions3D {
  initialHour?:number
  /** Simulated hours per real second. Zero freezes the sun. */
  hoursPerSecond?:number
  shadows?:boolean
  noonIntensity?:number
  nightColor?:number
  dayColor?:number
  fogDensity?:number
  wind?:Vec3
  precipitation?:Omit<ParticleOptions3D,'preset'|'wind'> & {preset:'rain'|'snow'|'petals'|'wind'}
}

const owners=new WeakMap<Viewport3D,Weather3D>()

/** One optional weather rig per viewport. Samples are absolute and seekable.
 * Apply update(t).lighting to the Frame3D. Wind is also available for physics.
 */
export class Weather3D extends WorldEffect3D {
  #view?:Viewport3D
  #emitter?:ParticleEmitter3D
  #restore?:()=>void
  #fog=new FogExp2(0,0)
  #settings:WeatherOptions3D={}

  constructor(options:WeatherOptions3D={}){
    super()
    this.configure(options)
  }
  get particleCount(){return this.#emitter?.activeCount??0}
  get wind():Vec3{return point(this.#settings.wind??[0,0,0])}

  configure(options:WeatherOptions3D){
    this.live()
    const {initialHour=12,hoursPerSecond=0,noonIntensity=1.5,shadows=false,
      nightColor=0x09172c,dayColor=0x9dcdf4,fogDensity=0,wind=[0,0,0],precipitation}=options
    bounded(initialHour,0,24,'initial hour')
    bounded(hoursPerSecond,0,24,'clock speed')
    bounded(noonIntensity,0,1000,'sun intensity')
    bounded(dayColor,0,0xffffff,'day color',true)
    bounded(nightColor,0,0xffffff,'night color',true)
    bounded(fogDensity,0,1,'fog density')
    if(typeof shadows!=='boolean'||precipitation&&!['rain','snow','wind','petals'].includes(precipitation.preset))
      throw new RangeError('Invalid weather settings')
    const air=point(wind)
    const next=precipitation?new ParticleEmitter3D({
      position:[0,precipitation.height??8,0],height:8,...precipitation,wind:air
    }):undefined
    this.#settings={initialHour,hoursPerSecond,noonIntensity,shadows,nightColor,dayColor,wind:air}
    this.#fog.density=fogDensity
    this.#emitter?.dispose()
    this.#emitter=next
    if(this.#view){
      next?.attach(this.#view)
      this.#applyFog(this.#view)
    }
  }

  #applyFog(view:Viewport3D){
    this.#restore?.()
    this.#restore=undefined
    const world=worlds.get(view)
    if(world&&this.#fog.density>0){
      const scene=world.scene,prior=scene.fog
      scene.fog=this.#fog
      this.#restore=()=>{if(scene.fog===this.#fog)scene.fog=prior}
    }
  }
  override attach(view:Viewport3D){
    this.live()
    if(owners.has(view)&&owners.get(view)!==this)throw new Error('Viewport already has weather')
    super.attach(view)
    owners.set(view,this)
    this.#view=view
    this.#emitter?.attach(view)
    this.#applyFog(view)
    return this
  }
  override detach(){
    if(this.#view)owners.delete(this.#view)
    this.#view=undefined
    this.#restore?.()
    this.#restore=undefined
    this.#emitter?.detach()
    super.detach()
  }
  update(seconds:number,origin?:Vec3){
    this.live()
    bounded(seconds,0,1e9,'weather seconds')
    const o=this.#settings
    const hour=(o.initialHour!+seconds*o.hoursPerSecond!)%24
    const sun=sampleSun3D(hour)
    const daylight=Math.max(0,Math.min(1,(sun.altitude+.1)*2))
    const background=this.#fog.color.setHex(o.nightColor!).lerp(new Color(o.dayColor),daylight).getHex()
    this.#emitter?.update(seconds,origin)
    const lighting={background,ambient:.2+daylight*.8,
      sun:{position:sun.position,intensity:sun.strength*o.noonIntensity!,shadows:o.shadows}}
    return {hour,wind:this.wind,lighting}
  }
  protected release(){this.#emitter?.dispose();this.#emitter=undefined}
}
