import {preflight,type GLBDocument3D} from './preflight.js'

export function align(n:number){return Math.ceil(n/4)*4}
export function encodeContainer(doc:GLBDocument3D,size:number,blocks:{offset:number;bytes:Uint8Array}[]){
  const json=new TextEncoder().encode(JSON.stringify(doc)),padded=align(json.length)
  const bytes=new Uint8Array(28+padded+align(size)),view=new DataView(bytes.buffer)
  ;[0x46546c67,2,bytes.length,padded,0x4e4f534a].forEach((value,i)=>view.setUint32(i*4,value,true))
  view.setUint32(20+padded,align(size),true)
  view.setUint32(24+padded,0x004e4942,true)
  bytes.fill(32,20,20+padded)
  bytes.set(json,20)
  for(const block of blocks)bytes.set(block.bytes,28+padded+block.offset)
  preflight(bytes.buffer)
  return bytes.buffer
}
