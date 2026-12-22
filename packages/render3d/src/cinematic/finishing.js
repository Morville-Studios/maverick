import * as T from 'three'
import {parseCubeData,kelvinSRGB} from './color.js'
export * from './color.js'

// Stable lamp order lets a host inspect, isolate or animate one contribution.
export function studioLights(s={}){
  return [
    {kind:'point',position:[-1.4,1.8,1.25],color:0xffb26f,intensity:s.lamp??0},
    {kind:'area',position:[2,2.35,1],target:[0,1,0],color:0x9dccff,intensity:s.window??0},
    {kind:'sky',position:[0,1,0],color:0xc8dfff,intensity:s.fill??0},
    {kind:'spot',position:[-.8,3.1,2.6],color:0xffead4,intensity:s.key??0,shadows:true}
  ]
}

export function parseCube(text){
  const {data:rows,size,lo,hi}=parseCubeData(text)
  const data=Uint16Array.from(rows,n=>T.DataUtils.toHalfFloat(n))
  const texture=new T.Data3DTexture(data,size,size,size)
  texture.type=T.HalfFloatType
  texture.minFilter=texture.magFilter=T.LinearFilter
  texture.needsUpdate=true
  return {texture,size,lo,hi,dispose:()=>texture.dispose()}
}

export function kelvin(k){
  return new T.Color().setRGB(...kelvinSRGB(k),T.SRGBColorSpace)
}
