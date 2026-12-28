// Disposable game-owned rules. The production runtime knows nothing about stages.
export async function check(){
  const {Game,Scene,FixedReplay,InputManager,captureInputFrame,SaveManager,mountGameShell,readGamePreferences}=await import('/esm/index.js')
  const assert=(ok,msg)=>{if(!ok)throw Error(msg)}
  const {stages:entries,gameStep,bind,stageGame}=await import('/stage12.mjs')
  const initial={seed:992,stage:entries[97],coins:5,key:true,quest:true,target:false,gate:false,x:0}
  const steps=new FixedReplay(1/60,initial),source=new InputManager(),expected={...initial}
  bind(source)
  let axis=0
  const previous=Object.getOwnPropertyDescriptor(navigator,'getGamepads')
  Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[
    null,{index:1,connected:true,buttons:[],axes:[0,0,axis]}
  ]})
  const host=document.createElement('div')
  document.body.append(host)
  class GameFixture extends stageGame(Game,Scene){
    state={...initial}
    seen=0
    clicks=0
    onKeyDown(){this.clicks++}
    onUpdate(){
      const recorded=captureInputFrame(this.Input,[2],1)
      assert(JSON.stringify(recorded)===JSON.stringify(frames[this.seen]),'Input drift '+this.seen)
      this.seen++
      super.onUpdate()
      if(this.broken)this.state.gate=false
      if(this.seen===600)this.Scenes.switchTo('exit',this)
    }
    onDraw(){this.Viewport.clear()}
    grant(n){
      if(!Number.isInteger(n)||n<0||n>500)return false
      this.state.coins=n
      return true
    }
  }
  let frames
  try{
    for(let i=0;i<600;i++){
      axis=i%10===0?0:i%2?.625:-.75
      source.setKeyState('spawn',i===10)
      source.setKeyState('remove',i===30)
      source.setKeyState('open',i>=136&&i<=140)
      source.setKeyState('right',i%10>2)
      source.setTouchPoint(3,25+i%6,9,i%10>3)
      source.setTouchPoint(7,50,20,i%10>6)
      source.update()
      steps.record(captureInputFrame(source,[2],1))
      gameStep(expected,source)
      steps.checkpoint(expected)
    }
    const baseline=steps.snapshot()
    frames=baseline.frames
    assert(baseline.checkpoints[11].state.target&&!baseline.checkpoints[31].state.target&&expected.gate,'Invalid fixture')
    axis=1
    const failures=[]
    for(const broken of [true,false]){
      const game=new GameFixture({viewport:{width:320,height:180,fps:60}})
      game.broken=broken
      try{
        const canvas=game.mount(host,{shell:{storageKey:'qa12-temporary'}})
        game.pause()
        assert(!game.grant(501)&&game.state.coins===5,'Invalid state accepted')
        const session=game.beginReplay(frames,AbortSignal.timeout(30000))
        host.querySelector('[aria-label="Graphics settings"]').click()
        const blocked=session.next()
        assert(!blocked.consumed&&blocked.tick===0&&blocked.reason==='modal','Menu advanced game')
        host.querySelector('[aria-label="Close options"]').click()
        await new Promise(r=>setTimeout(r,50))
        canvas.dispatchEvent(new Event('webglcontextlost',{cancelable:true}))
        assert(session.next().reason==='recovery','Lost context consumed a frame')
        canvas.dispatchEvent(new Event('webglcontextrestored'))
        assert(session.next().reason==='recovery','Recovery redraw advanced game')
        let first=null
        for(let i=1;i<=600;i++){
          if(i%30===0){
            await new Promise(requestAnimationFrame)
            canvas.dispatchEvent(new KeyboardEvent('keydown',{key:'open',code:'KeyO'}))
            assert(game.seen===i-1&&game.clicks===0,'Live input or animation loop leaked')
          }
          const result=session.next()
          assert(result.status==='completed'&&result.consumed&&result.tick===i&&!result.unsupported.length,'Step failed '+JSON.stringify(result))
          assert(result.scene===(i===600?'exit':initial.stage),'Wrong scene')
          if(first===null&&JSON.stringify(game.state)!==JSON.stringify(baseline.checkpoints[i].state))first=i
        }
        assert(session.closed&&game.IsPaused&&!game.IsReplaying,'Session leaked')
        canvas.focus()
        canvas.dispatchEvent(new KeyboardEvent('keydown',{key:'open',code:'KeyO'}))
        assert(game.clicks===1,'Live input failed to resume')
        failures.push(first)
      }finally{game.unmount()}
    }
    assert(failures[0]===137&&failures[1]===null,'Mismatch escaped comparison')
    // The profile is disposable. Treat these two records as existing player data.
    const live=new SaveManager('player',1)
    const sentinel=live.save('main',{stage:84,coins:70})
    localStorage.setItem('maverick.graphics.player',JSON.stringify({scale:.65,profile:'balanced'}))
    const preferences=readGamePreferences('player')
    const set=Storage.prototype.setItem
    const playSurface=document.createElement('canvas')
    let liveWrites=0,callbacks=0
    Storage.prototype.setItem=function(key,value){
      if(!/^maverick\.graphics\.qa12-project-[01]$/.test(key))liveWrites++
      return set.call(this,key,value)
    }
    try{
      for(let cycle=0;cycle<20;cycle++){
        const namespace='qa12-project-'+cycle%2
        const temporary=new Map()
        const storage={
          getItem:key=>temporary.get(key)??null,setItem:(key,data)=>temporary.set(key,data),
          removeItem:key=>temporary.delete(key)
        }
        const progress=new SaveManager(namespace,1,storage)
        const game=new GameFixture({viewport:{width:64,height:64,fps:60}})
        const exit=new AbortController()
        const shell=mountGameShell(host,{storageKey:namespace})
        let playback
        try{
          shell.surface.appendChild(playSurface)
          game.mount(playSurface)
          game.pause()
          assert(!progress.load('main')&&!readGamePreferences(namespace),'Temporary state survived reset')
          assert(JSON.stringify(game.state)===JSON.stringify(initial),'Unexpected project state')
          const scale=host.querySelector('[aria-label="Render scale"]')
          scale.value=cycle%2?'0.8':'0.65'
          scale.dispatchEvent(new Event('change'))
          assert(readGamePreferences(namespace)?.renderScale===Number(scale.value),'Missing scoped settings')
          game.Timers.after(1,()=>callbacks++)
          playback=game.beginReplay(frames,exit.signal)
          for(let i=0;i<14;i++)assert(playback.next().status==='completed','Replay restart failed')
          assert(game.state.target&&game.Input.isActionPressed('right'),'Fixture did not leave a pending input')
          progress.save('main',game.state)
          assert(progress.load('main').data.target,'Disposable save absent')
          if(cycle%3===0)exit.abort()
          if(cycle%3===1)playback.cancel()
        }finally{
          game.unmount()
          shell.dispose()
          temporary.clear()
          localStorage.removeItem('maverick.graphics.'+namespace)
        }
        game.Timers.update(2)
        assert(playback.closed&&playback.next().status==='closed'&&!game.IsLoopActive&&!game.IsReplaying,'Stale replay')
        assert(!game.Input.isActionPressed('right')&&!callbacks&&!host.children.length,'Pending callbacks or controls')
        assert(JSON.stringify(live.load('main'))===JSON.stringify(sentinel),'Player save changed')
        assert(JSON.stringify(readGamePreferences('player'))===JSON.stringify(preferences),'Player settings changed')
      }
      assert(!liveWrites,'Unexpected writes to player storage')
    }finally{Storage.prototype.setItem=set}
    return {stage:initial.stage,firstMismatch:failures,frames:frames.length,resets:20,liveWrites,callbacks}
  }finally{
    host.remove()
    if(previous)Object.defineProperty(navigator,'getGamepads',previous)
    else delete navigator.getGamepads
  }
}
