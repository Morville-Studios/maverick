import assert from 'node:assert/strict'
import test from 'node:test'
import {createHash} from 'node:crypto'
import {encodeGLB,testGLB} from './glb-fixture.js'
import {inkPens,inkPasses,inkPresets,strokePressure,illustrate,composeInk,inkTiles,
  resolveInk,readInkAsset,inkGuides,inkCreases,captureInkFrame} from '../dist/ink14/index.js'

function fixture(width=48,height=24){
  const n=width*height,normal=new Float32Array(n*3)
  for(let i=2;i<n*3;i+=3)normal[i]=1
  return {frameId:'f',projection:'main',width,height,normal,
    alpha:new Uint8Array(n).fill(255),depth:new Float32Array(n).fill(3),objectId:new Uint32Array(n).fill(7),
    beauty:new Uint8Array(n*4).fill(175)}
}
const hash=out=>createHash('sha256').update(out).digest('hex')
const line=(f,settings={},strokes=[])=>illustrate(f,{settings,passes:['line'],strokes}).layers.line
const all=f=>illustrate(f,{passes:inkPasses})

test('INK-07 diagonal coverage against an independent 64 by 64 reference',t=>{
  const f=fixture(32,24)
  const path={points:[[0,0],[32,24]],objectId:7,pen:'technical'}
  for(const width of [1,2,4]){
    const truth=new Float64Array(f.width*f.height)
    for(let x=8;x<24;x++)for(let y=0;y<24;y++){
      let count=0
      for(let v=0;v<64;v++)for(let u=0;u<64;u++){
        const distance=Math.abs(4*(y+(v+.5)/64)-3*(x+(u+.5)/64))/5
        if(distance<=width/2)count++
      }
      truth[y*32+x]=count/4096
    }
    let previous=Infinity
    for(const samples of [1,2,4]){
      const pixels=line(f,{samples},[{...path,width}])
      let sum=0,max=0,spread=0
      for(let x=8;x<24;x++){
        let measured=0
        for(let y=0;y<24;y++){
          const i=y*32+x,value=pixels[i]/255
          measured+=value*4/5
          const error=Math.abs(value-truth[i])
          sum+=error
          max=Math.max(max,error)
        }
        spread=Math.max(spread,Math.abs(measured-width))
      }
      t.diagnostic(JSON.stringify({width,samples,mean:sum/(16*24),max,spread}))
      assert(spread<=.5)
      assert(sum<previous)
      previous=sum
    }
  }
})

test('INK-01 visible edges ignore seams, texture and grouped interiors, with explicit suppression',()=>{
  const f=fixture()
  for(let i=0;i<48;i++)f.beauty[i*4]=i%2?255:0
  assert(!line(f).some(Boolean))
  f.materialId=new Uint32Array(f.alpha.length)
  f.materialId.fill(1,48*8)
  assert(!line(f).some(Boolean))
  assert(line(f,{materials:true}).some(Boolean))
  f.depth.fill(5,48*8)
  assert(line(f)[48*7]===255&&line(f)[48*8]===0)
  f.guides={group:new Uint32Array(f.alpha.length).fill(1)}
  assert(!line(f).some(Boolean))
  f.alpha.fill(0,48*8)
  assert.equal(line(f)[48*7],255)
  f.guides={suppress:new Uint8Array(f.alpha.length).fill(255)}
  assert(!line(f).some(Boolean))
  const g=fixture()
  for(let i=4;i<8;i++)g.normal.set([1,0,0],3*i)
  assert(line(g).some(Boolean))
  assert(!line(g,{crease:Math.PI,curvature:Math.PI}).some(Boolean))
})

test('INK-01/06 integrated widths, directional pressure, asymmetric taper and depth/object visibility',()=>{
  const f=fixture(),path={points:[[2,12],[46,12]],objectId:7}
  for(const width of [1,2,4])for(const samples of [1,2,4]){
    const drawn=line(f,{samples},[{...path,width}])
    const actual=drawn.reduce((n,v,i)=>n+(i%48===24?v/255:0),0)
    assert(Math.abs(actual-width)<=.5)
  }
  for(const pen of inkPens){
    for(const t of [0,.25,.5,.75,1])assert(strokePressure(pen,t)>0)
    assert.deepEqual(line(f,{pen}),line(f,{pen}))
  }
  const taper={...path,taper:[.5,0],width:4}
  const a=line(f,{},[taper]),b=line(f,{},[{...taper,points:path.points.slice().reverse()}])
  assert(a[48*12+3]<b[48*12+3])
  assert(!line(f,{},[{...path,depth:[4,4]}]).some(Boolean))
  f.objectId.fill(9)
  assert(!line(f,{},[path]).some(Boolean))
})

test('INK-06 five pressure stations on straight, curved and foreshortened paths',t=>{
  const f=fixture(134,26),stations=[0,.25,.5,.75,1]
  const straight=[[2.5,12.5],[130.5,12.5]]
  const curve=Array.from({length:129},(_,i)=>[2.5+i,12.5+2*Math.cos(Math.PI*i/32)])
  // Quarter-wave boundaries have horizontal tangents and identical spacing
  // along this path. Seed 2 puts the dry gaps between the measuring stations.
  let peak=0,checked=0
  for(const pen of inkPens)for(const width of [1,2,4])for(const kind of ['straight','curve','receding']){
    const pressure=stations.map(v=>strokePressure(pen,v)*(kind==='receding'?1-.4*v:1))
    const p={objectId:7,pen,width,points:kind==='curve'?curve:straight,pressure:kind==='receding'?pressure:undefined}
    const pass=pen==='white'?'highlight':'line'
    const draw=()=>illustrate(f,{strokes:[p],settings:{samples:4,seed:2},passes:[pass]}).layers[pass]
    const pixels=draw()
    assert.deepEqual(draw(),pixels)
    const column=x=>pixels.reduce((n,v,i)=>n+(i%f.width===x?v/255:0),0)
    for(const [i,v] of pressure.entries()){
      const miss=Math.abs(column(2+32*i)-width*v)
      assert(miss<=.5,[kind,pen,width,i,miss].join('/'))
      peak=Math.max(peak,miss)
      checked++
    }
    if(kind==='straight'){
      const gaps=Array.from({length:129},(_,i)=>column(2+i)).filter(x=>!x)
      assert.equal(gaps.length>0,pen==='dry')
    }
  }
  t.diagnostic(JSON.stringify({checked,peak}))
})

test('INK-02 thresholds, band count, highlights and reserved whites protect fine marks',()=>{
  const f=fixture(256,1)
  for(let i=0;i<256;i++)f.beauty.fill(i,i*4,i*4+3)
  for(const threshold of [.25,.5,.75]){
    const {shadow,final}=illustrate(f,{settings:{threshold},passes:['final','shadow']}).layers
    assert.equal(shadow.filter(Boolean).length,256*threshold)
    assert(final.every(v=>v===0||v===255))
  }
  for(const bands of [2,4,8,16]){
    const settings={fill:'gray',bands,binary:false,highlight:1}
    assert.equal(new Set(illustrate(f,{settings,passes:['flat']}).layers.flat).size,bands)
  }
  f.guides={reserve:new Uint8Array(256).fill(255),mark:new Uint8Array(256)}
  f.guides.mark[11]=255
  const measure=()=>{
    const {line,shadow,tone,final}=illustrate(f,{settings:{preset:'manga'},passes:inkPasses}).layers
    assert.equal(line[11],255)
    assert.equal(final[44],0)
    assert(!shadow.some(Boolean)&&!tone.some(Boolean))
    assert.equal(final[4],255)
  }
  measure()
  f.guides.mark[11]=0
  assert.throws(measure)
  f.guides.mark[11]=255
  f.guides.reserve.fill(0)
  assert.throws(measure)
})

test('INK-02/05 transparent coverage is applied once over dark and light mattes',()=>{
  const f=fixture(3,1)
  f.alpha.set([0,128,255])
  f.guides={mark:Uint8Array.of(255,255,255)}
  const settings={width:0,interior:0,ink:0x4070c0,binary:false}
  const clear=illustrate(f,{settings:{...settings,background:'transparent'},passes:inkPasses})
  const pixels=clear.layers.final
  assert.deepEqual([...clear.layers.line],[0,255,255])
  assert.deepEqual([...pixels],[0,0,0,0,64,112,192,128,64,112,192,255])
  const paper=illustrate(f,{settings}).layers.final
  for(const matte of [0,255]){
    for(let i=0;i<3;i++)for(let c=0;c<3;c++){
      const a=pixels[i*4+3]/255
      const actual=Math.round(matte*(1-a)+pixels[i*4+c]*a)
      assert.equal(actual,Math.round(matte*(1-a)+[64,112,192][c]*a))
      if(matte===255)assert.equal(actual,paper[4*i+c])
    }
  }
})

test('INK-03 calibrated dot areas, monotonic density, minification and surface anchoring',()=>{
  const f=fixture(96,96)
  for(const pattern of ['dots','halftone'])for(const angle of [0,.53]){
    let prior=0
    for(const density of [.1,.5,.9]){
      const settings={pattern,angle,pitch:12,samples:4,density,shadeResponse:0}
      const {tone}=illustrate(f,{settings,passes:['tone']}).layers
      const mean=tone.reduce((a,b)=>a+b,0)/(255*tone.length)
      assert(mean>prior&&Math.abs(mean-density)<=.02,pattern+' '+mean)
      prior=mean
    }
  }
  const settings={pattern:'stippling',anchor:'surface',shadeResponse:0}
  const tone=()=>illustrate(f,{settings,passes:['tone']}).layers.tone
  const original=tone()
  f.guides={surface:Float32Array.from({length:96*96*2},(_,i)=>i%2?Math.floor(i/192)+.5:(i/2)%96+.5)}
  assert.deepEqual(tone(),original)
  for(let i=0;i<f.guides.surface.length;i++)f.guides.surface[i]*=12
  assert.equal(tone()[100],128)
})

test('INK-03 surface sampling does not borrow UVs across group, lock or material boundaries',()=>{
  for(const boundary of ['group','lock','materialId'])for(const step of [1,8]){
    const f=fixture(8,8),k=27
    const surface=Float32Array.from({length:128},(_,i)=>i%2?Math.floor(i/16)+.5:(i/2)%8+.5)
    f.guides={surface,group:new Uint32Array(64).fill(1),lock:new Int32Array(64).fill(1)}
    f.materialId=new Uint32Array(64).fill(1)
    const ids=boundary==='materialId'?f.materialId:f.guides[boundary]
    ids[k+step]=boundary==='lock'?-1:2
    const sample=()=>{
      const settings={anchor:'surface',pattern:'dots',pitch:8,angle:0,hatch:'cross',shadeResponse:0}
      const {tone,hatch}=illustrate(f,{settings,passes:['tone','hatch']}).layers
      return [tone[k],hatch[k]]
    }
    const expected=sample()
    surface[2*(k+step)]+=100
    assert.deepEqual(sample(),expected,boundary+' step '+step)
  }
})

test('INK-05–07 all styles and layers, alpha, tile direction, cancellation and budgets',()=>{
  const f=fixture(67,59)
  f.alpha[0]=0;f.alpha[1]=128;f.materialId=new Uint32Array(f.alpha.length).fill(4)
  const distinct=new Set()
  for(const preset of inkPresets){
    const settings=resolveInk({preset,background:'transparent'})
    assert.deepEqual(resolveInk(JSON.parse(JSON.stringify(settings))),settings)
    const req={settings,passes:inkPasses,strokes:[{points:[[2,3],[32,42],[60,15]],objectId:7}]}
    const result=illustrate(f,req),planes=result.layers
    distinct.add(hash(planes.final))
    assert.deepEqual(composeInk(result),planes.final)
    assert.equal(planes.final[7],128)
    assert.deepEqual([...planes.final.subarray(0,4)],[0,0,0,0])
    for(const reverse of [false,true]){
      for(const tile of inkTiles(f,req,25,17,reverse))for(const pass of inkPasses){
        const stride=planes[pass].length/f.alpha.length
        for(let y=0;y<tile.height;y++){
          const first=((tile.y+y)*f.width+tile.x)*stride,k=y*tile.width*stride
          assert.deepEqual(tile.layers[pass].subarray(k,k+tile.width*stride),planes[pass].subarray(first,first+tile.width*stride))
        }
      }
    }
  }
  assert.equal(distinct.size,7)
  const selected=illustrate(f,{passes:['alpha']})
  assert.equal(selected.bufferBytes,f.alpha.length)
  assert.deepEqual(Object.keys(selected.layers),['alpha'])
  const abort=new AbortController(),tiles=inkTiles(f,{signal:abort.signal},29,15)
  const first=tiles.next().value
  abort.abort()
  assert.throws(()=>tiles.next(),/abort/i)
  assert.deepEqual(illustrate(f,{},first).layers.final,first.layers.final)
  assert.throws(()=>illustrate(f,{maxBytes:1}),/budget/)
  assert.throws(()=>illustrate({...f,width:80000}),RangeError)
  assert.throws(()=>resolveInk({pitch:0}),RangeError)
})

test('INK-08 deterministic overlap, animated masks, movement, changing light and cuts across 120 samples',()=>{
  const sample=t=>{
    const f=fixture(31,20)
    const phase=Math.sin(t*.08),cut=t>=60?4:0
    f.depth.fill(2+phase)
    f.beauty.fill(Math.round(120+45*phase))
    const dx=6+cut+Math.round(phase*4)
    for(let y=0;y<20;y++){
      f.alpha.fill(0,y*31,y*31+dx)
      f.objectId.fill(11,y*31+16,y*31+19)
    }
    f.guides={surface:Float32Array.from({length:1240},(_,i)=>i%2?Math.floor(i/62):(i/2)%31-dx)}
    const strokes=[{objectId:7,points:[[dx+1,10],[14,11+phase],[22,11]]}]
    const {layers}=illustrate(f,{settings:{preset:'detailed',anchor:'surface'},passes:inkPasses,strokes})
    assert.equal(layers.line.findIndex(Boolean),dx)
    return hash(layers.final)
  }
  const expected=Array.from({length:120},(_,i)=>sample(i))
  assert(new Set(expected).size>20)
  for(const index of [i=>119-i,i=>(i*29)%120,()=>44])for(let i=0;i<120;i++)assert.equal(sample(index(i)),expected[index(i)])
})

test('INK-05 camera bank registration and source packing, without inventing material IDs',()=>{
  const bank={capture(_f,_v,pass){
    const pixels={beauty:[100,50,25,255],id:[1,2,3,255],depth:[128,0,0,0],alpha:[128,128,128,255],normal:[128,128,255,255],shadow:[0,0,0,255]}
    return {width:1,height:1,rgba:Uint8Array.from(pixels[pass])}
  }}
  const got=captureInkFrame(bank,{camera:{near:1,far:3}},[{}],'panel')
  assert.equal(got.depth[0],1.5)
  assert.equal(got.objectId[0],0x010203)
  assert.equal(got.alpha[0],128)
  assert.deepEqual(all(got).unsupported,['materialId'])
  assert.throws(()=>captureInkFrame(bank,{camera:{}},[{}],'f',{feeds:[{}]}))
  const environment={}
  environment.owner=environment
  const projection=settings=>captureInkFrame(bank,{camera:{near:1,far:3}},[{settings,environment}],'panel').projection
  assert.equal(projection({saturation:0}),got.projection)
  assert.notEqual(projection({roll:1}),got.projection)
  assert.throws(()=>projection({distortion:.12}),/distortion/)
})

function tagged(version=1,value=8192,extra={},sameNames=false){
  const source=testGLB(),v=new DataView(source),size=v.getUint32(12,true)
  const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(source,20,size)))
  const bin=new Uint8Array(60)
  bin.set(new Uint8Array(source,28+size))
  doc.buffers[0].byteLength=60
  const p=doc.meshes[0].primitives[0]
  for(const [i,name] of ['_AVA_INK','_AVA_CREASE'].entries()){
    p.attributes[name]=i+1
    const byteOffset=36+12*i
    doc.bufferViews.push({buffer:0,byteOffset,byteLength:12})
    doc.accessors.push({componentType:5126,count:3,type:'SCALAR',bufferView:i+1})
    new Float32Array(bin.buffer,byteOffset,3).set(i?[1,1,-1]:[value,value,value])
  }
  const keys='face eyes lids brows lashes nose lips teeth interior hair hands fingers clothing folds seams accessories'.split(' ')
  p.extras={avatariumInk:{version,visibleOnly:true,role:'folds',profile:'clean',creaseVersion:1,hair:'groupSilhouette',
    highlights:'grouped',cloth:'silhouetteAndMajorFolds',ignore:['topology','uv','hairCard','hidden'],
    emphasis:Object.fromEntries(keys.map(k=>[k,'auto'])),...extra}}
  if(sameNames){
    doc.materials=[{name:'repeat'},{name:'repeat'}]
    p.material=0
    doc.meshes.push(structuredClone(doc.meshes[0]))
    doc.meshes[1].primitives[0].material=1
    doc.nodes.push({name:'other',mesh:1})
    doc.scenes[0].nodes.push(1)
  }
  return encodeGLB(doc,bin)
}
test('INK-04 versioned GLB masks, signed adjacency, invalid rows and instance isolation',async()=>{
  assert.equal((await readInkAsset(testGLB())).bindings.length,0)
  assert.equal((await readInkAsset(tagged(2))).diagnostics.length,1)
  const future=await readInkAsset(tagged(1,8192,{guidePolicyVersion:2,guideVersion:1}))
  assert.equal(future.diagnostics.length,1)
  assert.equal(future.bindings[0].crease[0],1)
  assert.equal(future.bindings[0].guide,undefined)
  await assert.rejects(()=>readInkAsset(tagged(1,8192,{guidePolicyVersion:1})),/policy/)
  await assert.rejects(()=>readInkAsset(tagged(1,1)),/mask/)
  const {bindings:[b]}=await readInkAsset(tagged())
  const {bindings:[first,second]}=await readInkAsset(tagged(1,8192,{},true))
  assert.notEqual(first.id,second.id)
  assert.notEqual(first.material,second.material)
  assert.equal(first.maskId,second.maskId)
  assert.deepEqual(inkCreases(b,[0,1,2]),[[0,1,1]])
  const rows=Int32Array.from([0,1,-1])
  assert.deepEqual([...inkGuides(b,rows,{folds:'suppress'}).suppress],[255,255,0])
  assert.deepEqual([...inkGuides(b,rows).suppress],[0,0,0])
  assert.throws(()=>inkGuides(b,new Int32Array([3])),/row/)
})

test('INK-04 guide emphasis respects suppressed parents and specific region overrides',()=>{
  const b={role:'eyes',profile:'clean',emphasis:{eyes:'suppress',iris:'emphasize'},
    mask:Float32Array.of(2),guide:Float32Array.of(1)}
  assert.equal(inkGuides(b,Int32Array.of(0)).suppress[0],255)
  assert.equal(inkGuides(b,Int32Array.of(0),{eyes:'auto'}).suppress[0],0)
  const skin={role:'skin',profile:'clean',emphasis:{hands:'suppress',fingers:'emphasize'},
    mask:Float32Array.of(1024,3072)}
  assert.deepEqual([...inkGuides(skin,Int32Array.of(0,1)).suppress],[255,0])
})

test('INK-04 signed locks suppress companion fibers, missing parents and mere label transitions',()=>{
  const binding={role:'hair',profile:'detailed',emphasis:{},mask:new Float32Array(6).fill(512),
    hairGroup:Float32Array.of(42,-42,5,-5,0,-3),band:Float32Array.of(.5,0,1,0,0,0)}
  const rows=Int32Array.of(0,1,2,3,4,5,-1)
  const guides=inkGuides(binding,rows,{},19)
  assert.deepEqual([...guides.lock],[42,-42,5,-5,0,0,0])
  assert.deepEqual([...guides.group],[19,19,19,19,19,19,0])
  assert.deepEqual([...guides.white],[128,0,255,0,0,0,0])
  const separate=inkGuides(binding,rows,{hair:'suppress'},20)
  assert.equal(separate.group[0],20)
  assert(!separate.white.some(Boolean)&&!guides.suppress.some(Boolean))
  const f=fixture(2,1)
  const layer=(a,b)=>{f.guides=inkGuides(binding,Int32Array.of(a,b));return line(f)}
  assert(!layer(0,2).some(Boolean))
  f.depth[1]=6
  for(const pair of [[0,1],[1,2],[0,3],[0,4],[0,5]])assert(!layer(...pair).some(Boolean))
  assert.deepEqual([...layer(0,2)],[255,0])
  f.alpha[1]=0
  assert.deepEqual([...layer(0,1)],[255,0])
  assert.throws(()=>line({...f,guides:{lock:new Int32Array(2)}}),/guide/)
})

test('INK-02 strict monochrome is applied after alpha and unused stroke buffers cost zero',()=>{
  const f=fixture(256,1)
  f.beauty.fill(0)
  for(let i=0;i<256;i++)f.alpha[i]=i
  const binary=illustrate(f,{maxBytes:5*256})
  assert.equal(binary.bufferBytes,5*256)
  for(let i=0;i<256;i++)assert.equal(binary.layers.final[4*i],i<128?255:0)
  assert.deepEqual(binary.layers.final,composeInk(all(f)))
  const white=illustrate(f,{settings:{pen:'white'},maxBytes:5*256})
  assert.equal(white.bufferBytes,5*256)
  const mixed={settings:{pen:'white'},strokes:[{objectId:7,pen:'g',points:[[0,0],[32,0]]}]}
  assert.throws(()=>illustrate(f,{...mixed,maxBytes:5*256}),/budget/)
  assert.equal(illustrate(f,mixed).bufferBytes,6*256)
  assert.equal(illustrate(f,{passes:['alpha'],strokes:mixed.strokes}).bufferBytes,256)
})

test('INK-04 projected V follows deformed UVs, excluding seams, missing rows and caps',()=>{
  const b={role:'hair',profile:'clean',emphasis:{},mask:Float32Array.of(512,512),
    hairGroup:Float32Array.of(1,-1),flow:'TEXCOORD_0.v+'}
  const rows=new Int32Array(4)
  const get=(values)=>inkGuides(b,rows,{},9,{width:2,uv:Float32Array.from(values)})
  assert(get([0,0,1,0,0,1,1,1]).flow.every(v=>Math.abs(v-Math.PI/2)<1e-6))
  assert(get([0,0,1,0,0,-1,1,-1]).flow.every(v=>Math.abs(v+Math.PI/2)<1e-6))
  const uv=Float32Array.of(0,0,0,1,1,0,1,1)
  assert(inkGuides(b,rows,{},9,{width:2,uv}).flow.every(v=>v===0))
  assert(inkGuides(b,rows,{},9,{width:2,uv,anchor:'surface'}).flow.every(v=>Math.abs(v-Math.PI/2)<1e-6))
  assert(get([0,0,1,0,0,0,1,0]).flow.every(v=>v===0))
  rows.set([0,1,0,1])
  assert(get([0,0,1,0,0,1,1,1]).flow.every(v=>v===0))
  rows.set([0,0,-1,-1])
  assert(get([0,0,1,0,0,1,1,1]).flow.every(v=>v===0))
  assert.throws(()=>get([1,2]),/UV/)
})
