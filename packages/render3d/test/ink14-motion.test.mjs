import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import test from 'node:test'
import {illustrate,inkPasses} from '../dist/ink14/index.js'

// Analytic motion isolates the rasterizer from animation sampling and from any
// character design. Track one moving boundary per row at pixel centers.
const width=40,height=20,n=width*height
const cases=['pan','zoom','rotation','turn','walk','blink','speech','expression','locks','fold','light','cut','occlusion']
function sample(kind,t) {
  const phase=t*Math.PI/60,wave=Math.sin(phase)
  const f={width,height,frameId:String(t),projection:'ortho',
    alpha:new Uint8Array(n),objectId:new Uint32Array(n),normal:new Float32Array(n*3),
    depth:new Float32Array(n),beauty:new Uint8Array(n*4),
    guides:{surface:new Float32Array(n*2)}}
  const expected=[]
  for(let y=0;y<height;y++){
    const v=y/height,hinge=Math.sin(v*Math.PI)
    const x0=10+({
      pan:t/8-6,zoom:v*6*wave,turn:(v-.5)*10*wave,walk:t/12+(y>10?3*Math.sin(phase*3):0),
      rotation:(y-10)*Math.tan(.45*wave),blink:y>4&&y<8?5*Math.max(0,1-Math.abs((t%60)-30)/6):0,
      speech:y>7&&y<14?3*Math.cos(4*phase):0,expression:3*hinge*wave,
      locks:v*5*Math.sin(v*6+phase),fold:4*Math.cos(v*10+phase),light:0,
      cut:t<60?wave*2:12+wave*3,occlusion:6*wave
    })[kind]
    expected.push(x0)
    for(let x=0;x<width;x++){
      const i=y*width+x
      const inFront=kind==='occlusion'&&x>=23&&x<28
      if(x+.5<x0)continue
      f.alpha[i]=255
      f.objectId[i]=inFront?2:1
      f.normal[i*3+2]=1
      f.depth[i]=inFront?1:3
      f.beauty.fill(kind==='light'?120+Math.round(wave*110):135,4*i,4*i+3)
      f.guides.surface[2*i]=x+.5-x0
      f.guides.surface[2*i+1]=y+.5
    }
  }
  const strokes=kind==='occlusion'?[{objectId:1,points:[[5,10],[34,10]],depth:[3,3]}]:[]
  const settings={preset:'manga',anchor:'surface',width:1,interior:0}
  const {layers}=illustrate(f,{settings,strokes,passes:inkPasses})
  const control=kind==='occlusion'&&illustrate(f,{settings,passes:['line']}).layers.line
  for(let y=0;y<height;y++){
    const row=layers.line.subarray(y*width,(y+1)*width)
    assert(Math.abs(row.findIndex(Boolean)+.5-expected[y])<=1,kind+' incorrect contour '+t+' row '+y)
    if(control){
      // The pen's own 1.08 px edge footprint extends inside the prop. No
      // hidden stroke may alter even those partially covered boundary pixels.
      assert.deepEqual(row.subarray(23,28),control.subarray(y*width+23,y*width+28))
      assert.equal(row[25],0)
    }
  }
  const digest=createHash('sha256')
  for(const plane of Object.values(layers))digest.update(plane)
  return digest.digest('hex')
}

test('INK-08 120 samples per motion, reverse, shuffled, cut and fixed repeat',()=>{
  for(const kind of cases){
    const frames=Array.from({length:120},(_,i)=>sample(kind,i))
    assert(new Set(frames).size>=5,kind+' inactive')
    for(let i=0;i<120;i++){
      for(const t of [119-i,(29*i)%120])assert.equal(sample(kind,t),frames[t],kind+' '+t)
    }
    // Keep the exhaustive offline sweep out of routine portable checks.
    const fixed=process.env.MAVERICK_INK_SWEEP==='1'?frames.keys():[61]
    for(const t of fixed)for(let i=0;i<12;i++)assert.equal(sample(kind,t),frames[t])
  }
})

test('INK-03 tones follow surface landmarks and stay fixed to the page in output space',()=>{
  const f={width,height,frameId:'a',projection:'ortho',
    alpha:new Uint8Array(n).fill(255),objectId:new Uint32Array(n).fill(1),normal:new Float32Array(n*3),
    depth:new Float32Array(n).fill(1),beauty:new Uint8Array(n*4).fill(152),
    guides:{surface:new Float32Array(n*2)}}
  const tone=anchor=>illustrate(f,{settings:{anchor,preset:'manga'},passes:['tone']}).layers.tone
  const page=tone('output')
  for(let offset=0;offset<10;offset++){
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const k=y*width+x
      f.guides.surface[2*k]=x+.5-offset
      f.guides.surface[2*k+1]=y+.5
    }
    assert.deepEqual(tone('output'),page)
    const moving=tone('surface')
    for(let y=0;y<height;y++)for(let x=offset;x<width;x++)
      assert.equal(moving[y*width+x],page[y*width+x-offset])
  }
})
