// Generate matched diagnostic captures from compare-garments.mjs. Keep all
// input and output under the private test copy. No actor assets ship in npm.
import {build} from 'vite'
import {readFileSync, writeFileSync, realpathSync, mkdtempSync} from 'node:fs'
import {join,sep} from 'node:path'
import {execFileSync} from 'node:child_process'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

const root=realpathSync('.')
assert(root.split(sep).includes('.artifacts'))
const dir=mkdtempSync(join(root,'.artifacts','matched-'))
const entry=join(dir,'draw.js')
const qa=join(root,'.artifacts','qa')
for(const flag of process.argv.slice(2)){
  assert(['--local-folds','--wide-step','--split-top','--cel'].includes(flag),'Unknown flag '+flag)
}
const local=process.argv.includes('--local-folds')
const wide=process.argv.includes('--wide-step')
const split=process.argv.includes('--split-top')
const style=process.argv.includes('--cel')?'cel':'material'
if(split)assert(!local&&!wide,'Use --split-top alone to compare the full split trial with native')
if(wide)assert(local)
const pair=split?['native','candidatelocalwidesplit']:wide?['candidatelocal','candidatelocalwide']:local?['candidate','candidatelocal']:['native','candidate']
const chrome=process.env.CHROME_BIN
assert(chrome,'Set CHROME_BIN to a Chromium headless executable')

// Keep the same perspective scale, palette, projection and lighting for both
// inputs. Compute normals from the final geometry using the public cage API.
writeFileSync(entry,`
import {createViewport} from '@morvillestudios/maverick/render3d'
import {GarmentCage3D} from '@morvillestudios/maverick/production'
const canvas=document.createElement('canvas'),view=createViewport(canvas)
view.resize(440,440,1)
const palette=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])
const colors=[[.63,.39,.22],[.03,.18,.31],[.46,.12,.09],[.34,.08,.05],[.09,.12,.12]]
const sheet=document.createElement('canvas')
sheet.width=1320
sheet.height=880
const ctx=sheet.getContext('2d')
for(const [row,model] of window.inputs.entries()){
  const parts=model.map((mesh,i)=>{
    const positions=new Float32Array(mesh.positions),indices=new Uint32Array(mesh.indices)
    const normals=new Float32Array(positions.length),n=positions.length/3
    const cage=new GarmentCage3D({positions,indices,maxPoints:8})
    cage.normals(positions,normals)
    cage.dispose()
    const weights=new Float32Array(n*4)
    for(let v=0;v<n;v++)weights[v*4]=1
    return {positions,indices,normals,weights,uvs:new Float32Array(n*2),joints:new Uint16Array(n*4),color:colors[i]}
  })
  const live={palette,parts,style:'${style}'}
  for(const [column,position] of [[0,.49,1.55],[1.9,.49,-.32],[0,.49,-2.19]].entries()){
    const camera={kind:'perspective',position,target:[0,.39,-.32],fov:.94}
    const stats=view.render({camera,nodes:[],live,ambient:1.15,sun:{position:[3,6,3],intensity:2.2}})
    if(!stats.triangles)throw Error('No mesh drawn')
    ctx.drawImage(canvas,440*column,440*row)
  }
}
view.dispose()
const changes=[]
for(let col=0;col<3;col++){
  const masks=[0,1].map(row=>{
    const pixels=new Uint32Array(ctx.getImageData(440*col,440*row,440,440).data.buffer)
    let visible=0
    for(let i=0;i<pixels.length;i++){
      if(pixels[i]===pixels[0])continue
      if(i<440||i>=439*440||i%440===0||i%440===439)throw Error('Cropped garment')
      visible++
    }
    if(visible<1000)throw Error('Empty garment')
    return pixels
  })
  let outline=0,union=0,shared=0,error=0
  const [a,b]=masks
  for(let i=0;i<a.length;i++){
    const front=a[i]!==a[0],back=b[i]!==b[0]
    if(front||back)union++
    if(front!==back)outline++
    if(front&&back){
      shared++
      for(const shift of [0,8,16])error+=Math.abs((a[i]>>>shift&255)-(b[i]>>>shift&255))
    }
  }
  if(!shared)throw Error('Disjoint views')
  changes.push({outline,union,shared,meanRGB:error/(3*shared)})
}
document.body.textContent=sheet.toDataURL()+' '+JSON.stringify(changes)
`)
await build({root:dir,configFile:false,logLevel:'error',build:{lib:{entry,formats:['iife'],name:'Capture',fileName:()=>'draw.js'}}})
const html=join(dir,'index.html')
for(const tick of [33,34,37,39]){
  const inputs=pair.map(tag=>JSON.parse(readFileSync(join(qa,tag+'-cold-'+tick+'.json'))))
  assert.deepEqual(inputs[0].map(m=>m.indices),inputs[1].map(m=>m.indices))
  assert.deepEqual(inputs[0].map(m=>m.name),inputs[1].map(m=>m.name))
  assert.deepEqual(inputs[0][0].positions,inputs[1][0].positions,'Different posed body')
  assert.deepEqual(inputs[0].map(m=>m.rest),inputs[1].map(m=>m.rest),'Different rest shape')
  writeFileSync(html,'<!doctype html><body><script>window.inputs='+JSON.stringify(inputs).replaceAll('<','\\u003c')+'</script><script src="dist/draw.js"></script>')
  const dom=execFileSync(chrome,['--headless=new','--enable-unsafe-swiftshader','--use-angle=swiftshader',
    '--user-data-dir='+join(dir,'profile'),'--dump-dom',pathToFileURL(html).href],
    {encoding:'utf8',maxBuffer:12e6,stdio:['ignore','pipe','pipe'],timeout:60000})
  const png=dom.match(/<body>data:image\/png;base64,([A-Za-z0-9+/=]+)/)
  assert(png,'Missing, empty or clipped capture for '+tick)
  const changes=JSON.parse(dom.slice(dom.indexOf(png[0])+png[0].length).split('</body>')[0])
  assert.equal(changes.length,3)
  const panels=inputs[0].slice(1).map(({positions:p,name},index)=>{
    const q=inputs[1][index+1].positions
    assert(p.length>0&&p.length%3===0&&q.length===p.length)
    const distances=[]
    for(let i=0;i<p.length;i+=3){
      const mm=1000*Math.hypot(q[i]-p[i],q[i+1]-p[i+1],q[i+2]-p[i+2])
      assert(Number.isFinite(mm))
      distances.push(mm)
    }
    distances.sort((a,b)=>a-b)
    const rank=fraction=>distances[Math.ceil(distances.length*fraction)-1]
    return {name,medianMM:rank(.5),p95MM:rank(.95),maxMM:rank(1)}
  })
  console.log(JSON.stringify({tick,pair,style,changes,panels}))
  writeFileSync(join(qa,(split?'split-top-':wide?'wide-step-':local?'local-folds-':'fall-')+(style==='cel'?'cel-':'')+tick+'.png'),Buffer.from(png[1],'base64'))
}
