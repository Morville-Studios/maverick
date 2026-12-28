import test from 'node:test';
import assert from 'node:assert/strict';
import {Game, InputManager, Scene, UIButton, captureInputFrame, type FixedInputFrame} from '../src';
import {DrawRecovery} from '../src/DrawRecovery';

function bind(input:InputManager){
  input.bindAction('walk',['ArrowRight']);
  input.bindAction('jump',['Space']);
  input.bindComposite('both',{all:['walk','jump'],holdTicks:2});
  input.bindComposite('turn',{axis:{stick:2,gamepadIndex:1}});
}
const idle:FixedInputFrame={held:[],pressed:[],released:[],axes:[],touches:[]};
class Fixture extends Game{
  updates=0;
  inspect=()=>{};
  onReady(){bind(this.Input);}
  onDisengaged(){}
  onUpdate(){this.updates++;this.inspect();}
  onDraw(){}
}
function make(fps=60){
  const g=new Fixture({name:'fixture',viewport:{fps}});
  g.start();
  g.pause();
  return g;
}

test('resolved input includes edges, analog metadata, hold chords, idle and two touches',()=>{
  const g=make(), input=new InputManager();
  bind(input);
  const previous=Object.getOwnPropertyDescriptor(globalThis,'navigator');
  try{
    let axis=0;
    Object.defineProperty(globalThis,'navigator',{configurable:true,value:{
      getGamepads:()=>[null,{connected:true,index:1,buttons:[],axes:[0,0,axis]}]
    }});
    const frames=Array.from({length:600},(_,i)=>{
      axis=i%10===0?0:i%2?.75:-.625;
      input.setKeyState('ArrowRight',i%10>=2);
      input.setKeyState('Space',i%10>=4);
      input.setTouchPoint(3,5+i%8,5,i%10>=3);
      input.setTouchPoint(7,40,35,i%10>=6);
      input.update();
      return captureInputFrame(input,[2],1);
    });
    axis=1;
    const playback=g.beginReplay(frames);
    g.inspect=()=>assert.deepEqual(captureInputFrame(g.Input,[2],1),frames[g.updates-1]);
    for(let i=0;i<600;i++){
      g.Input.setKeyState('Space',true);
      const result=playback.next();
      assert.equal(result.tick,i+1);
      assert.equal(result.status,'completed');
      assert.equal(result.phase,'contacts');
      assert.deepEqual(result.unsupported,[]);
      assert(g.IsPaused);
    }
    assert(playback.closed);
    assert(!g.Input.isActionPressed('jump'));
    assert.equal(g.Input.getGamepadAxis(2,1),1);
    assert.equal(playback.next().reason,'finished');
  }finally{
    g.terminate();
    if(previous)Object.defineProperty(globalThis,'navigator',previous);
    else Reflect.deleteProperty(globalThis,'navigator');
  }
});

for(const fps of [60,120])test('loading, modal, recovery and disposal gate ticks at '+fps+' Hz',async()=>{
  const game=new Fixture({name:'gates',viewport:{fps}});
  const events=new EventTarget();
  const recovery=new DrawRecovery(events as HTMLCanvasElement,()=>{},()=>{});
  try{
    const first=new Scene(game.Logger,{id:'first'}),second=new Scene(game.Logger,{id:'second'});
    second.onPreload=batch=>batch.task('test',()=>42);
    game.Scenes.add(first);
    game.Scenes.add(second);
    await game.launch('first').ready;
    game.pause();
    const session=game.beginReplay([idle,idle]);
    const blocked=(reason:string)=>{
      const step=session.next();
      assert.deepEqual([step.status,step.reason,step.tick,step.consumed,game.updates],
        ['blocked',reason,0,false,0]);
    };
    const load=game.Scenes.loadTo('second',game);
    blocked('loading');
    await load.ready;
    const button=new UIButton({id:'menu',label:'Menu',bounds:{x:0,y:0,width:30,height:10}});
    game.UI.add(button);
    const close=game.UI.pushModal([button]);
    blocked('modal');
    close();
    // Bind the real recovery gate to a headless event source.
    Object.defineProperty(game,'recovery',{value:recovery,writable:true,configurable:true});
    events.dispatchEvent(new Event('webglcontextlost',{cancelable:true}));
    blocked('recovery');
    events.dispatchEvent(new Event('webglcontextrestored'));
    blocked('recovery');
    const tick=session.next();
    assert.deepEqual([tick.status,tick.tick,tick.scene,game.updates],['completed',1,'second',1]);
    game.terminate();
    assert.equal(session.next().status,'closed');
    assert.equal(game.updates,1);
  }finally{recovery.dispose();game.terminate();}
});

for(const fps of [60,120])test('error keeps the last completed phase at '+fps+' Hz',()=>{
  const g=make(fps);
  try{
    const failure=new Error('update failed');
    let timers=0;
    g.Timers.every(1/fps,()=>timers++);
    g.inspect=()=>{throw failure;};
    const session=g.beginReplay([idle,idle]);
    assert.throws(()=>session.next(),error=>error===failure);
    const step=session.last!;
    assert.deepEqual([step.status,step.reason,step.phase,step.tick,step.consumed],
      ['interrupted','interrupted','behaviors',1,true]);
    step.unsupported.push('changed');
    assert.equal(session.next().status,'closed');
    assert.equal(session.next().tick,1);
    assert.deepEqual(session.last?.unsupported,[]);
    assert.equal(timers,1);
    assert.equal(g.updates,1);
    assert(!g.IsReplaying&&g.IsPaused);
  }finally{g.terminate();}
});

for(const fps of [60,120])test('one paused tick at '+fps+' Hz preserves the live accumulator',()=>{
  const g=make(fps), dt=1/fps, target={x:0};
  try{
    g.pause();
    assert.equal(g.step(dt*.75),0);
    g.pause();
    g.timeScale=0;
    let timers=0,contacts=0,behaviors=0;
    g.Timers.every(dt,()=>timers++);
    g.Tweens.to(target,{x:200},200*dt);
    const capture=g.Scenes.captureVisualContacts.bind(g.Scenes);
    const update=g.Scenes.updateVisualBehaviors.bind(g.Scenes);
    g.Scenes.captureVisualContacts=()=>{contacts++;capture();};
    g.Scenes.updateVisualBehaviors=t=>{behaviors++;update(t);};
    const session=g.beginReplay(Array(100).fill(idle));
    for(let i=1;i<=100;i++){
      assert.equal(g.step(1),0);
      assert.equal(session.next().status,'completed');
      assert.equal(g.updates,i);
      assert.equal(timers,i);
      assert.equal(contacts,i);
      assert.equal(behaviors,i);
      assert(Math.abs(target.x-i)<1e-9);
    }
    g.timeScale=1;
    g.pause();
    assert.equal(g.step(dt*.26),1);
  }finally{g.terminate();}
});

test('legacy frames report limitations and failed, cancelled or interrupted sessions release control',()=>{
  const g=make();
  try{
    assert.throws(()=>g.beginReplay([{...idle,axes:[2]}]));
    assert.throws(()=>g.beginReplay([{...idle,pressed:['jump']}]));
    const abort=new AbortController();
    const session=g.beginReplay([{...idle,axes:[.5],held:['turn']},idle],abort.signal);
    assert.deepEqual(session.next().unsupported,['legacy-axis-layout','composite:turn']);
    abort.abort();
    assert.equal(session.next().reason,'cancelled');
    assert(!g.IsReplaying);
    g.Timers.after(0,()=>g.pause());
    const step=g.beginReplay([idle]).next();
    assert.equal(step.status,'interrupted');
    assert.equal(step.consumed,true);
    assert.equal(step.phase,'timers');
    assert(g.IsPaused);
    g.inspect=()=>{throw Error('test failure');};
    assert.throws(()=>g.beginReplay([idle]).next(),/test failure/);
    assert(g.IsPaused&&!g.IsReplaying);
    const final=g.beginReplay([idle]);
    g.terminate();
    assert(final.closed);
  }finally{g.terminate();}
});
