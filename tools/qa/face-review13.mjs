import {closeServer} from './with-test-browser.mjs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {createRequire} from 'node:module'
import {serve} from '../../packages/render3d/server.mjs'

const recovery=process.argv.includes('--loss')
const lighting=process.argv.includes('--lighting')
const [app,model,study,output,expectedHash]=process.argv.slice(2).filter(a=>!a.startsWith('--'))
const root=resolve(app,'node_modules/@morvillestudios/maverick')
const read=file=>JSON.parse(readFileSync(file))
const version=read(root+'/package.json').version
const hash=createHash('sha256').update(readFileSync(model)).digest('hex')
assert.equal(hash,expectedHash??'8c25094ad5e851f50c0404605c191a1b5d039f85a6390970bfdf9414bbca153d')
const inputs=[]
for(const name of ['raw','corners','round','side']){
  const dir=resolve(study,'chorus24'+name)
  const poses=read(dir+'/samples.json'),camera=read(dir+'/mouth/camera.json')
  const weights=read(dir+'/mouth/weights.json')
  assert.equal(poses.length,480)
  for(const i of [302,303,304,316,352,392,393,394,352,316]){
    const [frame,...target]=camera[i]
    assert.equal(frame,3840+i)
    assert.equal(weights[i][0],frame)
    assert(weights[i].slice(1,4).every(x=>Math.abs(x-poses[i].jawOpen)<1e-6))
    inputs.push({name,frame,target,pose:poses[i]})
  }
}
process.env.MAVERICK_RENDERER_DIST=root+'/dist/render3d'
process.env.MAVERICK_SPEECH_FIXTURE=resolve(model)
const {chromium}=createRequire(import.meta.url)('playwright')
const {server,url}=await serve()
let browser,context
try{
  browser=await chromium.launch({channel:'msedge',headless:true})
  context=await browser.newContext()
  const page=await context.newPage()
  await page.goto(url+'delivery')
  const capture=async interrupt=>page.evaluate(async ({inputs,reframe,interrupt,lighting})=>{
    const {createViewport}=await import('@morvillestudios/maverick/render3d')
    const {createCameraBank}=await import('@morvillestudios/maverick/cinematic')
    const {FrameProfiler3D}=await import('@morvillestudios/maverick/production')
    const canvas=document.createElement('canvas'),view=createViewport(canvas,{studio:true})
    const gl=canvas.getContext('webgl2')
    const gpu=gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
    let bank,meter
    const rows=[],controls=[]
    try{
      view.resize(960,540,1)
      const data=await (await fetch('/speech.glb')).arrayBuffer()
      const info=await view.loadGLB('model',data)
      const jawMeshes=info.meshes.filter(m=>m.morphs.includes('jawOpen')).length
      if(jawMeshes<3)throw Error('Incompatible jaw fixture')
      if(reframe){
        view.render({camera:{kind:'perspective',position:[0,1,3],target:[0,1,0],fov:.8},
          actors:[{asset:'model',id:'lead'}],nodes:[]})
        const {eye_l:left,eye_r:right}=view.joints('lead')
        const origin=left.map((n,i)=>(n+right[i])/2+[0,-.06,.02][i])
        const shift=origin.map((n,i)=>n-inputs[0].target[i])
        for(const entry of inputs)entry.target=entry.target.map((v,i)=>v+shift[i])
      }
      bank=createCameraBank(view)
      meter=new FrameProfiler3D(view,100)
      for(const {frame,name,target,pose} of inputs){
        const position=[target[0],target[1],target[2]+.54]
        const camera={position,target,kind:'perspective',fov:2*Math.atan(20.25/330)}
        const actor={asset:'model',id:'lead',morphs:pose,inspectMorphs:true}
        const scene={actors:[actor],nodes:[],camera,ambient:.85,background:0x0a0923,
          sun:{position:[2.5,4,4.8],intensity:1.75,shadows:true}}
        const lights=[{position:[-1,2.1,-.75],color:0x569fff,intensity:6.2},
          {position:[1.05,1.75,-.8],color:0xff398a,intensity:3.3}]
          .map(light=>({...light,kind:'point',distance:6,decay:2}))
        const panel={...camera,id:'scene',rect:[0,0,1,1],look:'realistic',lights,
          settings:{focalLength:165,sensorHeight:20.25,look:'realistic',bloom:.16}}
        bank.resetHistory()
        if(interrupt&&frame===4192&&name==='side'){
          const loss=gl.getExtension('WEBGL_lose_context')
          if(!loss)throw Error('Cannot exercise loss')
          loss.loseContext()
          if(!gl.isContextLost())throw Error('Loss injection failed')
          let rejected=false
          try{bank.capture(scene,[panel])}catch{rejected=true}
          if(!rejected)throw Error('Accepted an interrupted frame')
          return {gpu,rows,interrupted:frame}
        }
        const start=performance.now()
        const {rgba}=bank.capture(scene,[panel])
        const ms=performance.now()-start
        const weights=view.readMorphs('lead').filter(r=>Object.hasOwn(pose,r.target))
        if(weights.filter(r=>r.target==='jawOpen').length!==jawMeshes||
          weights.some(r=>r.conflict||Math.abs(r.final-pose[r.target])>1e-6))throw Error('Mismatch '+name+frame)
        const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',rgba)),b=>b.toString(16).padStart(2,'0')).join('')
        rows.push({name,frame,target,ms,digest,weights:weights.map(r=>[r.meshName,r.target,r.final,r.conflict])})
        if(lighting&&name==='side'&&[4156,4192].includes(frame)&&controls.length<2){
          const ids=bank.capture(scene,[panel],'id')
          const teeth=Object.keys(ids.labels).filter(k=>/teeth/i.test(ids.labels[k])).map(Number)
          if(!teeth.length)throw Error('Dental mesh ID missing')
          const offsets=[]
          for(let i=0;i<ids.rgba.length;i+=4){
            const key=(ids.rgba[i]<<16)|(ids.rgba[i+1]<<8)|ids.rgba[i+2]
            if(teeth.includes(key))offsets.push(i)
          }
          function measure(bytes){
            let sum=0,peak=0
            for(const i of offsets){
              const v=(bytes[i]+bytes[i+1]+bytes[i+2])/3
              peak=Math.max(peak,v)
              sum+=v
            }
            return offsets.length?[sum/offsets.length,peak]:null
          }
          const record={frame,pixels:offsets.length,base:measure(rgba)}
          for(const [key,state,view] of [
            ['noShadow',{...scene,sun:{...scene.sun,shadows:false}},panel],
            ['noSun',{...scene,sun:{...scene.sun,intensity:0}},panel],
            ['noAmbient',{...scene,ambient:0},panel],
            ['noPoints',scene,{...panel,lights:[]}],
            ['noSkinNormals',scene,{...panel,surfaces:{bodySkin:{normalScale:0}}}]
          ]){
            bank.resetHistory()
            record[key]=measure(bank.capture(state,[view]).rgba)
          }
          controls.push(record)
        }
      }
      return {gpu,rows,controls,memory:meter.memory()}
    }finally{meter?.dispose();bank?.dispose();view.dispose()}
  },{inputs,reframe:!!expectedHash,interrupt,lighting})
  const result=await capture(false)
  let restart
  if(recovery){
    const prefix=await capture(true)
    assert.equal(prefix.interrupted,4192)
    assert.equal(prefix.rows.length,34)
    const resumed=await capture(false)
    const strip=({ms,...row})=>row
    for(const attempt of [prefix,resumed]){
      assert.equal(attempt.gpu,result.gpu)
      assert.deepEqual(attempt.rows.map(strip),result.rows.slice(0,attempt.rows.length).map(strip))
    }
    assert.equal(resumed.rows.length,inputs.length)
    assert.deepEqual(resumed.memory,result.memory)
    restart={interrupted:prefix.interrupted,discarded:prefix.rows.length,verified:resumed.rows.length}
  }
  writeFileSync(output,JSON.stringify({version,hash,restart,...result}))
  console.log(version,result.rows.length,new Set(result.rows.map(r=>r.digest)).size,result.memory)
}finally{
  try{await context?.close()}finally{
    try{await browser?.close()}finally{await closeServer(server)}
  }
}
