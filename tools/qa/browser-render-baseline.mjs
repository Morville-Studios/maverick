// Run with Node 22.12 or Node 20.19 --experimental-websocket after building root and both examples.
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
import {createServer} from 'node:http'
import {spawn} from 'node:child_process'
import {createHash} from 'node:crypto'
import {setTimeout as wait} from 'node:timers/promises'
import {tmpdir} from 'node:os'
import assert from 'node:assert/strict'

const root=path.resolve(process.env.MAVERICK_ROOT || '.')
const out=fs.mkdtempSync(path.join(process.env.MAVERICK_CAPTURE_DIR || tmpdir(),'maverick-l0-'))
console.log(out)
const hashes={}
const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
const routes=new Map()
function add(url,file){
  const bytes=fs.readFileSync(path.join(root,file))
  hashes[file]=hash(bytes)
  routes.set(url,bytes)
}
add('/runtime.js','dist/esm/index.js')
const handoff=process.argv.includes('--handoff')
const exportsQA=process.argv.includes('--exports')
if(!handoff&&!exportsQA&&!process.argv.includes('--stages'))for(const pilot of ['circus','kungfu']){
  const base='examples/'+pilot+'/dist/'
  for(const file of fs.readdirSync(path.join(root,base),{recursive:true})){
    if(!fs.lstatSync(path.join(root,base,file)).isFile())continue
    add('/'+pilot+'/'+file.replaceAll('\\','/'),base+file.replaceAll('\\','/'))
  }
}
const stages=process.argv.includes('--stages')
const compare=stages||process.argv.includes('--compare')
if(compare){
  // Build both games with identical source and assets, varying only the SDK.
  const ref='a4ca470f101213333e5e9df55690079d0d4c845e'
  const old=execFileSync('git',['show',ref+':examples/circus/maverick.esm.js'],{cwd:process.env.MAVERICK_REFERENCE_ROOT??root,maxBuffer:8*1024*1024})
  assert.equal(hash(old),'9e0d498abb4185d4429458878142e825f66d12a0c5d58e2e110474711756bb5c')
  const sdk=path.join(out,'baseline.mjs')
  fs.writeFileSync(sdk,old)
  hashes['baseline.mjs']=hash(old)
  const compatibility=path.join(out,'compatibility.mjs')
  const runtime=JSON.stringify(path.join(root,'dist/esm/index.js').split(path.sep).join('/'))
  const renderer=JSON.stringify(path.join(root,'packages/render3d/dist/index.js').split(path.sep).join('/'))
  fs.writeFileSync(compatibility,`
    export * from ${runtime}
    import { Game as Original } from ${runtime}
    import { createViewport } from ${renderer}
    export class Game extends Original {
      constructor(config){
        let view
        super({...config,viewport:{...config.viewport,renderer:'external',present2D(source,canvas){
          view??=createViewport(canvas)
          const {width,height}=source
          view.resize(width,height)
          view.render2D({width,height,items:[{x:0,y:0,width,height,image:source,dynamic:true}]})
          if(window.captureNext){
            window.captureNext=false
            window.actual=canvas.toDataURL()
            window.expected=source.toDataURL()
          }
        }}})
      }
    }
  `)
  if(stages&&process.argv.includes('--native')){
    fs.writeFileSync(compatibility,`
      export * from ${runtime}
      import {Game as Original} from ${runtime}
      import {createNative2D} from ${renderer}
      export class Game extends Original {
        constructor(config){
          super({...config,viewport:{...config.viewport,renderer:'external',native2D:createNative2D}})
        }
      }
    `)
  }
  const {build}=await import(pathToFileURL(path.join(root,'node_modules/vite/dist/node/index.js')).href)
  for(const game of stages?['circus']:['circus','kungfu']){
    for(const variant of stages?['before','compat']:['before','after','compat']){
      const name=game+'-'+variant
      const dir=path.join(out,name)
      await build({root:path.join(root,'examples',game),configFile:false,base:'./',logLevel:'error',
        plugins:[{name:'pin-maverick',enforce:'pre',transform(code,id){
          if(!stages)return
          if(id.endsWith('/src/main.ts'))return "import {CircusGame} from './game/CircusGame.js';window.CircusGame=CircusGame"
          if(id.endsWith('/src/game/CircusGame.js'))return code.replace('dpr: 4','dpr: window.stageDpr')
        },resolveId(id){
          if(id==='@morvillestudios/maverick'||id.endsWith('/maverick.esm.js'))return (variant==='before'?sdk:variant==='compat'?compatibility:path.join(root,'dist/esm/index.js')).split(path.sep).join('/')
        }}],
        build:{outDir:dir}})
      for(const file of fs.readdirSync(dir,{recursive:true})){
        const source=path.join(dir,file)
        if(!fs.lstatSync(source).isFile())continue
        const url='/'+name+'/'+file.split(path.sep).join('/')
        const bytes=fs.readFileSync(source)
        hashes[url]=hash(bytes)
        routes.set(url,bytes)
      }
    }
  }
}
const mime={'.js':'text/javascript','.html':'text/html','.png':'image/png','.css':'text/css','.wav':'audio/wav','.json':'application/json'}
const server=createServer((req,res)=>{
  const url=decodeURI(req.url.split('?')[0])
  if(url==='/')return res.end('<!doctype html><style>body{margin:0}</style><canvas></canvas>')
  if(!routes.has(url)){res.writeHead(404);return res.end()}
  res.setHeader('Content-Type',mime[path.extname(url)]||'application/octet-stream')
  res.end(routes.get(url))
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const base='http://127.0.0.1:'+server.address().port
const profile=path.join(out,'profile')
const edge=spawn(process.env.EDGE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  ['--headless',...(process.argv.includes('--stage-heap')?['--disable-features=BackForwardCache','--enable-precise-memory-info']:[]),'--no-first-run','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'})
let ws
try{
  const file=path.join(profile,'DevToolsActivePort')
  for(let i=0;i<150&&!fs.existsSync(file);i++)await wait(100)
  const port=Number(fs.readFileSync(file,'utf8').split('\n')[0])
  const tabs=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json()
  ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl)
  await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject})
  let serial=0
  const errors=[],pending=new Map()
  ws.onmessage=event=>{
    const msg=JSON.parse(event.data)
    if(msg.method==='Runtime.exceptionThrown')errors.push(msg.params.exceptionDetails.text)
    pending.get(msg.id)?.(msg)
  }
  const send=(method,params={})=>new Promise((resolve,reject)=>{
    const id=++serial
    const timer=setTimeout(()=>reject(new Error('Timeout '+method)),stages||handoff?150000:30000)
    pending.set(id,msg=>{
      clearTimeout(timer)
      pending.delete(id)
      if(msg.error||msg.result.exceptionDetails)reject(new Error(JSON.stringify(msg.error||msg.result.exceptionDetails)))
      else resolve(msg.result)
    })
    ws.send(JSON.stringify({id,method,params}))
  })
  const evaluate=async expression=>(await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true})).result.value
  await send('Runtime.enable')
  await send('Page.enable')
  await send('Emulation.setDeviceMetricsOverride',{width:800,height:820,deviceScaleFactor:1,mobile:false})
  const results={browser:await send('Browser.getVersion'),hashes,viewport:[800,820,1],frames:{},workloads:{}}
  async function open(url){
    await send('Page.navigate',{url:base+url})
    for(let i=0;i<160;i++){
      await wait(100)
      if(await evaluate('location.href==='+JSON.stringify(base+url)+'&&document.readyState==="complete"'))return
    }
    throw Error('Failed navigation '+url)
  }
  if(handoff){
    const {verifyHandoff}=await import('./avatarium-handoff.mjs')
    await verifyHandoff({root,out,open,evaluate,send,routes,errors})
  }else if(exportsQA){
    const {verifyExports}=await import('./verify-native-exports.mjs')
    await verifyExports({root,out,open,evaluate,send,routes,results,errors})
  }else if(stages){
    const {runStages}=await import('./circus-stage-performance.mjs')
    await runStages({open,send,evaluate,results,out,errors,routes,root})
  }else{
  async function capture(name){
    const content=compare
      ?await evaluate("(window.actual??document.querySelector('canvas').toDataURL()).split(',')[1]")
      :(await send('Page.captureScreenshot')).data
    if(name.includes('-compat-')){
      const expected=await evaluate("window.expected.split(',')[1]")
      results.frames[name+'-source']=hash(Buffer.from(expected,'base64'))
    }
    const png=Buffer.from(content,'base64')
    fs.writeFileSync(path.join(out,name+'.png'),png)
    results.frames[name]=hash(png)
  }
  async function exercise(renderer,iso){
    const {GameViewport,GameLog,SpriteManager,ManagedTileMap}=await import('/runtime.js')
    const logger=new GameLog('reference',0), sprites=new SpriteManager(logger)
    const view=new GameViewport(sprites,logger,{renderer,width:640,height:360,dpr:1,bgColor:'#142237'})
    const canvas=document.querySelector('canvas')
    view.attachCanvas(canvas)
    const gl=renderer==='webgl2'&&canvas.getContext('webgl2'),debug=gl&&gl.getExtension('WEBGL_debug_renderer_info')
    const gpu=debug&&gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)
    const map=new ManagedTileMap({schemaVersion:2,id:'reference',orientation:'isometric',origin:{x:320,y:60},
      columns:8,rows:8,tileWidth:64,tileHeight:32,elevationStepPixels:8,elevationSteps:Array.from({length:64},(_,i)=>i%3),
      layers:[],palette:[]})
    const elapsed=[],cpu=[]
    for(let tick=0;tick<150;tick++){
      const frame=await new Promise(requestAnimationFrame)
      const start=performance.now()
      view.clear()
      if(iso){
        for(let i=0;i<64;i++){
          const {x,y}=map.tileToWorld(i%8,i>>3)
          const ctx=view.Canvas2DContext
          ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+32,y+16);ctx.lineTo(x,y+32);ctx.lineTo(x-32,y+16)
          ctx.fillStyle=i%2?'#439383':'#a4cf87';ctx.fill()
        }
      }else{
        for(let i=0;i<1000;i++)view.drawRect((i*37+tick)%630,(i*23)%350,8,8,i%2?'#439383':'#a4cf87')
      }
      view.Canvas2DContext.fillStyle='white'
      view.Canvas2DContext.fillText('Maverick · 日本語 · '+tick,10,20)
      view.flush()
      if(tick>=30){elapsed.push(frame-previous);cpu.push(performance.now()-start)}
      var previous=frame
    }
    return {renderer:view.ActiveRenderer,gpu,elapsed,cpu,anchor:map.groundAnchor(3,4)}
  }
  if(!compare)for(const renderer of ['canvas2d','webgl2'])for(const iso of [false,true]){
    const name=renderer+(iso?'-iso':'-rect')
    await open('/?'+name)
    const result=await evaluate('('+exercise.toString()+')('+JSON.stringify(renderer)+','+iso+')')
    assert.equal(result.renderer,renderer)
    assert.equal(result.elapsed.length,120)
    results.workloads[name]=result
    await capture(name)
    console.log(name,result.gpu)
  }
  if(compare)await send('Page.addScriptToEvaluateOnNewDocument',{source:`
    (() => {
      let time=0,serial=0,seed=111;
      const queue=new Map();
      Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      performance.now=()=>time;
      window.requestAnimationFrame=fn=>{queue.set(++serial,fn);return serial};
      window.cancelAnimationFrame=id=>queue.delete(id);
      window.advance=frames=>{
        for(let i=0;i<frames;i++){
          window.captureNext=i===frames-1;
          time+=1000/60;
          const callbacks=[...queue.values()];
          queue.clear();
          for(const fn of callbacks)fn(time);
        }
        return time;
      };
    })()
  `})
  for(const pilot of ['circus','kungfu'])for(const variant of compare?['-before','-after','-compat']:['']){
    const name=pilot+variant
    await open('/'+name+'/index.html')
    const status=()=>evaluate('document.querySelector("#status").textContent')
    for(let i=0;i<150&&!/ready/i.test(await status());i++)await wait(100)
    assert.match(await status(),/ready/i)
    if(compare)await evaluate('advance(30)')
    await capture(name+'-title')
    const keys=pilot==='circus'?['Space','Enter']:['Enter','Enter']
    for(const code of keys){
      const params={code,key:code==='Space'?' ':code,windowsVirtualKeyCode:code==='Space'?32:13}
      await send('Input.dispatchKeyEvent',{type:'keyDown',...params})
      await wait(80)
      if(compare)await evaluate('advance(5)')
      await send('Input.dispatchKeyEvent',{type:'keyUp',...params})
      await wait(950)
      if(compare)await evaluate('advance(57)')
    }
    const state=await status()
    console.log(pilot,state)
    assert.match(state,pilot==='circus'?/^Stage 1:/:/PAUSED/)
    results.workloads[name]={keys,state,tick:compare?154:undefined}
    await capture(name+'-interaction')
    assert.notEqual(results.frames[name+'-title'],results.frames[name+'-interaction'])
  }
  assert.deepEqual(errors,[])
  fs.writeFileSync(path.join(out,'reference.json'),JSON.stringify(results,null,2))
  if(compare)for(const game of ['circus','kungfu'])for(const phase of ['title','interaction'])
    for(const version of ['after-'+phase,'compat-'+phase+'-source','compat-'+phase])
      assert.equal(results.frames[game+'-before-'+phase],results.frames[game+'-'+version],game+' '+version)
  }
}finally{
  ws?.close()
  edge.kill()
  server.close()
}
