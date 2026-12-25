import {copyJsonData} from './JsonData';
import {ReplicationServer,type InputPacket,type ReplicationRules} from './Replication';

export interface GamePipe {
  send(data:unknown):void;
  listen(receive:(value:unknown)=>void):()=>void;
  close():void;
}

/** Own one open browser connection. The host handles signalling, authentication and reconnection. */
export function browserGamePipe(channel: WebSocket|RTCDataChannel, options:{
  ordered:boolean; reliable:boolean; maxBytes?:number; rejected:(error:unknown)=>void;
}):GamePipe {
  const limit=options.maxBytes??65536;
  const rtc='ordered' in channel;
  if(channel.readyState!==(rtc?'open':1)||!Number.isSafeInteger(limit)||limit<1||
    (rtc?channel.ordered:true)!==options.ordered||
    (rtc?channel.maxRetransmits===null&&channel.maxPacketLifeTime===null:true)!==options.reliable)
    throw Error('Unexpected game transport settings');
  const listeners=new Set<(value:unknown)=>void>();
  let closed=false;
  function check(data:unknown):asserts data is string {
    if(typeof data!=='string'||data.length>limit||new TextEncoder().encode(data).length>limit)
      throw Error('Invalid game message');
  }
  function message(e:Event){
    try{
      const wire=(e as MessageEvent).data;
      check(wire);
      const value=JSON.parse(wire);
      listeners.forEach(fn=>fn(value));
    }catch(error){options.rejected(error);}
  }
  function detach(){
    closed=true;
    listeners.clear();
    channel.removeEventListener('message',message);
    channel.removeEventListener('close',detach);
  }
  channel.addEventListener('message',message);
  channel.addEventListener('close',detach);
  return {
    listen(fn){
      if(closed)throw Error('Closed game pipe');
      listeners.add(fn);
      return ()=>listeners.delete(fn);
    },
    send(data){
      if(closed||channel.readyState!==(rtc?'open':1)||channel.bufferedAmount>limit*8)
        throw Error('Game pipe unavailable');
      const wire=JSON.stringify(copyJsonData(data));
      check(wire);
      channel.send(wire);
    },
    close(){if(!closed){detach();channel.close();}}
  };
}

export interface RemoteAction {
  validate(payload:unknown):boolean;
  /** Return authorized recipients or false. Sender comes from the connection. */
  route(sender:string,payload:unknown):readonly string[]|false;
}
export function dispatchRemoteAction(sender:string,request:unknown,actions:ReadonlyMap<string,RemoteAction>,
  recipients:ReadonlyMap<string,Pick<GamePipe,'send'>>):boolean {
  if(!sender||!request||typeof request!=='object')return false;
  const {name,payload}=request as Record<string,unknown>;
  if(typeof name!=='string'||Object.keys(request).length!==2)return false;
  const action=actions.get(name);
  if(!action)return false;
  let data:unknown;
  try{data=copyJsonData(payload);}catch{return false;}
  if(!action.validate(data))return false;
  const targets=action.route(sender,data);
  if(!targets||!targets.length||!targets.every(id=>recipients.has(id)))return false;
  new Set(targets).forEach(id=>recipients.get(id)!.send({name,sender,payload:copyJsonData(data)}));
  return true;
}

export interface AuthoritySave<T> {version:1; tick:number; seconds:number; entities:[string,T][]}
/** Restart the game world under a new session. Connections and credentials are never serialized. */
export class GameAuthority<T,E=never>{
  readonly server:ReplicationServer<T,E>;
  private peers=new Map<string,()=>void>();
  private stopped=false;
  constructor(session:string,seconds:number,rules:ReplicationRules<T,E>,save?:AuthoritySave<T>){
    this.server=new ReplicationServer(session,seconds,rules);
    if(save){
      if(save.version!==1||save.seconds!==seconds)throw Error('Invalid world save');
      this.server.restoreWorld(save.tick,save.entities);
    }
  }
  get connections(){return this.peers.size;}
  connect(id:string,pipe:GamePipe,reject:(error:unknown)=>void){
    if(this.stopped)throw Error('Stopped authority');
    this.server.join(id);
    let off:undefined|(()=>void);
    const disconnect=()=>{
      if(!this.peers.delete(id))return;
      this.server.leave(id);
      off?.();
      pipe.close();
    };
    this.peers.set(id,disconnect);
    try{
      off=pipe.listen(value=>{
        try{this.server.receive(id,value as InputPacket);}catch(error){reject(error);}
      });
      pipe.send(this.server.packet(id,true));
      this.outputs.set(id,pipe);
    }catch(e){disconnect();throw e;}
    return ()=>{if(this.peers.get(id)===disconnect){this.outputs.delete(id);disconnect();}};
  }
  private outputs=new Map<string,GamePipe>();
  step(world?:Parameters<ReplicationServer<T,E>['step']>[0]){
    if(this.stopped)throw Error('Stopped authority');
    this.server.step(world);
    const failures=new Map<string,unknown>();
    this.outputs.forEach((pipe,id)=>{
      try{pipe.send(this.server.packet(id));}catch(error){failures.set(id,error);}
    });
    return failures;
  }
  save():AuthoritySave<T>{
    return {version:1,tick:this.server.tick,seconds:this.server.stepSeconds,entities:this.server.snapshot()};
  }
  stop(){
    this.stopped=true;
    this.outputs.clear();
    this.peers.forEach(disconnect=>disconnect());
  }
}
