import type {Vec3} from './scene.js'

/** Match the cinematic lighting model for a game clock in hours. */
export function sampleSun3D(hour:number){
  if(!Number.isFinite(hour))throw new RangeError('Invalid solar hour')
  const angle=(hour-6)*Math.PI/12
  const altitude=Math.sin(angle)
  const position:Vec3=[6*Math.cos(angle),Math.max(.1,altitude*7),2]
  return {position,altitude,temperature:altitude<0?9700:2400+4100*altitude,strength:Math.max(.08,altitude)}
}
