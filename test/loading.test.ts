import test from 'node:test'
import assert from 'node:assert/strict'
import {Game, Scene, LoadingSession, LoadingBatch, LoadingError} from '../src'

const turn = () => new Promise<void>(resolve=>setTimeout(resolve,0))
class Demo extends Game {
  log:string[]=[]
  updates=0
  onReady(){this.log.push('ready')}
  onDisengaged(){}
  onUpdate(){this.updates++}
  scene(id:string,declare?:(batch:LoadingBatch)=>void){
    const scene=new Scene(this.Logger,{id})
    scene.onPreload=declare
    scene.onEnter=()=>this.log.push('enter '+id)
    scene.onExit=()=>this.log.push('exit '+id)
    scene.onDraw=()=>this.log.push('draw '+id)
    this.Scenes.add(scene)
    return scene
  }
}

test('boot blocks gameplay, first frame follows hooks, later switches keep pause and leases',async t=>{
  const g=new Demo()
  t.after(()=>g.terminate())
  let release!:()=>void, shared=0, disposed=0
  const pending=new Promise<void>(r=>release=r)
  g.onPreload=b=>b.task('game',()=>++shared)
  const a=g.scene('a',b=>b.task('a',()=>pending,false,()=>disposed++))
  g.scene('b',b=>b.task('b',()=>2))
  const handle=g.launch('a')
  await turn()
  assert.equal(a.Loading?.phase,'loading')
  assert.equal(g.step(1),0)
  assert.equal(g.stepOnce(1),0)
  assert.equal(g.log.length,0)
  release()
  await handle.ready
  assert.deepEqual(g.log,['ready','enter a','draw a'])
  assert.equal(g.Loading?.snapshot.phase,'active')
  assert.equal(g.step(1/60),1)
  g.pause()
  assert.throws(()=>g.Scenes.switchTo('b',g),/loadTo/)
  await g.Scenes.loadTo('b',g).ready
  assert.equal(g.IsPaused,true)
  assert.equal(g.Assets.get('game'),1)
  assert.equal(g.Assets.has('a'),false)
  assert.equal(disposed,1)
  assert.deepEqual(g.log.slice(-3),['exit a','enter b','draw b'])
  for(let i=0;i<50;i++) await g.Scenes.loadTo(i%2?'b':'a',g).ready
  assert.equal(disposed,26)
  assert.equal(shared,1)
  assert.equal(g.updates,1)
})

test('supersession, layer push/pop, back and stale task disposal',async t=>{
  const g=new Demo()
  t.after(()=>g.terminate())
  g.scene('a')
  let done!:()=>void, discarded=0
  g.scene('b',b=>b.task('pending',()=>new Promise<void>(r=>done=r),false,()=>discarded++))
  g.scene('c',b=>b.task('layer',()=>1))
  await g.launch('a').ready
  const b=g.Scenes.loadTo('b',g)
  await turn()
  assert.equal(g.step(1),0)
  const c=g.Scenes.loadTo('c',g,{mode:'push',layer:{pauseBelow:true}})
  await assert.rejects(b.ready,/cancelled/)
  await c.ready
  done()
  await turn()
  assert.equal(discarded,1)
  assert.deepEqual(g.Scenes.LayerIds,['a','c'])
  assert.equal(g.Assets.has('layer'),true)
  g.Scenes.popLayer()
  assert.equal(g.Assets.has('layer'),false)
  const request=g.Scenes.loadTo('b',g)
  request.cancel()
  await assert.rejects(request.ready,/cancelled/)
  assert.equal(g.Scenes.Current?.Id,'a')
  assert.equal(g.IsLoading,false)
  assert.ok(!g.log.includes('enter b'))
})

test('failed assets permit retry without repeating successful work or hooks',async t=>{
  const g=new Demo()
  t.after(()=>g.terminate())
  let a=0,b=0
  g.scene('a',batch=>{
    batch.task('good',()=>++a)
    batch.task('bad',()=>{ if(!b++) throw Error('missing') })
    batch.task('optional',()=>{throw Error('missing')},true)
  })
  const first=g.launch('a')
  await assert.rejects(first.ready, (err:LoadingError)=>err.assetId==='bad')
  assert.equal(g.log.length,0)
  assert.equal(g.IsLoading,true)
  await first.retry().ready
  assert.equal(a,1)
  assert.equal(b,2)
  assert.deepEqual(g.Loading?.snapshot.warnings,['optional'])
  assert.deepEqual(g.log,['ready','enter a','draw a'])
})

test('asset budget, canonical aliases, conflicts and timeouts',async t=>{
  let calls=0,running=0,peak=0
  const session=new LoadingSession({baseURL:'https://example.test/',concurrency:2,timeoutMs:100},{
    async load(kind,id,url){
      calls++
      peak=Math.max(++running,peak)
      await turn()
      running--
      return url
    },release(){}
  })
  t.after(()=>session.dispose())
  await assert.rejects(session.run('a',batch=>{batch.image('x','a');batch.audio('x','a')}).ready,/conflict/)
  assert.equal(calls,0)
  await session.run('b',batch=>{
    batch.manifest({images:{x:'./a',y:'a',z:'z'},sounds:{audio:'a'},version:'1'})
  }).ready
  assert.equal(peak,2)
  assert.equal(calls,3)
  assert.equal(session.get('x'),session.get('y'))
  assert.equal(session.get('x'),'https://example.test/a?v=1')
  assert.equal(session.snapshot.completed,3)
  const stalled=session.run('c',batch=>batch.task('hang',()=>new Promise(()=>{})))
  await assert.rejects(stalled.ready,/timeout/)
  stalled.cancel()
  assert.equal(session.snapshot.phase,'cancelled')
})

test('termination interrupts in-flight work, prevents late entry and releases leases',async()=>{
  const g=new Demo()
  let aborted=false
  g.scene('a',batch=>batch.task('x',signal=>new Promise(()=>signal.addEventListener('abort',()=>aborted=true))))
  const handle=g.launch('a')
  await turn()
  g.terminate()
  await assert.rejects(handle.ready,/cancelled/)
  assert.equal(aborted,true)
  assert.equal(g.log.length,0)
  assert.equal(g.IsLoopActive,false)
})
