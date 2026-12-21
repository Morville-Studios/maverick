// Runs in the static portal origin. Load the same engine bytes as the shipped 2D demo.
export async function loadingProbe() {
  const {Game,Scene}=await import('/examples/circus/maverick.esm.js')
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
  const ensure=(value,label)=>{if(!value)throw Error(label)}
  const host=document.body.appendChild(document.createElement('div'))
  host.style.cssText='position:fixed;inset:0;width:360px;height:540px'
  let updates=0,presses=0,tries=0,boots=0
  class Sample extends Game {
    onReady(){boots++}
    onUpdate(){updates++}
    onKeyDown(){presses++}
    onDisengaged(){}
  }
  const g=new Sample({name:'loading-study',viewport:{width:320,height:180}})
  const scene=id=>{const s=new Scene(g.Logger,{id});g.Scenes.add(s);return s}
  const first=scene('first'),second=scene('second'),third=scene('third')
  const logo='/favicon.png'
  first.onPreload=batch=>{
    batch.image('one',logo)
    batch.image('two',logo)
    batch.json('map','data:application/json,%7B%22tiles%22%3A2%7D')
  }
  second.onPreload=batch=>batch.task('scene',async()=>{
    await wait(240)
    if(!tries++)throw Error('simulated offline')
  })
  const start=performance.now()
  try {
    const canvas=g.mount(host,{deferStart:true})
    const overlay=()=>host.querySelector('[data-maverick-loading]')?.shadowRoot
    const boot=g.launch('first',{logo})
    ensure(overlay()?.querySelector('img').alt==='Maverick','launch brand')
    await wait(250)
    canvas.dispatchEvent(new KeyboardEvent('keydown',{key:'s',code:'KeyS'}))
    ensure(!presses&&!updates&&g.step(1)===0,'gameplay during startup')
    await boot.ready
    const elapsed=performance.now()-start
    ensure(elapsed>=4990&&!overlay()&&boots===1,'early or duplicate launch')
    ensure(g.Assets.get('map').tiles===2&&g.Sprites.getSource('one')===g.Sprites.getSource('two'),'decoded aliases')
    g.pause()
    const load=g.Scenes.loadTo('second',g)
    await load.ready.then(()=>{throw Error('expected failure')},error=>ensure(error.assetId==='scene','missing failure details'))
    ensure(overlay().querySelector('img').getAttribute('src')===logo,'custom logo')
    ensure(!overlay().querySelector('button').parentElement.hidden,'missing recovery')
    overlay().querySelector('button').click()
    for(let i=0;i<100&&g.IsLoading;i++)await wait(50)
    ensure(g.Scenes.Current===second&&!overlay()&&!g.Sprites.hasSource('one')&&g.IsPaused,'retry or release')
    g.unmount()
    const next=document.body.appendChild(document.createElement('div'))
    try {
      g.mount(next)
      const active=g.Scenes.loadTo('third',g,{transition:{duration:.12,type:'fade'}})
      await active.ready
      ensure(boots===1&&g.Scenes.Current===third&&!g.Scenes.IsTransitioning&&g.IsPaused,'remount and fade')
    } finally {g.terminate();g.unmount();next.remove()}
    const {LoadingSession}=await import('/examples/circus/maverick.esm.js')
    const demo=document.createElement('div')
    host.appendChild(demo)
    const session=new LoadingSession({target:demo,logo,logoAlt:'Project logo'})
    const started=performance.now()
    try {
      const slow=session.run('slow',batch=>batch.task('long-scene',()=>wait(8000)))
      await wait(180)
      Object.defineProperty(document,'hidden',{value:true,configurable:true})
      document.dispatchEvent(new Event('visibilitychange'))
      await wait(1400)
      delete document.hidden
      document.dispatchEvent(new Event('visibilitychange'))
      const label=()=>demo.firstElementChild?.shadowRoot.querySelector('img')?.alt
      await wait(3900)
      ensure(label()==='Maverick','hidden time counted against branding')
      await wait(1470)
      ensure(label()==='Project logo'&&session.busy,'slow-load brand or gate')
      await slow.ready
      const slowMs=performance.now()-started
      ensure(slowMs>=7980&&slowMs<11000&&!demo.childElementCount,'serial startup delay')
      return {elapsed,tries,boots,slowMs}
    } finally {
      delete document.hidden
      session.dispose()
      demo.remove()
    }
  } finally { if(g.Loading)g.terminate();host.remove() }
}
