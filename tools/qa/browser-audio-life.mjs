// Local Chromium only. node tools/qa/browser-audio-life.mjs [dist/browser/index.js]
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createServer} from 'node:http'
import {setTimeout as wait} from 'node:timers/promises'
import {withGameBrowser} from './with-game-browser.mjs'

const engine = readFileSync(process.argv[2] ?? 'dist/browser/index.js')
const server = createServer((req,res)=>{
  if (req.url === '/engine.js') {
    res.writeHead(200,{'content-type':'text/javascript'})
    res.end(engine)
  } else {
    res.writeHead(200,{'content-type':'text/html'})
    res.end('<!doctype html><title>Managed loading test</title><main style="width:480px;height:270px"></main>')
  }
})

// Execute in the owned page. Verify actual PCM after two wraps, without writing
// an audio file or sending the calibration signal to the device speakers.
async function checkLoop() {
  const {SoundMixer,GameLog,GameLogLevels} = await import('/engine.js')
  const rate=48000, start=512, end=1536, fade=128, at=256
  const offline = new OfflineAudioContext(2,at+end+2*(end-start),rate)
  const native=window.AudioContext
  let mixer
  try {
    window.AudioContext=class { constructor(){ return offline } }
    mixer=new SoundMixer(new GameLog('loop',GameLogLevels.warn),0)
  } finally { window.AudioContext=native }
  try {
    const buffer=offline.createBuffer(2,end+64,rate)
    for (let c=0;c<2;c++) {
      const data=buffer.getChannelData(c)
      data.fill(c ? -.25 : .25,0,start)
      data.fill(.5,start,end)
      data[0]=.75
      data[start]=-.125
    }
    const region={version:1,sampleRate:rate,startFrame:start,endFrame:end,crossfadeFrames:fade}
    const handle=mixer.schedule(buffer,{at:at/rate,region,bus:'music'})
    if (!handle) throw Error('No offline audio handle')
    const output=await offline.startRendering()
    let maxError=0
    for (let c=0;c<2;c++) {
      const data=output.getChannelData(c)
      for (let i=0;i<data.length;i++) {
        const t=i-at, frame=t<end?t:start+(t-end)%(end-start)
        const intro=c ? -.25 : .25
        let expected=frame < start ? intro : .5
        if (frame<0) expected=0
        if (frame===0) expected=.75
        if (frame===start) expected=-.125
        if (frame>=end-fade) {
          const angle=(frame-end+fade)*Math.PI/(2*(fade-1))
          expected=.5*Math.cos(angle)+intro*Math.sin(angle)
        }
        maxError=Math.max(maxError,Math.abs(data[i]-expected))
      }
      if (buffer.getChannelData(c)[end-1]!==.5) throw Error('Input buffer changed')
    }
    return {maxError,frames:output.length,channels:output.numberOfChannels}
  } finally { mixer.dispose() }
}

async function setup(shell,timeoutMs) {
  const {Game,Scene}=await import('/engine.js')
  const counts={starts:0,loads:0,attempts:0,frames:0}
  class Probe extends Game {
    onReady(){counts.starts++}
    onDisengaged(){}
    onUpdate(){}
    onDraw(){
      this.Viewport.Draw.fillStyle='#023'
      this.Viewport.Draw.fillRect(0,0,320,180)
      counts.frames++
    }
  }
  const game=new Probe({name:'Managed test',autoResumeOnFocus:true,viewport:{width:320,height:180}})
  window.probe={game,counts}
  const scene=new Scene(game.Logger,{id:'boot'})
  scene.onPreload=batch=>{
    batch.task('decode',()=>new Promise(resolve=>{counts.loads++;probe.finish=resolve}))
    batch.task('retry',signal=>{
      if (++counts.attempts===1) return new Promise(resolve=>signal.addEventListener('abort',()=>resolve(),{once:true}))
    })
  }
  game.Scenes.add(scene)
  probe.canvas=game.mount(document.querySelector('main'),{shell,deferStart:true})
  probe.launch=()=>{
    probe.request=game.launch('boot',{quickPlay:true,timeoutMs,concurrency:1})
    probe.request.ready.catch(error=>{probe.failure=[error.stage,error.assetId]})
  }
  return !!document.querySelector('[data-maverick-shell]')
}

await withGameBrowser(server,async({open,evaluate,send,errors})=>{
  async function until(expression) {
    for (let i=0;i<160;i++) {
      assert.deepEqual(errors,[])
      if (await evaluate(expression)) return
      await wait(50)
    }
    throw Error('Timed out waiting for '+expression+' '+await evaluate(
      'JSON.stringify([document.visibilityState,probe.counts,probe.failure,probe.game.Loading?.snapshot])'))
  }
  async function hidden(check) {
    const {targetId}=await send('Target.createTarget',{url:'about:blank',background:false})
    try {
      await until('document.hidden')
      await check()
    } finally {
      try { await send('Page.bringToFront') }
      finally { await send('Target.closeTarget',{targetId}) }
    }
    await until('!document.hidden')
  }
  await open('/')
  const pcm=await evaluate('('+checkLoop.toString()+')()')
  assert.ok(Number.isFinite(pcm.maxError)&&pcm.maxError<1e-6,JSON.stringify(pcm))
  console.log('Loop output',pcm)
  const budget=1200
  for (const shell of [false,true]) {
    await open('/?shell='+shell)
    try {
      assert.equal(await evaluate('('+setup.toString()+')('+shell+','+budget+')'),shell)
      await hidden(async()=>{
        await evaluate('probe.launch()')
        await wait(budget+300)
        assert.equal(await evaluate('probe.counts.loads'),0)
      })
      await until('probe.counts.loads===1')
      await hidden(async()=>{
        await wait(budget+300)
        await evaluate('probe.finish()')
        assert.deepEqual(await evaluate('[probe.game.Loading.snapshot.phase,probe.counts.attempts]'),['loading',0])
      })
      await until('!!probe.failure')
      assert.deepEqual(await evaluate('probe.failure'),['timeout','retry'])
      await evaluate('probe.request.retry().ready')
      await until('probe.counts.frames>2 && probe.game.IsLoopActive')
      assert.deepEqual(await evaluate('[probe.counts.starts,probe.counts.loads,probe.counts.attempts]'),[1,1,2])
      await evaluate('probe.ctx=probe.game.Sounds.outputContext; probe.ctx.suspend()')
      assert.equal(await evaluate('probe.ctx.state'),'suspended')
      const point=await evaluate(`(()=>{
        const r=probe.canvas.getBoundingClientRect()
        return {x:r.left+r.width/2,y:r.top+r.height/2}
      })()`)
      for (const type of ['mousePressed','mouseReleased'])
        await send('Input.dispatchMouseEvent',{...point,type,button:'left',clickCount:1})
      await until('probe.ctx.state==="running" && probe.ctx.currentTime>0')
      await hidden(async()=>{
        await until('probe.game.IsPaused && probe.ctx.state==="suspended"')
        const time=await evaluate('probe.ctx.currentTime')
        await wait(120)
        assert.equal(await evaluate('probe.ctx.currentTime'),time)
      })
      const frames=await evaluate('probe.counts.frames')
      await until('!probe.game.IsPaused && probe.ctx.state==="running" && probe.counts.frames>'+frames)
      await evaluate('probe.game.terminate(); probe.game.unmount()')
      await until('probe.ctx.state==="closed" && !probe.game.IsLoopActive && !document.querySelector("main canvas")')
      assert.deepEqual(errors,[])
      console.log('Managed startup, retry, gesture and recovery passed',{shell})
    } finally {
      await evaluate('if(window.probe?.game.Viewport.Canvas){probe.game.terminate();probe.game.unmount()}')
    }
  }
},{timeout:90000})
