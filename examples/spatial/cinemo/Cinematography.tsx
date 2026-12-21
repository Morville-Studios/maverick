import {animeEnabled,animeRanges,paints,ranges} from './cinematic.ts'
import type {Settings} from '@morvillestudios/maverick-render3d/cinematic'
export function Cinematography({value,change}:{value?:Settings;change:(next:Settings|undefined)=>void}){
 // The alpha.9 declarations omit the optional paint controls.
 const settings:Settings&Partial<Record<keyof typeof animeRanges|keyof typeof paints,number>>=value??{}
 const anime=animeEnabled&&String(value?.look)==='anime'
 return <details className="cinematic-controls">
  <summary>Cinematography</summary>
  <div className="tabs">
   <button onClick={()=>change(undefined)}>Neutral</button>
   <button onClick={()=>change({lamp:6,window:3,fill:.25,contacts:.28,exposure:-.45,rolloff:.88,vignette:.18})}>Dusk</button>
   <button onClick={()=>change({key:8,fill:.4,contacts:.25,rolloff:.75,aperture:2.8,focus:2})}>Portrait</button>
  </div>
  <label>Close-up materials<input type="checkbox" checked={!!value?.detail} onChange={e=>change({...value,detail:e.target.checked})}/></label>
  <label>Cascaded sunlight<input type="checkbox" checked={!!value?.cascades} onChange={e=>change({...value,cascades:e.target.checked})}/></label>
  <label>Shading<select aria-label="Shading" value={value?.look??'realistic'} onChange={e=>change({...value,look:e.target.value as Settings['look']})}>
   <option value="realistic">Realistic</option><option value="cel">Cel</option>
   {animeEnabled&&<option value="anime">Anime</option>}
  </select></label>
  {anime&&(Object.keys(paints) as (keyof typeof paints)[]).map(k=>{
   const [label,initial]=paints[k]
   return <label key={k}>{label}
     <input type="color" aria-label={label} value={'#'+(settings[k]??initial).toString(16).padStart(6,'0')}
       onChange={e=>change({...value,[k]:parseInt(e.target.value.slice(1),16)})}/>
   </label>
  })}
  {(Object.keys(ranges) as (keyof typeof ranges)[]).map(k=>{
   if(!anime&&Object.hasOwn(animeRanges,k))return null
   const [label,min,max,step,initial]=ranges[k]
   const current=settings[k]??(k==='focusEnd'?value?.focus:undefined)??initial
   return <label key={k}>{label} <b>{current}</b>
    <input type="range" aria-label={label} min={min} max={max} step={step} value={current}
      onChange={e=>change({...value,[k]:Number(e.target.value)})}/>
   </label>
  })}
 </details>
}
