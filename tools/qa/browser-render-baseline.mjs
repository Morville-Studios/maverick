// Run with Node 22.12 or Node 20.19 --experimental-websocket after building root and both examples.
import fs from 'node:fs'
import {withGameBrowser} from './with-game-browser.mjs'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
import {createServer} from 'node:http'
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
add('/runtime.js','dist/browser/index.js')
const handoff=process.argv.includes('--handoff')
const stages=process.argv.includes('--stages')
const compare=stages||process.argv.includes('--compare')
if(!handoff&&!compare)for(const pilot of ['circus','kungfu']){
  const base='examples/'+pilot+'/dist/'
  for(const file of fs.readdirSync(path.join(root,base),{recursive:true})){
    if(!fs.lstatSync(path.join(root,base,file)).isFile())continue
    add('/'+pilot+'/'+file.replaceAll('\\','/'),base+file.replaceAll('\\','/'))
  }
}
if(compare){
  // Use an isolated, built reference checkout. Never inject an old API into the candidate.
  const reference=process.env.MAVERICK_REFERENCE_ROOT
  assert.ok(reference,'Set MAVERICK_REFERENCE_ROOT to the pre-migration checkout with its own dist/browser bundle.')
  const referenceRuntime=fs.readFileSync(path.resolve(reference,'dist/browser/index.js'))
  hashes['baseline.mjs']=hash(referenceRuntime)
  assert.notEqual(hashes['baseline.mjs'],hashes['dist/browser/index.js'],'Candidate and reference bundles are identical')
  const {build}=await import(pathToFileURL(path.join(root,'node_modules/vite/dist/node/index.js')).href)
  for(const game of stages?['circus']:['circus','kungfu']){
    for(const variant of ['before','after']){
      const project=variant==='before'?path.resolve(reference):root
      const name=game+'-'+variant
      const dir=path.join(out,name)
      await build({root:path.join(project,'examples',game),configFile:false,base:'./',logLevel:'error',
        plugins:[{name:'pin-maverick',enforce:'pre',transform(code,id){
          if(!stages)return
          if(id.endsWith('/src/main.ts'))return "import {CircusGame} from './game/CircusGame.js';window.CircusGame=CircusGame"
          if(id.endsWith('/src/game/CircusGame.js'))return code.replace('dpr: 4','dpr: window.stageDpr')
        },resolveId(id){
          if(id==='@morvillestudios/maverick')return path.join(project,'dist/browser/index.js').split(path.sep).join('/')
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
const flags=process.argv.includes('--stage-heap')?['--disable-features=BackForwardCache','--enable-precise-memory-info']:[]
await withGameBrowser(server,async({open,send,evaluate,errors})=>{
  await send('Emulation.setDeviceMetricsOverride',{width:800,height:820,deviceScaleFactor:1,mobile:false})
  const results={browser:await send('Browser.getVersion'),hashes,viewport:[800,820,1],frames:{},workloads:{}}
  if(handoff){
    const {verifyHandoff}=await import('./avatarium-handoff.mjs')
    await verifyHandoff({root,out,open,evaluate,send,routes,errors})
  }else if(stages){
    const {runStages}=await import('./circus-stage-performance.mjs')
    await runStages({open,send,evaluate,results,out,errors,routes,root})
  }else{
  async function capture(name){
    const content=(await send('Page.captureScreenshot')).data
    const png=Buffer.from(content,'base64')
    fs.writeFileSync(path.join(out,name+'.png'),png)
    results.frames[name]=hash(png)
  }
  async function exercise(iso){
    const {GameViewport,GameLog,SpriteManager,ManagedTileMap}=await import('/runtime.js')
    const logger=new GameLog('reference',0), sprites=new SpriteManager(logger)
    const view=new GameViewport(sprites,logger,{width:640,height:360,dpr:1,bgColor:'#142237'})
    const canvas=document.querySelector('canvas')
    view.attachCanvas(canvas)
    const gl=canvas.getContext('webgl2'),debug=gl&&gl.getExtension('WEBGL_debug_renderer_info')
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
          const ctx=view.Draw
          ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+32,y+16);ctx.lineTo(x,y+32);ctx.lineTo(x-32,y+16)
          ctx.fillStyle=i%2?'#439383':'#a4cf87';ctx.fill()
        }
      }else{
        for(let i=0;i<1000;i++)view.drawRect((i*37+tick)%630,(i*23)%350,8,8,i%2?'#439383':'#a4cf87')
      }
      view.Draw.fillStyle='white'
      view.Draw.fillText('Maverick · 日本語 · '+tick,10,20)
      view.flush()
      if(tick>=30){elapsed.push(frame-previous);cpu.push(performance.now()-start)}
      var previous=frame
    }
    if(!view.Three||!gl||gl.getError()!==gl.NO_ERROR)throw Error('Missing shared WebGL2 view or GL error')
    return {gpu,elapsed,cpu,anchor:map.groundAnchor(3,4)}
  }
  if(!compare)for(const iso of [false,true]){
    const name='three'+(iso?'-iso':'-rect')
    await open('/?'+name)
    const result=await evaluate('('+exercise.toString()+')('+iso+')')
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
          time+=1000/60;
          const callbacks=[...queue.values()];
          queue.clear();
          for(const fn of callbacks)fn(time);
        }
        return time;
      };
    })()
  `})
  for(const pilot of ['circus','kungfu'])for(const variant of compare?['-before','-after']:['']){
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
    assert.equal(results.frames[game+'-before-'+phase],results.frames[game+'-after-'+phase],game+' '+phase)
  }
},{flags,timeout:stages?5400000:1800000,requestTimeout:stages||handoff?150000:30000})
