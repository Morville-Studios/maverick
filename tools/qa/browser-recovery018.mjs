import {withGameBrowser} from './with-game-browser.mjs'
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

async function check(url){
  const {Game,Scene}=await import(url)
  const ok=(value,message)=>{if(!value)throw Error(message)}
  const canvas=document.createElement('canvas')
  document.body.append(canvas)
  const camera={kind:'orthographic',height:2,position:[0,0,3],target:[0,0,0]}
  const issues=[]
  let fail=false,keys=0,ready=0,leases=0,serial=0,stable=0
  const frame=requestAnimationFrame.bind(window),cancel=cancelAnimationFrame.bind(window),scheduled=new Set()
  const next=()=>new Promise(resolve=>frame(resolve))
  window.requestAnimationFrame=cb=>{
    const token=frame(t=>{scheduled.delete(token);cb(t)})
    scheduled.add(token)
    return token
  }
  window.cancelAnimationFrame=token=>{scheduled.delete(token);cancel(token)}
  const until=async(predicate,message)=>{
    for(let i=0;i<120;i++){
      if(predicate())return i
      await next()
    }
    throw Error(message)
  }
  class TestGame extends Game{
    onReady(){ready++}
    onDisengaged(){}
    onKeyDown(){keys++}
    onDraw(){
      const ctx=this.Viewport.Draw
      if(fail){
        fail=false
        ctx.save();ctx.translate(200,200);ctx.fillRect(0,0,10,10)
        throw Error('injected failure')
      }
      this.Viewport.draw3D({background:0x324563,camera,nodes:[{id:'marker',shape:'box',color:0xeb6652,position:[0,0,0]}]})
      ctx.fillStyle='#ff8800';ctx.fillRect(2,2,8,8)
      stable++
    }
  }
  const g=new TestGame({name:'fixture',viewport:{width:64,height:64,dpr:1,showFocusIndicator:false},
    onDrawIssue:e=>issues.push(e.kind)},{save:{checkpoint:7},camera})
  for(const id of ['first','second']){
    const scene=new Scene(g.Logger,{id})
    scene.onPreload=batch=>batch.task('lease'+id,()=>++leases,false,()=>leases--)
    g.Scenes.add(scene)
  }
  g.mount(canvas,{deferStart:true})
  await g.launch('first',{quickPlay:true}).ready
  const gl=canvas.getContext('webgl2'),pixels=()=>{
    const data=new Uint8Array(64*64*4)
    gl.readPixels(0,0,64,64,gl.RGBA,gl.UNSIGNED_BYTE,data)
    return data
  }
  const baseline=pixels(),saved=JSON.stringify(g.State)
  ok(new Set(baseline).size>4,'blank baseline')
  let name='first',worst=0
  const swap=()=>{
    name=name==='first'?'second':'first'
    return g.Scenes.loadTo(name,g).ready
  }
  const once=event=>new Promise(resolve=>canvas.addEventListener(event,resolve,{once:true}))
  const lose=async()=>{
    const ext=gl.getExtension('WEBGL_lose_context')
    ok(ext,'WEBGL_lose_context unavailable')
    const start=performance.now(),lost=once('webglcontextlost')
    ext.loseContext();await lost
    ok(g.DrawIssue?.kind==='context-lost'&&g.DrawIssue.recovery.length&&performance.now()-start<2000,'loss diagnostic')
    return ext
  }
  const restore=async ext=>{
    await next()
    const restored=Promise.race([once('webglcontextrestored'),new Promise((_,reject)=>setTimeout(()=>reject(Error('No restore')),3000))])
    ext.restoreContext();await restored
  }
  for(const loss of [false,true])for(let i=0;i<20;i++){
    window.phase=(loss?'device ':'draw ')+i
    const stage=i%3,initial=issues.length
    let ext
    if(loss)ext=await lose()
    else fail=true
    const pending=stage===0?swap():stage===2?g.captureFrame():undefined
    if(ext)await restore(ext)
    const count=stable
    worst=Math.max(worst,await until(()=>issues.length>initial&&!g.DrawIssue&&stable>count,'recovery '+i))
    const capture=await pending
    if(stage===2)ok(capture?.size>0,'failed PNG capture')
    ok(pixels().every((v,i)=>v===baseline[i]),'changed image '+i)
    ok(scheduled.size===1&&g.IsLoopActive&&leases===1&&ready===1&&saved===JSON.stringify(g.State),'changed lifetime '+i)
    canvas.dispatchEvent(new KeyboardEvent('keydown',{key:'x'}))
    canvas.dispatchEvent(new KeyboardEvent('keyup',{key:'x'}))
    ok(keys===++serial,'duplicate or missing input')
  }
  ok(issues.filter(v=>v==='draw-failed').length===20,'wrong failure count')
  ok(issues.filter(v=>v==='context-lost').length===20,'wrong context count')
  await lose()
  await next()
  ok(g.DrawIssue?.kind==='context-lost','missing persistent loss diagnostic')
  g.terminate()
  g.unmount()
  ok(!scheduled.size&&!g.IsLoopActive&&leases===0,'stale lease or loop')
  return {failures:20,losses:20,permanent:1,worst,keys,leases,agent:navigator.userAgent}
}
const engine=readFileSync(process.argv[2]??'dist/browser/index.js')
const server=createServer((req,res)=>{
  if(req.url==='/engine.js')res.writeHead(200,{'Content-Type':'text/javascript'}).end(engine)
  else res.writeHead(200,{'Content-Type':'text/html'}).end('<!doctype html><title>GPU recovery</title>')
})
const report=await withGameBrowser(server,async({open,evaluate,errors})=>{
  await open('/')
  const result=await evaluate('('+check.toString()+')("/engine.js")')
  assert.deepEqual(errors,[])
  return result
},{requestTimeout:120000})
assert.equal(report.keys,40)
console.log(report)
