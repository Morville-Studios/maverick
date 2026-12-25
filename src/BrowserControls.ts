/** Locks the pointer only when explicitly requested. Unlocked drags remain usable after denial. */
export class BrowserPointerLock {
  private x=0;
  private y=0;
  private fallback?:{x:number;y:number};
  private disposed=false;
  private readonly doc:Document;
  private cancelEntry?:()=>void;
  constructor(private readonly element:HTMLElement){
    const doc=this.doc=element.ownerDocument;
    doc.addEventListener('pointerlockchange',this.reset);
    doc.addEventListener('pointerlockerror',this.reset);
    doc.addEventListener('mousemove',this.move);
    doc.defaultView?.addEventListener('blur',this.unlock);
    element.addEventListener('mousedown',this.start);
    doc.addEventListener('mouseup',this.end);
  }
  get locked(){return this.doc.pointerLockElement===this.element;}
  async enter(){
    if(this.disposed||this.cancelEntry||!this.element.requestPointerLock)return false;
    this.reset();
    if(this.locked)return true;
    const doc=this.doc;
    return new Promise<boolean>(resolve=>{
      // Some browsers return void and notify us only by document events.
      // Keep the pending request's listeners until it settles, even on blur,
      // so a late grant cannot trap the pointer on a disposed canvas.
      let cancelled=false,settled=false;
      this.cancelEntry=()=>{cancelled=true;resolve(false);};
      const finish=(granted:boolean)=>{
        if(settled)return;
        settled=true;
        this.cancelEntry=undefined;
        doc.removeEventListener('pointerlockchange',change);
        doc.removeEventListener('pointerlockerror',deny);
        if(cancelled&&this.locked)doc.exitPointerLock();
        resolve(granted&&!cancelled);
      };
      const change=()=>{if(this.locked)finish(true);};
      const deny=()=>finish(false);
      doc.addEventListener('pointerlockchange',change);
      doc.addEventListener('pointerlockerror',deny);
      try{
        const request=this.element.requestPointerLock();
        request?.then(()=>finish(this.locked),deny);
        change();
      }catch{deny();}
    });
  }
  private start=(e:MouseEvent)=>{if(!this.locked)this.fallback={x:e.clientX,y:e.clientY};};
  private end=()=>{this.fallback=undefined;};
  private reset=()=>{this.x=this.y=0;this.end();};
  private move=(e:MouseEvent)=>{
    if(this.locked){this.x+=e.movementX;this.y+=e.movementY;}
    else if(this.fallback){
      this.x+=e.clientX-this.fallback.x;this.y+=e.clientY-this.fallback.y;
      this.start(e);
    }
  };
  /** Relative CSS pixels since last sample. Independent of canvas backing resolution. */
  read(){const delta={x:this.x,y:this.y};this.x=this.y=0;return delta;}
  unlock=()=>{this.cancelEntry?.();this.reset();if(this.locked)this.doc.exitPointerLock();};
  dispose(){
    this.disposed=true;this.unlock();
    this.doc.removeEventListener('pointerlockchange',this.reset);
    this.doc.removeEventListener('pointerlockerror',this.reset);
    this.doc.removeEventListener('mousemove',this.move);
    this.doc.defaultView?.removeEventListener('blur',this.unlock);
    this.element.removeEventListener('mousedown',this.start);
    this.doc.removeEventListener('mouseup',this.end);
  }
}

interface Rumble {duration:number;weakMagnitude:number;strongMagnitude:number}
type HapticPad=Pick<Gamepad,'index'|'connected'> & {vibrationActuator?:Pick<GamepadHapticActuator,'playEffect'|'reset'>|null};
/** Durations in milliseconds. Browser rejections and unsupported actuators return false. */
export class GamepadFeedback {
  private active?:Rumble;
  private since=0;
  private paused=false;
  private closed=false;
  constructor(private readonly pad:HapticPad,private readonly events:EventTarget=globalThis.window,
    private readonly now=()=>performance.now()){
    events?.addEventListener('gamepaddisconnected',this.disconnect);
  }
  private disconnect=(e:Event)=>{if((e as GamepadEvent).gamepad.index===this.pad.index)this.dispose();};
  private async reset(){
    try{return !!await this.pad.vibrationActuator?.reset();}catch{return false;}
  }
  async play(duration:number,weakMagnitude=1,strongMagnitude=1){
    const motor=this.pad.vibrationActuator;
    if(!motor||this.closed||!this.pad.connected||!Number.isFinite(duration)||duration<0||
      ![weakMagnitude,strongMagnitude].every(n=>n>=0&&n<=1))return false;
    const effect=this.active={duration,weakMagnitude,strongMagnitude};
    this.since=this.now();this.paused=false;
    try{return await motor.playEffect('dual-rumble',effect)==='complete';}
    catch{return false;}
    finally{if(this.active===effect&&!this.paused)this.active=undefined;}
  }
  async stop(){this.active=undefined;this.paused=false;return this.reset();}
  async pause(){
    if(!this.active||this.paused)return false;
    this.active={...this.active,duration:Math.max(0,this.active.duration-(this.now()-this.since))};
    this.paused=true;
    return this.reset();
  }
  async resume(){
    if(!this.paused||!this.active?.duration)return false;
    const {duration,weakMagnitude,strongMagnitude}=this.active;
    return this.play(duration,weakMagnitude,strongMagnitude);
  }
  dispose(){
    if(this.closed)return;
    this.closed=true;
    this.events?.removeEventListener('gamepaddisconnected',this.disconnect);
    void this.stop();
  }
}

type PermissionSource={requestPermission?:()=>Promise<string>};
const signed=(v:number|null|undefined,scale:number)=>Number.isFinite(v)?Math.max(-1,Math.min(1,v!/scale)):0;
const neutral=()=>({acceleration:[0,0,0],tilt:[0,0],gyro:[0,0,0],pressure:0});

/** Permission must be requested from a user gesture. Normalized spans are 1g, 90° and 360°/s. */
export class SensorInput {
  private values=neutral();
  private generation=0;
  private disposed=false;
  constructor(private readonly target:Window=window){}
  get sample(){return structuredClone(this.values);}
  async request(){
    if(this.disposed)return false;
    this.disable();
    const request=this.generation;
    const env=this.target as Window & {DeviceMotionEvent?:PermissionSource;DeviceOrientationEvent?:PermissionSource};
    try{
      const grants=await Promise.all([env.DeviceMotionEvent,env.DeviceOrientationEvent].map(
        source=>source?.requestPermission?.()??'granted'));
      if(request!==this.generation||grants.some(g=>g!=='granted'))return false;
      this.target.addEventListener('devicemotion',this.motion);
      this.target.addEventListener('deviceorientation',this.orientation);
      this.target.addEventListener('pointermove',this.pressure);
      this.target.addEventListener('pointerdown',this.pressure);
      this.target.addEventListener('pointerup',this.release);
      this.target.addEventListener('pointercancel',this.release);
      this.target.addEventListener('blur',this.clear);
      return true;
    }catch{return false;}
  }
  private clear=()=>{this.values=neutral();};
  private release=()=>{this.values.pressure=0;};
  private pressure=(event:PointerEvent)=>{this.values.pressure=Math.max(0,signed(event.pressure,1));};
  private motion=(event:DeviceMotionEvent)=>{
    const a=event.acceleration??event.accelerationIncludingGravity,g=event.rotationRate;
    this.values.acceleration=[a?.x,a?.y,a?.z].map(v=>signed(v,9.81));
    this.values.gyro=[g?.alpha,g?.beta,g?.gamma].map(v=>signed(v,360));
  };
  private orientation=(event:DeviceOrientationEvent)=>{
    this.values.tilt=[signed(event.gamma,90),signed(event.beta,90)];
  };
  disable(){
    this.generation++;this.clear();
    this.target.removeEventListener('devicemotion',this.motion);
    this.target.removeEventListener('deviceorientation',this.orientation);
    this.target.removeEventListener('pointermove',this.pressure);
    this.target.removeEventListener('pointerdown',this.pressure);
    this.target.removeEventListener('pointerup',this.release);
    this.target.removeEventListener('pointercancel',this.release);
    this.target.removeEventListener('blur',this.clear);
  }
  dispose(){this.disposed=true;this.disable();}
}
