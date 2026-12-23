// Copy into the root of a disposable Avatarium integration test project.
// Only the browser tab is instrumented. No changes to Avatarium source or data.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {setTimeout as delay} from 'node:timers/promises'
import {openBrowser} from './tests/lib/browser.mjs'

const pin=JSON.parse(readFileSync('node_modules/.package-lock.json','utf8')).packages['node_modules/@morvillestudios/maverick']
assert.match(process.argv[2],/^sha512-/)
assert.equal(pin.integrity,process.argv[2])
const {origin,send,run,close}=await openBrowser(undefined,180000)
try{
  console.log(pin.version,pin.integrity,(await send('Browser.getVersion')).product)
  await send('Page.navigate',{url:origin+'/'})
  for(let i=0;i<300;i++){
    if(await run('!!document.querySelector("#gl-canvas")?.dataset.draws'))break
    await delay(100)
  }
  assert.ok(await run('!!document.querySelector("#gl-canvas")?.dataset.draws'),'Missing editor frame')
  await run('('+instrument.toString()+')()')
  const reverse=process.argv.includes('--reverse')
  for(const count of [12,50,100,200])for(const cel of [false,true]){
    const order=reverse?[true,false]:[false,true]
    let first
    for(const reuse of order){
      const result=await run('window.measure('+[count,cel,reuse].join(',')+')')
      console.log(JSON.stringify(result))
      assert.equal(result.count,count)
      assert.equal(result.style,cel?'cel':'material')
      assert.ok(result.draws>1&&result.triangles>0)
      assert.equal(new Set(result.hash).size,3,'Frozen animation')
      if(first)for(const key of ['hash','draws','triangles','width','height','resources'])assert.deepEqual(result[key],first[key],key)
      first=result
    }
  }
  await run('document.querySelector("#sim-toggle").click();true')
  assert.equal(await run('document.body.classList.contains("simulating")'),false)
}finally{await close()}

async function instrument(){
  const {StudioViewport}=await import('/src/viewport.js')
  const {Crowd}=await import('/src/crowd.js')
  const render=StudioViewport.prototype.render,sample=Crowd.prototype.sample
  let trial
  const samples=30,warmup=10
  function summary(values){
    if(values.length!==samples)throw Error('Missing samples')
    const sorted=values.slice().sort((a,b)=>a-b)
    return {p50:sorted[14],p95:sorted[28],max:sorted[29],misses:sorted.filter(x=>x>1000/60).length}
  }
  Crowd.prototype.sample=function(count,mode,dt,w,h){
    if(!trial)return sample.call(this,count,mode,dt,w,h)
    const start=performance.now()
    if(!trial.i)this.time=0
    const frame=sample.call(this,count,mode,1/60,w,h)
    if(trial.i>=warmup&&trial.i<warmup+samples)trial.prepare.push(performance.now()-start)
    return frame
  }
  StudioViewport.prototype.render=function(scene){
    const t=trial
    if(!t||!scene.actors)return render.call(this,scene)
    try{
      const now=performance.now()
      if(t.i>warmup&&t.i<=warmup+samples)t.intervals.push(now-t.last)
      t.last=now
      if(t.i&&scene.charMeshes!==t.meshes)throw Error('Mesh set changed during trial')
      t.meshes=scene.charMeshes
      // The original path receives no change list. Only skip unchanged mesh
      // uploads after the initial draw. Instance transforms and poses still change.
      if(t.i&&t.reuse)scene.changed=[]
      const start=performance.now()
      render.call(this,scene)
      if(t.i>=warmup&&t.i<warmup+samples)t.submit.push(performance.now()-start)
      const offset=t.i++-warmup-samples
      if(offset<0||offset%5)return
      const {width,height,dataset}=this.canvas
      const gl=this.canvas.getContext('webgl2')
      const pixels=new Uint8Array(width*height*4)
      gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
      if(gl.getError()||!pixels.some((v,i)=>v!==pixels[i%4]))throw Error('Missing picture')
      t.hashes.push(crypto.subtle.digest('SHA-256',pixels).then(hash=>
        Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')))
      if(t.hashes.length<3)return
      trial=null
      const result={count:scene.actors.length,style:dataset.style,reuse:t.reuse,width,height,
        draws:Number(dataset.draws),resources:dataset.resources,
        triangles:scene.charMeshes.reduce((n,m)=>n+m.indices.length/3,0)*scene.actors.length,
        prepare:summary(t.prepare),submit:summary(t.submit),interval:summary(t.intervals)}
      Promise.all(t.hashes).then(hash=>t.resolve({...result,hash}),t.reject)
    }catch(e){trial=null;t.reject(e)}
  }
  window.measure=(count,cel,reuse)=>new Promise((resolve,reject)=>{
    const size=document.getElementById('sim-count')
    size.value=String(count)
    size.oninput()
    document.getElementById('sim-mode').value='chaos'
    document.getElementById('toggle-cel').checked=cel
    trial={i:0,hashes:[],intervals:[],submit:[],prepare:[],reuse,resolve,reject}
  })
  document.querySelector('#sim-toggle').click()
}
