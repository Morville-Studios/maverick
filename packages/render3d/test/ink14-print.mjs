// Sequential local print controls. Run after building the package, outside the unit suite.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {illustrate,inkTiles} from '../dist/ink14/index.js'

const dimensions=[[1024,1536],[2048,3072],[1440,810],[2880,1620],[512,3072],[4096,6144]]
const hash=data=>createHash('sha256').update(data).digest('hex')
function test(width,height){
  const n=width*height
  const f={frameId:'print',projection:'plane',width,height,beauty:new Uint8Array(n*4).fill(151),
    normal:new Float32Array(n*3),depth:new Float32Array(n).fill(1),
    objectId:new Uint32Array(n).fill(1),alpha:new Uint8Array(n).fill(255)}
  for(let y=0;y<height;y++){
    for(let x=0;x<width;x++){
      const k=y*width+x
      f.normal[3*k+2]=1
      if(x>width*.53+y*.045){
        f.objectId[k]=4;f.depth[k]=2
        f.beauty[4*k]=f.beauty[4*k+1]=f.beauty[4*k+2]=32
      }
      if(x<.06*width||y<.03*height)f.alpha[k]=0
    }
  }
  const settings={preset:'manga',samples:2,referenceWidth:width>=2000?width/2:0}
  const req={settings,passes:['shadow','line','tone','objectId','final'],strokes:[
    {objectId:1,points:[[0,height*.08],[width*.48,height*.85]],width:3,taper:[.1,.3]}]}
  const t=performance.now()
  const full=illustrate(f,req)
  const singleMs=Math.round(performance.now()-t)
  const hashes=Object.fromEntries(req.passes.map(key=>[key,hash(full.layers[key])]))
  const times=[]
  let peakTile=0,tiles=0
  for(const reverse of [false,true]){
    const start=performance.now()
    for(const tile of inkTiles(f,req,337,283,reverse)){
      peakTile=Math.max(peakTile,tile.bufferBytes)
      tiles++
      for(const key of req.passes){
        const a=full.layers[key],b=tile.layers[key],stride=a.length/n
        for(let y=0;y<tile.height;y++){
          const size=tile.width*stride,i=((tile.y+y)*width+tile.x)*stride
          const exact=Buffer.compare(Buffer.from(a.buffer,i*a.BYTES_PER_ELEMENT,size*a.BYTES_PER_ELEMENT),
            Buffer.from(b.buffer,y*size*b.BYTES_PER_ELEMENT,size*b.BYTES_PER_ELEMENT))
          assert.equal(exact,0,[key,width,tile.x,tile.y,y].join('/'))
        }
      }
    }
    times.push(Math.round(performance.now()-start))
  }
  console.log(JSON.stringify({width,height,referenceWidth:settings.referenceWidth,singleMs,tileWithComparisonMs:times,
    tiles,peakTile,oneShotBytes:full.bufferBytes,inputBytes:n*25,maxRSSKiB:process.resourceUsage().maxRSS,hashes}))
}
for(const [w,h] of dimensions){
  if(process.argv[2]&&process.argv[2]!==String(w))continue
  test(w,h)
  global.gc?.()
}
