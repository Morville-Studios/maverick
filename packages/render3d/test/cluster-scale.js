import {MeshClusters3D} from '../dist/production.js'
import {createViewport} from '../dist/index.js'
import {shot} from './cluster-probe.js'

// Four 205-edge seams. The reference surface is a shallow subdivided ridge.
// Attribute splits are deliberate so that the test exercises exact seam welding.
const n=205,triangleBytes=108,fullBytes=2*n*n*triangleBytes,MiB=1024*1024
const vertex=(x,y)=>[x*2/n-1,y*2/n-1,.002*Math.sin(Math.PI*x/n)*Math.sin(Math.PI*y/n)]
const loop=[]
for(let i=0;i<n;i++)loop.push(vertex(i,0))
for(let i=0;i<n;i++)loop.push(vertex(n,i))
for(let i=0;i<n;i++)loop.push(vertex(n-i,n))
for(let i=0;i<n;i++)loop.push(vertex(0,n-i))
const boundary=loop.map((a,i)=>[a,loop[(i+1)%loop.length]])
const clusters=Array.from({length:120},(_,i)=>({
  id:String(i),center:[2*i,0,0],radius:1.5,boundary,color:i%2?0x7799aa:0x88aabb,
  levels:[{id:'parent'+i,error:.002,bytes:4*n*triangleBytes},{id:'full'+i,error:0,bytes:fullBytes}]
}))
function generate(level){
  const size=level.bytes/triangleBytes*3
  const positions=new Float32Array(size*3),indices=new Uint32Array(size)
  const normals=new Float32Array(size*3),uvs=new Float32Array(size*2)
  let k=0
  function put(v){
    positions.set(v,k*3)
    indices[k]=k
    normals[3*k+2]=1
    uvs[2*k]=(v[0]+1)/2
    uvs[2*k+1]=(v[1]+1)/2
    k++
  }
  if(level.error){
    for(const [a,b] of boundary){put(a);put(b);put([0,0,0])}
  }else{
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const a=vertex(x,y),b=vertex(x+1,y),c=vertex(x+1,y+1),d=vertex(x,y+1)
      put(a);put(b);put(c);put(a);put(c);put(d)
    }
  }
  return {positions,indices,normals,uvs}
}
function check(ok,why){if(!ok)throw Error(why)}

export async function run(){
  const canvas=document.createElement('canvas'),view=createViewport(canvas)
  view.resize(128,128,1)
  const gl=canvas.getContext('webgl2')
  function render(surface,camera){
    surface.attach(view)
    view.render({camera,nodes:[],ambient:1.6,background:0,sun:{position:[3,1,2],intensity:2}})
    const pixels=new Uint8Array(128*128*4)
    gl.readPixels(0,0,128,128,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
    check(gl.getError()===gl.NO_ERROR,'readback')
    surface.detach()
    return pixels
  }
  let live=0,peak=0,resident=0,requests=0,misses=0,frames=0,cancelled=0,maxRGB=0
  const visited=new Set()
  const reference=new MeshClusters3D({clusters,budgetBytes:64*MiB,load:async(c,l)=>{
    check(!l.error,'reference detail')
    visited.add(c.id)
    return {value:generate(l),release(){}}
  }})
  const stream=new MeshClusters3D({clusters,budgetBytes:96*MiB,concurrency:1,load:async(c,l,signal)=>{
    if(!l.error&&++requests%20===0){misses++;throw Error('Missing detail')}
    signal.throwIfAborted()
    const value=generate(l)
    const bytes=Object.values(value).reduce((n,a)=>n+a.byteLength,0)
    check(bytes===l.bytes,'payload')
    live+=bytes
    peak=Math.max(peak,live)
    return {value,release(){live-=bytes}}
  }})
  for(let cycle=0;cycle<10;cycle++){
    for(const direction of [1,-1]){
      const cut=stream.update(shot(direction>0?230:8,4,0))
      stream.cancel()
      try{await cut;throw Error('Cancellation failed')}catch(e){if(e.name!=='AbortError')throw e;cancelled++}
      for(let step=0;step<6;step++){
        const index=(direction>0?step:5-step)*20+2*cycle+(direction<0?1:0)
        const detail=shot(2*index,4,0)
        await reference.update(detail)
        const expected=render(reference,detail.views[0].camera)
        const {selection,unavailable}=await stream.update(detail)
        for(const id of unavailable)check(selection.some(s=>s.level==='parent'+id.slice(4)),'Missing parent')
        const actual=render(stream,detail.views[0].camera)
        resident=Math.max(resident,stream.stats.bytes)
        check(live===stream.stats.bytes,'lease accounting')
        frames++
        for(let p=0;p<actual.length;p+=4){
          check((expected[p]>20)===(actual[p]>20),'Silhouette')
          const x=p/4%128,y=Math.floor(p/512)
          if(y>=33&&y<95&&index*2+(x-64)/32>=-1&&index*2+(x-64)/32<239)check(actual[p]>20,'Open seam')
          for(let k=p;k<p+3;k++)maxRGB=Math.max(maxRGB,Math.abs(actual[k]-expected[k]))
        }
      }
    }
  }
  check(visited.size===120&&maxRGB<=2&&resident<=128*MiB&&peak<=192*MiB&&misses===Math.floor(requests/20),'Budgets')
  const reserved=stream.stats.peakReservedBytes
  check(reserved<=192*MiB,'Reservation budget')
  stream.dispose();reference.dispose();view.dispose()
  check(!live,'Unreleased lease')
  return {triangles:120*n*n*2,source:120*fullBytes,peak,resident,reserved,requests,misses,cancelled,frames,maxRGB,agent:navigator.userAgent}
}
