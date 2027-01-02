import test from 'node:test';
import assert from 'node:assert/strict';
import {getEventListeners} from 'node:events';
import {Game, LoadingSession, Scene} from '../src';
import * as shell from '../src/GameShell';
import {recordSurface} from './gpu-probe';

recordSurface();
const turn=()=>new Promise(resolve=>setImmediate(resolve));

function installPage(t:import('node:test').TestContext) {
  const original = Object.getOwnPropertyDescriptor(globalThis,'document');
  const page=Object.assign(new EventTarget(),{
    hidden:true,defaultView:new EventTarget(),
    createElement:()=>Object.assign(new EventTarget(),{style:{}, commands:()=>({})})
  });
  Object.defineProperty(globalThis,'document',{value:page,configurable:true});
  t.after(()=>{
    if(original)Object.defineProperty(globalThis,'document',original);
    else Reflect.deleteProperty(globalThis,'document');
  });
  const show=(visible:boolean)=>{
    page.hidden=!visible;
    page.dispatchEvent(new Event('visibilitychange'));
  };
  return {page,show};
}

class Demo extends Game {
  started=0;
  onReady(){this.started++;}
  onDisengaged(){}
  onUpdate(){}
  onDraw(){}
}

for(const enabled of [false,true]) test('managed startup defers work and first frame with shell='+enabled,async t=>{
  const {page,show}=installPage(t);
  const root={appendChild(){},querySelector(){return null;}} as unknown as HTMLElement;
  const mount=t.mock.method(shell,'mountGameShell',()=>({surface:root,settings:{renderScale:1},dispose(){}}));
  const game=new Demo({name:'lifecycle'});
  try {
    const scene=new Scene(game.Logger,{id:'first'});
    let loads=0;
    scene.onPreload=batch=>batch.task('first',()=>++loads);
    game.Scenes.add(scene);
    game.mount(root,{deferStart:true,shell:enabled});
    assert.equal(mount.mock.callCount(),Number(enabled));
    const request=game.launch('first');
    await turn();
    assert.deepEqual([loads,game.started],[0,0]);
    page.dispatchEvent(new Event('freeze'));
    page.defaultView.dispatchEvent(new Event('pagehide'));
    show(true);
    page.dispatchEvent(new Event('resume'));
    await turn();
    assert.equal(loads,0);
    page.defaultView.dispatchEvent(new Event('pageshow'));
    show(false);
    await turn();
    assert.equal(loads,0);
    show(true);
    await request.ready;
    assert.deepEqual([loads,game.started],[1,1]);
  } finally { game.terminate(); game.unmount(); }
  assert.equal(getEventListeners(page,'visibilitychange').length,0);
});

test('hidden time preserves the remaining deadline, progress resets it and retry reuses completed leases',async t=>{
  const {page,show}=installPage(t);
  show(true);
  let time=0, completed=0, attempts=0, pulse!:()=>void;
  t.mock.timers.enable({apis:['setTimeout']});
  t.mock.method(performance,'now',()=>time);
  const advance=(ms:number)=>{time+=ms;t.mock.timers.tick(ms);};
  const session=new LoadingSession({timeoutMs:100,concurrency:1});
  try {
    const request=session.run('first',batch=>{
      batch.task('done',()=>++completed);
      batch.task('decode',(_,progress)=>{
        if(++attempts===1){ pulse=progress;return new Promise(()=>{}); }
      });
    });
    await turn();
    advance(70);
    pulse();
    advance(80);
    show(false);
    advance(60000);
    show(true);
    advance(19);
    await turn();
    assert.equal(session.snapshot.phase,'loading');
    advance(1);
    await assert.rejects(request.ready,/timeout/);
    assert.equal(getEventListeners(page,'visibilitychange').length,0);
    await request.retry().ready;
    assert.deepEqual([completed,attempts],[1,2]);
  } finally { session.dispose(); }
});

test('completed background tasks wait for the foreground, cancellation and disposal wake hidden workers',async t=>{
  const {page,show}=installPage(t);
  const session=new LoadingSession({concurrency:1});
  try {
    let commits=0,loads=0;
    show(true);
    const request=session.run('first',batch=>{
      batch.task('hide',()=>show(false));
      batch.task('next',()=>++loads);
    },()=>{commits++;});
    await turn();
    assert.deepEqual([loads,commits],[0,0]);
    request.cancel();
    await assert.rejects(request.ready,/cancelled/);
    const next=session.run('second',()=>{loads++;});
    await turn();
    session.dispose();
    await assert.rejects(next.ready,/cancelled/);
    assert.equal(loads,0);
    assert.equal(getEventListeners(page,'visibilitychange').length,0);
  } finally { session.dispose(); }
});
