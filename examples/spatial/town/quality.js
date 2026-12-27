import {CharacterQuality3D,projectedDetail3D} from '@morvillestudios/maverick/production'
import {eyes} from './celia.js'

// The four authored exports share these names. Keep the existing hair because
// the export has no dedicated coverage and flow maps.
export const celiaPortrait={version:1,quality:'balanced',materials:{
  bodySkin:{role:'skin',thickness:.44,scattering:.67,gloss:.21},
  eyeBallMat:{role:'eye',irisDepth:.68,moisture:.75},
  corneaMat:{role:'eye',irisDepth:.18,moisture:.92},
  lidWaterMat:{role:'tear',moisture:.9}
}}

// Keep the original asset comparison, fixed trials and Manual mode unmodified.
// Walker motion is authored. Only opt-in portrait surfaces and shadow casters
// use this budget. Individual walk clocks still pause and resume during waves.
export function townQuality(){
  const planner=new CharacterQuality3D()
  const history=[]
  let lastProfile,lastFocus
  return {
    apply(frame,seconds,profile,hovered,canvas,headset,rig){
      if(!profile){
        if(lastProfile)planner.reset()
        lastProfile=undefined
        return
      }
      const dpr=globalThis.devicePixelRatio??1
      const views=headset?eyes(headset,rig):[
        {camera:frame.camera,width:canvas.clientWidth*dpr,height:canvas.clientHeight*dpr}
      ]
      if(!views.length||views.some(v=>!v.width||!v.height))return
      const actors=frame.actors
      const focus=actors.find((a,i)=>hovered.has(i))?.id??actors.find(a=>a.jointOffsets)?.id
      const inputs=actors.map(({id,position:[x,y,z],jointOffsets,castShadow})=>({
        id,screen:projectedDetail3D([x,y+.9,z],1,views),interactive:!!jointOffsets,castShadow,motion:'baked'
      }))
      const decisions=planner.plan(seconds,inputs,{profile,focus})
      for(const [i,d] of decisions.entries()){
        if(frame.sun.shadows&&!d.castShadow)actors[i].castShadow=false
        if(actors[i].portrait)actors[i].portrait={...actors[i].portrait,quality:d.material}
      }
      const last=history.at(-1)
      if(profile!==lastProfile||focus!==lastFocus||last?.shadows!==frame.sun.shadows||
        last?.actors.length!==actors.length||decisions.some(d=>d.changed)){
        history.push({seconds,profile,focus,shadows:frame.sun.shadows,actors:decisions})
        if(history.length>128)history.shift()
      }
      lastProfile=profile
      lastFocus=focus
    },
    report:()=>history
  }
}
