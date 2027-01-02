import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {join,resolve} from 'node:path'
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
import {serve} from '../../packages/render3d/server.mjs'

const [consumer,root]=process.argv.slice(2)
assert(consumer&&root,'Expected isolated install and private review root')
const modules=resolve(consumer,'node_modules')
const pkg=join(modules,'@morvillestudios/maverick')
const {version}=JSON.parse(await readFile(join(pkg,'package.json')))
assert(['1.2.1','2.0.0'].includes(version),'Expected the comparison packages')
const inspect=process.argv.includes('--inspect')
const jacket=process.argv.includes('--jacket')
const authored=process.argv.includes('--authored-only')
const trial=process.argv.find(a=>a.startsWith('--trial='))?.slice(8)
assert(!authored||(!jacket&&version==='2.0.0'),'Expected 2.0.0 Clean assets for authored cel')
assert(trial===undefined||(trial.trim()&&jacket),'Expected --jacket --trial=<GLB>')
for(const flag of process.argv.slice(4)){
  assert(['--jacket','--precise','--authored-only','--inspect'].includes(flag)||flag==='--trial='+trial,'Unknown flag '+flag)
}
assert(!jacket||!inspect,'Use --inspect for the Clean color review only')
const precise=process.argv.includes('--precise')
assert(!precise||version==='2.0.0')
process.env.MAVERICK_RENDERER_DIST=join(pkg,'dist/render3d')
const read=async(path,hash)=>{
  const bytes=await readFile(path)
  assert.equal(createHash('sha256').update(bytes).digest('hex'),hash)
  return bytes
}
const fixture=JSON.parse(await read(join(root,'ink-street-13/views12.json'),'2e2ce195bc7d8ddac9a68c227760cabb9f5e15306159db8a9c5d68a7a011f7ea'))
const files=['base1','trial1'].map(tag=>join(root,'ink-arc13-grouped-clean-'+tag,'wrapped/9a334e4b-60f5-40cc-9504-6089ff67b098.glb'))
const hashes=['5eeaa3d0826987d67d91d0335bb36b04df0b4e5089f8d934d1959cf8dfeea49e','bcee421c25d8a949d19414c5a08e0b7d3c58208e5ae7e0dd41733e1b4c581057']
let poses
if(jacket){
  const receipt=JSON.parse(await read(join(root,'ink-arc13-jacket-34/review.json'),'fb09d69a240879d720215d89f1791c49c4f4c522bdc8a536da736772381acd7d'))
  files.length=0
  files.push(join(root,'ink-street-13/control/9a334e4b-60f5-40cc-9504-6089ff67b098.glb'))
  if(trial)files.push(trial)
  hashes.splice(0,2,receipt.source,receipt.trial)
  poses=receipt.frames.filter(f=>f.name.endsWith('-control'))
  assert.equal(poses.length,21)
}
for(const [i,file] of files.entries())await read(file,hashes[i])
const {chromium}=createRequire(import.meta.url)('playwright')
const {server,url}=await serve(0,modules)
try{
  const looks=version==='2.0.0'?['cel','realistic','anime','ink','authored']:['cel','realistic','anime']
  for(const look of jacket?['jacket']:authored?['authored']:looks){
    const browser=await chromium.launch({channel:'msedge'})
    const timeout=setTimeout(()=>browser.close().catch(()=>{}),180000)
    try{
      const page=await browser.newPage()
      await page.goto(url+'delivery')
      await page.evaluate(()=>document.body.innerHTML='<input type=file multiple>')
      await page.locator('input').setInputFiles(files)
      const result=await page.evaluate(run,{look,scene:fixture.scene,settings:fixture.settings,shot:fixture.shots.find(s=>s.name==='laugh'),inspect,precise,poses})
      if(inspect){
        await mkdir('.artifacts/clean14',{recursive:true})
        await writeFile(`.artifacts/clean14/${version}-${look}${precise?'-precise':''}.png`,Buffer.from(result.preview.split(',')[1],'base64'),{flag:'wx'})
      }
      delete result.preview
      console.log(JSON.stringify({version,look,precise,inputs:hashes.slice(0,files.length),...result}))
      verify(look,result.frames)
    }finally{clearTimeout(timeout);await browser.close()}
  }
}finally{server.closeAllConnections();await new Promise(r=>server.close(r))}

function verify(look,frames){
  assert.equal(frames.length,jacket?21*files.length:10)
  const controls={cel:[2063,0,135],realistic:[31,188,5],anime:[129,34,1]}
  if(!jacket)for(const {crown,eye} of frames.slice(0,2)){
    if(!precise&&controls[look])assert.deepEqual([crown.bright,eye.dark,eye.bright],controls[look])
    if(look==='authored'){
      assert(crown.mean[0]>crown.mean[1]&&crown.mean[1]>crown.mean[2])
      assert(eye.dark>0&&eye.bright>0&&eye.bright<controls.cel[2])
    }
  }
  const returns=frames.filter(r=>r.pixels!==undefined)
  assert.equal(returns.length,(jacket?11:1)*files.length)
  for(const row of returns){
    assert(row.poseMatches&&row.geometryMatches,'Pose or geometry drift')
    if(row.pixels){
      console.error(look,row.name,row.i,'changed pixels',row.pixels,'peak',row.peak)
      process.exitCode=1
    }
  }
}

async function run({look,scene,settings,shot,inspect,precise,poses}){
  const {createViewport}=await import('@morvillestudios/maverick/render3d')
  const {createCameraBank,captureInkFrame,illustrate}=await import('@morvillestudios/maverick/cinematic')
  const canvas=document.createElement('canvas')
  const v=createViewport(canvas,{studio:true,authoredCel:look==='authored'})
  let bank,preview
  try{
    if(look==='authored'&&!v.authoredCel)throw Error('Authored cel unavailable')
    v.resize(1440,810,1)
    bank=createCameraBank(v)
    const gl=canvas.getContext('webgl2')
    const adapter=gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
    if(/software|swiftshader/i.test(adapter))throw Error(adapter)
    const actor=shot.actors[0],camera={kind:'perspective',...shot.camera}
    // The Laugh camera is reused for Walk. Do not apply the directed head pose.
    const models=Array.from(document.querySelector('input').files)
    const assets=['control-'+actor.id,'clean-'+actor.id].slice(0,models.length)
    const loaded=[]
    for(const [i,f] of models.entries())loaded.push(await v.loadGLB(assets[i],await f.arrayBuffer()))
    const style=poses?settings.look:look==='ink'?'realistic':look==='authored'?'cel':look
    if(precise)settings.float32Blend=true
    const panel={id:'scene',rect:[0,0,1,1],position:camera.position,target:camera.target,fov:camera.fov,look:style,settings:{...settings,look:style,focalLength:camera.lens},lights:[]}
    const frames=[],initial=new Map()
    const digest=async data=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),x=>x.toString(16).padStart(2,'0')).join('')
    const sequence=poses??[['walk',0],['side',1.2],['rear',Math.PI],['between',0],['return',0]].map(([name,turn])=>
      ({name,turn,clip:'walk',seconds:(name==='between'?46.5:47)/60,key:name==='return'?'walk':name}))
    for(const {name,turn,clip,seconds,key} of sequence){
      for(const [i,asset] of assets.entries()){
        const subject={...actor,asset,inspectMorphs:true}
        if(turn)subject.rotation=[0,turn,0]
        if(clip!=='relaxed'){
          delete subject.jointOffsets
          subject.motions=[{clip,seconds,weight:1}]
          subject.morphs={}
        }
        const frame={...scene,camera,actors:[subject]}
        bank.resetHistory()
        const state=await bank.prepareFrameAsync(frame,[panel],{capture:true})
        if(state.status!=='ready'||!v.readPose(actor.id)?.worldMatrices?.length)throw Error('missing pose')
        let data
        if(look==='ink')data=illustrate(captureInkFrame(bank,frame,[panel],'clean'),{settings:{preset:'colored'}}).layers.final
        else{
          const raw=new Uint8Array(1440*810*4)
          gl.readPixels(0,0,1440,810,gl.RGBA,gl.UNSIGNED_BYTE,raw)
          data=new Uint8Array(raw.length)
          for(let y=0;y<810;y++)data.set(raw.subarray(y*5760,(y+1)*5760),(809-y)*5760)
        }
        if(data.length!==4665600||gl.isContextLost()||gl.getError())throw Error('invalid image')
        if(look==='ink'){
          let visible=false
          for(let p=0;p<data.length;p+=4){
            if(data[p+3]&&(data[p]!==data[0]||data[p+1]!==data[1]||data[p+2]!==data[2])){
              visible=true
              break
            }
          }
          if(!visible)throw Error('Empty illustration '+name)
        }
        if(inspect&&!i&&name==='walk'){
          const output=new OffscreenCanvas(1440,810)
          output.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(data),1440,810),0,0)
          const blob=await output.convertToBlob()
          const reader=new FileReader()
          preview=await new Promise((resolve,reject)=>{
            reader.onload=()=>resolve(reader.result)
            reader.onerror=()=>reject(reader.error)
            reader.readAsDataURL(blob)
          })
        }
        const conflicts=v.readMorphs(actor.id).filter(m=>m.conflict).length
        if(conflicts)throw Error('Conflicting morph writers')
        const row={name,i,hash:await digest(data),pose:await digest(v.readPose(actor.id).worldMatrices)}
        const positions=loaded[i].meshes.map((_,n)=>v.readGeometry(actor.id,n).positions.slice())
        row.geometry=await digest(new TextEncoder().encode((await Promise.all(positions.map(digest))).join('')))
        if(name==='walk'){
          row.crown=crop(data,640,171,112,47)
          row.eye=crop(data,678,327,59,27)
        }
        const prior=initial.get(i+':'+key)
        if(!prior)initial.set(i+':'+key,{data:data.slice(),row})
        else{
          let pixels=0,peak=0
          for(let j=0;j<data.length;j+=4){
            let d=0
            for(let c=0;c<4;c++)d=Math.max(d,Math.abs(prior.data[j+c]-data[j+c]))
            if(d){pixels++;peak=Math.max(peak,d)}
          }
          Object.assign(row,{pixels,peak,poseMatches:prior.row.pose===row.pose,geometryMatches:prior.row.geometry===row.geometry})
        }
        frames.push(row)
      }
    }
    return {adapter,frames,preview}
  }finally{bank?.dispose();v.dispose()}
  function crop(data,x,y,w,h){
    const sum=[0,0,0]
    let bright=0,dark=0
    for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){
      const p=(j*1440+i)*4,a=data[p],b=data[p+1],c=data[p+2]
      sum[0]+=a;sum[1]+=b;sum[2]+=c
      if(Math.min(a,b,c)>200)bright++
      if(Math.max(a,b,c)<80)dark++
    }
    return {bright,dark,mean:sum.map(n=>Math.round(n/(w*h)))}
  }
}
