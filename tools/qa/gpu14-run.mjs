import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import {once} from 'node:events'
import {setTimeout as wait} from 'node:timers/promises'
import {withTestBrowser} from './with-test-browser.mjs'
import {installProbe,prepare,measure,recover,pacingControl} from './gpu14-probe.mjs'
import {checkReplacement,comparePng,referenceSet,summary} from './gpu14-result.mjs'
import {sampleProcesses} from './gpu14-memory.mjs'

const [candidate,...args]=process.argv.slice(2)
assert(candidate&&/^[a-z0-9-]+$/i.test(candidate))
const baseline=args[0]==='--pairs121'?'prior121':'prior'
const profile=!['--pairs','--pairs121'].includes(args[0])
const pacing=args[0]==='--pacing'
const games=profile&&!pacing?args:args.slice(1)
if(pacing)assert.equal(games.length,1,'Choose one staged game for pacing controls')
const control=['prior','prior121'].includes(candidate)
if(!profile)assert.ok(!control)
const supported=['circus','kungfu','office3d','cards','arena']
const checks=(game,label)=>path.join(root,'reference',game,referenceSet(game,label))
const root=path.resolve(process.env.M14_ISOLATED==='1'?'.artifacts/gpu14-isolated':'.artifacts/gpu14-browser')
const trial=path.join(root,'cards-fixture')
const files={'.js':'text/javascript','.css':'text/css','.png':'image/png','.webp':'image/webp','.html':'text/html','.wav':'audio/wav','.mp3':'audio/mpeg','.glb':'model/gltf-binary'}
const duration=profile?2000:60000

// Practice starts after the POST completes. A delay from the click includes
// shader setup and polling, so it samples a different phase on each renderer.
// Replay exactly 108 simulation steps and use the same elapsed time for the
// server-clock HUD. This is outside all startup and steady frame measurements.
function lockPracticeClock(){
  const game=window.checkGame,step=game.step.bind(game)
  window.redrawPractice=()=>{
    game.Scenes.Current.api.received=performance.now()-window.practiceFrame*1000/60
    step(0)
  }
  window.practiceFrame=0
  game.step=dt=>{
    const api=game.Scenes.Current.api
    if(!api?.state?.match?.id)return step(dt)
    if(window.practiceFrame===108)return 0
    const elapsed=++window.practiceFrame/60
    api.received=performance.now()-elapsed*1000
    return step(1/60)
  }
}

async function run(game,name,pair){
  assert(supported.includes(game))
  const cards=game==='cards'||game==='arena'
  const work=path.join(root,name,game),dist=path.join(work,'dist')
  const build=JSON.parse(fs.readFileSync(path.join(work,'build.json')))
  assert.ok(profile||!build.diagnostic,'No qualification on partial builds')
  const references=['prior','prior121'].filter(label=>fs.existsSync(path.join(checks(game,label),'receipt.json')))
  if(profile&&!control&&!pacing){
    assert.ok(references.includes('prior'),'Freeze the 1.3.1 control first')
    if(game==='arena')assert.ok(references.includes('prior121'),'Freeze the 1.2.1 control first')
  }
  const out=fs.mkdtempSync(path.join(work,pacing?'pacing-':'run-'))
  console.log(game,out)
  let record
  let match=false
  const server=http.createServer((req,res)=>{
    const url=new URL(req.url,'http://localhost').pathname
    if(url==='/favicon.ico'){res.writeHead(204).end();return}
    if(url==='/arena'&&cards){
      if(req.method==='POST')match=true
      res.writeHead(200,{'Content-Type':'application/json'})
      fs.createReadStream(path.join(trial,match?'practice.json':'lobby.json')).pipe(res)
      return
    }
    const file=path.resolve(dist,url==='/'?'index.html':decodeURIComponent(url.slice(1)))
    if(!file.startsWith(dist+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){
      res.writeHead(404).end();console.error('missing',url);return
    }
    res.writeHead(200,{'Content-Type':files[path.extname(file)]??'application/octet-stream'})
    fs.createReadStream(file).pipe(res)
  })
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const args=['--headless=new','--no-first-run','--edge-skip-compat-layer-relaunch','--disable-background-networking',
    '--remote-debugging-port=0','--enable-precise-memory-info','--force-device-scale-factor=1']
  await withTestBrowser(server,args,async (dir,attach)=>{
    const file=path.join(dir,'DevToolsActivePort')
    for(let i=0;!fs.existsSync(file)&&i<200;i++)await wait(100)
    const port=parseInt(fs.readFileSync(file,'utf8'),10)
    const pages=await (await fetch('http://127.0.0.1:'+port+'/json',{signal:AbortSignal.timeout(20000)})).json()
    const socket=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl)
    attach(socket)
    await once(socket,'open',{signal:AbortSignal.timeout(20000)})
    const pending=new Map(),errors=[]
    let counter=0,forcingLoss=false,lossReports=0
    socket.onmessage=({data})=>{
      const {method,params,id,result,error}=JSON.parse(data)
      if(method==='Runtime.exceptionThrown')errors.push(params.exceptionDetails.exception?.description??params.exceptionDetails.text)
      if(method==='Runtime.consoleAPICalled'&&['error','warning'].includes(params.type)){
        const message=params.args.map(i=>i.description??i.value).join(' ')
        if(forcingLoss&&message.trim()==='Maverick context-lost Waiting for WebGL restoration. If the device stays unavailable, check hardware acceleration and remount the view.')lossReports++
        else if(params.type==='error'||/unavailable|failed/i.test(message))errors.push(message)
      }
      if(pending.has(id)){pending.get(id)(result,error);pending.delete(id)}
    }
    function send(method,params={}){
      return new Promise((ok,fail)=>{
        const id=++counter
        const timer=setTimeout(()=>fail(Error(method+' timed out')),120000)
        timer.unref()
        pending.set(id,(result,error)=>{clearTimeout(timer);error?fail(Error(error.message)):ok(result)})
        socket.send(JSON.stringify({id,method,params}))
      })
    }
    async function evaluate(expression){
      const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})
      if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description??r.exceptionDetails.text)
      return r.result.value
    }
    async function until(expression){
      for(let n=0;n<450;n++){
        if(errors.length)throw Error(errors.slice(0,3).join('\n'))
        if(await evaluate(expression))return
        await wait(100)
      }
      throw Error('Waiting for '+expression+' '+await evaluate('document.body.innerText.slice(0,250)'))
    }
    const captures={}
    async function shot(key){
      const start=performance.now()
      const {data}=await send('Page.captureScreenshot',{format:'png'})
      captures[key]=performance.now()-start
      fs.writeFileSync(path.join(out,key+'.png'),Buffer.from(data,'base64'))
    }
    await send('Page.enable')
    await send('Runtime.enable')
    await send('Emulation.setDeviceMetricsOverride',{width:1120,height:860,deviceScaleFactor:1,mobile:false})
    if(pacing){
      const browser=await send('Browser.getVersion')
      await send('Page.navigate',{url:'about:blank'})
      await until('document.body')
      for(const mode of ['idle','retained','transient']){
        const data=await evaluate('('+pacingControl+')('+JSON.stringify(mode)+')')
        assert.equal(errors.length,0,errors.join('\n'))
        fs.writeFileSync(path.join(out,mode+'.json'),JSON.stringify({browser,data}))
        console.log(mode,data.adapter,data.elapsed,data.frame.length,data.frame.filter(ms=>ms>25).length,
          summary(data.frame),summary(data.wall))
      }
      return
    }
    await send('Page.addScriptToEvaluateOnNewDocument',{source:'('+installProbe+')('+profile+','+Boolean(build.diagnostic)+')'})
    const browser=await send('Browser.getVersion')
    const memory={}
    if(!profile)memory.empty=await sampleProcesses(port)
    console.log(browser.product)
    await send('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/?qa'})
    console.log('navigated')
    await until(game==='office3d'?'window.__officeTest?.game?.Scenes.Current?.Id':
      cards?'window.checkGame?.Viewport.Canvas?.dataset.controls?.includes("practice")':
      'window.checkGame?.Scenes.Current?.Id==="title"&&!checkGame.IsLoading')
    console.log('ready',game)
    const readyMs=await evaluate('performance.now()')
    await shot('initial')
    async function click(id,button){
        const item='JSON.parse(checkGame.Viewport.Canvas.dataset.controls).find(c=>c.id==='+JSON.stringify(id)+')'
        await until('!!'+item)
        const {x,y,width,height}=await evaluate(item)
        for(const type of ['mousePressed','mouseReleased'])await send('Input.dispatchMouseEvent',{type,
          x:x+width/2,y:y+height/2,button,clickCount:1})
        await wait(180)
    }
    if(cards){
      await click('tab1','left')
      await click('item0','right')
      await until('checkGame.Viewport.Canvas.dataset.inspect')
      await send('Input.dispatchMouseEvent',{type:'mousePressed',x:560,y:392,button:'left',buttons:1,clickCount:1})
    }
    const info=await evaluate('('+prepare+')('+JSON.stringify(cards?'cards':game)+')')
    await shot('active')
    const result=await evaluate('('+measure+')('+duration+','+profile+')')
    if(profile)await evaluate('probe.reset()')
    if(!profile)memory.active=await sampleProcesses(port)
    await shot('end')
    if(profile&&game==='arena'){
      result.materials={}
      for(const [key,pose] of Object.entries({
        front:[0,0,0,0],back:[0,Math.PI,0,0],edge:[0,Math.PI/2,0,0],
        tilt:[.26,-.43,0,0],light:[.26,-.43,.75,-.65],foil:'foil'
      })){
        result.materials[key]=await evaluate(`(async()=>{
          window.probePose=${JSON.stringify(pose)}
          for(let i=0;i<5;i++){await new Promise(requestAnimationFrame);advance()}
          const {pose,foil}=checkGame.Viewport.Canvas.dataset
          return probePose==='foil'?foil:JSON.parse(pose)
        })()`)
        await shot(key)
      }
      await evaluate('delete window.probePose')
    }
    if(cards){
      await evaluate('resumeGame()')
      await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:560,y:392,button:'left',clickCount:1})
      await send('Input.dispatchMouseEvent',{type:'mousePressed',x:560,y:392,button:'right',clickCount:1})
      await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:560,y:392,button:'right',clickCount:1})
      await until('!checkGame.Viewport.Canvas.dataset.inspect')
      await click('tab0','left')
      if(game==='arena'&&profile)await evaluate('('+lockPracticeClock+')()')
      await click('practice','left')
      await until('checkGame.Scenes.Current.api?.state?.match?.id')
      if(game==='arena'&&profile){
        await until('window.practiceFrame===108')
        result.matchClock=await evaluate('({frame:practiceFrame,hz:60,notice:checkGame.Scenes.Current.battle.notice})')
      }else await wait(1800)
      await shot('match')
      result.match=await evaluate('checkGame.Scenes.Current.api.state.match.hand?.length')
      if(game==='arena')result.meshes=await evaluate('Number(checkGame.Viewport.Canvas.dataset.handMeshes)')
    }
    if(profile&&cards)result.matchProbe=await evaluate('probe.read()')
    if(profile&&game==='arena'&&process.env.M14_RECOVERY==='1'){
      await evaluate('checkGame.step=()=>0')
      forcingLoss=true
      try{result.recovery=await evaluate('('+recover+')(10)')}
      finally{forcingLoss=false}
      result.lossReports=lossReports
      await shot('restored')
    }
    if(profile)await evaluate('probe.reset()')
    await evaluate('checkGame.unmount()')
    if(profile)result.teardown=await evaluate('new Promise(resolve=>setTimeout(()=>resolve(probe.read()),160))')
    const receipt={browser,info,result,errors,profile,duration,images:{},build,memory,readyMs,pair,candidate,captures,
      separatePhases:profile}
    const ref=checks(game,control?candidate:baseline)
    if(profile&&!control){
      const files=cards?['active','match','initial',...Object.keys(result.materials??{})]:['active']
      for(const folder of references.map(label=>checks(game,label))){
        const images=folder===ref?receipt.images:receipt.images121={}
        for(const file of files){
          const data=[folder,out].map(dir=>fs.readFileSync(path.join(dir,file+'.png'),'base64'))
          images[file]=await evaluate('('+comparePng+')(...'+JSON.stringify(data)+')')
        }
      }
      if(result.recovery){
        const data=['match','restored'].map(file=>fs.readFileSync(path.join(out,file+'.png'),'base64'))
        result.restoreDifference=await evaluate('('+comparePng+')(...'+JSON.stringify(data)+')')
      }
      console.log(receipt.images)
    }
    fs.writeFileSync(path.join(out,'receipt.json'),JSON.stringify(receipt))
    record={file:path.relative(root,out),receipt}
    const {frame,cpu,gpu,...rest}=result
    console.log({info,...rest,samples:frame.length,frameMs:summary(frame),cpuMs:summary(cpu),gpuMs:summary(gpu)})
    assert.equal(errors.length,0,errors.slice(0,3).join('\n'))
    if(result.materials){
      const poses=Object.keys(result.materials)
      const frames=new Set(poses.map(key=>fs.readFileSync(path.join(out,key+'.png'),'base64')))
      assert.equal(frames.size,poses.length,'Repeated material capture, inspect overlays before freezing')
    }
    assert.equal(info.id,result.scene)
    if(result.recovery){
      assert.equal(result.recovery.length,10)
      assert.equal(result.lossReports,10)
      assert.ok(result.restoreDifference.mean<=2&&result.restoreDifference.fraction<=.01,'Restored image differs')
      assert.ok(result.recovery.every(x=>x.meshes===result.meshes&&x.meshes>0))
      assert.equal(result.teardown.scheduled,0)
    }
    assert.ok(result.elapsed>=duration)
    assert.ok(result.adapter&&!/software|swiftshader|llvmpipe/i.test(result.adapter))
    if(profile&&control){
      if(!fs.existsSync(ref))fs.cpSync(out,ref,{recursive:true})
      else{
        const frozen=JSON.parse(fs.readFileSync(path.join(ref,'receipt.json')))
        if(frozen.build?.fixture)assert.equal(frozen.build.fixture,build.fixture,'Frozen source mismatch')
        if(frozen.build?.integrity)assert.equal(frozen.build.integrity,build.integrity,'Frozen package mismatch')
      }
    }
    if(profile&&!control)checkReplacement(game,JSON.parse(fs.readFileSync(path.join(ref,'receipt.json'))),receipt)
    if(receipt.images121)checkReplacement(game,JSON.parse(fs.readFileSync(path.join(checks(game,'prior121'),'receipt.json'))),{...receipt,images:receipt.images121})
  },{phase:()=>game,timeout:pacing?270000:210000})
  return record
}
for(const game of games.length?games:['circus','kungfu','office3d','cards']){
  if(profile){
    try{await run(game,candidate)}catch(e){console.error(e);process.exitCode=1}
    continue
  }
  assert(supported.includes(game))
  const work=path.join(root,candidate,game)
  const build=JSON.parse(fs.readFileSync(path.join(work,'build.json')))
  assert.ok(!build.diagnostic&&build.bundles,'Use a packed candidate')
  const reference=JSON.parse(fs.readFileSync(path.join(checks(game,baseline),'receipt.json')))
  const probes=fs.readdirSync(work).filter(key=>key.startsWith('run-')).map(key=>path.join(work,key,'receipt.json'))
    .filter(file=>fs.existsSync(file)).map(file=>JSON.parse(fs.readFileSync(file)))
    .filter(r=>r.profile&&r.build?.integrity===build.integrity&&JSON.stringify(r.build.bundles)===JSON.stringify(build.bundles))
    .filter(r=>baseline!=='prior121'||r.images121)
    .filter(r=>game!=='arena'||r.result.matchClock?.frame===108)
  assert.ok(probes.length,'Probe this package before measuring')
  for(const receipt of probes){
    assert.equal(receipt.errors.length,0)
    checkReplacement(game,reference,baseline==='prior121'?{...receipt,images:receipt.images121}:receipt)
  }
  const series=fs.mkdtempSync(path.join(work,'series-'))
  const rows=[]
  for(let pair=1;pair<=5;pair++){
    const order=pair%2?[baseline,candidate]:[candidate,baseline]
    for(const name of order){
      const {file,receipt}=await run(game,name,pair)
      const {browser,info,build,memory,captures,result,readyMs}=receipt
      const {frame,cpu,gpu,adapter,elapsed,peakHeap,match}=result
      const settings=JSON.stringify([browser.product,adapter,build.three,info.id,info.positions,info.pose,match])
      if(rows.length)assert.equal(settings,rows[0].settings,'Different profile or input')
      rows.push({pair,name,settings,file,build,memory,captures,readyMs,elapsed,peakHeap,
        frame:summary(frame),cpu:summary(cpu),gpu:summary(gpu),gpuSamples:gpu.length,
        frames:frame.length,above25ms:frame.filter(ms=>ms>25).length})
      fs.writeFileSync(path.join(series,'results.json'),JSON.stringify(rows,null,2))
    }
  }
}
